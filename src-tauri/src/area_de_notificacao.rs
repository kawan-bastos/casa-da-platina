use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIcon, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, WebviewWindow,
};

const ID_DO_ICONE: &str = "casa-da-platina";
const ABRIR_JANELA: &str = "abrir-janela-pela-area-de-notificacao";
const SAIR_DO_APLICATIVO: &str = "sair-pela-area-de-notificacao";

pub(crate) fn recolher(janela: &WebviewWindow) -> tauri::Result<()> {
    let aplicativo = janela.app_handle();
    let icone = match aplicativo.tray_by_id(ID_DO_ICONE) {
        Some(icone) => {
            icone.set_visible(true)?;
            icone
        }
        None => criar_icone(aplicativo)?,
    };

    // Ocultar a janela do Windows não altera a visibilidade do WebView2.
    let visualizacao = janela.as_ref();
    if let Err(erro) = visualizacao.hide().and_then(|()| janela.hide()) {
        let _ = visualizacao.show();
        let _ = icone.set_visible(false);
        return Err(erro);
    }
    Ok(())
}

fn criar_icone(aplicativo: &AppHandle) -> tauri::Result<TrayIcon> {
    let abrir = MenuItem::with_id(
        aplicativo,
        ABRIR_JANELA,
        "Abrir Casa da Platina",
        true,
        None::<&str>,
    )?;
    let sair = MenuItem::with_id(
        aplicativo,
        SAIR_DO_APLICATIVO,
        "Sair do aplicativo",
        true,
        None::<&str>,
    )?;
    let menu = Menu::with_items(aplicativo, &[&abrir, &sair])?;
    let icone = aplicativo.default_window_icon().ok_or_else(|| {
        std::io::Error::new(
            std::io::ErrorKind::NotFound,
            "Ícone do aplicativo indisponível.",
        )
    })?;

    TrayIconBuilder::with_id(ID_DO_ICONE)
        .icon(icone.clone())
        .tooltip("Casa da Platina")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|aplicativo, evento| match evento.id().as_ref() {
            ABRIR_JANELA => reabrir_janela(aplicativo),
            SAIR_DO_APLICATIVO => aplicativo.exit(0),
            _ => (),
        })
        .on_tray_icon_event(|icone, evento| {
            if matches!(
                evento,
                TrayIconEvent::Click {
                    button: MouseButton::Left,
                    button_state: MouseButtonState::Up,
                    ..
                }
            ) {
                reabrir_janela(icone.app_handle());
            }
        })
        .build(aplicativo)
}

fn reabrir_janela(aplicativo: &AppHandle) {
    let Some(janela) = aplicativo.get_webview_window("principal") else {
        return;
    };
    let visualizacao = janela.as_ref();
    if visualizacao.show().is_err() {
        return;
    }
    if janela.show().is_err() {
        let _ = visualizacao.hide();
        return;
    }
    let _ = janela.set_focus();
    if let Some(icone) = aplicativo.tray_by_id(ID_DO_ICONE) {
        let _ = icone.set_visible(false);
    }
}
