use std::fs;

use casa_da_platina::{
    catalogo_local::CatalogoLocal,
    progresso_local::{AlteracaoProgresso, ModoSpoilers, ProgressoLocal},
};
use tempfile::tempdir;

const AMBAR: &str = include_str!("../../exemplos/pacotes/arquipelago-do-ambar.json");
const FAROL: &str = include_str!("../../exemplos/pacotes/farol-da-neblina.json");
const PACOTE: &str = "casa-da-platina-arquipelago-do-ambar";
const JOGO: &str = "arquipelago-do-ambar";

#[test]
fn mede_o_arquivo_do_catalogo_e_os_bytes_de_cada_versao_instalada() {
    let pasta = tempdir().unwrap();
    let caminho_do_catalogo = pasta.path().join("catalogo.sqlite");
    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    let vazio = catalogo.ler_armazenamento().unwrap();
    assert!(vazio.pacotes.is_empty());
    assert_eq!(
        vazio.tamanho_catalogo_bytes,
        fs::metadata(&caminho_do_catalogo).unwrap().len()
    );

    let com_marcador_utf8 = format!("\u{feff}{AMBAR}");
    catalogo.instalar(&com_marcador_utf8).unwrap();
    catalogo.instalar(FAROL).unwrap();
    let com_pacotes = catalogo.ler_armazenamento().unwrap();
    assert_eq!(com_pacotes.pacotes.len(), 2);
    assert_eq!(
        com_pacotes.pacotes[0].referencia.titulo,
        "Arquipélago do Âmbar"
    );
    assert_eq!(
        com_pacotes.pacotes[0].tamanho_bytes,
        com_marcador_utf8.len() as u64
    );
    assert_eq!(com_pacotes.pacotes[1].tamanho_bytes, FAROL.len() as u64);
    assert!(com_pacotes.tamanho_catalogo_bytes > vazio.tamanho_catalogo_bytes);

    let novo = format!(
        "{}{}",
        AMBAR.replace(r#""versao_pacote": "1.0.0""#, r#""versao_pacote": "1.1.0""#),
        " ".repeat(8192)
    );
    catalogo.atualizar(PACOTE, &novo).unwrap();
    drop(catalogo);

    let reaberto = CatalogoLocal::abrir(pasta.path()).unwrap();
    let atualizado = reaberto.ler_armazenamento().unwrap();
    assert_eq!(atualizado.pacotes[0].referencia.versao_pacote, "1.1.0");
    assert_eq!(atualizado.pacotes[0].tamanho_bytes, novo.len() as u64);
    assert_eq!(atualizado.pacotes[1].tamanho_bytes, FAROL.len() as u64);
    assert_eq!(
        atualizado.tamanho_catalogo_bytes,
        fs::metadata(&caminho_do_catalogo).unwrap().len()
    );
}

#[test]
fn libera_espaco_em_disco_e_recupera_o_progresso_ao_reinstalar() {
    let pasta = tempdir().unwrap();
    let caminho_do_catalogo = pasta.path().join("catalogo.sqlite");
    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    catalogo.instalar(AMBAR).unwrap();
    catalogo.instalar(FAROL).unwrap();
    let tamanho_antes = fs::metadata(&caminho_do_catalogo).unwrap().len();
    let progresso = ProgressoLocal::abrir(pasta.path()).unwrap();
    for alteracao in [
        AlteracaoProgresso::EtapaAtual {
            identificador: Some("atravessar-o-canal".into()),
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
        progresso.atualizar(JOGO, alteracao).unwrap();
    }
    let dados_antes = progresso.ler(JOGO).unwrap();

    assert!(catalogo.remover(PACOTE).unwrap().catalogo_compactado);
    assert!(fs::metadata(&caminho_do_catalogo).unwrap().len() < tamanho_antes);
    drop(catalogo);
    drop(progresso);

    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    let armazenamento = catalogo.ler_armazenamento().unwrap();
    assert_eq!(armazenamento.pacotes.len(), 1);
    assert_eq!(
        armazenamento.pacotes[0].referencia.titulo,
        "Farol da Neblina"
    );
    assert!(catalogo
        .ler_imagem_de_mapa(PACOTE, "rota-do-ambar", "ilha-da-enseada")
        .is_err());
    let progresso = ProgressoLocal::abrir(pasta.path()).unwrap();
    assert_eq!(progresso.ler(JOGO).unwrap(), dados_antes);

    let reinstalado = catalogo.instalar(AMBAR).unwrap();
    let dados = progresso.ler(JOGO).unwrap();
    assert_eq!(dados, dados_antes);
    let mapa = &reinstalado.mapas[0];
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
    assert_eq!(cais.itens, dados.itens_concluidos);
    assert_eq!(farol.conquistas, dados.conquistas_concluidas);
    assert!(catalogo
        .ler_imagem_de_mapa(PACOTE, &mapa.identificador, &regiao.identificador)
        .unwrap()
        .starts_with(b"\x89PNG\r\n\x1a\n"));
}
