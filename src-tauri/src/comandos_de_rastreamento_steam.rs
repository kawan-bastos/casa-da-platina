use std::{
    collections::BTreeMap,
    path::{Path, PathBuf},
    sync::{Arc, Mutex},
    thread,
    time::Duration,
};

use casa_da_platina::rastreamento_steam::{
    EstadoDoRastreamento, RastreadorSteam, SituacaoDoRastreamento, ID_APLICATIVO,
};
use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager, WebviewWindow};
use tauri_plugin_dialog::DialogExt;

const EVENTO: &str = "rastreamento-steam-atualizado";
const ERRO: &str = "Não foi possível acessar o rastreamento Steam.";

#[derive(Clone, Serialize)]
pub(crate) struct LeituraDoRastreamento {
    id_aplicativo: u32,
    revisao: u64,
    estado: EstadoDoRastreamento,
}

struct Monitoramento {
    rastreador: RastreadorSteam,
    revisao: u64,
}

type Monitor = Arc<Mutex<Monitoramento>>;

struct Rastreamento {
    pasta: PathBuf,
    monitores: Mutex<BTreeMap<u32, Monitor>>,
}

impl Rastreamento {
    fn monitor(&self, id_aplicativo: u32, criar: bool) -> Result<Monitor, String> {
        if id_aplicativo == 0 {
            return Err(ERRO.into());
        }
        let mut monitores = self.monitores.lock().map_err(|_| ERRO)?;
        if let Some(monitor) = monitores.get(&id_aplicativo) {
            return Ok(Arc::clone(monitor));
        }
        if !criar {
            return Err(ERRO.into());
        }
        let rastreador = RastreadorSteam::abrir_para(&self.pasta, id_aplicativo)?;
        let monitor = Arc::new(Mutex::new(Monitoramento {
            rastreador,
            revisao: 0,
        }));
        monitores.insert(id_aplicativo, Arc::clone(&monitor));
        Ok(monitor)
    }
}

pub(crate) fn preparar(aplicativo: &AppHandle, pasta: &Path) {
    aplicativo.manage(Rastreamento {
        pasta: pasta.to_path_buf(),
        monitores: Mutex::default(),
    });
    let aplicativo = aplicativo.clone();
    thread::spawn(move || loop {
        let estado = aplicativo.state::<Rastreamento>();
        let monitores: Vec<_> = estado
            .monitores
            .lock()
            .map(|monitores| {
                monitores.iter().map(|(&id, monitor)| (id, Arc::clone(monitor))).collect()
            })
            .unwrap_or_default();
        for (id, monitor) in monitores {
            let _ = atualizar_monitor(&aplicativo, id, &monitor, |_| Ok(()));
        }
        thread::sleep(Duration::from_secs(2));
    });
}

#[tauri::command]
pub(crate) async fn listar_rastreamentos_steam(
    aplicativo: AppHandle,
) -> Result<Vec<LeituraDoRastreamento>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let estado = aplicativo.state::<Rastreamento>();
        let mut leituras = Vec::new();
        for id_aplicativo in RastreadorSteam::aplicativos_ativos(&estado.pasta)? {
            let monitor = estado.monitor(id_aplicativo, true)?;
            let monitor = monitor.lock().map_err(|_| ERRO)?;
            leituras.push(LeituraDoRastreamento {
                id_aplicativo,
                revisao: monitor.revisao,
                estado: monitor.rastreador.estado().clone(),
            });
        }
        Ok(leituras)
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
    tauri::async_runtime::spawn_blocking(move || {
        let id = id_aplicativo.unwrap_or(ID_APLICATIVO);
        let monitor = aplicativo.state::<Rastreamento>().monitor(id, true)?;
        atualizar_monitor(&aplicativo, id, &monitor, RastreadorSteam::iniciar)
    })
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
    let monitor = aplicativo.state::<Rastreamento>().monitor(id_aplicativo, false)?;
    atualizar_monitor(aplicativo, id_aplicativo, &monitor, operacao)
}

fn atualizar_monitor(
    aplicativo: &AppHandle,
    id_aplicativo: u32,
    monitor: &Monitor,
    operacao: impl FnOnce(&mut RastreadorSteam) -> Result<(), String>,
) -> Result<LeituraDoRastreamento, String> {
    let mut monitor = monitor.lock().map_err(|_| ERRO)?;
    let rastreador = &mut monitor.rastreador;
    let anterior = rastreador.estado().clone();
    let resultado = operacao(rastreador).and_then(|()| {
        if rastreador.estado().situacao == SituacaoDoRastreamento::Inativo {
            Ok(())
        } else {
            rastreador.atualizar()
        }
    });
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
