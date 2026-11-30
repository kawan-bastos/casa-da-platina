use std::{collections::HashSet, fs, num::NonZeroU32, path::Path, time::Duration};

use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};

const ERRO_LEITURA: &str = "Não foi possível ler os dados locais da Steam.";
const ERRO_GRAVACAO: &str = "Não foi possível salvar os dados locais da Steam.";
const BASE_ID_STEAM64: u64 = 76_561_197_960_265_728;

#[derive(Clone, Debug, Deserialize, PartialEq, Eq, Serialize)]
pub struct JogoSteam {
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
    pub biblioteca: BibliotecaSteam,
    pub conquistas_por_jogo: Vec<ConquistasDoJogoSteam>,
}

impl ImportacaoSteam {
    fn validar(&self) -> Result<(), String> {
        let intervalo_id = BASE_ID_STEAM64 + 1..=BASE_ID_STEAM64 + u64::from(u32::MAX);
        if self.id_steam64.len() != 17
            || !self
                .id_steam64
                .bytes()
                .all(|digito| digito.is_ascii_digit())
            || !self
                .id_steam64
                .parse::<u64>()
                .is_ok_and(|id| intervalo_id.contains(&id))
        {
            return Err("O SteamID64 dos dados importados é inválido.".into());
        }

        let mut jogos = HashSet::new();
        for jogo in &self.biblioteca.jogos {
            if !jogos.insert(jogo.id_aplicativo) {
                return Err("A biblioteca Steam contém AppIDs repetidos.".into());
            }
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

            let mut identificadores = HashSet::new();
            for conquista in &jogo.conquistas {
                if conquista.identificador.trim().is_empty()
                    || !identificadores.insert(conquista.identificador.as_str())
                {
                    return Err(
                        "A Steam retornou uma conquista sem identificador ou repetida.".into(),
                    );
                }
            }
        }
        Ok(())
    }
}

#[derive(Debug, PartialEq, Eq)]
pub struct EstadoSteam {
    pub revisao: i64,
    pub importacao: Option<ImportacaoSteam>,
}

pub struct SteamLocal {
    conexao: Connection,
}

impl SteamLocal {
    pub fn abrir(pasta_dados: &Path) -> Result<Self, String> {
        fs::create_dir_all(pasta_dados)
            .map_err(|_| "Não foi possível criar a pasta de dados locais da Steam.")?;
        let conexao = Connection::open(pasta_dados.join("steam.sqlite"))
            .map_err(|_| "Não foi possível abrir o banco de dados locais da Steam.")?;
        conexao
            .busy_timeout(Duration::from_secs(5))
            .and_then(|_| conexao.pragma_update(None, "secure_delete", true))
            .and_then(|_| {
                conexao.execute_batch(
                    "CREATE TABLE IF NOT EXISTS importacao_steam (
                        chave INTEGER PRIMARY KEY CHECK (chave = 1),
                        revisao INTEGER NOT NULL CHECK (revisao >= 0),
                        dados_json TEXT
                    );
                    INSERT INTO importacao_steam (chave, revisao) VALUES (1, 0)
                    ON CONFLICT (chave) DO NOTHING;",
                )
            })
            .map_err(|_| "Não foi possível preparar o banco de dados locais da Steam.")?;
        Ok(Self { conexao })
    }

    pub fn ler(&self) -> Result<EstadoSteam, String> {
        let (revisao, dados_json): (i64, Option<String>) = self
            .conexao
            .query_row(
                "SELECT revisao, dados_json FROM importacao_steam WHERE chave = 1",
                [],
                |linha| Ok((linha.get(0)?, linha.get(1)?)),
            )
            .map_err(|_| ERRO_LEITURA)?;
        let importacao = dados_json
            .as_deref()
            .map(serde_json::from_str)
            .transpose()
            .map_err(|_| "Os dados locais da Steam estão inválidos.")?;
        Ok(EstadoSteam {
            revisao,
            importacao,
        })
    }

    // A escrita só vale para a revisão lida antes da consulta de rede.
    pub fn salvar(&self, revisao: i64, importacao: &ImportacaoSteam) -> Result<bool, String> {
        importacao.validar()?;
        let dados_json = serde_json::to_string(importacao).map_err(|_| ERRO_GRAVACAO)?;
        let registros = self
            .conexao
            .execute(
                "UPDATE importacao_steam SET revisao = revisao + 1, dados_json = ?2
                 WHERE chave = 1 AND revisao = ?1",
                params![revisao, dados_json],
            )
            .map_err(|_| ERRO_GRAVACAO)?;
        Ok(registros == 1)
    }

    pub fn desvincular(&self) -> Result<(), String> {
        self.conexao
            .execute(
                "UPDATE importacao_steam SET revisao = revisao + 1, dados_json = NULL WHERE chave = 1",
                [],
            )
            .map_err(|_| "Não foi possível excluir os dados locais da Steam.")?;
        Ok(())
    }
}
