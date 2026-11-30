use std::{collections::HashSet, num::NonZeroU32};

use semver::Version;
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use url::Url;

mod guia;
mod mapa;

pub use guia::{
    Alerta, Conquista, Etapa, Guia, ItemDeLista, ListaDeVerificacao, PreRequisito, Spoiler,
    TipoAlerta, TipoPreRequisito,
};
use mapa::ArquivoDeMapa;
pub use mapa::{CamadaDeMapa, Mapa, MarcadorDeMapa, RegiaoDeMapa};

const ESQUEMA_CATALOGO: u64 = 1;
const ESQUEMA_GUIA: u64 = 2;
const ESQUEMA_MAPAS: u64 = 3;

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Pacote {
    pub versao_esquema: u32,
    pub manifesto: Manifesto,
    pub jogo: Jogo,
    pub conteudos: Vec<Conteudo>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub guia: Option<Guia>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub mapas: Vec<Mapa>,
    #[serde(default, skip_serializing)]
    arquivos_de_mapa: Vec<ArquivoDeMapa>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Manifesto {
    pub identificador: String,
    pub versao_pacote: String,
    pub fonte: Fonte,
    pub licenca: Licenca,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Fonte {
    pub nome: String,
    pub autoria: String,
    pub endereco: Option<String>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Licenca {
    pub identificador: String,
    pub endereco: Option<String>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Jogo {
    pub identificador: String,
    pub titulo: String,
    pub descricao: String,
    pub plataformas: Vec<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub id_aplicativo_steam: Option<NonZeroU32>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Conteudo {
    pub identificador: String,
    pub tipo: TipoConteudo,
    pub titulo: String,
    pub texto: String,
}

#[derive(Debug, Deserialize, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum TipoConteudo {
    Nota,
    Referencia,
}

pub fn validar_pacote(arquivo: &str) -> Result<Pacote, String> {
    let pacote = ler_pacote_instalado(arquivo)?;
    if !pacote.mapas.is_empty() {
        mapa::validar_imagens(&pacote.mapas, &pacote.arquivos_de_mapa)?;
    }
    Ok(pacote)
}

pub(crate) fn ler_pacote_instalado(arquivo: &str) -> Result<Pacote, String> {
    let arquivo = arquivo.strip_prefix('\u{feff}').unwrap_or(arquivo);
    let objeto: Map<String, Value> = serde_json::from_str(arquivo).map_err(mensagem_de_leitura)?;
    let versao_esquema = objeto
        .get("versao_esquema")
        .and_then(Value::as_u64)
        .ok_or("Informe a versão do esquema como um número inteiro sem sinal.")?;
    match versao_esquema {
        ESQUEMA_CATALOGO if objeto.contains_key("guia") => {
            return Err("O campo guia exige a versão 2 do esquema.".into());
        }
        ESQUEMA_CATALOGO | ESQUEMA_GUIA | ESQUEMA_MAPAS => {}
        _ => {
            return Err(format!(
                "Versão de esquema {versao_esquema} incompatível. Esta versão do aplicativo aceita os esquemas {ESQUEMA_CATALOGO}, {ESQUEMA_GUIA} e {ESQUEMA_MAPAS}."
            ));
        }
    }
    if versao_esquema != ESQUEMA_MAPAS
        && (objeto.contains_key("mapas") || objeto.contains_key("arquivos_de_mapa"))
    {
        return Err("Os campos mapas e arquivos_de_mapa exigem a versão 3 do esquema.".into());
    }

    validar_objetos(&objeto)?;
    if versao_esquema == ESQUEMA_GUIA || objeto.contains_key("guia") {
        guia::validar_objetos(&objeto)?;
    }
    if versao_esquema == ESQUEMA_MAPAS {
        mapa::validar_objetos(&objeto)?;
    }
    let pacote: Pacote = serde_json::from_str(arquivo).map_err(mensagem_de_leitura)?;
    let manifesto = &pacote.manifesto;
    validar_identificador("identificador do pacote", &manifesto.identificador)?;
    Version::parse(&manifesto.versao_pacote)
        .map_err(|_| "Informe uma versão de pacote semântica válida, como 1.0.0.".to_string())?;
    exigir_texto("nome da fonte", &manifesto.fonte.nome)?;
    exigir_texto("autoria da fonte", &manifesto.fonte.autoria)?;
    exigir_texto("identificador da licença", &manifesto.licenca.identificador)?;
    validar_endereco("endereço da fonte", manifesto.fonte.endereco.as_deref())?;
    validar_endereco("endereço da licença", manifesto.licenca.endereco.as_deref())?;

    let jogo = &pacote.jogo;
    validar_identificador("identificador do jogo", &jogo.identificador)?;
    exigir_texto("título do jogo", &jogo.titulo)?;
    exigir_texto("descrição do jogo", &jogo.descricao)?;
    if jogo.plataformas.is_empty() {
        return Err("Informe pelo menos uma plataforma para o jogo.".to_string());
    }

    let mut plataformas = HashSet::new();
    for plataforma in &jogo.plataformas {
        exigir_texto("nome da plataforma", plataforma)?;
        if !plataformas.insert(plataforma.trim().to_lowercase()) {
            return Err(format!("Plataforma repetida no jogo: {plataforma}."));
        }
    }

    let mut identificadores = HashSet::new();
    for conteudo in &pacote.conteudos {
        validar_identificador("identificador do conteúdo", &conteudo.identificador)?;
        if !identificadores.insert(&conteudo.identificador) {
            return Err(format!(
                "Identificador de conteúdo repetido: {}.",
                conteudo.identificador
            ));
        }
        exigir_texto("título do conteúdo", &conteudo.titulo)?;
        exigir_texto("texto do conteúdo", &conteudo.texto)?;
    }

    if let Some(guia) = &pacote.guia {
        guia.validar()?;
    }
    if versao_esquema == ESQUEMA_MAPAS {
        mapa::validar_mapas(&pacote.mapas, pacote.guia.as_ref())?;
    }

    Ok(pacote)
}

impl Pacote {
    pub(crate) fn ler_imagem_de_mapa(&self, mapa: &str, regiao: &str) -> Result<Vec<u8>, String> {
        let regiao = self
            .mapas
            .iter()
            .find(|entrada| entrada.identificador == mapa)
            .and_then(|mapa| {
                mapa.regioes
                    .iter()
                    .find(|entrada| entrada.identificador == regiao)
            })
            .ok_or("A região do mapa não foi encontrada neste pacote.")?;
        mapa::ler_imagem(regiao, &self.arquivos_de_mapa)
    }
}

fn mensagem_de_leitura(erro: serde_json::Error) -> String {
    let motivo = if erro.is_data() {
        "Estrutura de pacote inválida. Confira os nomes, os campos obrigatórios e os tipos dos valores."
    } else {
        "O arquivo contém JSON inválido."
    };
    format!("{motivo} Linha {}, coluna {}.", erro.line(), erro.column())
}

fn validar_objetos(pacote: &Map<String, Value>) -> Result<(), String> {
    let manifesto = pacote
        .get("manifesto")
        .and_then(Value::as_object)
        .ok_or("Informe o campo manifesto como um objeto JSON.")?;

    for (campo, valor) in [
        ("manifesto.fonte", manifesto.get("fonte")),
        ("manifesto.licenca", manifesto.get("licenca")),
    ] {
        if !valor.is_some_and(Value::is_object) {
            return Err(format!("Informe o campo {campo} como um objeto JSON."));
        }
    }

    let jogo = pacote
        .get("jogo")
        .and_then(Value::as_object)
        .ok_or("Informe o campo jogo como um objeto JSON.")?;
    if let Some(valor) = jogo.get("id_aplicativo_steam") {
        let id_aplicativo = valor
            .as_u64()
            .and_then(|numero| u32::try_from(numero).ok())
            .and_then(NonZeroU32::new);
        if id_aplicativo.is_none() {
            return Err(
                "Informe jogo.id_aplicativo_steam como um AppID inteiro de 1 a 4294967295.".into(),
            );
        }
    }

    let conteudos = pacote
        .get("conteudos")
        .and_then(Value::as_array)
        .ok_or("Informe o campo conteudos como uma lista JSON.")?;
    if let Some(posicao) = conteudos.iter().position(|conteudo| !conteudo.is_object()) {
        return Err(format!(
            "O item {} da lista de conteúdos deve ser um objeto JSON.",
            posicao + 1
        ));
    }
    Ok(())
}

fn lista_de_objetos<'a>(
    objeto: &'a Map<String, Value>,
    campo: &str,
) -> Result<Vec<&'a Map<String, Value>>, String> {
    let Some(valor) = objeto.get(campo) else {
        return Ok(Vec::new());
    };
    let lista = valor
        .as_array()
        .ok_or_else(|| format!("Informe o campo {campo} como uma lista JSON."))?;
    lista
        .iter()
        .enumerate()
        .map(|(posicao, entrada)| {
            entrada.as_object().ok_or_else(|| {
                format!(
                    "O item {} da lista {campo} deve ser um objeto JSON.",
                    posicao + 1
                )
            })
        })
        .collect()
}

fn indexar<'a>(
    tipo: &str,
    identificadores: impl IntoIterator<Item = &'a str>,
) -> Result<HashSet<&'a str>, String> {
    let mut indice = HashSet::new();
    for identificador in identificadores {
        validar_identificador(&format!("identificador de {tipo}"), identificador)?;
        if !indice.insert(identificador) {
            return Err(format!(
                "Identificador de {tipo} repetido: {identificador}."
            ));
        }
    }
    Ok(indice)
}

fn validar_referencias(
    tipo: &str,
    referencias: &[String],
    indice: &HashSet<&str>,
) -> Result<(), String> {
    let mut encontrados = HashSet::new();
    for referencia in referencias {
        if !indice.contains(referencia.as_str()) {
            return Err(format!("Referência de {tipo} desconhecida: {referencia}."));
        }
        if !encontrados.insert(referencia) {
            return Err(format!("Referência de {tipo} repetida: {referencia}."));
        }
    }
    Ok(())
}

fn exigir_texto(campo: &str, valor: &str) -> Result<(), String> {
    if valor.trim().is_empty() {
        return Err(format!("Preencha o campo de {campo}."));
    }
    Ok(())
}

pub(crate) fn validar_identificador(campo: &str, valor: &str) -> Result<(), String> {
    let tem_formato_valido = valor.split('-').all(|parte| {
        !parte.is_empty()
            && parte
                .bytes()
                .all(|caractere| caractere.is_ascii_lowercase() || caractere.is_ascii_digit())
    });
    if !tem_formato_valido {
        return Err(format!(
            "O {campo} deve usar letras minúsculas sem acentos ou números, separados por hífens simples."
        ));
    }
    Ok(())
}

fn validar_endereco(campo: &str, endereco: Option<&str>) -> Result<(), String> {
    let Some(endereco) = endereco else {
        return Ok(());
    };
    let tem_endereco_valido = (endereco.starts_with("https://") || endereco.starts_with("http://"))
        && !endereco.chars().any(char::is_whitespace)
        && Url::parse(endereco).is_ok_and(|url| {
            url.has_host() && url.username().is_empty() && url.password().is_none()
        });
    if !tem_endereco_valido {
        return Err(format!(
            "Informe um {campo} HTTP ou HTTPS válido, sem credenciais."
        ));
    }
    Ok(())
}
