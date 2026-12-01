use std::{num::NonZeroU32, sync::Barrier, thread};

use casa_da_platina::{
    progresso_local::{AlteracaoProgresso, ModoSpoilers, ProgressoLocal},
    steam_local::{
        BibliotecaSteam, ConquistaSteam, ConquistasDoJogoSteam, EstadoSteam, ImportacaoSteam,
        JogoSteam, SteamLocal,
    },
};
use tempfile::tempdir;

const ID_STEAM64: &str = "76561202255233023";
const JOGO_MANUAL: &str = "estacao-dos-ventos";

fn importacao_de_exemplo() -> ImportacaoSteam {
    let id_aplicativo = NonZeroU32::new(440).unwrap();
    ImportacaoSteam {
        id_steam64: ID_STEAM64.into(),
        atualizacao_automatica: false,
        biblioteca: BibliotecaSteam {
            atualizada_em: 100,
            jogos: vec![JogoSteam {
                id_aplicativo,
                nome: Some("Jogo de teste".into()),
            }],
        },
        conquistas_por_jogo: vec![ConquistasDoJogoSteam {
            id_aplicativo,
            atualizadas_em: 101,
            conquistas: vec![
                ConquistaSteam {
                    identificador: "PRIMEIRA_CONQUISTA".into(),
                    concluida: true,
                    nome: Some("Primeira conquista".into()),
                },
                ConquistaSteam {
                    identificador: "SEGUNDA_CONQUISTA".into(),
                    concluida: false,
                    nome: None,
                },
            ],
        }],
    }
}

#[test]
fn le_cache_antigo_com_atualizacao_automatica_desativada_e_persiste_a_preferencia() {
    let pasta = tempdir().unwrap();
    drop(SteamLocal::abrir(pasta.path()).unwrap());
    let importacao = importacao_de_exemplo();
    let mut legado = serde_json::to_value(&importacao).unwrap();
    legado
        .as_object_mut()
        .unwrap()
        .remove("atualizacao_automatica");
    let legado_em_disco = rusqlite::Connection::open(pasta.path().join("steam.sqlite")).unwrap();
    legado_em_disco
        .pragma_update(None, "user_version", 0)
        .unwrap();
    legado_em_disco
        .execute(
            "UPDATE importacao_steam SET dados_json = ?1 WHERE chave = 1",
            [legado.to_string()],
        )
        .unwrap();
    drop(legado_em_disco);
    let banco = SteamLocal::abrir(pasta.path()).unwrap();
    assert_eq!(banco.ler().unwrap().importacao, Some(importacao.clone()));
    assert!(banco
        .definir_atualizacao_automatica("76561202255233022", true)
        .unwrap()
        .is_none());
    let atualizada = banco
        .definir_atualizacao_automatica(ID_STEAM64, true)
        .unwrap()
        .unwrap();
    assert!(atualizada.atualizacao_automatica);
    assert_eq!(atualizada.biblioteca, importacao.biblioteca);
    assert_eq!(
        atualizada.conquistas_por_jogo,
        importacao.conquistas_por_jogo
    );
    drop(banco);
    let reaberto = SteamLocal::abrir(pasta.path()).unwrap();
    assert_eq!(reaberto.ler().unwrap().importacao, Some(atualizada));
    reaberto.desvincular().unwrap();
    assert!(reaberto
        .definir_atualizacao_automatica(ID_STEAM64, true)
        .unwrap()
        .is_none());
}

#[test]
fn persiste_importacao_ao_reabrir_sem_duplicar_dados_em_atualizacoes_repetidas() {
    let pasta = tempdir().unwrap();
    let importacao = importacao_de_exemplo();
    {
        let banco = SteamLocal::abrir(pasta.path()).unwrap();
        assert_eq!(banco.ler().unwrap().importacao, None);
        for _ in 0..2 {
            let estado = banco.ler().unwrap();
            assert!(banco.salvar(estado.revisao, &importacao).unwrap());
        }
    }

    let banco = SteamLocal::abrir(pasta.path()).unwrap();
    assert_eq!(
        banco.ler().unwrap(),
        EstadoSteam {
            revisao: 2,
            atualizacao_automatica: false,
            importacao: Some(importacao),
        }
    );
}

#[test]
fn guarda_biblioteca_vazia_confirmada_e_distingue_jogo_sem_conquistas_de_jogo_sem_consulta() {
    let pasta = tempdir().unwrap();
    let banco = SteamLocal::abrir(pasta.path()).unwrap();
    let mut importacao = importacao_de_exemplo();
    importacao.conquistas_por_jogo[0].conquistas.clear();
    importacao.biblioteca.jogos.push(JogoSteam {
        id_aplicativo: NonZeroU32::new(441).unwrap(),
        nome: None,
    });
    let estado = banco.ler().unwrap();
    assert!(banco.salvar(estado.revisao, &importacao).unwrap());
    let estado = banco.ler().unwrap();
    assert_eq!(estado.importacao.as_ref(), Some(&importacao));

    importacao.biblioteca.jogos.clear();
    importacao.conquistas_por_jogo.clear();
    assert!(banco.salvar(estado.revisao, &importacao).unwrap());
    assert_eq!(banco.ler().unwrap().importacao, Some(importacao));
}

#[test]
fn preserva_a_ultima_importacao_quando_a_atualizacao_e_inconsistente() {
    let pasta = tempdir().unwrap();
    let banco = SteamLocal::abrir(pasta.path()).unwrap();
    let importacao = importacao_de_exemplo();
    assert!(banco.salvar(0, &importacao).unwrap());
    let antes = banco.ler().unwrap();

    let mut invalida = importacao.clone();
    invalida.id_steam64 = "123".into();
    let erro = banco.salvar(antes.revisao, &invalida).unwrap_err();
    assert!(erro.contains("SteamID64"), "{erro}");

    let mut invalida = importacao.clone();
    invalida
        .biblioteca
        .jogos
        .extend(importacao.biblioteca.jogos.clone());
    let erro = banco.salvar(antes.revisao, &invalida).unwrap_err();
    assert!(erro.contains("AppIDs repetidos"), "{erro}");

    let mut invalida = importacao.clone();
    invalida.conquistas_por_jogo[0].id_aplicativo = NonZeroU32::new(20).unwrap();
    let erro = banco.salvar(antes.revisao, &invalida).unwrap_err();
    assert!(erro.contains("fora da biblioteca"), "{erro}");

    let mut invalida = importacao.clone();
    let conquistas = &mut invalida.conquistas_por_jogo[0].conquistas;
    conquistas[1].identificador = conquistas[0].identificador.clone();
    let erro = banco.salvar(antes.revisao, &invalida).unwrap_err();
    assert!(
        erro.contains("conquista sem identificador ou repetida"),
        "{erro}"
    );

    assert_eq!(banco.ler().unwrap(), antes);
}

#[test]
fn apaga_dados_importados_e_preserva_etapa_spoilers_checklist_e_conquista_manuais() {
    let pasta = tempdir().unwrap();
    let manual = ProgressoLocal::abrir(pasta.path()).unwrap();
    for alteracao in [
        AlteracaoProgresso::EtapaAtual {
            identificador: Some("ler-os-registros".into()),
        },
        AlteracaoProgresso::ModoSpoilers {
            modo: ModoSpoilers::BaseadoNoProgresso,
        },
        AlteracaoProgresso::Conquista {
            identificador: "arquivo-completo".into(),
            concluida: true,
        },
        AlteracaoProgresso::ItemDeLista {
            identificador: "caderno-da-oficina".into(),
            concluido: true,
        },
    ] {
        manual.atualizar(JOGO_MANUAL, alteracao).unwrap();
    }
    let progresso_original = manual.ler(JOGO_MANUAL).unwrap();

    {
        let banco = SteamLocal::abrir(pasta.path()).unwrap();
        assert!(banco.salvar(0, &importacao_de_exemplo()).unwrap());
        assert_eq!(manual.ler(JOGO_MANUAL).unwrap(), progresso_original);
        banco.desvincular().unwrap();
    }

    assert_eq!(
        SteamLocal::abrir(pasta.path())
            .unwrap()
            .ler()
            .unwrap()
            .importacao,
        None
    );
    assert_eq!(
        ProgressoLocal::abrir(pasta.path())
            .unwrap()
            .ler(JOGO_MANUAL)
            .unwrap(),
        progresso_original
    );
}

#[test]
fn rejeita_gravacao_pendente_apos_desvincular_ou_vincular_de_novo_a_mesma_conta() {
    let pasta = tempdir().unwrap();
    let vinculo = SteamLocal::abrir(pasta.path()).unwrap();
    let consulta_pendente = SteamLocal::abrir(pasta.path()).unwrap();
    let importacao = importacao_de_exemplo();
    let inicial = consulta_pendente.ler().unwrap();
    vinculo.desvincular().unwrap();
    assert!(!consulta_pendente
        .salvar(inicial.revisao, &importacao)
        .unwrap());

    let estado = vinculo.ler().unwrap();
    assert!(vinculo.salvar(estado.revisao, &importacao).unwrap());
    let antes_de_desvincular = consulta_pendente.ler().unwrap();
    vinculo.desvincular().unwrap();
    assert!(!consulta_pendente
        .salvar(antes_de_desvincular.revisao, &importacao)
        .unwrap());
    assert_eq!(vinculo.ler().unwrap().importacao, None);

    let estado = vinculo.ler().unwrap();
    let mut novo_vinculo = importacao.clone();
    novo_vinculo.biblioteca.atualizada_em = 200;
    assert!(vinculo.salvar(estado.revisao, &novo_vinculo).unwrap());
    assert!(!consulta_pendente
        .salvar(antes_de_desvincular.revisao, &importacao)
        .unwrap());
    assert_eq!(vinculo.ler().unwrap().importacao, Some(novo_vinculo));
}

#[test]
fn aceita_apenas_uma_atualizacao_quando_duas_usam_a_mesma_revisao() {
    let pasta = tempdir().unwrap();
    let banco = SteamLocal::abrir(pasta.path()).unwrap();
    let importacao = importacao_de_exemplo();
    assert!(banco.salvar(0, &importacao).unwrap());
    let revisao = banco.ler().unwrap().revisao;
    let barreira = Barrier::new(2);
    let salvar = |atualizada_em| {
        let mut importacao = importacao.clone();
        importacao.biblioteca.atualizada_em = atualizada_em;
        barreira.wait();
        let banco = SteamLocal::abrir(pasta.path()).unwrap();
        banco.salvar(revisao, &importacao).unwrap()
    };

    let (primeira, segunda) = thread::scope(|escopo| {
        let primeira = escopo.spawn(|| salvar(200));
        let segunda = escopo.spawn(|| salvar(300));
        (primeira.join().unwrap(), segunda.join().unwrap())
    });
    assert_ne!(primeira, segunda);
    let estado = banco.ler().unwrap();
    assert_eq!(estado.revisao, revisao + 1);
    assert_eq!(
        estado.importacao.unwrap().biblioteca.atualizada_em,
        if primeira { 200 } else { 300 }
    );
}
