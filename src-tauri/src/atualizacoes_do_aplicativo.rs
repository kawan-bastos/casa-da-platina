use serde::Serialize;
use tauri::AppHandle;

#[derive(Serialize)]
pub struct ConfiguracaoDasAtualizacoes {
    versao_instalada: String,
    disponivel: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    versao_de_previa: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    notas_da_versao_instalada: Option<String>,
}

#[tauri::command]
pub fn ler_configuracao_das_atualizacoes(aplicativo: AppHandle) -> ConfiguracaoDasAtualizacoes {
    #[cfg(windows)]
    let disponivel = aplicativo
        .config()
        .plugins
        .0
        .get("updater")
        .and_then(|configuracao| {
            serde_json::from_value::<tauri_plugin_updater::Config>(configuracao.clone()).ok()
        })
        .is_some_and(|configuracao| {
            !configuracao.pubkey.trim().is_empty() && !configuracao.endpoints.is_empty()
        });
    #[cfg(not(windows))]
    let disponivel = false;

    let versao = &aplicativo.package_info().version;
    #[cfg(all(windows, debug_assertions))]
    let versao_de_previa = if matches!(
        std::env::var("CASA_DA_PLATINA_PREVIA_ATUALIZACAO").as_deref(),
        Ok("1")
    ) {
        versao
            .patch
            .checked_add(1)
            .map(|patch| format!("{}.{}.{patch}", versao.major, versao.minor))
    } else {
        None
    };
    #[cfg(not(all(windows, debug_assertions)))]
    let versao_de_previa = None;

    let versao_instalada = versao.to_string();
    #[cfg(windows)]
    let notas_da_versao_instalada = consumir_notas_da_versao(&aplicativo, &versao_instalada);
    #[cfg(not(windows))]
    let notas_da_versao_instalada = None;

    ConfiguracaoDasAtualizacoes {
        versao_instalada,
        disponivel,
        versao_de_previa,
        notas_da_versao_instalada,
    }
}

#[cfg(windows)]
fn consumir_notas_da_versao(aplicativo: &AppHandle, versao_instalada: &str) -> Option<String> {
    use tauri::{
        utils::{config::BundleType, platform::bundle_type},
        Manager,
    };
    use winreg::{
        enums::{HKEY_CURRENT_USER, KEY_QUERY_VALUE, KEY_SET_VALUE},
        RegKey,
    };

    if cfg!(debug_assertions) || bundle_type() != Some(BundleType::Nsis) {
        return None;
    }

    const MARCADOR: &str = "CasaDaPlatinaNotasDaVersao";
    let produto = aplicativo.config().product_name.as_deref()?;
    let caminho = format!(r"Software\Microsoft\Windows\CurrentVersion\Uninstall\{produto}");
    let chave = RegKey::predef(HKEY_CURRENT_USER)
        .open_subkey_with_flags(caminho, KEY_QUERY_VALUE | KEY_SET_VALUE)
        .ok()?;
    let versao_marcada: String = chave.get_value(MARCADOR).ok()?;
    if versao_marcada != versao_instalada {
        return None;
    }

    let arquivo = aplicativo
        .path()
        .resource_dir()
        .ok()?
        .join(format!("notas-da-atualizacao-v{versao_instalada}.txt"));
    let notas = std::fs::read_to_string(arquivo).ok()?;
    chave.delete_value(MARCADOR).ok()?;
    let notas = notas.trim();
    (!notas.is_empty()).then(|| notas.to_owned())
}

#[cfg(windows)]
use std::time::{Duration, Instant};
#[cfg(windows)]
use tauri::{async_runtime::Mutex, ipc::Channel, State};
#[cfg(windows)]
use tauri_plugin_updater::{Error as ErroDoTauri, Update, UpdaterExt};

#[cfg(windows)]
#[derive(Default)]
pub struct AtualizacaoPendente(Mutex<Option<Update>>);

#[cfg(windows)]
const OPERACAO_EM_ANDAMENTO: &str = "Já há uma operação de atualização em andamento.";
#[cfg(windows)]
const FALHA_NA_VERIFICACAO: &str =
    "Não foi possível verificar as atualizações. Confira sua conexão e tente novamente.";
#[cfg(windows)]
const FALHA_NA_INSTALACAO: &str =
    "Não foi possível iniciar o instalador. Você pode continuar usando esta versão.";

#[cfg(windows)]
#[tauri::command]
pub async fn verificar_atualizacao_do_aplicativo(
    aplicativo: AppHandle,
    pendente: State<'_, AtualizacaoPendente>,
) -> Result<Option<String>, &'static str> {
    let mut pendente = pendente.0.try_lock().map_err(|_| OPERACAO_EM_ANDAMENTO)?;
    let atualizacao = aplicativo
        .updater_builder()
        .configure_client(|cliente| {
            cliente
                .https_only(true)
                .connect_timeout(Duration::from_secs(10))
                .read_timeout(Duration::from_secs(20))
        })
        .build()
        .map_err(|_| FALHA_NA_VERIFICACAO)?
        .check()
        .await
        .map_err(|_| FALHA_NA_VERIFICACAO)?;
    let versao = atualizacao
        .as_ref()
        .map(|atualizacao| atualizacao.version.clone());
    *pendente = atualizacao;
    Ok(versao)
}

#[cfg(windows)]
#[derive(Serialize)]
#[serde(tag = "etapa", rename_all = "snake_case")]
pub enum ProgressoDaAtualizacao {
    Download { recebidos: u64, total: Option<u64> },
    Instalacao,
}

#[cfg(windows)]
#[tauri::command]
pub async fn instalar_atualizacao_do_aplicativo(
    versao: String,
    progresso: Channel<ProgressoDaAtualizacao>,
    pendente: State<'_, AtualizacaoPendente>,
) -> Result<(), &'static str> {
    let pendente = pendente.0.try_lock().map_err(|_| OPERACAO_EM_ANDAMENTO)?;
    let atualizacao = pendente
        .as_ref()
        .filter(|atualizacao| atualizacao.version == versao)
        .ok_or("A atualização mudou. Verifique as atualizações novamente.")?;
    let mut recebidos = 0;
    let mut ultimo_aviso: Option<Instant> = None;
    let instalador = atualizacao
        .download(
            |tamanho, total| {
                recebidos += tamanho as u64;
                if ultimo_aviso
                    .is_none_or(|anterior| anterior.elapsed() >= Duration::from_millis(150))
                    || total == Some(recebidos)
                {
                    let _ = progresso.send(ProgressoDaAtualizacao::Download { recebidos, total });
                    ultimo_aviso = Some(Instant::now());
                }
            },
            || {},
        )
        .await
        .map_err(erro_do_download)?;

    let _ = progresso.send(ProgressoDaAtualizacao::Instalacao);
    let atualizacao = atualizacao.clone();
    tauri::async_runtime::spawn_blocking(move || atualizacao.install(instalador))
        .await
        .map_err(|_| FALHA_NA_INSTALACAO)?
        .map_err(|_| FALHA_NA_INSTALACAO)
}

#[cfg(windows)]
fn erro_do_download(erro: ErroDoTauri) -> &'static str {
    match erro {
        ErroDoTauri::Minisign(_)
        | ErroDoTauri::Base64(_)
        | ErroDoTauri::SignatureUtf8(_)
        | ErroDoTauri::SignedVersionMismatch { .. }
        | ErroDoTauri::MissingSignedVersion => {
            "A assinatura da atualização é inválida. Você pode continuar usando esta versão."
        }
        _ => "Não foi possível baixar a atualização. Você pode continuar usando esta versão.",
    }
}
