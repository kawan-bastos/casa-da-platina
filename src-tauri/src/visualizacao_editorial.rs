use std::{
    collections::BTreeMap,
    io::{Cursor, Read, Write},
    sync::atomic::{AtomicBool, Ordering},
};

use base64::{engine::general_purpose::STANDARD, Engine};
use serde::Serialize;
use serde_json::{json, Value};
use tauri::{ipc::Response, State, WebviewWindowBuilder};

const MIB: usize = 1024 * 1024;
// Até 64 MiB em Base64 ocupam cerca de 85,34 MiB, além das três seções e do envelope.
const LIMITE_ENTRADA: usize = 96 * MIB;
const LIMITE_IMAGEM: usize = 16 * MIB;
const LIMITE_MIDIAS: usize = 64 * MIB;
const LIMITE_PIXELS: u64 = 32_000_000;

struct Sessao {
    dados: Value,
    imagens: BTreeMap<String, Vec<u8>>,
    respondeu: AtomicBool,
}

#[derive(Serialize)]
struct Erro {
    codigo: &'static str,
    caminho: String,
    mensagem: &'static str,
}

fn erro(codigo: &'static str, caminho: impl Into<String>, mensagem: &'static str) -> Erro {
    Erro { codigo, caminho: caminho.into(), mensagem }
}

fn responder(resposta: Value) {
    let mut saida = std::io::stdout().lock();
    let _ = writeln!(saida, "{resposta}");
    let _ = saida.flush();
}

fn encerrar_com_erro(erro: Erro) -> ! {
    responder(json!({ "estado": "erro", "erro": erro }));
    std::process::exit(if erro.codigo == "versao_invalida" { 3 } else { 2 });
}

fn validar_png(bytes: &[u8], caminho: &str, pixels: &mut u64) -> Result<(u32, u32), Erro> {
    let invalido = || erro("midia_invalida", caminho, "Use um PNG estático válido.");
    let mut decodificador = png::Decoder::new(Cursor::new(bytes));
    decodificador.set_ignore_text_chunk(true);
    decodificador.set_ignore_iccp_chunk(true);
    let info = decodificador.read_header_info().map_err(|_| invalido())?;
    let (largura, altura) = (info.width, info.height);
    if largura > 8192 || altura > 8192 {
        return Err(erro("tamanho_excedido", caminho, "Dimensões ou total de pixels acima do limite."));
    }
    *pixels += u64::from(largura) * u64::from(altura);
    if *pixels > LIMITE_PIXELS {
        return Err(erro("tamanho_excedido", caminho, "O conjunto excede 32 milhões de pixels."));
    }
    let mut leitor = decodificador.read_info().map_err(|_| invalido())?;
    if leitor.info().animation_control.is_some() {
        return Err(invalido());
    }
    while leitor.next_row().map_err(|_| invalido())?.is_some() {}
    leitor.finish().map_err(|_| invalido())?;
    Ok((largura, altura))
}

fn ler_sessao() -> Result<Sessao, Erro> {
    let mut entrada = Vec::new();
    std::io::stdin().lock().take((LIMITE_ENTRADA + 1) as u64)
        .read_to_end(&mut entrada)
        .map_err(|_| erro("leitura", "/", "Não foi possível ler o rascunho."))?;
    if entrada.len() > LIMITE_ENTRADA {
        return Err(erro("tamanho_excedido", "/", "O pedido JSON excede 96 MiB."));
    }
    let mut dados: Value = serde_json::from_slice(&entrada)
        .map_err(|_| erro("json_invalido", "/", "Envie um objeto JSON em UTF-8."))?;
    drop(entrada);
    let objeto = dados.as_object_mut()
        .ok_or_else(|| erro("json_invalido", "/", "Envie um objeto JSON."))?;
    if objeto.remove("versao") != Some(json!(1)) {
        return Err(erro("versao_invalida", "/versao", "Esta versão da Casa da Platina aceita o protocolo editorial 1."));
    }
    let midias = objeto.remove("midias").unwrap_or_else(|| json!({}));
    if objeto.keys().any(|campo| !matches!(campo.as_str(), "catalogo" | "ficha" | "mapa")) {
        return Err(erro("campo_invalido", "/", "Campo desconhecido no envelope editorial."));
    }
    for (campo, limite) in [("catalogo", MIB), ("ficha", MIB), ("mapa", 4 * MIB)] {
        if objeto.get(campo).is_some_and(|valor| valor.to_string().len() > limite) {
            return Err(erro("tamanho_excedido", format!("/{campo}"), "Seção acima do limite."));
        }
    }
    let Value::Object(arquivos) = midias else {
        return Err(erro("midia_invalida", "/midias", "Informe um objeto de imagens."));
    };
    if arquivos.len() > 256 {
        return Err(erro("tamanho_excedido", "/midias", "Use até 256 imagens."));
    }
    let mut imagens = BTreeMap::new();
    let mut dimensoes = BTreeMap::new();
    let mut total = 0;
    let mut pixels = 0;
    for (id, valor) in arquivos {
        if id.is_empty() || id.len() > 100 || id.split('-').any(|parte| {
            parte.is_empty() || !parte.bytes().all(|byte| byte.is_ascii_lowercase() || byte.is_ascii_digit())
        }) {
            return Err(erro("midia_invalida", "/midias", "Use identificadores simples, sem caminhos."));
        }
        let caminho = format!("/midias/{id}");
        let Value::String(base64) = valor else {
            return Err(erro("midia_invalida", &caminho, "Informe o PNG em Base64."));
        };
        let erro_imagem = || erro("tamanho_excedido", &caminho, "O PNG excede 16 MiB.");
        let erro_total = || erro("tamanho_excedido", &caminho, "O conjunto de PNGs excede 64 MiB.");
        if base64.len() > LIMITE_IMAGEM.div_ceil(3) * 4 {
            return Err(erro_imagem());
        }
        // O último grupo de Base64 pode conter até dois bytes de preenchimento.
        if base64.len() > (LIMITE_MIDIAS - total).div_ceil(3) * 4 {
            return Err(erro_total());
        }
        let bytes = STANDARD.decode(&base64)
            .map_err(|_| erro("midia_invalida", &caminho, "Base64 inválido."))?;
        drop(base64);
        if bytes.len() > LIMITE_IMAGEM {
            return Err(erro_imagem());
        }
        total += bytes.len();
        if total > LIMITE_MIDIAS {
            return Err(erro_total());
        }
        dimensoes.insert(id.clone(), validar_png(&bytes, &caminho, &mut pixels)?);
        imagens.insert(id, bytes);
    }
    objeto.insert("dimensoes".into(), json!(dimensoes));
    Ok(Sessao { dados, imagens, respondeu: AtomicBool::new(false) })
}

#[tauri::command]
fn ler_rascunho(sessao: State<'_, Sessao>) -> Value {
    sessao.dados.clone()
}

#[tauri::command]
fn ler_png_editorial(sessao: State<'_, Sessao>, id: &str) -> Result<Response, &'static str> {
    sessao.imagens.get(id).cloned().map(Response::new).ok_or("Imagem indisponível.")
}

#[tauri::command]
fn comunicar_visualizacao(sessao: State<'_, Sessao>, erro: Option<Value>) {
    if !sessao.respondeu.swap(true, Ordering::Relaxed) {
        match erro {
            Some(erro) => responder(json!({ "estado": "erro", "erro": erro })),
            None => responder(json!({ "estado": "pronta", "versao": 1 })),
        }
    }
}

pub fn executar(mut contexto: tauri::Context<tauri::Wry>) {
    let sessao = ler_sessao().unwrap_or_else(|erro| encerrar_com_erro(erro));
    // A janela é criada na configuração privada antes de carregar o frontend.
    let janela = contexto.config_mut().app.windows.remove(0);
    let resultado = tauri::Builder::default()
        .manage(sessao)
        .setup(move |app| {
            let janela = WebviewWindowBuilder::from_config(app, &janela)?
                .title("Casa da Platina · Visualização editorial")
                .incognito(true)
                .initialization_script("window.visualizacaoEditorial = true;")
                .build()?;
            #[cfg(windows)]
            crate::player_do_guia::preparar(&janela);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            ler_rascunho,
            ler_png_editorial,
            comunicar_visualizacao,
            crate::abrir_referencia_oficial
        ])
        .run(contexto);
    if resultado.is_err() {
        encerrar_com_erro(erro("inicializacao", "/", "Não foi possível abrir a janela editorial."));
    }
}
