use tauri::WebviewWindow;
use webview2_com::{
    take_pwstr, WebResourceRequestedEventHandler,
    Microsoft::Web::WebView2::Win32::{
        ICoreWebView2Controller, ICoreWebView2_22, COREWEBVIEW2_WEB_RESOURCE_CONTEXT_DOCUMENT,
        COREWEBVIEW2_WEB_RESOURCE_REQUEST_SOURCE_KINDS_DOCUMENT,
    },
};
use windows_core::{w, Interface, PWSTR};

pub(crate) fn preparar(janela: &WebviewWindow) {
    let _ = janela.with_webview(|webview| {
        if let Err(erro) = identificar_player(webview.controller()) {
            eprintln!("Não foi possível configurar o player do guia: {erro}");
        }
    });
}

fn identificar_player(controlador: ICoreWebView2Controller) -> windows_core::Result<()> {
    // O player exige a identidade estável do aplicativo quando está dentro do WebView2.
    let manipulador = WebResourceRequestedEventHandler::create(Box::new(|_, evento| {
        let Some(evento) = evento else { return Ok(()) };
        unsafe {
            let requisicao = evento.Request()?;
            let mut uri = PWSTR::null();
            requisicao.Uri(&mut uri)?;
            if take_pwstr(uri).starts_with("https://www.youtube-nocookie.com/embed/") {
                requisicao.Headers()?.SetHeader(w!("Referer"), w!("https://com.casadaplatina.app/"))?;
            }
        }
        Ok(())
    }));

    // Os filtros do WebView são compartilhados. O manipulador também confere a URL.
    unsafe {
        let webview = controlador.CoreWebView2()?;
        let filtro = w!("https://www.youtube-nocookie.com/embed/*");
        let contexto = COREWEBVIEW2_WEB_RESOURCE_CONTEXT_DOCUMENT;
        if let Ok(com_fonte) = webview.cast::<ICoreWebView2_22>() {
            com_fonte.AddWebResourceRequestedFilterWithRequestSourceKinds(
                filtro,
                contexto,
                COREWEBVIEW2_WEB_RESOURCE_REQUEST_SOURCE_KINDS_DOCUMENT,
            )?;
        } else {
            webview.AddWebResourceRequestedFilter(filtro, contexto)?;
        }
        let mut token = 0;
        webview.add_WebResourceRequested(&manipulador, &mut token)
    }
}
