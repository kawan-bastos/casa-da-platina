#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use casa_da_platina::{catalogo_local::CatalogoLocal, pacotes::Pacote};
use tauri::{AppHandle, Manager};

async fn executar_no_catalogo<Saida, Operacao>(
    aplicativo: AppHandle,
    operacao: Operacao,
) -> Result<Saida, String>
where
    Saida: Send + 'static,
    Operacao: FnOnce(&CatalogoLocal) -> Result<Saida, String> + Send + 'static,
{
    let pasta_dados = aplicativo
        .path()
        .app_local_data_dir()
        .map_err(|_| "Não foi possível localizar a pasta de dados do aplicativo.")?;

    tauri::async_runtime::spawn_blocking(move || {
        let catalogo = CatalogoLocal::abrir(&pasta_dados)?;
        operacao(&catalogo)
    })
    .await
    .map_err(|_| "Não foi possível concluir a operação no catálogo.")?
}

#[tauri::command]
async fn listar_pacotes(aplicativo: AppHandle) -> Result<Vec<Pacote>, String> {
    executar_no_catalogo(aplicativo, CatalogoLocal::listar).await
}

#[tauri::command]
async fn instalar_pacote(aplicativo: AppHandle, arquivo: String) -> Result<Pacote, String> {
    executar_no_catalogo(aplicativo, move |catalogo| catalogo.instalar(&arquivo)).await
}

#[tauri::command]
async fn remover_pacote(aplicativo: AppHandle, identificador: String) -> Result<(), String> {
    executar_no_catalogo(aplicativo, move |catalogo| catalogo.remover(&identificador)).await
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            listar_pacotes,
            instalar_pacote,
            remover_pacote
        ])
        .run(tauri::generate_context!())
        .expect("Não foi possível iniciar o aplicativo Casa da Platina.");
}
