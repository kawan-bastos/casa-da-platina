use casa_da_platina::{
    catalogo_local::CatalogoLocal,
    pacotes::{validar_pacote, TipoAlerta, TipoPreRequisito},
};
use serde_json::{json, Value};
use tempfile::tempdir;

const EXEMPLO: &str = include_str!("../../exemplos/pacotes/estacao-dos-ventos.json");
const EXEMPLO_ANTIGO: &str = include_str!("../../exemplos/pacotes/metro-da-aurora.json");
const GUIA_PUBLICADO: &str = include_str!("../../conteudo/the-witcher-3-remastered.json");

fn exemplo_editavel() -> Value {
    serde_json::from_str(EXEMPLO).unwrap()
}

#[test]
fn valida_a_secao_publicada_e_seu_vinculo_com_the_witcher_para_pc() {
    let pacote = validar_pacote(GUIA_PUBLICADO).unwrap();
    assert_eq!(
        pacote.jogo.id_aplicativo_steam.map(|id| id.get()),
        Some(292030)
    );
    assert_eq!(pacote.jogo.plataformas, ["PC (Windows)"]);
    let guia = pacote.guia.unwrap();
    assert_eq!(
        guia.etapas[0].listas,
        [guia.listas[0].identificador.clone()]
    );
    assert_eq!(guia.listas[0].itens.len(), 2);
}

#[test]
fn aceita_guia_ficticio_e_preserva_a_ordem_do_roteiro() {
    let pacote = validar_pacote(EXEMPLO).unwrap();
    let guia = pacote.guia.unwrap();
    let etapas: Vec<_> = guia
        .etapas
        .iter()
        .map(|etapa| etapa.identificador.as_str())
        .collect();
    assert_eq!(pacote.versao_esquema, 2);
    assert_eq!(
        etapas,
        [
            "preparar-a-travessia",
            "ler-os-registros",
            "calibrar-a-antena"
        ]
    );
    assert!(matches!(
        guia.etapas[0].alertas[0].tipo,
        TipoAlerta::Perdivel
    ));
    assert!(matches!(
        guia.etapas[0].alertas[1].tipo,
        TipoAlerta::PontoDeNaoRetorno
    ));
    assert_eq!(
        guia.etapas[0].alertas[0]
            .spoiler
            .as_ref()
            .unwrap()
            .revelar_na_etapa,
        etapas[1]
    );
    assert_eq!(
        guia.etapas[1].pre_requisitos[1].tipo,
        TipoPreRequisito::ItemDeLista
    );
    assert_eq!(
        guia.etapas[2].pre_requisitos[0].tipo,
        TipoPreRequisito::Conquista
    );
    assert_eq!(guia.conquistas[0].listas, ["registros-do-vale"]);
    assert_eq!(guia.listas[0].itens[0].identificador, "caderno-da-oficina");
    assert!(guia.conquistas[0].dlc.is_none());
    assert_eq!(guia.conquistas[1].dlc.as_deref(), Some("Eco da Serra"));
}

#[test]
fn instala_e_reabre_os_dois_esquemas_no_mesmo_catalogo() {
    let pasta = tempdir().unwrap();
    {
        let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
        catalogo.instalar(EXEMPLO_ANTIGO).unwrap();

        let invalido = EXEMPLO.replace(
            r#""conquistas": ["arquivo-completo"]"#,
            r#""conquistas": ["conquista-ausente"]"#,
        );
        assert!(catalogo
            .instalar(&invalido)
            .unwrap_err()
            .contains("conquista-ausente"));
        assert_eq!(catalogo.listar().unwrap().len(), 1);
        let mut exemplo_com_appid = exemplo_editavel();
        exemplo_com_appid["jogo"]["id_aplicativo_steam"] = json!(440);
        let instalado = catalogo.instalar(&exemplo_com_appid.to_string()).unwrap();
        assert!(instalado.guia.is_some());
        assert_eq!(instalado.jogo.id_aplicativo_steam.unwrap().get(), 440);
    }

    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    let pacotes = catalogo.listar().unwrap();
    assert_eq!(pacotes.len(), 2);
    assert_eq!(pacotes[0].guia.as_ref().unwrap().etapas.len(), 3);
    assert_eq!(pacotes[0].jogo.id_aplicativo_steam.unwrap().get(), 440);
    assert_eq!(pacotes[1].versao_esquema, 1);
    assert!(pacotes[1].guia.is_none());
    assert!(pacotes[1].jogo.id_aplicativo_steam.is_none());
}

#[test]
fn exige_guia_apenas_no_esquema_dois() {
    let mut exemplo = exemplo_editavel();
    exemplo["versao_esquema"] = json!(1);
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("exige a versão 2"));

    exemplo["versao_esquema"] = json!(2);
    exemplo.as_object_mut().unwrap().remove("guia");
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("campo guia como um objeto"));

    exemplo["guia"] = json!({"etapas": []});
    assert!(validar_pacote(&exemplo.to_string())
        .unwrap_err()
        .contains("pelo menos uma etapa"));
}

#[test]
fn rejeita_identificadores_invalidos_e_duplicados_no_guia() {
    for (campo, valor, mensagem) in [
        (
            "/guia/etapas/0/identificador",
            "duas--partes",
            "identificador de etapa",
        ),
        (
            "/guia/etapas/1/identificador",
            "preparar-a-travessia",
            "etapa repetido",
        ),
        (
            "/guia/conquistas/1/identificador",
            "arquivo-completo",
            "conquista repetido",
        ),
        (
            "/guia/listas/1/identificador",
            "registros-do-vale",
            "lista de verificação repetido",
        ),
        (
            "/guia/listas/1/itens/0/identificador",
            "caderno-da-oficina",
            "item de lista repetido",
        ),
        (
            "/guia/etapas/0/alertas/1/identificador",
            "caderno-perdivel",
            "alerta repetido",
        ),
    ] {
        let mut exemplo = exemplo_editavel();
        *exemplo.pointer_mut(campo).unwrap() = json!(valor);
        let erro = validar_pacote(&exemplo.to_string()).unwrap_err();
        assert!(erro.contains(mensagem), "{campo}: {erro}");
    }
}

#[test]
fn rejeita_referencias_ausentes_repetidas_ou_fora_da_ordem() {
    for (campo, valor, mensagem) in [
        (
            "/guia/etapas/0/conquistas",
            json!(["ausente"]),
            "Referência de conquista desconhecida",
        ),
        (
            "/guia/etapas/0/listas",
            json!(["ausente"]),
            "Referência de lista de verificação desconhecida",
        ),
        (
            "/guia/conquistas/0/listas",
            json!(["ausente"]),
            "Referência de lista de verificação desconhecida",
        ),
        (
            "/guia/conquistas/0/listas",
            json!(["registros-do-vale", "registros-do-vale"]),
            "Referência de lista de verificação repetida",
        ),
        (
            "/guia/etapas/1/pre_requisitos/0/identificador",
            json!("calibrar-a-antena"),
            "Pré-requisito de etapa anterior inválido",
        ),
        (
            "/guia/etapas/1/pre_requisitos/0/identificador",
            json!("ler-os-registros"),
            "Pré-requisito de etapa anterior inválido",
        ),
        (
            "/guia/etapas/1/pre_requisitos/1/identificador",
            json!("ausente"),
            "Pré-requisito de item de lista inválido",
        ),
        (
            "/guia/etapas/2/pre_requisitos/0/identificador",
            json!("ausente"),
            "Pré-requisito de conquista inválido",
        ),
        (
            "/guia/etapas/0/alertas/0/spoiler/revelar_na_etapa",
            json!("ausente"),
            "Etapa de revelação desconhecida",
        ),
    ] {
        let mut exemplo = exemplo_editavel();
        *exemplo.pointer_mut(campo).unwrap() = valor;
        let erro = validar_pacote(&exemplo.to_string()).unwrap_err();
        assert!(erro.contains(mensagem), "{campo}: {erro}");
    }
}

#[test]
fn exige_objetos_nos_registros_e_texto_publico_nos_alertas() {
    for (campo, valor, mensagem) in [
        ("/guia", json!([[], [], []]), "campo guia como um objeto"),
        (
            "/guia/listas/0/itens/0",
            json!(["item", "Texto", null]),
            "lista itens deve ser um objeto",
        ),
        (
            "/guia/etapas/1/pre_requisitos/0",
            json!(["etapa", "preparar-a-travessia"]),
            "lista pre_requisitos deve ser um objeto",
        ),
        (
            "/guia/etapas/1/spoiler",
            json!(["ler-os-registros", "Texto"]),
            "campo spoiler como um objeto",
        ),
        (
            "/guia/etapas/0/alertas/0/texto",
            json!(" "),
            "texto do alerta",
        ),
    ] {
        let mut exemplo = exemplo_editavel();
        *exemplo.pointer_mut(campo).unwrap() = valor;
        let erro = validar_pacote(&exemplo.to_string()).unwrap_err();
        assert!(erro.contains(mensagem), "{campo}: {erro}");
    }
}
