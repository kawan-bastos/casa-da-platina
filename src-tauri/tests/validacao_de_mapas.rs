use base64::{engine::general_purpose::STANDARD, Engine};
use casa_da_platina::{catalogo_local::CatalogoLocal, pacotes::validar_pacote};
use rusqlite::Connection;
use serde_json::{json, Value};
use tempfile::tempdir;

const EXEMPLO: &str = include_str!("../../exemplos/pacotes/arquipelago-do-ambar.json");
const EXEMPLO_CATALOGO: &str = include_str!("../../exemplos/pacotes/farol-da-neblina.json");
const EXEMPLO_GUIA: &str = include_str!("../../exemplos/pacotes/estacao-dos-ventos.json");
const PACOTE_DO_AMBAR: &str = "casa-da-platina-arquipelago-do-ambar";
const MAPA_DO_AMBAR: &str = "rota-do-ambar";

fn exemplo_editavel() -> Value {
    serde_json::from_str(EXEMPLO).unwrap()
}

fn conferir_rejeicao(campo: &str, valor: Value, mensagem: &str) {
    let mut exemplo = exemplo_editavel();
    *exemplo.pointer_mut(campo).unwrap() = valor;
    let erro = validar_pacote(&exemplo.to_string()).unwrap_err();
    assert!(erro.contains(mensagem), "{campo}: {erro}");
}

#[test]
fn instala_o_exemplo_e_recupera_os_tres_esquemas_ao_reabrir_o_catalogo() {
    let pasta = tempdir().unwrap();
    {
        let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
        catalogo.instalar(EXEMPLO_CATALOGO).unwrap();
        catalogo.instalar(EXEMPLO_GUIA).unwrap();
        let pacote = catalogo.instalar(EXEMPLO).unwrap();
        assert_eq!(pacote.versao_esquema, 3);
    }

    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    let pacotes = catalogo.listar().unwrap();
    assert_eq!(pacotes.len(), 3);
    assert!(pacotes
        .iter()
        .filter(|pacote| pacote.versao_esquema != 3)
        .all(|pacote| pacote.mapas.is_empty()));
    let pacote = pacotes
        .iter()
        .find(|pacote| pacote.versao_esquema == 3)
        .unwrap();
    let mapa = &pacote.mapas[0];
    assert_eq!(mapa.identificador, "rota-do-ambar");
    assert_eq!(mapa.camadas.len(), 3);
    assert_eq!(mapa.regioes.len(), 2);
    assert_eq!(mapa.regioes[0].marcadores[0].itens, ["diario-da-rota"]);
    assert_eq!(mapa.regioes[0].marcadores[1].conquistas, ["luz-da-enseada"]);
    assert_eq!(mapa.regioes[0].marcadores[2].x, 470.5);

    let serializado = serde_json::to_value(pacote).unwrap();
    assert!(serializado.get("arquivos_de_mapa").is_none());
    assert_eq!(
        serializado["mapas"][0]["regioes"][0]["imagem"],
        "mapas/ilha-da-enseada.png"
    );
}

#[test]
fn recupera_apenas_a_imagem_da_regiao_solicitada_ao_reabrir_o_catalogo() {
    let pasta = tempdir().unwrap();
    CatalogoLocal::abrir(pasta.path())
        .unwrap()
        .instalar(EXEMPLO)
        .unwrap();
    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    let exemplo = exemplo_editavel();

    for (indice, regiao) in ["ilha-da-enseada", "ilha-do-pontal"]
        .into_iter()
        .enumerate()
    {
        let imagem = catalogo
            .ler_imagem_de_mapa(PACOTE_DO_AMBAR, MAPA_DO_AMBAR, regiao)
            .unwrap();
        let esperada = exemplo["arquivos_de_mapa"][indice]["conteudo_base64"]
            .as_str()
            .unwrap();
        assert_eq!(imagem, STANDARD.decode(esperada).unwrap());
    }
    assert!(catalogo
        .ler_imagem_de_mapa(PACOTE_DO_AMBAR, MAPA_DO_AMBAR, "mapas/ilha-da-enseada.png")
        .is_err());
    assert!(catalogo
        .ler_imagem_de_mapa("pacote-ausente", MAPA_DO_AMBAR, "ilha-da-enseada")
        .is_err());
}

#[test]
fn imagem_indisponivel_nao_impede_a_leitura_do_mapa_nem_da_outra_regiao() {
    let pasta = tempdir().unwrap();
    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    catalogo.instalar(EXEMPLO).unwrap();

    let conexao = Connection::open(pasta.path().join("catalogo.sqlite")).unwrap();
    let mut exemplo = exemplo_editavel();
    exemplo["arquivos_de_mapa"][0]["conteudo_base64"] = json!("&");
    conexao
        .execute(
            "UPDATE pacotes SET arquivo_json = ?1",
            [exemplo.to_string()],
        )
        .unwrap();

    let mapas = catalogo.listar().unwrap().pop().unwrap().mapas;
    assert_eq!(mapas[0].regioes[0].marcadores.len(), 3);
    let erro = catalogo
        .ler_imagem_de_mapa(PACOTE_DO_AMBAR, MAPA_DO_AMBAR, "ilha-da-enseada")
        .unwrap_err();
    assert!(erro.contains("codificada em Base64"), "{erro}");
    assert!(catalogo
        .ler_imagem_de_mapa(PACOTE_DO_AMBAR, MAPA_DO_AMBAR, "ilha-do-pontal")
        .is_ok());
}

#[test]
fn exige_mapas_no_esquema_tres_e_aceita_guia_ausente_quando_nao_ha_vinculos() {
    conferir_rejeicao("/mapas", json!([]), "pelo menos um mapa");
    for esquema in [1, 2] {
        let mut exemplo = exemplo_editavel();
        exemplo["versao_esquema"] = json!(esquema);
        exemplo.as_object_mut().unwrap().remove("guia");
        let erro = validar_pacote(&exemplo.to_string()).unwrap_err();
        assert!(erro.contains("exigem a versão 3 do esquema"), "{erro}");
    }

    let mut exemplo = exemplo_editavel();
    exemplo.as_object_mut().unwrap().remove("guia");
    let erro = validar_pacote(&exemplo.to_string()).unwrap_err();
    assert!(erro.contains("item de lista desconhecida"), "{erro}");

    for regiao in exemplo["mapas"][0]["regioes"].as_array_mut().unwrap() {
        for marcador in regiao["marcadores"].as_array_mut().unwrap() {
            let marcador = marcador.as_object_mut().unwrap();
            for campo in ["conquistas", "itens", "spoiler"] {
                marcador.remove(campo);
            }
        }
    }
    let pacote = validar_pacote(&exemplo.to_string()).unwrap();
    assert!(pacote.guia.is_none());
}

#[test]
fn valida_coordenadas_cartesianas_incluindo_as_bordas() {
    for (eixo, valor) in [
        ("x", json!(-0.1)),
        ("x", json!(960.1)),
        ("y", json!(-1)),
        ("y", json!(601)),
    ] {
        conferir_rejeicao(
            &format!("/mapas/0/regioes/0/marcadores/0/{eixo}"),
            valor,
            "fora dos limites",
        );
    }
    conferir_rejeicao(
        "/mapas/0/regioes/0/marcadores/0/x",
        json!("310"),
        "Estrutura",
    );
    let fora_da_faixa = EXEMPLO.replace("\"x\": 310,", "\"x\": 1e309,");
    assert!(validar_pacote(&fora_da_faixa).is_err());

    let mut exemplo = exemplo_editavel();
    for (x, y) in [(0, 0), (960, 600)] {
        let marcador = &mut exemplo["mapas"][0]["regioes"][0]["marcadores"][0];
        marcador["x"] = json!(x);
        marcador["y"] = json!(y);
        assert!(validar_pacote(&exemplo.to_string()).is_ok());
    }
}

#[test]
fn rejeita_identificadores_repetidos_e_referencias_internas_invalidas() {
    for (campo, valor, mensagem) in [
        (
            "/mapas/0/identificador",
            json!("Rota Âmbar"),
            "identificador de mapa",
        ),
        (
            "/mapas/0/regioes/1/identificador",
            json!("ilha-da-enseada"),
            "região repetido",
        ),
        (
            "/mapas/0/camadas/1/identificador",
            json!("navegacao"),
            "camada repetido",
        ),
        (
            "/mapas/0/regioes/1/marcadores/0/identificador",
            json!("cais-da-enseada"),
            "marcador repetido",
        ),
        (
            "/mapas/0/regioes/0/marcadores/0/camada",
            json!("ausente"),
            "camada desconhecida",
        ),
        (
            "/mapas/0/regioes/0/marcadores/0/itens",
            json!(["ausente"]),
            "item de lista desconhecida",
        ),
        (
            "/mapas/0/regioes/0/marcadores/0/itens",
            json!(["diario-da-rota", "diario-da-rota"]),
            "item de lista repetida",
        ),
        (
            "/mapas/0/regioes/0/marcadores/1/conquistas",
            json!(["ausente"]),
            "conquista desconhecida",
        ),
        (
            "/mapas/0/regioes/1/marcadores/1/spoiler/revelar_na_etapa",
            json!("ausente"),
            "Etapa de revelação desconhecida",
        ),
        (
            "/mapas/0/regioes/1/marcadores/1/spoiler",
            json!(["atravessar-o-canal", "Texto"]),
            "spoiler como um objeto",
        ),
        (
            "/mapas/0/regioes/0",
            json!(["regiao", "Título", "mapas/ilha-da-enseada.png", 960, 600]),
            "lista regioes deve ser um objeto",
        ),
    ] {
        conferir_rejeicao(campo, valor, mensagem);
    }
}

#[test]
fn restringe_caminhos_a_imagens_png_registradas_no_pacote() {
    for caminho in [
        "../ilha.png",
        "mapas/../ilha.png",
        "C:/mapas/ilha.png",
        "mapas\\ilha.png",
        "https://exemplo.org/mapas/ilha.png",
        "mapas/%2eilha.png",
        "mapas/ilha.svg",
        "mapas/ilha.png:outro",
    ] {
        for campo in ["/mapas/0/regioes/0/imagem", "/arquivos_de_mapa/0/caminho"] {
            conferir_rejeicao(campo, json!(caminho), "Caminho de imagem inválido");
        }
    }
    conferir_rejeicao(
        "/mapas/0/regioes/0/imagem",
        json!("mapas/ausente.png"),
        "não encontrada nos arquivos do pacote",
    );
    conferir_rejeicao(
        "/arquivos_de_mapa/1/caminho",
        json!("mapas/ilha-da-enseada.png"),
        "Caminho de imagem repetido",
    );
}

#[test]
fn rejeita_imagens_invalidas_e_dimensoes_incorretas() {
    let campo = "/arquivos_de_mapa/0/conteudo_base64";
    conferir_rejeicao(campo, json!("&"), "codificada em Base64");
    conferir_rejeicao(
        campo,
        json!(STANDARD.encode(b"<svg/>")),
        "PNG estático válido",
    );
    let exemplo = exemplo_editavel();
    let mut bytes = STANDARD
        .decode(exemplo.pointer(campo).unwrap().as_str().unwrap())
        .unwrap();
    bytes.truncate(bytes.len() - 12);
    conferir_rejeicao(campo, json!(STANDARD.encode(bytes)), "PNG estático válido");
    conferir_rejeicao(
        "/mapas/0/regioes/0/largura",
        json!(959),
        "devem corresponder à imagem",
    );

    let mut bytes = Vec::new();
    let mut codificador = png::Encoder::new(&mut bytes, 4097, 1);
    codificador.set_color(png::ColorType::Grayscale);
    codificador
        .write_header()
        .unwrap()
        .write_image_data(&[0; 4097])
        .unwrap();
    conferir_rejeicao(
        campo,
        json!(STANDARD.encode(bytes)),
        "no máximo 4096 pixels por lado",
    );
}
