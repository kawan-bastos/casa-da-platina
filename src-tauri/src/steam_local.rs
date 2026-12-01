use std::{collections::HashSet, num::NonZeroU32, path::Path};

use rusqlite::{params, Connection, Transaction, TransactionBehavior};
use serde::{Deserialize, Serialize};

use crate::progresso_local;

const ERRO_LEITURA: &str = "Não foi possível ler os dados locais da Steam.";
const ERRO_GRAVACAO: &str = "Não foi possível salvar os dados locais da Steam.";
const ERRO_PREPARACAO: &str = "Não foi possível preparar o cache local da Steam.";
const BASE_ID_STEAM64: u64 = 76_561_197_960_265_728;
const VERSAO_CACHE: i64 = 1;

#[derive(Clone, Debug, Deserialize, PartialEq, Eq, Serialize)]
pub struct JogoSteam {
    #[serde(alias = "idAplicativo")]
    pub id_aplicativo: NonZeroU32,
    pub nome: Option<String>,
}

#[derive(Clone, Debug, Deserialize, PartialEq, Eq, Serialize)]
pub struct ConquistaSteam {
    pub identificador: String,
    pub concluida: bool,
    pub nome: Option<String>,
}

#[derive(Clone, Debug, Deserialize, PartialEq, Eq, Serialize)]
pub struct BibliotecaSteam {
    pub atualizada_em: u64,
    pub jogos: Vec<JogoSteam>,
}

#[derive(Clone, Debug, Deserialize, PartialEq, Eq, Serialize)]
pub struct ConquistasDoJogoSteam {
    pub id_aplicativo: NonZeroU32,
    pub atualizadas_em: u64,
    pub conquistas: Vec<ConquistaSteam>,
}

#[derive(Clone, Debug, Deserialize, PartialEq, Eq, Serialize)]
pub struct ImportacaoSteam {
    pub id_steam64: String,
    #[serde(default)]
    pub atualizacao_automatica: bool,
    pub biblioteca: BibliotecaSteam,
    pub conquistas_por_jogo: Vec<ConquistasDoJogoSteam>,
}

#[derive(Serialize)]
struct DadosEmCache<'a> {
    id_steam64: &'a str,
    biblioteca: &'a BibliotecaSteam,
    conquistas_por_jogo: &'a [ConquistasDoJogoSteam],
}

impl ImportacaoSteam {
    fn validar(&self) -> Result<(), String> {
        if !id_steam64_valido(&self.id_steam64) {
            return Err("O SteamID64 dos dados importados é inválido.".into());
        }

        let jogos = ids_da_biblioteca(&self.biblioteca.jogos);
        if jogos.len() != self.biblioteca.jogos.len() {
            return Err("A biblioteca Steam contém AppIDs repetidos.".into());
        }

        let mut jogos_com_conquistas = HashSet::new();
        for jogo in &self.conquistas_por_jogo {
            if !jogos.contains(&jogo.id_aplicativo)
                || !jogos_com_conquistas.insert(jogo.id_aplicativo)
            {
                return Err(
                    "As conquistas Steam contêm um jogo repetido ou fora da biblioteca.".into(),
                );
            }

            if !conquistas_validas(&jogo.conquistas) {
                return Err("A Steam retornou uma conquista sem identificador ou repetida.".into());
            }
        }
        Ok(())
    }
}

pub(crate) fn ids_da_biblioteca(jogos: &[JogoSteam]) -> HashSet<NonZeroU32> {
    jogos.iter().map(|jogo| jogo.id_aplicativo).collect()
}

pub(crate) fn conquistas_validas(conquistas: &[ConquistaSteam]) -> bool {
    let mut identificadores = HashSet::new();
    conquistas.iter().all(|conquista| {
        !conquista.identificador.trim().is_empty()
            && identificadores.insert(conquista.identificador.as_str())
    })
}

pub(crate) fn id_steam64_valido(valor: &str) -> bool {
    let intervalo = BASE_ID_STEAM64 + 1..=BASE_ID_STEAM64 + u64::from(u32::MAX);
    valor.len() == 17
        && valor.bytes().all(|digito| digito.is_ascii_digit())
        && valor.parse::<u64>().is_ok_and(|id| intervalo.contains(&id))
}

#[derive(Debug, PartialEq, Eq)]
pub struct EstadoSteam {
    pub revisao: i64,
    pub atualizacao_automatica: bool,
    pub importacao: Option<ImportacaoSteam>,
}

pub struct SteamLocal {
    conexao: Connection,
}

impl SteamLocal {
    pub fn abrir(pasta_dados: &Path) -> Result<Self, String> {
        let mut conexao = progresso_local::abrir_conexao(pasta_dados)?;
        let caminho = pasta_dados.join("steam.sqlite");
        let arquivo = caminho.to_str().ok_or(ERRO_PREPARACAO)?;
        conexao
            .execute("ATTACH DATABASE ?1 AS cache_steam", [arquivo])
            .and_then(|_| conexao.pragma_update(Some("cache_steam"), "secure_delete", true))
            .map_err(|_| ERRO_PREPARACAO)?;
        migrar_cache(&mut conexao)?;
        Ok(Self { conexao })
    }

    pub fn ler(&self) -> Result<EstadoSteam, String> {
        let (revisao, dados_json, atualizacao_automatica): (i64, Option<String>, bool) = self
            .conexao
            .query_row(
                "SELECT cache.revisao, cache.dados_json, COALESCE(preferencia.atualizacao_automatica, 0)
                 FROM cache_steam.importacao_steam AS cache
                 LEFT JOIN main.preferencias_steam AS preferencia USING (chave)
                 WHERE cache.chave = 1",
                [],
                |linha| Ok((linha.get(0)?, linha.get(1)?, linha.get(2)?)),
            )
            .map_err(|_| ERRO_LEITURA)?;
        let mut importacao: Option<ImportacaoSteam> = dados_json
            .as_deref()
            .map(serde_json::from_str)
            .transpose()
            .map_err(|_| "Os dados locais da Steam estão inválidos.")?;
        if let Some(importacao) = &mut importacao {
            importacao.atualizacao_automatica = atualizacao_automatica;
        }
        Ok(EstadoSteam {
            revisao,
            atualizacao_automatica,
            importacao,
        })
    }

    pub(crate) fn revisao_vigente(
        &self,
        revisao: i64,
        atualizacao_automatica: bool,
    ) -> Result<bool, String> {
        self.conexao
            .query_row(
                "SELECT revisao = ?1 AND COALESCE(
                    (SELECT atualizacao_automatica FROM main.preferencias_steam WHERE chave = 1), 0
                 ) = ?2 FROM cache_steam.importacao_steam WHERE chave = 1",
                params![revisao, atualizacao_automatica],
                |linha| linha.get(0),
            )
            .map_err(|_| ERRO_LEITURA.into())
    }

    // Confere a revisão do cache e a preferência, que também pode mudar por uma restauração.
    pub fn salvar(&self, revisao: i64, importacao: &ImportacaoSteam) -> Result<bool, String> {
        importacao.validar()?;
        let dados_json = serde_json::to_string(&DadosEmCache {
            id_steam64: &importacao.id_steam64,
            biblioteca: &importacao.biblioteca,
            conquistas_por_jogo: &importacao.conquistas_por_jogo,
        })
        .map_err(|_| ERRO_GRAVACAO)?;
        let registros = self
            .conexao
            .execute(
                "UPDATE cache_steam.importacao_steam SET revisao = revisao + 1, dados_json = ?2
                 WHERE chave = 1 AND revisao = ?1 AND COALESCE(
                    (SELECT atualizacao_automatica FROM main.preferencias_steam WHERE chave = 1), 0
                 ) = ?3",
                params![revisao, dados_json, importacao.atualizacao_automatica],
            )
            .map_err(|_| ERRO_GRAVACAO)?;
        Ok(registros == 1)
    }

    pub fn definir_atualizacao_automatica(
        &self,
        id_steam64: &str,
        ativada: bool,
    ) -> Result<Option<ImportacaoSteam>, String> {
        let transacao = Transaction::new_unchecked(&self.conexao, TransactionBehavior::Immediate)
            .map_err(|_| ERRO_GRAVACAO)?;
        let Some(mut importacao) = self
            .ler()?
            .importacao
            .filter(|importacao| importacao.id_steam64 == id_steam64)
        else {
            return Ok(None);
        };
        if importacao.atualizacao_automatica != ativada {
            gravar_preferencia(&transacao, ativada)?;
            transacao
                .execute(
                    "UPDATE cache_steam.importacao_steam SET revisao = revisao + 1 WHERE chave = 1",
                    [],
                )
                .map_err(|_| ERRO_GRAVACAO)?;
            importacao.atualizacao_automatica = ativada;
        }
        transacao.commit().map_err(|_| ERRO_GRAVACAO)?;
        Ok(Some(importacao))
    }

    pub fn desvincular(&self) -> Result<(), String> {
        let transacao = Transaction::new_unchecked(&self.conexao, TransactionBehavior::Immediate)
            .map_err(|_| ERRO_GRAVACAO)?;
        gravar_preferencia(&transacao, false)?;
        transacao
            .execute(
                "UPDATE cache_steam.importacao_steam SET revisao = revisao + 1, dados_json = NULL
                 WHERE chave = 1",
                [],
            )
            .map_err(|_| "Não foi possível excluir os dados locais da Steam.")?;
        transacao.commit().map_err(|_| ERRO_GRAVACAO.into())
    }
}

fn gravar_preferencia(conexao: &Connection, ativada: bool) -> Result<(), String> {
    conexao
        .execute(
            "INSERT INTO main.preferencias_steam (chave, atualizacao_automatica) VALUES (1, ?1)
             ON CONFLICT (chave) DO UPDATE SET atualizacao_automatica = excluded.atualizacao_automatica",
            [ativada],
        )
        .map(|_| ())
        .map_err(|_| ERRO_GRAVACAO.into())
}

fn ler_versao_do_cache(conexao: &Connection) -> Result<i64, String> {
    conexao
        .pragma_query_value(Some("cache_steam"), "user_version", |linha| linha.get(0))
        .map_err(|_| ERRO_PREPARACAO.into())
}

fn migrar_cache(conexao: &mut Connection) -> Result<(), String> {
    if ler_versao_do_cache(conexao)? == VERSAO_CACHE {
        return Ok(());
    }
    let transacao = conexao
        .transaction_with_behavior(TransactionBehavior::Immediate)
        .map_err(|_| ERRO_PREPARACAO)?;
    match ler_versao_do_cache(&transacao)? {
        0 => transacao
            .execute_batch(
                "CREATE TABLE IF NOT EXISTS cache_steam.importacao_steam (
                    chave INTEGER PRIMARY KEY CHECK (chave = 1),
                    revisao INTEGER NOT NULL CHECK (revisao >= 0),
                    dados_json TEXT
                );
                INSERT INTO cache_steam.importacao_steam (chave, revisao) VALUES (1, 0)
                ON CONFLICT (chave) DO NOTHING;
                INSERT INTO main.preferencias_steam (chave, atualizacao_automatica)
                SELECT chave, json_extract(dados_json, '$.atualizacao_automatica')
                FROM cache_steam.importacao_steam
                WHERE CASE WHEN json_valid(dados_json)
                    THEN json_type(dados_json, '$.atualizacao_automatica') IN ('true', 'false') END
                ON CONFLICT (chave) DO NOTHING;
                UPDATE cache_steam.importacao_steam
                SET dados_json = json_remove(dados_json, '$.atualizacao_automatica')
                WHERE CASE WHEN json_valid(dados_json)
                    THEN json_type(dados_json, '$.atualizacao_automatica') IN ('true', 'false') END;
                PRAGMA cache_steam.user_version = 1;",
            )
            .map_err(|_| ERRO_PREPARACAO)?,
        VERSAO_CACHE => {}
        versao => {
            return Err(format!(
                "A versão {versao} do cache da Steam é incompatível."
            ))
        }
    }
    transacao.commit().map_err(|_| ERRO_PREPARACAO.into())
}
