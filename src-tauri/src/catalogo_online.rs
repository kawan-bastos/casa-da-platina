use std::{io::Read, time::Duration};

use reqwest::{blocking::Client, header::CONTENT_TYPE, redirect, retry};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use tauri::ipc::Response;

const SERVICO_LOCAL: &str = "http://127.0.0.1:47831";
const LIMITE_DE_RESPOSTA: u64 = 512 * 1024;

#[derive(Deserialize, Serialize)]
pub(crate) struct JogoOnline {
    identificador: u32,
    titulo: String,
    edicao: Option<String>,
    plataformas: Vec<String>,
    id_capa: Option<String>,
    id_aplicativo_steam: Option<u32>,
}

#[derive(Deserialize)]
struct ErroDoServico {
    codigo: String,
}

fn consultar(rota: &str, corpo: Value, formato: &str) -> Result<Vec<u8>, &'static str> {
    let cliente = Client::builder()
        .timeout(Duration::from_secs(14))
        .connect_timeout(Duration::from_secs(2))
        .no_proxy()
        .redirect(redirect::Policy::none())
        .retry(retry::never())
        .build()
        .map_err(|_| "servico_indisponivel")?;
    let resposta = cliente
        .post(format!("{SERVICO_LOCAL}{rota}"))
        .json(&corpo)
        .send()
        .map_err(|erro| {
            if erro.is_connect() {
                "servico_local_inativo"
            } else {
                "servico_indisponivel"
            }
        })?;

    let estado = resposta.status();
    let formato_esperado = if estado.is_success() {
        formato
    } else {
        "application/json"
    };
    let formato_recebido = resposta
        .headers()
        .get(CONTENT_TYPE)
        .and_then(|cabecalho| cabecalho.to_str().ok())
        .and_then(|cabecalho| cabecalho.split(';').next());
    if formato_recebido != Some(formato_esperado) {
        return Err("resposta_invalida");
    }
    let mut dados = Vec::new();
    resposta
        .take(LIMITE_DE_RESPOSTA + 1)
        .read_to_end(&mut dados)
        .map_err(|_| "servico_indisponivel")?;
    if dados.len() as u64 > LIMITE_DE_RESPOSTA {
        return Err("resposta_invalida");
    }
    if estado.is_success() {
        return Ok(dados);
    }
    let erro: ErroDoServico = serde_json::from_slice(&dados).map_err(|_| "resposta_invalida")?;
    Err(match erro.codigo.as_str() {
        "busca_invalida" => "busca_invalida",
        "jogo_nao_encontrado" => "jogo_nao_encontrado",
        "credencial_indisponivel" => "credencial_indisponivel",
        "limite_requisicoes" => "limite_requisicoes",
        "resposta_invalida" => "resposta_invalida",
        _ => "servico_indisponivel",
    })
}

async fn consultar_dados<Saida>(rota: &'static str, corpo: Value) -> Result<Saida, &'static str>
where
    Saida: serde::de::DeserializeOwned + Send + 'static,
{
    tauri::async_runtime::spawn_blocking(move || {
        let dados = consultar(rota, corpo, "application/json")?;
        serde_json::from_slice(&dados).map_err(|_| "resposta_invalida")
    })
    .await
    .map_err(|_| "servico_indisponivel")?
}

#[tauri::command]
pub(crate) async fn buscar_jogos_online(termo: String) -> Result<Vec<JogoOnline>, &'static str> {
    let termo = termo.trim();
    if termo.chars().count() < 2 || termo.encode_utf16().count() > 120 {
        return Err("busca_invalida");
    }
    consultar_dados("/v1/busca", json!({ "termo": termo })).await
}

#[tauri::command]
pub(crate) async fn ler_jogo_online(identificador: u32) -> Result<JogoOnline, &'static str> {
    if identificador == 0 {
        return Err("jogo_nao_encontrado");
    }
    let jogo: JogoOnline =
        consultar_dados("/v1/jogo", json!({ "identificador": identificador })).await?;
    if jogo.identificador != identificador {
        return Err("resposta_invalida");
    }
    Ok(jogo)
}

#[tauri::command]
pub(crate) async fn ler_capa_online(identificador: String) -> Result<Response, &'static str> {
    if identificador.is_empty()
        || identificador.len() > 40
        || !identificador
            .bytes()
            .all(|letra| letra.is_ascii_lowercase() || letra.is_ascii_digit())
    {
        return Err("capa_indisponivel");
    }
    let dados = tauri::async_runtime::spawn_blocking(move || {
        consultar(
            "/v1/capa",
            json!({ "identificador": identificador }),
            "image/jpeg",
        )
    })
    .await
    .map_err(|_| "servico_indisponivel")??;
    if !dados.starts_with(&[0xff, 0xd8, 0xff]) {
        return Err("resposta_invalida");
    }
    Ok(Response::new(dados))
}
