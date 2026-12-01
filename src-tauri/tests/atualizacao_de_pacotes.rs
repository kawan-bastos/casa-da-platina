use std::{sync::Barrier, thread};

use casa_da_platina::{
    catalogo_local::CatalogoLocal,
    progresso_local::{AlteracaoProgresso, ModoSpoilers, ProgressoLocal},
};
use rusqlite::Connection;
use tempfile::tempdir;

const EXEMPLO: &str = include_str!("../../exemplos/pacotes/arquipelago-do-ambar.json");
const PACOTE: &str = "casa-da-platina-arquipelago-do-ambar";
const JOGO: &str = "arquipelago-do-ambar";
const ETAPA: &str = "atravessar-o-canal";
const CONQUISTA: &str = "luz-da-enseada";
const ITEM: &str = "diario-da-rota";

fn pacote_na_versao(versao: &str) -> String {
    EXEMPLO.replace(
        r#""versao_pacote": "1.0.0""#,
        &format!(r#""versao_pacote": "{versao}""#),
    )
}

#[test]
fn atualiza_o_guia_e_preserva_o_progresso_e_os_vinculos_do_mapa_ao_reabrir() {
    let pasta = tempdir().unwrap();
    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    catalogo.instalar(&format!("\u{feff}{EXEMPLO}")).unwrap();
    let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
    for alteracao in [
        AlteracaoProgresso::EtapaAtual {
            identificador: Some(ETAPA.into()),
        },
        AlteracaoProgresso::ModoSpoilers {
            modo: ModoSpoilers::BaseadoNoProgresso,
        },
        AlteracaoProgresso::Conquista {
            identificador: CONQUISTA.into(),
            concluida: true,
        },
        AlteracaoProgresso::ItemDeLista {
            identificador: ITEM.into(),
            concluido: true,
        },
    ] {
        banco.atualizar(JOGO, alteracao).unwrap();
    }
    let progresso_salvo = banco.ler(JOGO).unwrap();
    drop(banco);

    let nova_versao = pacote_na_versao("1.1.0").replace("Atravessar o canal", "Cruzar o canal");
    let atualizado = catalogo.atualizar(PACOTE, &nova_versao).unwrap();
    assert_eq!(atualizado.manifesto.versao_pacote, "1.1.0");
    drop(catalogo);

    let reaberto = CatalogoLocal::abrir(pasta.path()).unwrap();
    let pacotes = reaberto.listar().unwrap();
    assert_eq!(pacotes.len(), 1);
    let pacote = &pacotes[0];
    assert_eq!(pacote.manifesto.versao_pacote, "1.1.0");
    assert_eq!(
        reaberto.listar_referencias().unwrap()[0].versao_pacote,
        "1.1.0"
    );
    let progresso = ProgressoLocal::abrir(pasta.path())
        .unwrap()
        .ler(JOGO)
        .unwrap();
    assert_eq!(progresso, progresso_salvo);
    let etapa = pacote
        .guia
        .as_ref()
        .unwrap()
        .etapas
        .iter()
        .find(|etapa| Some(etapa.identificador.as_str()) == progresso.etapa_atual.as_deref())
        .unwrap();
    assert_eq!(etapa.titulo, "Cruzar o canal");

    let mapa = &pacote.mapas[0];
    let regiao = &mapa.regioes[0];
    let cais = regiao
        .marcadores
        .iter()
        .find(|ponto| ponto.identificador == "cais-da-enseada")
        .unwrap();
    let farol = regiao
        .marcadores
        .iter()
        .find(|ponto| ponto.identificador == "farol-da-enseada")
        .unwrap();
    assert_eq!(cais.itens, progresso.itens_concluidos);
    assert_eq!(farol.conquistas, progresso.conquistas_concluidas);
    let imagem = reaberto
        .ler_imagem_de_mapa(PACOTE, &mapa.identificador, &regiao.identificador)
        .unwrap();
    assert!(imagem.starts_with(b"\x89PNG\r\n\x1a\n"));
}

#[test]
fn rejeita_arquivo_invalido_colisoes_e_versoes_que_nao_sao_mais_novas() {
    let pasta = tempdir().unwrap();
    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    catalogo.instalar(EXEMPLO).unwrap();
    let nova_versao = pacote_na_versao("1.1.0");
    let mut mapa_invalido: serde_json::Value = serde_json::from_str(&nova_versao).unwrap();
    mapa_invalido["arquivos_de_mapa"][0]["conteudo_base64"] = "bmFvLWUtdW0tcG5n".into();
    let mapa_invalido = mapa_invalido.to_string();
    for (arquivo, mensagem) in [
        ("{", "JSON inválido"),
        (&mapa_invalido, "PNG"),
        (
            &nova_versao.replace(PACOTE, "outro-pacote"),
            "identificador do pacote",
        ),
        (
            &nova_versao.replace(r#""arquipelago-do-ambar""#, r#""outro-jogo""#),
            "identificador do jogo",
        ),
        (EXEMPLO, "versão mais nova"),
        (&pacote_na_versao("0.9.0"), "versão mais nova"),
        (&pacote_na_versao("1.0.0-rc.1"), "versão mais nova"),
        (&pacote_na_versao("1.0.0+revisao"), "versão mais nova"),
    ] {
        let erro = catalogo.atualizar(PACOTE, arquivo).unwrap_err();
        assert!(erro.contains(mensagem), "{erro}");
    }
    assert_eq!(
        catalogo.listar().unwrap()[0].manifesto.versao_pacote,
        "1.0.0"
    );
    let erro = CatalogoLocal::abrir(tempdir().unwrap().path())
        .unwrap()
        .atualizar(PACOTE, &nova_versao)
        .unwrap_err();
    assert!(erro.contains("não está instalado"), "{erro}");
}

#[test]
fn preserva_a_versao_instalada_quando_o_sqlite_recusa_a_gravacao() {
    let pasta = tempdir().unwrap();
    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    catalogo.instalar(EXEMPLO).unwrap();
    let conexao = Connection::open(pasta.path().join("catalogo.sqlite")).unwrap();
    conexao
        .execute_batch(
            "CREATE TRIGGER impedir_atualizacao BEFORE UPDATE OF arquivo_json ON pacotes
         BEGIN SELECT RAISE(ABORT, 'Falha de gravação simulada'); END;",
        )
        .unwrap();

    let nova_versao = pacote_na_versao("1.1.0");
    let erro = catalogo.atualizar(PACOTE, &nova_versao).unwrap_err();
    assert!(erro.contains("pacote anterior foi preservado"), "{erro}");
    drop(catalogo);

    let reaberto = CatalogoLocal::abrir(pasta.path()).unwrap();
    assert_eq!(
        reaberto.listar().unwrap()[0].manifesto.versao_pacote,
        "1.0.0"
    );
    conexao
        .execute_batch("DROP TRIGGER impedir_atualizacao;")
        .unwrap();
    assert_eq!(
        reaberto
            .atualizar(PACOTE, &nova_versao)
            .unwrap()
            .manifesto
            .versao_pacote,
        "1.1.0"
    );
}

#[test]
fn grava_a_nova_versao_uma_vez_quando_duas_atualizacoes_concorrem() {
    let pasta = tempdir().unwrap();
    CatalogoLocal::abrir(pasta.path())
        .unwrap()
        .instalar(EXEMPLO)
        .unwrap();
    let barreira = Barrier::new(2);
    let nova_versao = pacote_na_versao("1.1.0");
    let atualizar = || {
        barreira.wait();
        CatalogoLocal::abrir(pasta.path())?.atualizar(PACOTE, &nova_versao)
    };
    let resultados = thread::scope(|escopo| {
        let primeira = escopo.spawn(atualizar);
        let segunda = escopo.spawn(atualizar);
        [primeira.join().unwrap(), segunda.join().unwrap()]
    });
    assert_eq!(
        resultados
            .iter()
            .filter(|resultado| resultado.is_ok())
            .count(),
        1
    );
    let erro = resultados.into_iter().find_map(Result::err).unwrap();
    assert!(erro.contains("Versão instalada 1.1.0"), "{erro}");
    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    assert_eq!(
        catalogo.listar().unwrap()[0].manifesto.versao_pacote,
        "1.1.0"
    );
}
