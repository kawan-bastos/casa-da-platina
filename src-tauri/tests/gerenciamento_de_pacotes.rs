use std::{sync::Barrier, thread};

use casa_da_platina::catalogo_local::CatalogoLocal;
use tempfile::tempdir;

const EXEMPLO: &str = include_str!("../../exemplos/pacotes/farol-da-neblina.json");
const SEGUNDO_EXEMPLO: &str = include_str!("../../exemplos/pacotes/metro-da-aurora.json");
const IDENTIFICADOR: &str = "casa-da-platina-farol-da-neblina";

#[test]
fn instala_e_recupera_os_dados_ao_reabrir_o_catalogo() {
    let pasta = tempdir().unwrap();
    {
        let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
        assert!(catalogo.listar().unwrap().is_empty());
        let pacote = catalogo.instalar(EXEMPLO).unwrap();
        assert_eq!(pacote.manifesto.identificador, IDENTIFICADOR);
    }

    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    let pacotes = catalogo.listar().unwrap();
    assert_eq!(pacotes.len(), 1);
    assert_eq!(pacotes[0].jogo.titulo, "Farol da Neblina");
    assert_eq!(pacotes[0].manifesto.versao_pacote, "1.0.0");
    assert_eq!(pacotes[0].conteudos.len(), 2);
}

#[test]
fn importacao_invalida_preserva_o_jogo_ja_instalado() {
    let pasta = tempdir().unwrap();
    {
        let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
        catalogo.instalar(EXEMPLO).unwrap();

        let pacote_invalido = EXEMPLO.replace("GPL-3.0-only", "");
        let erro = catalogo.instalar(&pacote_invalido).unwrap_err();
        assert!(erro.contains("identificador da licença"), "{erro}");

        let erro = catalogo.instalar("{").unwrap_err();
        assert!(erro.contains("JSON inválido"), "{erro}");
    }

    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    let pacotes = catalogo.listar().unwrap();
    assert_eq!(pacotes.len(), 1);
    assert_eq!(pacotes[0].manifesto.licenca.identificador, "GPL-3.0-only");
}

#[test]
fn bloqueia_colisoes_de_identificador_sem_substituir_os_dados() {
    let pasta = tempdir().unwrap();
    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    catalogo.instalar(EXEMPLO).unwrap();

    let outra_versao = EXEMPLO.replace("1.0.0", "1.1.0");
    let outro_pacote = EXEMPLO.replace(IDENTIFICADOR, "outro-pacote-para-o-farol");
    let outro_jogo = EXEMPLO.replace("\"farol-da-neblina\"", "\"outro-jogo\"");
    for duplicado in [EXEMPLO, &outra_versao, &outro_pacote, &outro_jogo] {
        let erro = catalogo.instalar(duplicado).unwrap_err();
        assert!(erro.starts_with("Já existe um pacote"), "{erro}");
    }

    let pacotes = catalogo.listar().unwrap();
    assert_eq!(pacotes.len(), 1);
    assert_eq!(pacotes[0].manifesto.identificador, IDENTIFICADOR);
    assert_eq!(pacotes[0].manifesto.versao_pacote, "1.0.0");
    assert_eq!(pacotes[0].jogo.identificador, "farol-da-neblina");
}

#[test]
fn aceita_apenas_uma_das_instalacoes_simultaneas_do_mesmo_pacote() {
    let pasta = tempdir().unwrap();
    let barreira = Barrier::new(2);
    let instalar = || {
        barreira.wait();
        let catalogo = CatalogoLocal::abrir(pasta.path())?;
        catalogo.instalar(EXEMPLO)
    };
    let resultados = thread::scope(|escopo| {
        let primeira = escopo.spawn(instalar);
        let segunda = escopo.spawn(instalar);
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
    assert!(erro.starts_with("Já existe um pacote"), "{erro}");
    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    assert_eq!(catalogo.listar().unwrap().len(), 1);
}

#[test]
fn instala_os_dois_exemplos_e_persiste_a_remocao_de_apenas_um() {
    let pasta = tempdir().unwrap();
    {
        let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
        catalogo.instalar(EXEMPLO).unwrap();
        let segundo_pacote = catalogo.instalar(SEGUNDO_EXEMPLO).unwrap();
        assert_eq!(catalogo.listar().unwrap().len(), 2);
        assert_eq!(segundo_pacote.jogo.plataformas, ["PlayStation 5"]);
        catalogo.remover(IDENTIFICADOR).unwrap();
    }

    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    let pacotes = catalogo.listar().unwrap();
    assert_eq!(pacotes.len(), 1);
    assert_eq!(pacotes[0].jogo.identificador, "metro-da-aurora");
    assert_eq!(pacotes[0].jogo.titulo, "Metrô da Aurora");
    assert!(pacotes[0].conteudos.is_empty());
    let erro = catalogo.remover(IDENTIFICADOR).unwrap_err();
    assert!(erro.contains("não está instalado"), "{erro}");
}

#[test]
fn aplica_o_limite_de_tamanho_antes_de_salvar() {
    let pasta = tempdir().unwrap();
    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    let pacote_no_limite = format!("{EXEMPLO}{}", " ".repeat(1024 * 1024 - EXEMPLO.len()));
    let pacote_acima_do_limite = format!("{pacote_no_limite} ");

    let erro = catalogo.instalar(&pacote_acima_do_limite).unwrap_err();
    assert!(erro.contains("1 MiB"), "{erro}");
    assert!(catalogo.listar().unwrap().is_empty());
    assert!(catalogo.instalar(&pacote_no_limite).is_ok());
}
