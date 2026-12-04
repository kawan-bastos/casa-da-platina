use std::collections::{BTreeMap, HashSet};

use crate::steam_proxy::{arquivo_de_icone_valido, DefinicaoConquistaSteam};

type Objeto<'a> = BTreeMap<&'a str, Valor<'a>>;
pub(super) type Desbloqueios = BTreeMap<String, Option<u32>>;

pub(super) enum CacheDoJogador {
    Aguardando,
    Confirmado(Desbloqueios),
}

enum Valor<'a> {
    Objeto(Objeto<'a>),
    Texto(&'a str),
    Inteiro(u32),
    Outro,
}

impl<'a> Valor<'a> {
    fn objeto(&self) -> Option<&Objeto<'a>> {
        match self {
            Self::Objeto(objeto) => Some(objeto),
            _ => None,
        }
    }

    fn texto(&self) -> Option<&'a str> {
        match self {
            Self::Texto(texto) => Some(texto),
            _ => None,
        }
    }

    fn inteiro(&self) -> Option<u32> {
        match self {
            Self::Inteiro(numero) => Some(*numero),
            _ => None,
        }
    }

    fn texto_localizado(&self) -> Option<String> {
        let texto = match self {
            Self::Objeto(traducoes) => ["brazilian", "portuguese", "english"]
                .iter()
                .filter_map(|idioma| traducoes.get(idioma)?.texto())
                .find(|texto| !texto.trim().is_empty()),
            _ => self.texto(),
        }?;
        (!texto.trim().is_empty()).then(|| texto.to_owned())
    }
}

fn ler_raiz(bytes: &[u8]) -> Option<Objeto<'_>> {
    let mut entrada = bytes;
    let raiz = ler_objeto(&mut entrada, 0)?;
    (entrada.is_empty() && raiz.len() == 1).then_some(raiz)
}

fn ler_objeto<'a>(entrada: &mut &'a [u8], profundidade: usize) -> Option<Objeto<'a>> {
    if profundidade > 24 {
        return None;
    }
    let mut objeto = BTreeMap::new();
    loop {
        let (&tipo, resto) = entrada.split_first()?;
        *entrada = resto;
        if matches!(tipo, 8 | 11) {
            return Some(objeto);
        }
        let chave = ler_texto(entrada)?;
        let valor = match tipo {
            0 => Valor::Objeto(ler_objeto(entrada, profundidade + 1)?),
            1 => Valor::Texto(ler_texto(entrada)?),
            2 => {
                let (numero, resto) = entrada.split_first_chunk::<4>()?;
                *entrada = resto;
                Valor::Inteiro(u32::from_le_bytes(*numero))
            }
            3 | 4 | 6 | 7 | 10 => {
                let tamanho = if matches!(tipo, 7 | 10) { 8 } else { 4 };
                *entrada = entrada.get(tamanho..)?;
                Valor::Outro
            }
            _ => return None,
        };
        if objeto.insert(chave, valor).is_some() {
            return None;
        }
    }
}

fn ler_texto<'a>(entrada: &mut &'a [u8]) -> Option<&'a str> {
    let fim = entrada.iter().position(|&byte| byte == 0)?;
    let (texto, resto) = entrada.split_at(fim);
    *entrada = &resto[1..];
    std::str::from_utf8(texto).ok()
}

pub(crate) fn identificador_de_conquista_valido(identificador: &str) -> bool {
    !identificador.is_empty()
        && identificador.len() <= 128
        && identificador
            .bytes()
            .all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'_' | b'-'))
}

pub(super) struct Esquema {
    grupos: BTreeMap<u32, BTreeMap<u32, DefinicaoConquistaSteam>>,
}

impl Esquema {
    pub(super) fn ler(bytes: &[u8], id_aplicativo: u32) -> Option<Self> {
        let raiz = ler_raiz(bytes)?;
        let jogo = raiz.get(id_aplicativo.to_string().as_str())?.objeto()?;
        let estatisticas = jogo.get("stats")?.objeto()?;
        let mut grupos = BTreeMap::new();
        let mut identificadores = HashSet::new();
        for (indice, estatistica) in estatisticas {
            let estatistica = estatistica.objeto()?;
            let tem_bits = estatistica.contains_key("bits");
            if !tem_bits && estatistica.get("type").and_then(Valor::texto) != Some("ACHIEVEMENTS") {
                continue;
            }
            let bits = estatistica.get("bits")?.objeto()?;
            let mut grupo = BTreeMap::new();
            for (posicao, conquista) in bits {
                let bit = posicao.parse::<u32>().ok()?;
                let conquista = conquista.objeto()?;
                let identificador = conquista.get("name")?.texto()?;
                if bit >= u32::BITS
                    || !identificador_de_conquista_valido(identificador)
                    || !identificadores.insert(identificador)
                {
                    return None;
                }
                let exibicao = conquista.get("display").and_then(Valor::objeto);
                let campo = |nome| exibicao?.get(nome);
                let definicao = DefinicaoConquistaSteam {
                    identificador: identificador.to_owned(),
                    titulo: campo("name").and_then(Valor::texto_localizado),
                    descricao: campo("desc").and_then(Valor::texto_localizado),
                    oculta: campo("hidden").and_then(Valor::inteiro) == Some(1)
                        || campo("hidden").and_then(Valor::texto) == Some("1"),
                    icone: campo("icon")
                        .and_then(Valor::texto)
                        .filter(|arquivo| arquivo_de_icone_valido(arquivo))
                        .map(str::to_owned),
                };
                if grupo.insert(bit, definicao).is_some() {
                    return None;
                }
            }
            if grupo.is_empty() || grupos.insert(indice.parse().ok()?, grupo).is_some() {
                return None;
            }
        }
        (!grupos.is_empty()).then_some(Self { grupos })
    }

    pub(super) fn definicoes(&self) -> Vec<DefinicaoConquistaSteam> {
        self.grupos
            .values()
            .flat_map(BTreeMap::values)
            .cloned()
            .collect()
    }

    pub(super) fn ler_desbloqueios(&self, bytes: &[u8]) -> Option<CacheDoJogador> {
        let raiz = ler_raiz(bytes)?;
        let cache = raiz.get("cache")?.objeto()?;
        let crc = cache.get("crc")?.inteiro()?;
        cache.get("PendingChanges")?.inteiro()?;
        let mut desbloqueios = BTreeMap::new();
        let mut grupos_presentes = 0;
        for (indice, grupo) in &self.grupos {
            let Some(estatistica) = cache.get(indice.to_string().as_str()) else {
                continue;
            };
            let estatistica = estatistica.objeto()?;
            let mascara = estatistica.get("data")?.inteiro()?;
            let bits_do_grupo = grupo.keys().fold(0, |bits, bit| bits | (1 << bit));
            if mascara & !bits_do_grupo != 0 {
                return None;
            }
            let horarios = estatistica.get("AchievementTimes").map(Valor::objeto);
            let horarios = match horarios {
                Some(horarios) => Some(horarios?),
                None => None,
            };
            grupos_presentes += 1;
            for (bit, conquista) in grupo {
                if mascara & (1 << bit) != 0 {
                    let horario = horarios
                        .and_then(|horarios| horarios.get(bit.to_string().as_str()))
                        .and_then(Valor::inteiro)
                        .filter(|&horario| horario != 0);
                    desbloqueios.insert(conquista.identificador.clone(), horario);
                }
            }
        }
        // A Steam também grava arquivos vazios com CRC zero antes de carregar o histórico.
        Some(
            if crc != 0 || grupos_presentes == self.grupos.len() || !desbloqueios.is_empty() {
                CacheDoJogador::Confirmado(desbloqueios)
            } else {
                CacheDoJogador::Aguardando
            },
        )
    }
}

#[cfg(test)]
pub(super) mod testes {
    use super::*;

    pub(in crate::rastreamento_steam) fn secao(chave: &str, campos: &[Vec<u8>]) -> Vec<u8> {
        let mut bytes = vec![0];
        bytes.extend(chave.as_bytes());
        bytes.push(0);
        bytes.extend(campos.iter().flatten());
        bytes.push(8);
        bytes
    }

    fn texto(chave: &str, valor: &str) -> Vec<u8> {
        let mut bytes = vec![1];
        bytes.extend(chave.as_bytes());
        bytes.push(0);
        bytes.extend(valor.as_bytes());
        bytes.push(0);
        bytes
    }

    pub(in crate::rastreamento_steam) fn numero(chave: &str, valor: u32) -> Vec<u8> {
        let mut bytes = vec![2];
        bytes.extend(chave.as_bytes());
        bytes.push(0);
        bytes.extend(valor.to_le_bytes());
        bytes
    }

    pub(in crate::rastreamento_steam) fn esquema_binario() -> Vec<u8> {
        let arma = secao(
            "12",
            &[
                texto("name", "EP2_11"),
                secao(
                    "display",
                    &[secao("name", &[texto("brazilian", "A arma \"B\"")])],
                ),
            ],
        );
        let cartas = secao("31", &[texto("name", "CARD_COLLECTOR")]);
        let grupo = secao(
            "54",
            &[
                texto("type", "ACHIEVEMENTS"),
                secao("bits", &[arma, cartas]),
            ],
        );
        let mut esquema = secao("292030", &[secao("stats", &[grupo])]);
        esquema.push(8);
        esquema
    }

    pub(in crate::rastreamento_steam) fn jogador_binario(
        crc: u32,
        estatisticas: &[Vec<u8>],
    ) -> Vec<u8> {
        let mut campos = vec![numero("crc", crc), numero("PendingChanges", 0)];
        campos.extend_from_slice(estatisticas);
        let mut jogador = secao("cache", &campos);
        jogador.push(8);
        jogador
    }

    #[test]
    fn le_ep2_11_com_horario_e_reconhece_o_bit_31() {
        let esquema = Esquema::ler(&esquema_binario(), 292030).unwrap();
        assert_eq!(
            esquema.grupos[&54][&12].titulo.as_deref(),
            Some("A arma \"B\"")
        );
        let horario = 1_796_000_000;
        let jogador = jogador_binario(
            123,
            &[secao(
                "54",
                &[
                    numero("data", (1 << 31) | (1 << 12)),
                    secao("AchievementTimes", &[numero("12", horario)]),
                ],
            )],
        );
        let Some(CacheDoJogador::Confirmado(desbloqueios)) = esquema.ler_desbloqueios(&jogador)
        else {
            panic!("O cache deveria confirmar os desbloqueios.");
        };
        assert_eq!(desbloqueios["EP2_11"], Some(horario));
        assert_eq!(desbloqueios["CARD_COLLECTOR"], None);
    }

    #[test]
    fn so_confirma_zero_com_cache_inicializado_e_recusa_gravacao_parcial() {
        let esquema = Esquema::ler(&esquema_binario(), 292030).unwrap();
        assert!(
            matches!(esquema.ler_desbloqueios(&jogador_binario(123, &[])),
            Some(CacheDoJogador::Confirmado(desbloqueios)) if desbloqueios.is_empty())
        );
        assert!(matches!(
            esquema.ler_desbloqueios(&jogador_binario(0, &[])),
            Some(CacheDoJogador::Aguardando)
        ));
        let jogador = jogador_binario(123, &[secao("54", &[numero("data", 1 << 12)])]);
        for fim in 0..jogador.len() {
            assert!(esquema.ler_desbloqueios(&jogador[..fim]).is_none());
        }
        assert!(esquema
            .ler_desbloqueios(&jogador_binario(123, &[secao("54", &[numero("data", 1)])]))
            .is_none());
        assert!(Esquema::ler(&esquema_binario(), 620).is_none());
    }
}
