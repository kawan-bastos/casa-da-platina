use std::{borrow::Cow, collections::HashSet, env, io::Read, num::NonZeroU32, time::Duration};

use reqwest::{blocking::Client, header, redirect, retry};
use serde::{de::DeserializeOwned, Deserialize, Serialize};
use serde_json::{json, Value};
use url::{Host, Url};

use crate::steam_local::{conquistas_validas, id_steam64_valido, ConquistaSteam, JogoSteam};

const VARIAVEL_PROXY: &str = "CASA_DA_PLATINA_STEAM_URL_PROXY";
const ENDERECO_COMPILADO: Option<&str> = option_env!("CASA_DA_PLATINA_STEAM_URL_PROXY");
const LIMITE_RESPOSTA: u64 = 10 * 1024 * 1024;
const PERFIL_INVALIDO: &str = "Informe um SteamID64 ou uma URL de perfil da Comunidade Steam.";

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct ErroSteam {
    pub codigo: &'static str,
    pub mensagem: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub tentar_novamente_em_segundos: Option<u64>,
}

#[derive(Clone, Debug, Deserialize, PartialEq, Eq, Serialize)]
pub struct DefinicaoConquistaSteam {
    pub(crate) identificador: String,
    pub(crate) titulo: Option<String>,
    pub(crate) descricao: Option<String>,
    pub(crate) oculta: bool,
    pub(crate) icone: Option<String>,
}

#[derive(Deserialize, Serialize)]
pub struct AtualizacaoSteam {
    identificador: String,
    versao: String,
    publicada_em: String,
    trecho: Option<String>,
}

pub(crate) fn arquivo_de_icone_valido(arquivo: &str) -> bool {
    arquivo.strip_suffix(".jpg").is_some_and(|hash| {
        hash.len() == 40
            && hash
                .bytes()
                .all(|byte| byte.is_ascii_digit() || (b'a'..=b'f').contains(&byte))
    })
}

impl ErroSteam {
    pub(crate) fn novo(codigo: &'static str, mensagem: impl Into<String>) -> Self {
        Self {
            codigo,
            mensagem: mensagem.into(),
            tentar_novamente_em_segundos: None,
        }
    }
}

impl From<&'static str> for ErroSteam {
    fn from(mensagem: &'static str) -> Self {
        Self::novo("dados_locais", mensagem)
    }
}

impl From<String> for ErroSteam {
    fn from(mensagem: String) -> Self {
        Self::novo("dados_locais", mensagem)
    }
}

#[derive(Deserialize)]
struct RespostaDoProxy<Dados> {
    dados: Dados,
}

#[derive(Deserialize)]
struct PerfilDoProxy {
    #[serde(rename = "idSteam64")]
    id_steam64: String,
}

#[derive(Deserialize)]
struct FalhaDoProxy {
    erro: CodigoDoProxy,
}

#[derive(Deserialize)]
struct CodigoDoProxy {
    codigo: String,
}

pub struct ProxySteam {
    endereco: Url,
    cliente: Client,
}

fn endereco_configurado(
    em_execucao: Result<String, env::VarError>,
    compilado: Option<&str>,
) -> Result<Cow<'_, str>, ErroSteam> {
    match em_execucao {
        Ok(endereco) if !endereco.trim().is_empty() => Ok(Cow::Owned(endereco)),
        Err(env::VarError::NotUnicode(_)) => Err(erro_endereco()),
        _ => compilado
            .filter(|endereco| !endereco.trim().is_empty())
            .map(Cow::Borrowed)
            .ok_or_else(|| {
                ErroSteam::novo(
                    "proxy_nao_configurado",
                    "O endereço do proxy Steam ainda não foi configurado.",
                )
            }),
    }
}

impl ProxySteam {
    pub fn esta_configurado() -> bool {
        match env::var(VARIAVEL_PROXY) {
            Err(env::VarError::NotUnicode(_)) => true,
            configuracao => endereco_configurado(configuracao, ENDERECO_COMPILADO).is_ok(),
        }
    }

    pub fn do_ambiente() -> Result<Self, ErroSteam> {
        Self::novo(&endereco_configurado(
            env::var(VARIAVEL_PROXY),
            ENDERECO_COMPILADO,
        )?)
    }

    pub fn novo(endereco: &str) -> Result<Self, ErroSteam> {
        let endereco = Url::parse(endereco.trim()).map_err(|_| erro_endereco())?;
        let eh_loopback = match endereco.host() {
            Some(Host::Ipv4(ip)) => ip.is_loopback(),
            Some(Host::Ipv6(ip)) => ip.is_loopback(),
            _ => false,
        };
        if !endereco.has_host()
            || !(endereco.scheme() == "https" || (endereco.scheme() == "http" && eh_loopback))
            || !endereco.username().is_empty()
            || endereco.password().is_some()
            || endereco.path() != "/"
            || endereco.query().is_some()
            || endereco.fragment().is_some()
        {
            return Err(erro_endereco());
        }
        let cliente = Client::builder()
            .timeout(Duration::from_secs(12))
            .connect_timeout(Duration::from_secs(4))
            .redirect(redirect::Policy::none())
            .retry(retry::never())
            .no_proxy()
            .build()
            .map_err(|_| {
                ErroSteam::novo(
                    "servico_indisponivel",
                    "Não foi possível preparar a conexão com o proxy Steam.",
                )
            })?;
        Ok(Self { endereco, cliente })
    }

    pub(crate) fn resolver_perfil(&self, perfil: &str) -> Result<String, ErroSteam> {
        let perfil = perfil.trim();
        if perfil.is_empty() || perfil.len() > 128 {
            return Err(ErroSteam::novo("perfil_invalido", PERFIL_INVALIDO));
        }
        let resposta: PerfilDoProxy = self.consultar("/v1/perfil", &json!({ "perfil": perfil }))?;
        if !id_steam64_valido(&resposta.id_steam64) {
            return Err(resposta_invalida());
        }
        Ok(resposta.id_steam64)
    }

    pub(crate) fn biblioteca(&self, id_steam64: &str) -> Result<Vec<JogoSteam>, ErroSteam> {
        self.consultar("/v1/biblioteca", &json!({ "idSteam64": id_steam64 }))
    }

    pub(crate) fn conquistas(
        &self,
        id_steam64: &str,
        id_aplicativo: NonZeroU32,
    ) -> Result<Vec<ConquistaSteam>, ErroSteam> {
        let conquistas = self.consultar::<Vec<ConquistaSteam>>(
            "/v1/conquistas",
            &json!({ "idSteam64": id_steam64, "idAplicativo": id_aplicativo }),
        )?;
        if !conquistas_validas(&conquistas) {
            return Err(resposta_invalida());
        }
        Ok(conquistas)
    }

    pub fn definicoes_de_conquistas(
        &self,
        id_aplicativo: u32,
    ) -> Result<Vec<DefinicaoConquistaSteam>, ErroSteam> {
        if id_aplicativo != 292030 {
            return Err(ErroSteam::novo(
                "aplicativo_invalido",
                "As definições ainda não estão disponíveis para este jogo.",
            ));
        }
        let mut definicoes: Vec<DefinicaoConquistaSteam> = self.consultar(
            "/v1/definicoes-conquistas",
            &json!({ "idAplicativo": id_aplicativo }),
        )?;
        let mut identificadores = HashSet::new();
        if definicoes.len() > 1000
            || definicoes.iter().any(|definicao| {
                !(1..=128).contains(&definicao.identificador.len())
                    || !definicao
                        .identificador
                        .bytes()
                        .all(|byte| byte.is_ascii_graphic())
                    || !identificadores.insert(&definicao.identificador)
                    || definicao
                        .titulo
                        .as_ref()
                        .is_some_and(|texto| texto.encode_utf16().count() > 256)
                    || definicao
                        .descricao
                        .as_ref()
                        .is_some_and(|texto| texto.encode_utf16().count() > 2048)
            })
        {
            return Err(resposta_invalida());
        }
        for definicao in &mut definicoes {
            definicao.icone = definicao
                .icone
                .take()
                .filter(|arquivo| arquivo_de_icone_valido(arquivo));
        }
        Ok(definicoes)
    }

    pub fn atualizacoes_do_jogo(
        &self,
        id_aplicativo: u32,
    ) -> Result<Vec<AtualizacaoSteam>, ErroSteam> {
        if id_aplicativo != 292030 {
            return Err(ErroSteam::novo(
                "aplicativo_invalido",
                "O histórico ainda não está disponível para este jogo.",
            ));
        }
        self.consultar(
            "/v1/atualizacoes",
            &json!({ "idAplicativo": id_aplicativo }),
        )
    }

    fn consultar<Dados: DeserializeOwned>(
        &self,
        caminho: &str,
        dados: &Value,
    ) -> Result<Dados, ErroSteam> {
        let mut endereco = self.endereco.clone();
        endereco.set_path(caminho);
        let resposta = self
            .cliente
            .post(endereco)
            .json(dados)
            .send()
            .map_err(|_| erro_conexao())?;
        let estado = resposta.status().as_u16();
        let espera = resposta
            .headers()
            .get(header::RETRY_AFTER)
            .and_then(|valor| valor.to_str().ok())
            .and_then(|valor| valor.parse::<u64>().ok())
            .filter(|segundos| *segundos <= 9_007_199_254_740_991);

        let mut corpo = Vec::new();
        if estado != 200 {
            let _ = resposta.take(2_049).read_to_end(&mut corpo);
            return Err(interpretar_falha(estado, espera, &corpo));
        }

        if resposta
            .content_length()
            .is_some_and(|tamanho| tamanho > LIMITE_RESPOSTA)
        {
            return Err(resposta_invalida());
        }
        resposta
            .take(LIMITE_RESPOSTA + 1)
            .read_to_end(&mut corpo)
            .map_err(|_| erro_conexao())?;
        if corpo.len() as u64 > LIMITE_RESPOSTA {
            return Err(resposta_invalida());
        }
        let decodificada: RespostaDoProxy<Dados> =
            serde_json::from_slice(&corpo).map_err(|_| resposta_invalida())?;
        Ok(decodificada.dados)
    }
}

fn interpretar_falha(estado: u16, espera: Option<u64>, corpo: &[u8]) -> ErroSteam {
    let falha = serde_json::from_slice::<FalhaDoProxy>(corpo).ok();
    let codigo = falha
        .as_ref()
        .map(|falha| falha.erro.codigo.as_str())
        .unwrap_or_default();
    let (codigo, mensagem) = match (estado, codigo) {
        (400, "perfil_invalido") => ("perfil_invalido", PERFIL_INVALIDO),
        (400, "aplicativo_invalido") => ("aplicativo_invalido", "O AppID da Steam é inválido."),
        (404, "perfil_nao_encontrado") => ("perfil_nao_encontrado", "A Steam não encontrou um perfil para essa URL."),
        (422, "dados_indisponiveis") => ("dados_indisponiveis", "A Steam não disponibilizou esses dados. Confira se o perfil e os detalhes de jogos estão públicos."),
        (422, "definicoes_indisponiveis") => ("definicoes_indisponiveis", "A Steam não disponibilizou as definições de conquistas deste jogo."),
        (429, "limite_requisicoes") => ("limite_requisicoes", "A Steam limitou as consultas. Aguarde para tentar novamente."),
        (429, _) => ("limite_proxy", "O proxy Steam limitou as consultas. Aguarde para tentar novamente."),
        (503, "credencial_indisponivel") => ("credencial_indisponivel", "O proxy Steam não está autorizado a consultar a Steam."),
        (502, "resposta_invalida") => return resposta_invalida(),
        (500..=599, _) => ("servico_indisponivel", "O serviço de integração Steam está indisponível agora."),
        _ => return resposta_invalida(),
    };
    ErroSteam {
        codigo,
        mensagem: mensagem.into(),
        tentar_novamente_em_segundos: espera,
    }
}

fn erro_endereco() -> ErroSteam {
    ErroSteam::novo(
        "proxy_invalido",
        "Configure um endereço HTTPS para o proxy Steam. HTTP é aceito em um IP local de loopback.",
    )
}

fn erro_conexao() -> ErroSteam {
    ErroSteam::novo(
        "sem_conexao",
        "Não foi possível conectar ao proxy Steam. Verifique a conexão e tente novamente.",
    )
}

pub(crate) fn resposta_invalida() -> ErroSteam {
    ErroSteam::novo(
        "resposta_invalida",
        "O proxy Steam enviou uma resposta que não pôde ser utilizada.",
    )
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn usa_o_endereco_da_compilacao_sem_configuracao_do_jogador() {
        let padrao = Some("https://steam.exemplo.test");
        assert_eq!(
            endereco_configurado(Err(env::VarError::NotPresent), padrao).unwrap(),
            padrao.unwrap()
        );
        assert_eq!(
            endereco_configurado(Ok(" ".into()), padrao).unwrap(),
            padrao.unwrap()
        );
        assert_eq!(
            endereco_configurado(Ok("http://127.0.0.1:8787".into()), padrao).unwrap(),
            "http://127.0.0.1:8787"
        );
        assert_eq!(
            endereco_configurado(Err(env::VarError::NotPresent), None)
                .unwrap_err()
                .codigo,
            "proxy_nao_configurado"
        );
    }
}
