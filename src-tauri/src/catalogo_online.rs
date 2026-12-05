use std::{io::Read, time::Duration};

use reqwest::{blocking::Client, header::CONTENT_TYPE, redirect, retry};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use tauri::ipc::Response;
use url::{Host, Url};

const SERVICO_LOCAL: &str = "http://127.0.0.1:47831";
const LIMITE_DE_RESPOSTA: u64 = 512 * 1024;

#[derive(Deserialize, Serialize)]
pub(crate) struct JogoOnline {
    identificador: u32,
    titulo: String,
    edicao: Option<String>,
    plataformas: Vec<String>,
    id_capa: Option<String>,
    id_arte: Option<String>,
    #[serde(default)]
    ids_capturas: Vec<String>,
    id_aplicativo_steam: Option<u32>,
    slug: Option<String>,
}

#[derive(Deserialize, Serialize)]
pub(crate) struct PaginaDoCatalogo {
    jogos: Vec<JogoOnline>,
    proxima_pagina: Option<u32>,
}

#[derive(Deserialize)]
struct ErroDoServico {
    codigo: String,
}

fn endereco_do_catalogo() -> Result<Url, &'static str> {
    let configurado = option_env!("CASA_DA_PLATINA_CATALOGO_URL");
    let padrao = if cfg!(debug_assertions) {
        Some(SERVICO_LOCAL)
    } else {
        None
    };
    let endereco = configurado.or(padrao).ok_or("servico_nao_configurado")?;
    let endereco = Url::parse(endereco.trim()).map_err(|_| "servico_indisponivel")?;
    let loopback = matches!(endereco.host(), Some(Host::Ipv4(ip)) if ip.is_loopback());
    if !endereco.has_host()
        || !(endereco.scheme() == "https" || (endereco.scheme() == "http" && loopback))
        || !endereco.username().is_empty()
        || endereco.password().is_some()
        || endereco.path() != "/"
        || endereco.query().is_some()
        || endereco.fragment().is_some()
    {
        return Err("servico_indisponivel");
    }
    Ok(endereco)
}

fn consultar(rota: &str, corpo: Value, formato: &str) -> Result<Vec<u8>, &'static str> {
    let endereco = endereco_do_catalogo()?
        .join(rota)
        .map_err(|_| "servico_indisponivel")?;
    let cliente = Client::builder()
        .timeout(Duration::from_secs(14))
        .connect_timeout(Duration::from_secs(2))
        .no_proxy()
        .redirect(redirect::Policy::none())
        .retry(retry::never())
        .build()
        .map_err(|_| "servico_indisponivel")?;
    let resposta = cliente.post(endereco).json(&corpo).send().map_err(|erro| {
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
pub(crate) async fn listar_jogos_online(
    termo: String,
    plataforma: Option<u32>,
    pagina: u32,
) -> Result<PaginaDoCatalogo, &'static str> {
    let termo = termo.trim();
    if termo.encode_utf16().count() > 120 || pagina > 100 {
        return Err("busca_invalida");
    }
    let resultado: PaginaDoCatalogo = consultar_dados(
        "/v1/catalogo",
        json!({ "termo": termo, "plataforma": plataforma, "pagina": pagina }),
    )
    .await?;
    if resultado
        .proxima_pagina
        .is_some_and(|proxima| proxima != pagina + 1 || proxima > 100)
    {
        return Err("resposta_invalida");
    }
    Ok(resultado)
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

#[derive(Deserialize)]
#[serde(rename_all = "snake_case")]
pub(crate) enum VarianteDeImagem {
    Padrao,
    Economico,
}

#[tauri::command]
pub(crate) async fn ler_capa_online(
    identificador: String,
    panoramica: Option<bool>,
    variante: Option<VarianteDeImagem>,
) -> Result<Response, &'static str> {
    if identificador.is_empty()
        || identificador.len() > 40
        || !identificador
            .bytes()
            .all(|letra| letra.is_ascii_lowercase() || letra.is_ascii_digit())
    {
        return Err("capa_indisponivel");
    }
    let rota = if panoramica.unwrap_or(false) {
        "/v1/arte"
    } else {
        "/v1/capa"
    };
    let corpo = match variante {
        Some(VarianteDeImagem::Economico) => {
            json!({ "identificador": identificador, "variante": "economico" })
        }
        _ => json!({ "identificador": identificador }),
    };
    let dados = tauri::async_runtime::spawn_blocking(move || consultar(rota, corpo, "image/jpeg"))
        .await
        .map_err(|_| "servico_indisponivel")??;
    if !dados.starts_with(&[0xff, 0xd8, 0xff]) {
        return Err("resposta_invalida");
    }
    Ok(Response::new(dados))
}
