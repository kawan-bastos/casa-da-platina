use casa_da_platina::pacotes::{validar_pacote, TipoConteudo};
use serde_json::{json, Value};

const EXEMPLO: &str = include_str!("../../exemplos/pacotes/farol-da-neblina.json");

fn exemplo_editavel() -> Value {
    serde_json::from_str(EXEMPLO).unwrap()
}

#[test]
fn aceita_exemplo_ficticio_com_metadados_e_conteudos() {
    let pacote = validar_pacote(EXEMPLO).unwrap();

    assert_eq!(pacote.versao_esquema, 1);
    assert_eq!(pacote.manifesto.versao_pacote, "1.0.0");
    assert_eq!(pacote.manifesto.licenca.identificador, "GPL-3.0-only");
    assert_eq!(pacote.jogo.identificador, "farol-da-neblina");
    assert_eq!(pacote.jogo.plataformas, ["PC", "Nintendo Switch"]);
    assert_eq!(pacote.conteudos[0].tipo, TipoConteudo::Nota);
    assert_eq!(pacote.conteudos[1].tipo, TipoConteudo::Referencia);
    assert!(pacote.guia.is_none());
    assert!(pacote.jogo.id_aplicativo_steam.is_none());
    let serializado = serde_json::to_value(pacote).unwrap();
    assert!(serializado.get("guia").is_none());
    assert!(serializado["jogo"].get("id_aplicativo_steam").is_none());
}

#[test]
fn aceita_appid_opcional_nos_limites_do_esquema_de_catalogo() {
    for id in [1, u32::MAX] {
        let mut exemplo = exemplo_editavel();
        exemplo["jogo"]["id_aplicativo_steam"] = json!(id);
        let pacote = validar_pacote(&exemplo.to_string()).unwrap();

        assert_eq!(pacote.jogo.id_aplicativo_steam.unwrap().get(), id);
        let serializado = serde_json::to_value(pacote).unwrap();
        assert_eq!(serializado["jogo"]["id_aplicativo_steam"], json!(id));
    }
}

#[test]
fn rejeita_appids_fora_da_faixa_ou_do_formato_inteiro() {
    for valor in [
        json!(0),
        json!(-1),
        json!(u64::from(u32::MAX) + 1),
        json!(440.5),
        json!(440.0),
        json!("440"),
        json!(true),
        Value::Null,
    ] {
        let mut exemplo = exemplo_editavel();
        exemplo["jogo"]["id_aplicativo_steam"] = valor;
        let erro = validar_pacote(&exemplo.to_string()).unwrap_err();
        assert!(erro.contains("jogo.id_aplicativo_steam"), "{erro}");
    }
}

#[test]
fn aceita_marcador_utf8_e_catalogo_sem_conteudos() {
    assert!(validar_pacote(&format!("\u{feff}{EXEMPLO}")).is_ok());
    let mut exemplo = exemplo_editavel();
    exemplo["conteudos"] = json!([]);
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap()
        .conteudos
        .is_empty());
}

#[test]
fn rejeita_json_malformado_e_esquema_incompativel() {
    let erro = validar_pacote("{").unwrap_err();
    assert!(erro.contains("JSON inválido"));
    assert!(erro.contains("Linha"));

    let erro = validar_pacote(r#"{"versao_esquema":3}"#).unwrap_err();
    assert!(erro.contains("Versão de esquema 3 incompatível"));

    let erro = validar_pacote(r#"{"versao_esquema":"1"}"#).unwrap_err();
    assert!(erro.contains("número inteiro"));
}

#[test]
fn rejeita_campos_ausentes_desconhecidos_ou_repetidos() {
    let mut exemplo = exemplo_editavel();
    exemplo["jogo"].as_object_mut().unwrap().remove("titulo");
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("Estrutura"));

    exemplo["jogo"]["titulo"] = json!("Farol da Neblina");
    exemplo["jogo"]["campo_extra"] = json!("Campo desconhecido");
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("Estrutura"));

    let repetido = EXEMPLO.replacen(
        "\"versao_esquema\": 1,",
        "\"versao_esquema\": 1, \"versao_esquema\": 1,",
        1,
    );
    assert!(validar_pacote(&repetido).unwrap_err().contains("Estrutura"));
}

#[test]
fn rejeita_listas_em_campos_que_exigem_objetos() {
    assert!(validar_pacote("[1]").is_err());

    let mut exemplo = exemplo_editavel();
    exemplo["manifesto"]["fonte"] = json!(["Fonte", "Autoria", null]);
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("manifesto.fonte"));

    let mut exemplo = exemplo_editavel();
    exemplo["conteudos"][0] = json!(["origem", "nota", "Título", "Texto"]);
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("item 1"));
}

#[test]
fn rejeita_identificadores_invalidos_e_versao_invalida() {
    let mut exemplo = exemplo_editavel();
    exemplo["manifesto"]["identificador"] = json!("../outro-pacote");
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("identificador do pacote"));

    let mut exemplo = exemplo_editavel();
    exemplo["jogo"]["identificador"] = json!("farol--da-neblina");
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("identificador do jogo"));

    let mut exemplo = exemplo_editavel();
    exemplo["manifesto"]["versao_pacote"] = json!("1.01.0");
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("versão de pacote"));
}

#[test]
fn exige_origem_licenca_e_enderecos_web_validos() {
    let mut exemplo = exemplo_editavel();
    exemplo["manifesto"]["fonte"]["autoria"] = json!(" ");
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("autoria da fonte"));

    let mut exemplo = exemplo_editavel();
    exemplo["manifesto"]["licenca"]["identificador"] = json!("");
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("identificador da licença"));

    for endereco in ["file:///pacote.json", "https://usuario:senha@exemplo.org/"] {
        let mut exemplo = exemplo_editavel();
        exemplo["manifesto"]["fonte"]["endereco"] = json!(endereco);
        assert!(validar_pacote(&exemplo.to_string())
            .unwrap_err()
            .contains("endereço da fonte"));
    }
}

#[test]
fn rejeita_plataformas_ausentes_ou_repetidas_e_conteudos_invalidos() {
    let mut exemplo = exemplo_editavel();
    exemplo["jogo"]["plataformas"] = json!([]);
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("pelo menos uma plataforma"));

    exemplo["jogo"]["plataformas"] = json!(["PC", " pc "]);
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("Plataforma repetida"));

    let mut exemplo = exemplo_editavel();
    exemplo["conteudos"][1]["identificador"] = exemplo["conteudos"][0]["identificador"].clone();
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("Identificador de conteúdo repetido"));

    let mut exemplo = exemplo_editavel();
    exemplo["conteudos"][0]["tipo"] = json!("desconhecido");
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("Estrutura"));
}
