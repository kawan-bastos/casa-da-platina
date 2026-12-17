use std::{collections::BTreeMap, path::Path, sync::Mutex, thread, time::Duration};

use casa_da_platina::rastreamento_steam::{EstadoDoRastreamento, RastreadorSteam, ID_APLICATIVO, ID_A_SHORT_HIKE, ID_CUPHEAD, ID_SILENT_HILL};
use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager, WebviewWindow};
use tauri_plugin_dialog::DialogExt;

const JOGOS: [u32; 4] = [ID_APLICATIVO, ID_SILENT_HILL, ID_CUPHEAD, ID_A_SHORT_HIKE];
const EVENTO: &str = "rastreamento-steam-atualizado";
const ERRO: &str = "Não foi possível acessar o rastreamento Steam.";

#[derive(Clone, Serialize)]
pub(crate) struct LeituraDoRastreamento {
    id_aplicativo: u32,
    revisao: u64,
    estado: EstadoDoRastreamento,
}

struct Monitoramento {
    rastreador: Result<RastreadorSteam, String>,
    revisao: u64,
}

struct Rastreamento(BTreeMap<u32, Mutex<Monitoramento>>);

pub(crate) fn preparar(aplicativo: &AppHandle, pasta: &Path) {
    aplicativo.manage(Rastreamento(JOGOS.into_iter().map(|id| (
        id,
        Mutex::new(Monitoramento { rastreador: RastreadorSteam::abrir_para(pasta, id), revisao: 0 }),
    )).collect()));
    let aplicativo = aplicativo.clone();
    thread::spawn(move || loop {
        for id in JOGOS {
            let _ = atualizar(&aplicativo, id, |_| Ok(()));
        }
        thread::sleep(Duration::from_secs(2));
    });
}

#[tauri::command]
pub(crate) async fn ler_rastreamento_steam(
    aplicativo: AppHandle,
    id_aplicativo: Option<u32>,
) -> Result<LeituraDoRastreamento, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let estado = aplicativo.state::<Rastreamento>();
        let id_aplicativo = id_aplicativo.unwrap_or(ID_APLICATIVO);
        let monitor = estado.0.get(&id_aplicativo).ok_or(ERRO)?.lock().map_err(|_| ERRO)?;
        let rastreador = monitor.rastreador.as_ref().map_err(Clone::clone)?;
        Ok(LeituraDoRastreamento {
            id_aplicativo,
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
    id_aplicativo: Option<u32>,
) -> Result<LeituraDoRastreamento, String> {
    tauri::async_runtime::spawn_blocking(move || atualizar(&aplicativo, id_aplicativo.unwrap_or(ID_APLICATIVO), RastreadorSteam::desistir))
        .await
        .map_err(|_| ERRO)?
}

#[tauri::command]
pub(crate) async fn iniciar_platina_steam(
    aplicativo: AppHandle,
    id_aplicativo: Option<u32>,
) -> Result<LeituraDoRastreamento, String> {
    tauri::async_runtime::spawn_blocking(move || atualizar(&aplicativo, id_aplicativo.unwrap_or(ID_APLICATIVO), RastreadorSteam::iniciar))
        .await
        .map_err(|_| ERRO)?
}

#[tauri::command]
pub(crate) async fn escolher_conta_steam(
    aplicativo: AppHandle,
    id_aplicativo: Option<u32>,
    conta: u32,
) -> Result<LeituraDoRastreamento, String> {
    tauri::async_runtime::spawn_blocking(move || {
        atualizar(&aplicativo, id_aplicativo.unwrap_or(ID_APLICATIVO), |rastreador| rastreador.escolher_conta(conta))
    })
    .await
    .map_err(|_| ERRO)?
}

#[tauri::command]
pub(crate) async fn localizar_instalacao_steam(
    janela: WebviewWindow,
    aplicativo: AppHandle,
    id_aplicativo: Option<u32>,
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
        atualizar(&aplicativo, id_aplicativo.unwrap_or(ID_APLICATIVO), |rastreador| rastreador.definir_pasta(pasta)).map(Some)
    })
    .await
    .map_err(|_| ERRO)?
}

fn atualizar(
    aplicativo: &AppHandle,
    id_aplicativo: u32,
    operacao: impl FnOnce(&mut RastreadorSteam) -> Result<(), String>,
) -> Result<LeituraDoRastreamento, String> {
    let estado = aplicativo.state::<Rastreamento>();
    let mut monitor = estado.0.get(&id_aplicativo).ok_or(ERRO)?.lock().map_err(|_| ERRO)?;
    let rastreador = monitor.rastreador.as_mut().map_err(|erro| erro.clone())?;
    let anterior = rastreador.estado().clone();
    let resultado = operacao(rastreador).and_then(|()| rastreador.atualizar());
    let atual = rastreador.estado().clone();
    if anterior != atual {
        monitor.revisao += 1;
        let _ = aplicativo.emit(
            EVENTO,
            LeituraDoRastreamento {
                id_aplicativo,
                revisao: monitor.revisao,
                estado: atual.clone(),
            },
        );
    }
    resultado?;
    Ok(LeituraDoRastreamento {
        id_aplicativo,
        revisao: monitor.revisao,
        estado: atual,
    })
}
