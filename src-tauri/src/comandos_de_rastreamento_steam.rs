use std::{path::Path, sync::Mutex, thread, time::Duration};

use casa_da_platina::rastreamento_steam::{EstadoDoRastreamento, RastreadorSteam};
use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager, WebviewWindow};
use tauri_plugin_dialog::DialogExt;

const EVENTO: &str = "rastreamento-steam-atualizado";
const ERRO: &str = "Não foi possível acessar o rastreamento Steam.";

#[derive(Clone, Serialize)]
pub(crate) struct LeituraDoRastreamento {
    revisao: u64,
    estado: EstadoDoRastreamento,
}

struct Monitoramento {
    rastreador: Result<RastreadorSteam, String>,
    revisao: u64,
}

struct Rastreamento(Mutex<Monitoramento>);

pub(crate) fn preparar(aplicativo: &AppHandle, pasta: &Path) {
    aplicativo.manage(Rastreamento(Mutex::new(Monitoramento {
        rastreador: RastreadorSteam::abrir(pasta),
        revisao: 0,
    })));
    let aplicativo = aplicativo.clone();
    thread::spawn(move || loop {
        let _ = atualizar(&aplicativo, |_| Ok(()));
        thread::sleep(Duration::from_secs(2));
    });
}

#[tauri::command]
pub(crate) async fn ler_rastreamento_steam(
    aplicativo: AppHandle,
) -> Result<LeituraDoRastreamento, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let estado = aplicativo.state::<Rastreamento>();
        let monitor = estado.0.lock().map_err(|_| ERRO)?;
        let rastreador = monitor.rastreador.as_ref().map_err(Clone::clone)?;
        Ok(LeituraDoRastreamento {
            revisao: monitor.revisao,
            estado: rastreador.estado().clone(),
        })
    })
    .await
    .map_err(|_| ERRO)?
}

#[tauri::command]
pub(crate) async fn desistir_da_platina_steam(
    aplicativo: AppHandle,
) -> Result<LeituraDoRastreamento, String> {
    tauri::async_runtime::spawn_blocking(move || atualizar(&aplicativo, RastreadorSteam::desistir))
        .await
        .map_err(|_| ERRO)?
}

#[tauri::command]
pub(crate) async fn iniciar_platina_steam(
    aplicativo: AppHandle,
) -> Result<LeituraDoRastreamento, String> {
    tauri::async_runtime::spawn_blocking(move || atualizar(&aplicativo, RastreadorSteam::iniciar))
        .await
        .map_err(|_| ERRO)?
}

#[tauri::command]
pub(crate) async fn escolher_conta_steam(
    aplicativo: AppHandle,
    conta: u32,
) -> Result<LeituraDoRastreamento, String> {
    tauri::async_runtime::spawn_blocking(move || {
        atualizar(&aplicativo, |rastreador| rastreador.escolher_conta(conta))
    })
    .await
    .map_err(|_| ERRO)?
}

#[tauri::command]
pub(crate) async fn localizar_instalacao_steam(
    janela: WebviewWindow,
    aplicativo: AppHandle,
) -> Result<Option<LeituraDoRastreamento>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let selecao = janela
            .dialog()
            .file()
            .set_title("Selecione a pasta que contém steam.exe")
            .set_parent(&janela)
            .blocking_pick_folder();
        let Some(selecao) = selecao else {
            return Ok(None);
        };
        let pasta = selecao
            .into_path()
            .map_err(|_| "Selecione a pasta de instalação da Steam.")?;
        atualizar(&aplicativo, |rastreador| rastreador.definir_pasta(pasta)).map(Some)
    })
    .await
    .map_err(|_| ERRO)?
}

fn atualizar(
    aplicativo: &AppHandle,
    operacao: impl FnOnce(&mut RastreadorSteam) -> Result<(), String>,
) -> Result<LeituraDoRastreamento, String> {
    let estado = aplicativo.state::<Rastreamento>();
    let mut monitor = estado.0.lock().map_err(|_| ERRO)?;
    let rastreador = monitor.rastreador.as_mut().map_err(|erro| erro.clone())?;
    let anterior = rastreador.estado().clone();
    let resultado = operacao(rastreador).and_then(|()| rastreador.atualizar());
    let atual = rastreador.estado().clone();
    if anterior != atual {
        monitor.revisao += 1;
        let _ = aplicativo.emit(
            EVENTO,
            LeituraDoRastreamento {
                revisao: monitor.revisao,
                estado: atual.clone(),
            },
        );
    }
    resultado?;
    Ok(LeituraDoRastreamento {
        revisao: monitor.revisao,
        estado: atual,
    })
}
