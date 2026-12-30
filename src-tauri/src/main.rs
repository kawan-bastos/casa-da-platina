#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[cfg(windows)]
mod area_de_notificacao;
mod atualizacoes_do_aplicativo;
mod comandos_de_backup;
mod comandos_de_rastreamento_steam;
mod guias_online;
mod inicializacao_windows;
mod visualizacao_editorial;
#[cfg(windows)]
mod player_do_guia;
#[cfg(windows)]
mod visibilidade_da_janela;

use std::path::Path;

use casa_da_platina::{
    catalogo_local::{ArmazenamentoDePacotes, CatalogoLocal, ResultadoDaRemocao},
    pacotes::Pacote,
    progresso_local::{AlteracaoProgresso, ProgressoDoJogo, ProgressoLocal},
    steam_proxy::{AtualizacaoSteam, DefinicaoConquistaSteam, ErroSteam, ProxySteam},
};
use tauri::{ipc::Response, AppHandle, Manager};

async fn executar_com_dados_locais<Saida, Erro, Operacao>(
    aplicativo: AppHandle,
    erro_execucao: &'static str,
    operacao: Operacao,
) -> Result<Saida, Erro>
where
    Saida: Send + 'static,
    Erro: From<&'static str> + Send + 'static,
    Operacao: FnOnce(&Path) -> Result<Saida, Erro> + Send + 'static,
{
    let pasta_dados = aplicativo
        .path()
        .app_local_data_dir()
        .map_err(|_| "Não foi possível localizar a pasta de dados do aplicativo.")?;

    tauri::async_runtime::spawn_blocking(move || operacao(&pasta_dados))
        .await
        .map_err(|_| Erro::from(erro_execucao))?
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
async fn ler_armazenamento_de_pacotes(
    aplicativo: AppHandle,
) -> Result<ArmazenamentoDePacotes, String> {
    executar_no_catalogo(aplicativo, CatalogoLocal::ler_armazenamento).await
}

#[tauri::command]
async fn instalar_pacote(aplicativo: AppHandle, arquivo: String) -> Result<Pacote, String> {
    executar_no_catalogo(aplicativo, move |catalogo| catalogo.instalar(&arquivo)).await
}

#[tauri::command]
async fn atualizar_pacote(
    aplicativo: AppHandle,
    identificador: String,
    arquivo: String,
) -> Result<Pacote, String> {
    executar_no_catalogo(aplicativo, move |catalogo| {
        catalogo.atualizar(&identificador, &arquivo)
    })
    .await
}

#[tauri::command]
async fn remover_pacote(
    aplicativo: AppHandle,
    identificador: String,
) -> Result<ResultadoDaRemocao, String> {
    executar_no_catalogo(aplicativo, move |catalogo| catalogo.remover(&identificador)).await
}

#[tauri::command]
async fn ler_imagem_de_mapa(
    aplicativo: AppHandle,
    pacote: String,
    mapa: String,
    regiao: String,
) -> Result<Response, String> {
    executar_no_catalogo(aplicativo, move |catalogo| {
        catalogo
            .ler_imagem_de_mapa(&pacote, &mapa, &regiao)
            .map(Response::new)
    })
    .await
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
async fn ler_progresso_dos_jogos(
    aplicativo: AppHandle,
    identificadores: Vec<String>,
) -> Result<Vec<ProgressoDoJogo>, String> {
    executar_com_dados_locais(
        aplicativo,
        "Não foi possível concluir a leitura do progresso.",
        move |pasta| ProgressoLocal::abrir(pasta)?.ler_lote(&identificadores),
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

#[tauri::command]
async fn ler_definicoes_conquistas_steam(
    id_aplicativo: u32,
) -> Result<Vec<DefinicaoConquistaSteam>, ErroSteam> {
    tauri::async_runtime::spawn_blocking(move || {
        if let Some(definicoes) =
            casa_da_platina::rastreamento_steam::ler_definicoes_locais(id_aplicativo)
        {
            return Ok(definicoes);
        }
        let resultado = ProxySteam::do_ambiente()
            .and_then(|proxy| proxy.definicoes_de_conquistas(id_aplicativo));
        if id_aplicativo == 292030
            && !resultado
                .as_ref()
                .is_ok_and(|definicoes| !definicoes.is_empty())
        {
            return serde_json::from_str(include_str!(
                "../../conteudo/conquistas-the-witcher-3.json"
            ))
            .map_err(|_| {
                ErroSteam::from("Não foi possível abrir a lista de conquistas incluída.")
            });
        }
        resultado
    })
    .await
    .map_err(|_| ErroSteam {
        codigo: "servico_indisponivel",
        mensagem: "Não foi possível consultar as conquistas da Steam.".into(),
        tentar_novamente_em_segundos: None,
    })?
}

#[tauri::command]
async fn ler_atualizacoes_steam(id_aplicativo: u32) -> Result<Vec<AtualizacaoSteam>, ErroSteam> {
    tauri::async_runtime::spawn_blocking(move || {
        ProxySteam::do_ambiente()?.atualizacoes_do_jogo(id_aplicativo)
    })
    .await
    .map_err(|_| ErroSteam {
        codigo: "servico_indisponivel",
        mensagem: "Não foi possível consultar as atualizações da Steam.".into(),
        tentar_novamente_em_segundos: None,
    })?
}

#[tauri::command]
fn abrir_referencia_oficial(endereco: &str) -> Result<(), &'static str> {
    let url = url::Url::parse(endereco).map_err(|_| "Endereço do guia inválido.")?;
    if url.scheme() != "https"
        || !url.domain().is_some_and(|dominio| dominio.contains('.'))
        || !url.username().is_empty()
        || url.password().is_some()
        || url.port().is_some()
    {
        return Err("Endereço do guia inválido.");
    }
    abrir_endereco_no_navegador(url.as_str())
}

#[tauri::command]
fn abrir_guia_no_navegador(endereco: &str) -> Result<(), &'static str> {
    let url = url::Url::parse(endereco).map_err(|_| "Endereço do guia inválido.")?;
    let fonte_permitida = match url.host_str() {
        Some(
            "www.powerpyx.com"
            | "www.playstationtrophies.org"
            | "www.thewitcher.com"
            | "primagames.com"
            | "daynglsgameguides.com"
            | "www.neoseeker.com"
            | "www.gamepressure.com"
            | "www.exophase.com"
            | "gwentcards.github.io"
            | "cdn-l-thewitcher.cdprojektred.com",
        ) => true,
        Some("commons.wikimedia.org") => url.path().starts_with("/wiki/File:"),
        Some("wicher3-1.seesaa.net") => url.path() == "/article/433696858.html",
        Some("www.gamesradar.com") => url.path() == "/games-like-hearthstone/",
        Some("www.millenium.org") => url.path() == "/guide/195219.html",
        Some("www.silenthillmemories.net") => url.path().starts_with("/sh2_remake/"),
        Some("www.playstation.com") => url.path() == "/pt-br/games/silent-hill-2/",
        Some("www.xbox.com") => url.path() == "/pt-br/games/store/SILENT-HILL-2/9PNVDQKPJRQV",
        Some("www.trueachievements.com") => matches!(url.path(), "/game/Silent-Hill-2/achievements" | "/game/Cuphead/achievements"),
        Some("www.konami.com") => {
            url.path().starts_with("/games/silenthill/2r/news/")
                || url.path() == "/games/us/en/topics/3041/"
        }
        Some("steamcommunity.com") => {
            url.path() == "/achievements/268910"
                || url.path().starts_with("/games/2124490/announcements/detail/")
                || (url.path() == "/sharedfiles/filedetails/"
                    && url.query_pairs().any(|(chave, valor)| chave == "id" && (valor == "852367583" || valor == "1171764485")))
        }
        Some("gamergeek.com.br") => {
            url.path() == "/topico/2782/the-witcher-3-como-conseguir-todas-as-cartas-de-gwent-dos-dlcs"
        }
        Some("www.youtube.com") => {
            url.path() == "/watch"
                && url.query_pairs().any(|(chave, valor)| {
                    chave == "v"
                        && matches!(
                            valor.as_ref(),
                            "ntvxkfA4Xfs" | "ty7LZJQYkXg" | "wHp7-i0JlVc" | "aSH9mLKbqi4" |
                            "TQ42y7pYB9Y" | "JmEAgMFnbl4" | "yA8z7XIq1ew" | "xU4BT1bvSzw" | "SLMhIWLI9Rg" | "2SJtURpWQ68" | "JH1s3UYiDbU" | "65_LQY0JNx0" | "TPWRiM1CTfM" | "89Mcjah5Q6s"
                        )
                })
        }
        Some("store.steampowered.com") => {
            url.path() == "/app/268910/"
                || url.path() == "/app/1117850/"
                || url.path() == "/app/292030/"
                || url.path() == "/app/2124490/"
                || url.path() == "/app/378648/The_Witcher_3_Wild_Hunt__Blood_and_Wine/"
        }
        _ => false,
    };
    if url.scheme() != "https"
        || !fonte_permitida
        || !url.username().is_empty()
        || url.password().is_some()
        || url.port().is_some()
    {
        return Err("Endereço do guia inválido.");
    }
    abrir_endereco_no_navegador(url.as_str())
}

#[tauri::command]
fn abrir_repositorio_no_navegador() -> Result<(), &'static str> {
    abrir_endereco_no_navegador("https://github.com/kawan-bastos/casa-da-platina")
}

#[cfg(windows)]
fn abrir_endereco_no_navegador(url: &str) -> Result<(), &'static str> {
    use std::ptr::null;
    use windows_sys::Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL};

    let operacao = [b'o' as u16, b'p' as u16, b'e' as u16, b'n' as u16, 0];
    let endereco: Vec<u16> = url.encode_utf16().chain([0]).collect();
    // Os buffers UTF-16 permanecem válidos até a chamada retornar.
    let resultado = unsafe {
        ShellExecuteW(
            std::ptr::null_mut(),
            operacao.as_ptr(),
            endereco.as_ptr(),
            null(),
            null(),
            SW_SHOWNORMAL,
        )
    };
    if resultado as usize > 32 {
        Ok(())
    } else {
        Err("Não foi possível abrir o navegador.")
    }
}

#[cfg(not(windows))]
fn abrir_endereco_no_navegador(_: &str) -> Result<(), &'static str> {
    Err("A abertura de links pelo aplicativo está disponível no Windows.")
}

#[tauri::command]
fn recolher_para_area_de_notificacao(janela: tauri::WebviewWindow) -> Result<(), &'static str> {
    #[cfg(windows)]
    {
        area_de_notificacao::recolher(&janela)
            .map_err(|_| "Não foi possível recolher o aplicativo para a área de notificação.")
    }
    #[cfg(not(windows))]
    {
        let _ = janela;
        Err("A área de notificação está disponível no Windows.")
    }
}

fn main() {
    let contexto = tauri::generate_context!();
    if std::env::args_os().skip(1).any(|argumento| argumento == "--visualizacao-editorial") {
        visualizacao_editorial::executar(contexto);
        return;
    }
    let construtor = tauri::Builder::default();
    #[cfg(windows)]
    let construtor = construtor
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(atualizacoes_do_aplicativo::AtualizacaoPendente::default());

    construtor
        .plugin(tauri_plugin_dialog::init())
        .manage(comandos_de_backup::RestauracaoPendente::default())
        .setup(|aplicativo| {
            let pasta = aplicativo.path().app_local_data_dir()?;
            comandos_de_rastreamento_steam::preparar(aplicativo.handle(), &pasta);
            #[cfg(windows)]
            if let Some(janela) = aplicativo.get_webview_window("principal") {
                visibilidade_da_janela::acompanhar_minimizacao(&janela);
                player_do_guia::preparar(&janela);
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            atualizacoes_do_aplicativo::ler_configuracao_das_atualizacoes,
            #[cfg(windows)]
            atualizacoes_do_aplicativo::verificar_atualizacao_do_aplicativo,
            #[cfg(windows)]
            atualizacoes_do_aplicativo::instalar_atualizacao_do_aplicativo,
            listar_pacotes,
            guias_online::baixar_catalogo_dos_guias,
            guias_online::baixar_guia_oficial,
            guias_online::baixar_mapa_oficial,
            ler_armazenamento_de_pacotes,
            instalar_pacote,
            atualizar_pacote,
            remover_pacote,
            recolher_para_area_de_notificacao,
            abrir_guia_no_navegador,
            abrir_referencia_oficial,
            abrir_repositorio_no_navegador,
            inicializacao_windows::ler_inicializacao_windows,
            inicializacao_windows::definir_inicializacao_windows,
            ler_imagem_de_mapa,
            ler_progresso,
            ler_progresso_dos_jogos,
            atualizar_progresso,
            comandos_de_rastreamento_steam::listar_rastreamentos_steam,
            comandos_de_rastreamento_steam::iniciar_platina_steam,
            comandos_de_rastreamento_steam::desistir_da_platina_steam,
            comandos_de_rastreamento_steam::escolher_conta_steam,
            comandos_de_rastreamento_steam::localizar_instalacao_steam,
            ler_definicoes_conquistas_steam,
            ler_atualizacoes_steam,
            comandos_de_backup::exportar_backup,
            comandos_de_backup::preparar_restauracao_backup,
            comandos_de_backup::descartar_previa_backup,
            comandos_de_backup::restaurar_backup,
            comandos_de_backup::existe_copia_de_recuperacao
        ])
        .run(contexto)
        .expect("Não foi possível iniciar o aplicativo Casa da Platina.");
}
