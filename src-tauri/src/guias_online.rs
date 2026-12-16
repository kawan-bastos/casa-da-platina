use std::{io::Read, time::Duration};

use reqwest::{blocking::Client, redirect::Policy};
use serde_json::Value;

const BASE: &str = "https://kawan-bastos.github.io/casa-da-platina";
const LIMITE_CATALOGO: u64 = 4 * 1024 * 1024;
const LIMITE_PACOTE: u64 = 1024 * 1024;
const LIMITE_MAPA: u64 = 4 * 1024 * 1024;
const INDISPONIVEL: &str = "O conteúdo oficial está indisponível.";
const INVALIDO: &str = "O conteúdo oficial é inválido.";

fn identificador_valido(id: &str) -> bool {
    id.len() <= 100
        && id.split('-').all(|parte| {
            !parte.is_empty()
                && parte
                    .bytes()
                    .all(|byte| byte.is_ascii_lowercase() || byte.is_ascii_digit())
        })
}

fn versao_valida(versao: &str) -> bool {
    let partes: Vec<_> = versao.split('.').collect();
    partes.len() == 3
        && partes.iter().all(|parte| {
            !parte.is_empty()
                && parte.len() <= 6
                && (parte.len() == 1 || !parte.starts_with('0'))
                && parte.bytes().all(|byte| byte.is_ascii_digit())
        })
}

async fn baixar(rota: String, limite: u64) -> Result<Value, &'static str> {
    tauri::async_runtime::spawn_blocking(move || {
        let resposta = Client::builder()
            .connect_timeout(Duration::from_secs(3))
            .timeout(Duration::from_secs(10))
            .redirect(Policy::none())
            .build()
            .map_err(|_| INDISPONIVEL)?
            .get(format!("{BASE}/{rota}"))
            .send()
            .map_err(|_| INDISPONIVEL)?;
        if !resposta.status().is_success() {
            return Err(INDISPONIVEL);
        }
        let mut dados = Vec::new();
        resposta
            .take(limite + 1)
            .read_to_end(&mut dados)
            .map_err(|_| INDISPONIVEL)?;
        if dados.len() as u64 > limite {
            return Err(INVALIDO);
        }
        serde_json::from_slice(&dados).map_err(|_| INVALIDO)
    })
    .await
    .map_err(|_| INDISPONIVEL)?
}

#[tauri::command]
pub(crate) async fn baixar_catalogo_dos_guias() -> Result<Value, &'static str> {
    baixar("catalogo.json".into(), LIMITE_CATALOGO).await
}

async fn baixar_pacote(pasta: &str, id: &str, versao: &str, limite: u64) -> Result<Value, &'static str> {
    if !identificador_valido(id) || !versao_valida(versao) {
        return Err(INVALIDO);
    }
    baixar(format!("{pasta}/{id}/{versao}.json"), limite).await
}

#[tauri::command]
pub(crate) async fn baixar_guia_oficial(id: String, versao: String) -> Result<Value, &'static str> {
    baixar_pacote("guias", &id, &versao, LIMITE_PACOTE).await
}

#[tauri::command]
pub(crate) async fn baixar_mapa_oficial(id: String, versao: String) -> Result<Value, &'static str> {
    baixar_pacote("mapas", &id, &versao, LIMITE_MAPA).await
}
