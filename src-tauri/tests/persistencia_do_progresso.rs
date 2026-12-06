use std::{sync::Barrier, thread};

use casa_da_platina::{
    catalogo_local::CatalogoLocal,
    progresso_local::{AlteracaoProgresso, ModoSpoilers, ProgressoDoJogo, ProgressoLocal},
};
use serde_json::json;
use tempfile::tempdir;

const JOGO: &str = "estacao-dos-ventos";
const ETAPA: &str = "ler-os-registros";
const EXEMPLO: &str = include_str!("../../exemplos/pacotes/estacao-dos-ventos.json");

#[test]
fn reabre_pontos_de_pomar_branco_sem_misturar_contas_edicoes_ou_conquistas() {
    let pasta = tempdir().unwrap();
    let perfil = "mapa-the-witcher-3-steam-conta-1";
    {
        let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
        banco
            .atualizar(
                perfil,
                AlteracaoProgresso::ItemDeLista {
                    identificador: "pomar-poder-1".into(),
                    concluido: true,
                },
            )
            .unwrap();
    }
    let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
    let salvo = banco.ler(perfil).unwrap();
    assert_eq!(salvo.itens_concluidos, ["pomar-poder-1"]);
    assert!(salvo.conquistas_concluidas.is_empty());
    for outro in [
        "mapa-the-witcher-3-steam-conta-2",
        "mapa-the-witcher-3-steam-local",
        "mapa-the-witcher-3-playstation-ps4",
        "mapa-the-witcher-3-playstation-ps5",
        "mapa-the-witcher-3-xbox-complete",
        "guia-casa-the-witcher-3-remastered-steam-292030",
    ] {
        assert_eq!(banco.ler(outro).unwrap(), ProgressoDoJogo::default());
    }
}

#[test]
fn usa_o_modo_sem_spoilers_em_um_jogo_sem_progresso() {
    let pasta = tempdir().unwrap();
    let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
    let progresso = banco.ler(JOGO).unwrap();

    assert_eq!(progresso, ProgressoDoJogo::default());
    assert_eq!(
        serde_json::to_value(progresso).unwrap(),
        json!({
            "etapa_atual": null,
            "modo_spoilers": "sem_spoilers",
            "conquistas_concluidas": [],
            "itens_concluidos": []
        })
    );
}

#[test]
fn le_os_jogos_solicitados_na_ordem_com_padrao_para_os_ausentes() {
    let pasta = tempdir().unwrap();
    let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
    banco
        .atualizar(
            JOGO,
            AlteracaoProgresso::EtapaAtual {
                identificador: Some(ETAPA.into()),
            },
        )
        .unwrap();

    let progressos = banco.ler_lote(&["outro-jogo".into(), JOGO.into()]).unwrap();
    assert_eq!(
        progressos,
        [ProgressoDoJogo::default(), banco.ler(JOGO).unwrap()]
    );
    assert!(banco.ler_lote(&[]).unwrap().is_empty());
    assert!(banco.ler_lote(&["jogo inválido".into()]).is_err());
}

#[test]
fn marca_e_desmarca_conquistas_e_itens_separadamente() {
    let pasta = tempdir().unwrap();
    let identificador = "registro";
    {
        let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
        for _ in 0..2 {
            banco
                .atualizar(
                    JOGO,
                    AlteracaoProgresso::Conquista {
                        identificador: identificador.into(),
                        concluida: true,
                    },
                )
                .unwrap();
            banco
                .atualizar(
                    JOGO,
                    AlteracaoProgresso::ItemDeLista {
                        identificador: identificador.into(),
                        concluido: true,
                    },
                )
                .unwrap();
        }
    }
    {
        let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
        let progresso = banco.ler(JOGO).unwrap();
        assert_eq!(progresso.conquistas_concluidas, [identificador]);
        assert_eq!(progresso.itens_concluidos, [identificador]);
        assert_eq!(banco.ler("outro-jogo").unwrap(), ProgressoDoJogo::default());

        for _ in 0..2 {
            banco
                .atualizar(
                    JOGO,
                    AlteracaoProgresso::Conquista {
                        identificador: identificador.into(),
                        concluida: false,
                    },
                )
                .unwrap();
        }
        let progresso = banco.ler(JOGO).unwrap();
        assert!(progresso.conquistas_concluidas.is_empty());
        assert_eq!(progresso.itens_concluidos, [identificador]);

        banco
            .atualizar(
                JOGO,
                AlteracaoProgresso::ItemDeLista {
                    identificador: identificador.into(),
                    concluido: false,
                },
            )
            .unwrap();
    }

    let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
    assert_eq!(banco.ler(JOGO).unwrap(), ProgressoDoJogo::default());
}

#[test]
fn recupera_etapa_e_preferencia_apos_reabrir_e_permite_retirar_a_etapa() {
    let pasta = tempdir().unwrap();
    {
        let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
        banco
            .atualizar(
                JOGO,
                AlteracaoProgresso::EtapaAtual {
                    identificador: Some(ETAPA.into()),
                },
            )
            .unwrap();
        banco
            .atualizar(
                JOGO,
                AlteracaoProgresso::ModoSpoilers {
                    modo: ModoSpoilers::BaseadoNoProgresso,
                },
            )
            .unwrap();
    }
    {
        let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
        let progresso = banco.ler(JOGO).unwrap();
        assert_eq!(progresso.etapa_atual.as_deref(), Some(ETAPA));
        assert_eq!(progresso.modo_spoilers, ModoSpoilers::BaseadoNoProgresso);
        assert_eq!(
            banco.ler("outro-jogo").unwrap().modo_spoilers,
            ModoSpoilers::SemSpoilers
        );

        banco
            .atualizar(
                JOGO,
                AlteracaoProgresso::EtapaAtual {
                    identificador: None,
                },
            )
            .unwrap();
    }
    let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
    let progresso = banco.ler(JOGO).unwrap();
    assert_eq!(progresso.etapa_atual, None);
    assert_eq!(progresso.modo_spoilers, ModoSpoilers::BaseadoNoProgresso);
}

#[test]
fn preserva_progresso_ao_remover_e_reinstalar_o_pacote() {
    let pasta = tempdir().unwrap();
    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    let pacote = catalogo.instalar(EXEMPLO).unwrap();
    {
        let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
        banco
            .atualizar(
                JOGO,
                AlteracaoProgresso::Conquista {
                    identificador: "arquivo-completo".into(),
                    concluida: true,
                },
            )
            .unwrap();
        banco
            .atualizar(
                JOGO,
                AlteracaoProgresso::EtapaAtual {
                    identificador: Some(ETAPA.into()),
                },
            )
            .unwrap();
    }
    catalogo.remover(&pacote.manifesto.identificador).unwrap();
    assert!(catalogo.listar().unwrap().is_empty());
    let outra_versao =
        EXEMPLO.replace(r#""versao_pacote": "1.0.0""#, r#""versao_pacote": "1.1.0""#);
    assert_eq!(
        catalogo
            .instalar(&outra_versao)
            .unwrap()
            .manifesto
            .versao_pacote,
        "1.1.0"
    );

    let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
    let progresso = banco.ler(JOGO).unwrap();
    assert_eq!(progresso.conquistas_concluidas, ["arquivo-completo"]);
    assert_eq!(progresso.etapa_atual.as_deref(), Some(ETAPA));
}

#[test]
fn preserva_as_duas_alteracoes_quando_etapa_e_modo_sao_salvos_em_paralelo() {
    let pasta = tempdir().unwrap();
    let barreira = Barrier::new(2);
    let salvar = |alteracao| {
        barreira.wait();
        ProgressoLocal::abrir(pasta.path())
            .unwrap()
            .atualizar(JOGO, alteracao)
            .unwrap();
    };
    thread::scope(|escopo| {
        escopo.spawn(|| {
            salvar(AlteracaoProgresso::EtapaAtual {
                identificador: Some(ETAPA.into()),
            })
        });
        escopo.spawn(|| {
            salvar(AlteracaoProgresso::ModoSpoilers {
                modo: ModoSpoilers::Completo,
            })
        });
    });

    let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
    let progresso = banco.ler(JOGO).unwrap();
    assert_eq!(progresso.etapa_atual.as_deref(), Some(ETAPA));
    assert_eq!(progresso.modo_spoilers, ModoSpoilers::Completo);
}

#[test]
fn valida_identificadores_e_os_dados_dos_comandos() {
    let pasta = tempdir().unwrap();
    let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
    assert!(banco.ler("").unwrap_err().contains("identificador do jogo"));
    let alteracao = serde_json::from_value(json!({
        "tipo": "item_de_lista", "identificador": " ", "concluido": true
    }))
    .unwrap();
    assert!(banco
        .atualizar(JOGO, alteracao)
        .unwrap_err()
        .contains("identificador do item de lista"));
    assert!(serde_json::from_value::<AlteracaoProgresso>(json!({
        "tipo": "modo_spoilers", "modo": "desconhecido"
    }))
    .is_err());
    assert_eq!(banco.ler(JOGO).unwrap(), ProgressoDoJogo::default());
}
