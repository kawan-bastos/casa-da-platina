use std::{fs, path::Path};

use casa_da_platina::{
    backup_local::{exportar, BackupValidado, NOME_COPIA_DE_RECUPERACAO},
    catalogo_local::CatalogoLocal,
    progresso_local::{AlteracaoProgresso, ModoSpoilers, ProgressoDoJogo, ProgressoLocal},
    steam_local::{BibliotecaSteam, ImportacaoSteam, SteamLocal},
};
use rusqlite::Connection;
use tempfile::tempdir;

const JOGO: &str = "arquipelago-do-ambar";
const JOGO_SEM_PACOTE: &str = "pontes-da-serra";
const ETAPA: &str = "atravessar-o-canal";
const ID_STEAM64: &str = "76561197960265729";
const AMBAR: &str = include_str!("../../exemplos/pacotes/arquipelago-do-ambar.json");
const FAROL: &str = include_str!("../../exemplos/pacotes/farol-da-neblina.json");

fn preparar_progresso(pasta: &Path) {
    let banco = ProgressoLocal::abrir(pasta).unwrap();
    for alteracao in [
        AlteracaoProgresso::EtapaAtual {
            identificador: Some(ETAPA.into()),
        },
        AlteracaoProgresso::ModoSpoilers {
            modo: ModoSpoilers::BaseadoNoProgresso,
        },
        AlteracaoProgresso::Conquista {
            identificador: "luz-da-enseada".into(),
            concluida: true,
        },
        AlteracaoProgresso::ItemDeLista {
            identificador: "diario-da-rota".into(),
            concluido: true,
        },
    ] {
        banco.atualizar(JOGO, alteracao).unwrap();
    }
    banco
        .atualizar(
            JOGO_SEM_PACOTE,
            AlteracaoProgresso::ItemDeLista {
                identificador: "ponte-norte".into(),
                concluido: true,
            },
        )
        .unwrap();
}

fn preparar_steam(pasta: &Path, ativada: bool) -> ImportacaoSteam {
    let banco = SteamLocal::abrir(pasta).unwrap();
    let importacao = ImportacaoSteam {
        id_steam64: ID_STEAM64.into(),
        atualizacao_automatica: false,
        biblioteca: BibliotecaSteam {
            atualizada_em: 123,
            jogos: vec![],
        },
        conquistas_por_jogo: vec![],
    };
    assert!(banco.salvar(0, &importacao).unwrap());
    banco
        .definir_atualizacao_automatica(ID_STEAM64, ativada)
        .unwrap()
        .unwrap()
}

#[test]
fn exporta_e_restaura_em_perfil_limpo_sem_transportar_cache_ou_pacotes() {
    let origem = tempdir().unwrap();
    let destino = tempdir().unwrap();
    let arquivo = origem.path().join("meu-backup.json");
    CatalogoLocal::abrir(origem.path())
        .unwrap()
        .instalar(&format!("\u{feff}{AMBAR}"))
        .unwrap();
    preparar_progresso(origem.path());
    preparar_steam(origem.path(), true);
    exportar(origem.path(), &arquivo).unwrap();

    let texto = fs::read_to_string(&arquivo).unwrap();
    assert!(!texto.contains(ID_STEAM64));
    assert!(!texto.contains("biblioteca"));
    assert!(!texto.contains("conteudo_base64"));
    assert!(exportar(origem.path(), &arquivo)
        .unwrap_err()
        .contains("Já existe"));
    assert_eq!(texto, fs::read_to_string(&arquivo).unwrap());

    let backup = BackupValidado::abrir(&arquivo).unwrap();
    let resumo = backup.resumir(destino.path()).unwrap();
    assert_eq!(resumo.jogos_com_progresso, 2);
    assert_eq!(resumo.roteiros, 1);
    assert_eq!(resumo.marcacoes, 3);
    assert!(resumo.atualizacao_automatica_steam);
    assert_eq!(resumo.pacotes_ausentes.len(), 1);
    assert_eq!(resumo.pacotes_ausentes[0].titulo, "Arquipélago do Âmbar");
    assert_eq!(
        resumo.pacotes_ausentes[0].identificador,
        "casa-da-platina-arquipelago-do-ambar"
    );
    assert_eq!(resumo.pacotes_ausentes[0].versao_pacote, "1.0.0");
    assert_eq!(resumo.jogos_sem_referencia_de_pacote, [JOGO_SEM_PACOTE]);
    assert!(!destino.path().join("progresso.sqlite").exists());
    backup.restaurar(destino.path()).unwrap();
    assert!(!destino.path().join("steam.sqlite").exists());

    let progresso_destino = ProgressoLocal::abrir(destino.path()).unwrap();
    let progresso_origem = ProgressoLocal::abrir(origem.path()).unwrap();
    for jogo in [JOGO, JOGO_SEM_PACOTE] {
        assert_eq!(
            progresso_destino.ler(jogo).unwrap(),
            progresso_origem.ler(jogo).unwrap()
        );
    }
    let estado = SteamLocal::abrir(destino.path()).unwrap().ler().unwrap();
    assert!(estado.importacao.is_none());
    assert!(estado.atualizacao_automatica);

    let catalogo = CatalogoLocal::abrir(destino.path()).unwrap();
    assert!(catalogo.listar().unwrap().is_empty());
    let versao_nova = AMBAR.replace(r#""versao_pacote": "1.0.0""#, r#""versao_pacote": "1.1.0""#);
    let reinstalado = catalogo.instalar(&versao_nova).unwrap();
    let progresso = progresso_destino.ler(JOGO).unwrap();
    let marcadores = &reinstalado.mapas[0].regioes[0].marcadores;
    assert_eq!(
        progresso.itens_concluidos,
        marcadores
            .iter()
            .find(|ponto| ponto.identificador == "cais-da-enseada")
            .unwrap()
            .itens
    );
    assert_eq!(
        progresso.conquistas_concluidas,
        marcadores
            .iter()
            .find(|ponto| ponto.identificador == "farol-da-enseada")
            .unwrap()
            .conquistas
    );
    let resumo = backup.resumir(destino.path()).unwrap();
    assert!(resumo.pacotes_ausentes.is_empty());
    assert_eq!(resumo.pacotes_com_outra_versao[0].versao_pacote, "1.0.0");
}

#[test]
fn recusa_backup_truncado_adulterado_ou_incompativel_sem_alterar_o_perfil() {
    let pasta = tempdir().unwrap();
    let arquivo = pasta.path().join("original.json");
    let copia = pasta.path().join("copia-danificada.json");
    preparar_progresso(pasta.path());
    exportar(pasta.path(), &arquivo).unwrap();
    let original = fs::read_to_string(&arquivo).unwrap();
    let progresso = ProgressoLocal::abrir(pasta.path())
        .unwrap()
        .ler(JOGO)
        .unwrap();
    for (texto, mensagem) in [
        (&original[..original.len() - 1], "inválido ou incompleto"),
        (&original.replace(ETAPA, "etapa-alterada"), "integridade"),
        (
            &original.replace(r#""versao":1"#, r#""versao":99"#),
            "versão 99",
        ),
        (
            &original.replace("casa-da-platina-backup", "outro-formato"),
            "não é um backup",
        ),
    ] {
        fs::write(&copia, texto).unwrap();
        let Err(erro) = BackupValidado::abrir(&copia) else {
            panic!("O arquivo incorreto foi aceito.");
        };
        assert!(erro.contains(mensagem), "{erro}");
    }
    assert_eq!(
        ProgressoLocal::abrir(pasta.path())
            .unwrap()
            .ler(JOGO)
            .unwrap(),
        progresso
    );
    assert!(!pasta.path().join(NOME_COPIA_DE_RECUPERACAO).exists());
}

#[test]
fn substitui_o_progresso_e_permite_recuperar_o_estado_anterior() {
    let origem = tempdir().unwrap();
    let destino = tempdir().unwrap();
    let arquivo = origem.path().join("novo.json");
    exportar(origem.path(), &arquivo).unwrap();
    let backup = BackupValidado::abrir(&arquivo).unwrap();

    let catalogo = CatalogoLocal::abrir(destino.path()).unwrap();
    catalogo.instalar(FAROL).unwrap();
    preparar_progresso(destino.path());
    let banco = ProgressoLocal::abrir(destino.path()).unwrap();
    let progresso_anterior = banco.ler(JOGO).unwrap();
    let importacao = preparar_steam(destino.path(), true);
    let cache_steam = SteamLocal::abrir(destino.path()).unwrap();
    let revisao_anterior = cache_steam.ler().unwrap().revisao;

    backup.restaurar(destino.path()).unwrap();
    assert_eq!(banco.ler(JOGO).unwrap(), ProgressoDoJogo::default());
    assert_eq!(
        banco.ler(JOGO_SEM_PACOTE).unwrap(),
        ProgressoDoJogo::default()
    );
    assert_eq!(
        catalogo.listar().unwrap()[0].jogo.identificador,
        "farol-da-neblina"
    );
    let estado = cache_steam.ler().unwrap();
    assert_eq!(estado.revisao, revisao_anterior);
    assert!(!estado.atualizacao_automatica);
    assert_eq!(estado.importacao.unwrap().biblioteca, importacao.biblioteca);
    assert!(!cache_steam.salvar(revisao_anterior, &importacao).unwrap());

    let recuperacao =
        BackupValidado::abrir(&destino.path().join(NOME_COPIA_DE_RECUPERACAO)).unwrap();
    assert!(
        recuperacao
            .resumir(destino.path())
            .unwrap()
            .atualizacao_automatica_steam
    );
    recuperacao.restaurar(destino.path()).unwrap();
    assert_eq!(banco.ler(JOGO).unwrap(), progresso_anterior);
    assert_eq!(cache_steam.ler().unwrap().importacao, Some(importacao));
}

#[test]
fn desfaz_as_exclusoes_quando_uma_gravacao_da_restauracao_falha() {
    let origem = tempdir().unwrap();
    let destino = tempdir().unwrap();
    let arquivo = origem.path().join("novo.json");
    preparar_progresso(origem.path());
    exportar(origem.path(), &arquivo).unwrap();
    let backup = BackupValidado::abrir(&arquivo).unwrap();

    let banco = ProgressoLocal::abrir(destino.path()).unwrap();
    banco
        .atualizar(
            JOGO,
            AlteracaoProgresso::EtapaAtual {
                identificador: Some("vistoriar-a-enseada".into()),
            },
        )
        .unwrap();
    let antes = banco.ler(JOGO).unwrap();
    drop(banco);
    Connection::open(destino.path().join("progresso.sqlite"))
        .unwrap()
        .execute_batch(
            "CREATE TRIGGER bloquear_marcacao BEFORE INSERT ON marcacoes
         BEGIN SELECT RAISE(ABORT, 'Falha simulada'); END;",
        )
        .unwrap();

    let erro = backup.restaurar(destino.path()).unwrap_err();
    assert!(erro.contains("dados anteriores foram preservados"));
    let banco = ProgressoLocal::abrir(destino.path()).unwrap();
    assert_eq!(banco.ler(JOGO).unwrap(), antes);
    assert_eq!(
        banco.ler(JOGO_SEM_PACOTE).unwrap(),
        ProgressoDoJogo::default()
    );
    let copia = BackupValidado::abrir(&destino.path().join(NOME_COPIA_DE_RECUPERACAO)).unwrap();
    assert_eq!(copia.resumir(destino.path()).unwrap().roteiros, 1);
}

#[test]
fn mantem_o_progresso_quando_nao_consegue_guardar_a_copia_de_recuperacao() {
    let pasta = tempdir().unwrap();
    let arquivo = pasta.path().join("vazio.json");
    exportar(pasta.path(), &arquivo).unwrap();
    let backup = BackupValidado::abrir(&arquivo).unwrap();
    preparar_progresso(pasta.path());
    let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
    let antes = banco.ler(JOGO).unwrap();
    fs::create_dir(pasta.path().join(NOME_COPIA_DE_RECUPERACAO)).unwrap();

    assert!(backup
        .restaurar(pasta.path())
        .unwrap_err()
        .contains("cópia de recuperação"));
    assert_eq!(banco.ler(JOGO).unwrap(), antes);
}
