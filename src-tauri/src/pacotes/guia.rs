use std::collections::HashSet;

use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};

use super::{exigir_texto, validar_identificador};

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Guia {
    pub etapas: Vec<Etapa>,
    #[serde(default)]
    pub conquistas: Vec<Conquista>,
    #[serde(default)]
    pub listas: Vec<ListaDeVerificacao>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Etapa {
    pub identificador: String,
    pub titulo: String,
    pub texto: String,
    pub dlc: Option<String>,
    #[serde(default)]
    pub conquistas: Vec<String>,
    #[serde(default)]
    pub listas: Vec<String>,
    #[serde(default)]
    pub pre_requisitos: Vec<PreRequisito>,
    #[serde(default)]
    pub alertas: Vec<Alerta>,
    pub spoiler: Option<Spoiler>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Conquista {
    pub identificador: String,
    pub titulo: String,
    pub texto: String,
    pub dlc: Option<String>,
    #[serde(default)]
    pub listas: Vec<String>,
    pub spoiler: Option<Spoiler>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ListaDeVerificacao {
    pub identificador: String,
    pub titulo: String,
    pub dlc: Option<String>,
    pub itens: Vec<ItemDeLista>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ItemDeLista {
    pub identificador: String,
    pub texto: String,
    pub spoiler: Option<Spoiler>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Alerta {
    pub identificador: String,
    pub tipo: TipoAlerta,
    pub texto: String,
    pub spoiler: Option<Spoiler>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum TipoAlerta {
    Perdivel,
    PontoDeNaoRetorno,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct PreRequisito {
    pub tipo: TipoPreRequisito,
    pub identificador: String,
}

#[derive(Debug, Clone, Copy, Deserialize, PartialEq, Eq, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum TipoPreRequisito {
    Etapa,
    Conquista,
    ItemDeLista,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Spoiler {
    pub revelar_na_etapa: String,
    pub texto: String,
}

impl Guia {
    pub(super) fn validar(&self) -> Result<(), String> {
        if self.etapas.is_empty() {
            return Err("Inclua pelo menos uma etapa no guia.".into());
        }

        let etapas = indexar(
            "etapa",
            self.etapas.iter().map(|etapa| etapa.identificador.as_str()),
        )?;
        let conquistas = indexar(
            "conquista",
            self.conquistas
                .iter()
                .map(|conquista| conquista.identificador.as_str()),
        )?;
        let listas = indexar(
            "lista de verificação",
            self.listas.iter().map(|lista| lista.identificador.as_str()),
        )?;
        let itens = indexar(
            "item de lista",
            self.listas
                .iter()
                .flat_map(|lista| &lista.itens)
                .map(|item| item.identificador.as_str()),
        )?;
        indexar(
            "alerta",
            self.etapas
                .iter()
                .flat_map(|etapa| &etapa.alertas)
                .map(|alerta| alerta.identificador.as_str()),
        )?;

        for lista in &self.listas {
            exigir_texto("título da lista de verificação", &lista.titulo)?;
            validar_dlc(lista.dlc.as_deref())?;
            if lista.itens.is_empty() {
                return Err(format!(
                    "Inclua pelo menos um item na lista «{}».",
                    lista.identificador
                ));
            }
            for item in &lista.itens {
                exigir_texto("texto do item de lista", &item.texto)?;
                validar_spoiler(item.spoiler.as_ref(), &etapas)?;
            }
        }

        for conquista in &self.conquistas {
            exigir_texto("título da conquista", &conquista.titulo)?;
            exigir_texto("texto da conquista", &conquista.texto)?;
            validar_dlc(conquista.dlc.as_deref())?;
            validar_referencias("lista de verificação", &conquista.listas, &listas)?;
            validar_spoiler(conquista.spoiler.as_ref(), &etapas)?;
        }

        let mut etapas_anteriores = HashSet::new();
        for etapa in &self.etapas {
            exigir_texto("título da etapa", &etapa.titulo)?;
            exigir_texto("texto da etapa", &etapa.texto)?;
            validar_dlc(etapa.dlc.as_deref())?;
            validar_referencias("conquista", &etapa.conquistas, &conquistas)?;
            validar_referencias("lista de verificação", &etapa.listas, &listas)?;
            validar_spoiler(etapa.spoiler.as_ref(), &etapas)?;
            validar_pre_requisitos(
                &etapa.pre_requisitos,
                &etapas_anteriores,
                &conquistas,
                &itens,
            )?;

            for alerta in &etapa.alertas {
                exigir_texto("texto do alerta", &alerta.texto)?;
                validar_spoiler(alerta.spoiler.as_ref(), &etapas)?;
            }
            etapas_anteriores.insert(etapa.identificador.as_str());
        }

        Ok(())
    }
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

fn validar_pre_requisitos(
    requisitos: &[PreRequisito],
    etapas_anteriores: &HashSet<&str>,
    conquistas: &HashSet<&str>,
    itens: &HashSet<&str>,
) -> Result<(), String> {
    let mut encontrados = HashSet::new();
    for requisito in requisitos {
        let identificador = requisito.identificador.as_str();
        let (tipo, indice) = match requisito.tipo {
            TipoPreRequisito::Etapa => ("etapa anterior", etapas_anteriores),
            TipoPreRequisito::Conquista => ("conquista", conquistas),
            TipoPreRequisito::ItemDeLista => ("item de lista", itens),
        };
        if !indice.contains(identificador) {
            return Err(format!(
                "Pré-requisito de {tipo} inválido: {identificador}."
            ));
        }
        if !encontrados.insert((requisito.tipo, identificador)) {
            return Err(format!(
                "Pré-requisito de {tipo} repetido: {identificador}."
            ));
        }
    }
    Ok(())
}

fn validar_spoiler(spoiler: Option<&Spoiler>, etapas: &HashSet<&str>) -> Result<(), String> {
    if let Some(spoiler) = spoiler {
        exigir_texto("texto do spoiler", &spoiler.texto)?;
        if !etapas.contains(spoiler.revelar_na_etapa.as_str()) {
            return Err(format!(
                "Etapa de revelação desconhecida: {}.",
                spoiler.revelar_na_etapa
            ));
        }
    }
    Ok(())
}

fn validar_dlc(dlc: Option<&str>) -> Result<(), String> {
    if let Some(dlc) = dlc {
        exigir_texto("nome da DLC", dlc)?;
    }
    Ok(())
}

pub(super) fn validar_objetos(pacote: &Map<String, Value>) -> Result<(), String> {
    let guia = pacote
        .get("guia")
        .and_then(Value::as_object)
        .ok_or("Informe o campo guia como um objeto JSON no esquema 2.")?;

    for etapa in lista_de_objetos(guia, "etapas")? {
        validar_objeto_spoiler(etapa)?;
        lista_de_objetos(etapa, "pre_requisitos")?;
        for alerta in lista_de_objetos(etapa, "alertas")? {
            validar_objeto_spoiler(alerta)?;
        }
    }

    for conquista in lista_de_objetos(guia, "conquistas")? {
        validar_objeto_spoiler(conquista)?;
    }
    for lista in lista_de_objetos(guia, "listas")? {
        for item in lista_de_objetos(lista, "itens")? {
            validar_objeto_spoiler(item)?;
        }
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

fn validar_objeto_spoiler(entrada: &Map<String, Value>) -> Result<(), String> {
    if entrada
        .get("spoiler")
        .is_some_and(|valor| !valor.is_null() && !valor.is_object())
    {
        return Err("Informe o campo spoiler como um objeto JSON.".into());
    }
    Ok(())
}
