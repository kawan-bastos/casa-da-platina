use std::{
    collections::{HashMap, HashSet},
    io::Cursor,
};

use base64::{engine::general_purpose::STANDARD, Engine};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};

use super::{
    exigir_texto,
    guia::{validar_objeto_spoiler, validar_spoiler},
    indexar, lista_de_objetos, validar_identificador, validar_referencias, Guia, Spoiler,
};

const LIMITE_DIMENSAO_PNG: u32 = 4096;

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Mapa {
    pub identificador: String,
    pub titulo: String,
    #[serde(default)]
    pub camadas: Vec<CamadaDeMapa>,
    pub regioes: Vec<RegiaoDeMapa>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct CamadaDeMapa {
    pub identificador: String,
    pub titulo: String,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct RegiaoDeMapa {
    pub identificador: String,
    pub titulo: String,
    pub imagem: String,
    pub largura: u32,
    pub altura: u32,
    #[serde(default)]
    pub marcadores: Vec<MarcadorDeMapa>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct MarcadorDeMapa {
    pub identificador: String,
    pub titulo: String,
    pub texto: String,
    pub camada: String,
    pub x: f64,
    pub y: f64,
    #[serde(default)]
    pub conquistas: Vec<String>,
    #[serde(default)]
    pub itens: Vec<String>,
    pub spoiler: Option<Spoiler>,
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct ArquivoDeMapa {
    caminho: String,
    conteudo_base64: String,
}

pub(super) fn validar_objetos(pacote: &Map<String, Value>) -> Result<(), String> {
    lista_de_objetos(pacote, "arquivos_de_mapa")?;
    for mapa in lista_de_objetos(pacote, "mapas")? {
        lista_de_objetos(mapa, "camadas")?;
        for regiao in lista_de_objetos(mapa, "regioes")? {
            for marcador in lista_de_objetos(regiao, "marcadores")? {
                validar_objeto_spoiler(marcador)?;
            }
        }
    }
    Ok(())
}

pub(super) fn validar_mapas(mapas: &[Mapa], guia: Option<&Guia>) -> Result<(), String> {
    if mapas.is_empty() {
        return Err("Inclua pelo menos um mapa no esquema 3.".into());
    }
    indexar("mapa", mapas.iter().map(|mapa| mapa.identificador.as_str()))?;

    let etapas: HashSet<_> = guia
        .into_iter()
        .flat_map(|guia| &guia.etapas)
        .map(|etapa| etapa.identificador.as_str())
        .collect();
    let conquistas: HashSet<_> = guia
        .into_iter()
        .flat_map(|guia| &guia.conquistas)
        .map(|conquista| conquista.identificador.as_str())
        .collect();
    let itens: HashSet<_> = guia
        .into_iter()
        .flat_map(|guia| &guia.listas)
        .flat_map(|lista| &lista.itens)
        .map(|item| item.identificador.as_str())
        .collect();

    for mapa in mapas {
        exigir_texto("título do mapa", &mapa.titulo)?;
        if mapa.regioes.is_empty() {
            return Err(format!(
                "Inclua pelo menos uma região no mapa «{}».",
                mapa.identificador
            ));
        }
        indexar(
            "região",
            mapa.regioes
                .iter()
                .map(|regiao| regiao.identificador.as_str()),
        )?;
        indexar(
            "marcador",
            mapa.regioes
                .iter()
                .flat_map(|regiao| &regiao.marcadores)
                .map(|marcador| marcador.identificador.as_str()),
        )?;
        let camadas = indexar(
            "camada",
            mapa.camadas
                .iter()
                .map(|camada| camada.identificador.as_str()),
        )?;
        for camada in &mapa.camadas {
            exigir_texto("título da camada", &camada.titulo)?;
        }

        for regiao in &mapa.regioes {
            exigir_texto("título da região", &regiao.titulo)?;
            validar_caminho_de_imagem(&regiao.imagem)?;
            for marcador in &regiao.marcadores {
                exigir_texto("título do marcador", &marcador.titulo)?;
                exigir_texto("texto do marcador", &marcador.texto)?;
                if !camadas.contains(marcador.camada.as_str()) {
                    return Err(format!(
                        "Referência de camada desconhecida: {}.",
                        marcador.camada
                    ));
                }
                if !(0.0..=f64::from(regiao.largura)).contains(&marcador.x)
                    || !(0.0..=f64::from(regiao.altura)).contains(&marcador.y)
                {
                    return Err(format!(
                        "Coordenadas do marcador «{}» fora dos limites da região «{}».",
                        marcador.identificador, regiao.identificador
                    ));
                }
                validar_referencias("conquista", &marcador.conquistas, &conquistas)?;
                validar_referencias("item de lista", &marcador.itens, &itens)?;
                validar_spoiler(marcador.spoiler.as_ref(), &etapas)?;
            }
        }
    }
    Ok(())
}

fn validar_caminho_de_imagem(caminho: &str) -> Result<(), String> {
    let identificador = caminho
        .strip_prefix("mapas/")
        .and_then(|nome| nome.strip_suffix(".png"));
    if !identificador.is_some_and(|nome| validar_identificador("nome do arquivo", nome).is_ok()) {
        return Err(format!(
            "Caminho de imagem inválido: «{caminho}». Use mapas/nome-da-imagem.png."
        ));
    }
    Ok(())
}

pub(super) fn validar_imagens(mapas: &[Mapa], arquivos: &[ArquivoDeMapa]) -> Result<(), String> {
    let mut imagens = HashMap::new();
    for arquivo in arquivos {
        let caminho = arquivo.caminho.as_str();
        validar_caminho_de_imagem(caminho)?;
        if imagens.contains_key(caminho) {
            return Err(format!("Caminho de imagem repetido: «{caminho}»."));
        }
        let bytes = arquivo.decodificar()?;
        imagens.insert(caminho, arquivo.validar_png(&bytes)?);
    }
    for regiao in mapas.iter().flat_map(|mapa| &mapa.regioes) {
        let dimensoes = imagens
            .get(regiao.imagem.as_str())
            .ok_or_else(|| imagem_ausente(regiao))?;
        validar_dimensoes(regiao, *dimensoes)?;
    }
    Ok(())
}

pub(super) fn ler_imagem(
    regiao: &RegiaoDeMapa,
    arquivos: &[ArquivoDeMapa],
) -> Result<Vec<u8>, String> {
    let arquivo = arquivos
        .iter()
        .find(|arquivo| arquivo.caminho == regiao.imagem)
        .ok_or_else(|| imagem_ausente(regiao))?;
    let bytes = arquivo.decodificar()?;
    validar_dimensoes(regiao, arquivo.validar_png(&bytes)?)?;
    Ok(bytes)
}

fn imagem_ausente(regiao: &RegiaoDeMapa) -> String {
    format!(
        "Imagem «{}» não encontrada nos arquivos do pacote.",
        regiao.imagem
    )
}

fn validar_dimensoes(regiao: &RegiaoDeMapa, dimensoes: (u32, u32)) -> Result<(), String> {
    if dimensoes != (regiao.largura, regiao.altura) {
        return Err(format!(
            "As dimensões da região «{}» devem corresponder à imagem ({} × {}).",
            regiao.identificador, dimensoes.0, dimensoes.1
        ));
    }
    Ok(())
}

impl ArquivoDeMapa {
    fn decodificar(&self) -> Result<Vec<u8>, String> {
        STANDARD.decode(&self.conteudo_base64).map_err(|_| {
            format!(
                "A imagem «{}» deve estar codificada em Base64.",
                self.caminho
            )
        })
    }

    fn validar_png(&self, bytes: &[u8]) -> Result<(u32, u32), String> {
        let erro_png = || {
            format!(
                "A imagem «{}» deve ser um PNG estático válido.",
                self.caminho
            )
        };
        let mut leitor = png::Decoder::new(Cursor::new(bytes))
            .read_info()
            .map_err(|_| erro_png())?;
        let info = leitor.info();
        let (largura, altura) = (info.width, info.height);
        if info.animation_control.is_some() {
            return Err(erro_png());
        }
        if largura > LIMITE_DIMENSAO_PNG || altura > LIMITE_DIMENSAO_PNG {
            return Err(format!(
                "A imagem «{}» deve ter no máximo {LIMITE_DIMENSAO_PNG} pixels por lado.",
                self.caminho
            ));
        }
        while leitor.next_row().map_err(|_| erro_png())?.is_some() {}
        leitor.finish().map_err(|_| erro_png())?;
        Ok((largura, altura))
    }
}
