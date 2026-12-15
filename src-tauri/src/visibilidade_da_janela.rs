use std::cell::Cell;

use tauri::{WebviewWindow, WindowEvent};

pub(crate) fn acompanhar_minimizacao(janela: &WebviewWindow) {
    let observada = janela.clone();
    let estava_minimizada = Cell::new(false);

    janela.on_window_event(move |evento| {
        // No Windows, o Tauri encaminha o WM_SIZE ao minimizar e ao restaurar.
        if !matches!(evento, WindowEvent::Resized(_)) {
            return;
        }
        let Ok(minimizada) = observada.is_minimized() else {
            return;
        };
        // Uma janela recolhida para a área de notificação é tratada pelo próprio ícone.
        if minimizada == estava_minimizada.get() || !matches!(observada.is_visible(), Ok(true)) {
            return;
        }

        let visualizacao = observada.as_ref();
        let resultado = if minimizada {
            visualizacao.hide()
        } else {
            visualizacao.show()
        };
        match resultado {
            Ok(()) => estava_minimizada.set(minimizada),
            Err(erro) => eprintln!("Não foi possível ajustar a visibilidade do WebView2: {erro}"),
        }
    });
}
