#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::path::Path;

use casa_da_platina::{
    catalogo_local::CatalogoLocal,
    pacotes::Pacote,
    progresso_local::{AlteracaoProgresso, ProgressoDoJogo, ProgressoLocal},
};
use tauri::{AppHandle, Manager};

async fn executar_com_dados_locais<Saida, Operacao>(
    aplicativo: AppHandle,
    erro_execucao: &'static str,
    operacao: Operacao,
) -> Result<Saida, String>
where
    Saida: Send + 'static,
    Operacao: FnOnce(&Path) -> Result<Saida, String> + Send + 'static,
{
    let pasta_dados = aplicativo
        .path()
        .app_local_data_dir()
        .map_err(|_| "Não foi possível localizar a pasta de dados do aplicativo.")?;

    tauri::async_runtime::spawn_blocking(move || operacao(&pasta_dados))
        .await
        .map_err(|_| erro_execucao)?
}

async fn executar_no_catalogo<Saida, Operacao>(
    aplicativo: AppHandle,
    operacao: Operacao,
) -> Result<Saida, String>
where
    Saida: Send + 'static,
    Operacao: FnOnce(&CatalogoLocal) -> Result<Saida, String> + Send + 'static,
{
    executar_com_dados_locais(
        aplicativo,
        "Não foi possível concluir a operação no catálogo.",
        move |pasta_dados| operacao(&CatalogoLocal::abrir(pasta_dados)?),
    )
    .await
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

#[tauri::command]
async fn ler_progresso(
    aplicativo: AppHandle,
    identificador_jogo: String,
) -> Result<ProgressoDoJogo, String> {
    executar_com_dados_locais(
        aplicativo,
        "Não foi possível concluir a leitura do progresso.",
        move |pasta_dados| ProgressoLocal::abrir(pasta_dados)?.ler(&identificador_jogo),
    )
    .await
}

#[tauri::command]
async fn atualizar_progresso(
    aplicativo: AppHandle,
    identificador_jogo: String,
    alteracao: AlteracaoProgresso,
) -> Result<(), String> {
    executar_com_dados_locais(
        aplicativo,
        "Não foi possível concluir a gravação do progresso.",
        move |pasta_dados| {
            ProgressoLocal::abrir(pasta_dados)?.atualizar(&identificador_jogo, alteracao)
        },
    )
    .await
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            listar_pacotes,
            instalar_pacote,
            remover_pacote,
            ler_progresso,
            atualizar_progresso
        ])
        .run(tauri::generate_context!())
        .expect("Não foi possível iniciar o aplicativo Casa da Platina.");
}
