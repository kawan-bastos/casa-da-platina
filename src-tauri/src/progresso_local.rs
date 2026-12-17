use std::{fs, path::Path, time::Duration};

use rusqlite::{params, Connection, OptionalExtension, Transaction, TransactionBehavior};
use serde::{Deserialize, Serialize};

use crate::pacotes::validar_identificador;

const ERRO_LEITURA: &str = "Não foi possível ler o progresso do jogo.";
const ERRO_GRAVACAO: &str = "Não foi possível salvar o progresso do jogo.";
const ERRO_PREPARACAO: &str = "Não foi possível preparar o banco de dados do progresso.";
const VERSAO_ESQUEMA: i64 = 4;

#[derive(Debug, Default, Deserialize, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum ModoSpoilers {
    #[default]
    SemSpoilers,
    BaseadoNoProgresso,
    Completo,
}

impl ModoSpoilers {
    pub(crate) fn codigo(&self) -> &'static str {
        match self {
            Self::SemSpoilers => "sem_spoilers",
            Self::BaseadoNoProgresso => "baseado_no_progresso",
            Self::Completo => "completo",
        }
    }

    pub(crate) fn do_codigo(codigo: &str) -> Result<Self, String> {
        match codigo {
            "sem_spoilers" => Ok(Self::SemSpoilers),
            "baseado_no_progresso" => Ok(Self::BaseadoNoProgresso),
            "completo" => Ok(Self::Completo),
            _ => Err("O modo de spoilers salvo para este jogo é inválido.".into()),
        }
    }
}

#[derive(Debug, Default, PartialEq, Eq, Serialize)]
pub struct ProgressoDoJogo {
    pub etapa_atual: Option<String>,
    pub modo_spoilers: ModoSpoilers,
    pub conquistas_concluidas: Vec<String>,
    pub itens_concluidos: Vec<String>,
    pub atividade_em: Option<i64>,
}

#[derive(Debug, Deserialize)]
#[serde(tag = "tipo", rename_all = "snake_case", deny_unknown_fields)]
pub enum AlteracaoProgresso {
    Conquista {
        identificador: String,
        concluida: bool,
    },
    ItemDeLista {
        identificador: String,
        concluido: bool,
    },
    EtapaAtual {
        identificador: Option<String>,
    },
    ModoSpoilers {
        modo: ModoSpoilers,
    },
}

pub struct ProgressoLocal {
    conexao: Connection,
}

impl ProgressoLocal {
    pub fn abrir(pasta_dados: &Path) -> Result<Self, String> {
        Ok(Self {
            conexao: abrir_conexao(pasta_dados)?,
        })
    }

    pub fn ler(&self, identificador_jogo: &str) -> Result<ProgressoDoJogo, String> {
        let transacao = self.iniciar_leitura()?;
        let progresso = Self::ler_na_transacao(&transacao, identificador_jogo)?;
        transacao.commit().map_err(|_| ERRO_LEITURA)?;
        Ok(progresso)
    }

    pub fn ler_lote(&self, identificadores: &[String]) -> Result<Vec<ProgressoDoJogo>, String> {
        let transacao = self.iniciar_leitura()?;
        let progressos = identificadores
            .iter()
            .map(|identificador| Self::ler_na_transacao(&transacao, identificador))
            .collect::<Result<Vec<_>, _>>()?;
        transacao.commit().map_err(|_| ERRO_LEITURA)?;
        Ok(progressos)
    }

    fn iniciar_leitura(&self) -> Result<Transaction<'_>, String> {
        self.conexao
            .unchecked_transaction()
            .map_err(|_| ERRO_LEITURA.into())
    }

    fn ler_na_transacao(
        transacao: &Transaction<'_>,
        identificador_jogo: &str,
    ) -> Result<ProgressoDoJogo, String> {
        validar_identificador("identificador do jogo", identificador_jogo)?;
        let roteiro = transacao
            .prepare_cached(
                "SELECT etapa_atual, modo_spoilers FROM roteiros WHERE identificador_jogo = ?1",
            )
            .map_err(|_| ERRO_LEITURA)?
            .query_row([identificador_jogo], |linha| {
                Ok((linha.get(0)?, linha.get::<_, String>(1)?))
            })
            .optional()
            .map_err(|_| ERRO_LEITURA)?;
        let (etapa_atual, modo_spoilers) = match roteiro {
            Some((etapa, codigo)) => (etapa, ModoSpoilers::do_codigo(&codigo)?),
            None => (None, ModoSpoilers::default()),
        };
        let conquistas_concluidas = ler_marcacoes(transacao, identificador_jogo, "conquista")?;
        let itens_concluidos = ler_marcacoes(transacao, identificador_jogo, "item_de_lista")?;
        let atividade_em = transacao
            .prepare_cached("SELECT atividade_em FROM atividade_dos_guias WHERE identificador_jogo = ?1")
            .map_err(|_| ERRO_LEITURA)?
            .query_row([identificador_jogo], |linha| linha.get(0))
            .optional()
            .map_err(|_| ERRO_LEITURA)?;

        Ok(ProgressoDoJogo {
            etapa_atual,
            modo_spoilers,
            conquistas_concluidas,
            itens_concluidos,
            atividade_em,
        })
    }

    pub fn atualizar(
        &self,
        identificador_jogo: &str,
        alteracao: AlteracaoProgresso,
    ) -> Result<(), String> {
        validar_identificador("identificador do jogo", identificador_jogo)?;

        let registra_atividade = !matches!(&alteracao, AlteracaoProgresso::ModoSpoilers { .. });
        let transacao = Transaction::new_unchecked(&self.conexao, TransactionBehavior::Immediate)
            .map_err(|_| ERRO_GRAVACAO)?;
        let alterou = match alteracao {
            AlteracaoProgresso::Conquista { identificador, concluida } => {
                validar_identificador("identificador da conquista", &identificador)?;
                Self::definir_marcacao(&transacao, identificador_jogo, "conquista", &identificador, concluida)
            }
            AlteracaoProgresso::ItemDeLista { identificador, concluido } => {
                validar_identificador("identificador do item de lista", &identificador)?;
                Self::definir_marcacao(&transacao, identificador_jogo, "item_de_lista", &identificador, concluido)
            }
            AlteracaoProgresso::EtapaAtual { identificador } => {
                if let Some(etapa) = &identificador {
                    validar_identificador("identificador da etapa", etapa)?;
                }
                transacao.execute(
                    "INSERT INTO roteiros (identificador_jogo, etapa_atual)
                     SELECT ?1, ?2 WHERE ?2 IS NOT NULL OR EXISTS (SELECT 1 FROM roteiros WHERE identificador_jogo = ?1)
                     ON CONFLICT (identificador_jogo) DO UPDATE SET etapa_atual = excluded.etapa_atual
                     WHERE roteiros.etapa_atual IS NOT excluded.etapa_atual",
                    params![identificador_jogo, identificador],
                )
            }
            AlteracaoProgresso::ModoSpoilers { modo } => transacao.execute(
                "INSERT INTO roteiros (identificador_jogo, modo_spoilers) VALUES (?1, ?2)
                 ON CONFLICT (identificador_jogo) DO UPDATE SET modo_spoilers = excluded.modo_spoilers",
                params![identificador_jogo, modo.codigo()],
            ),
        }
        .map_err(|_| ERRO_GRAVACAO)?;

        if registra_atividade && alterou > 0 {
            transacao.execute(
                "INSERT INTO atividade_dos_guias (identificador_jogo, atividade_em)
                 VALUES (?1, CAST(unixepoch('subsec') * 1000 AS INTEGER))
                 ON CONFLICT (identificador_jogo) DO UPDATE SET atividade_em = excluded.atividade_em",
                [identificador_jogo],
            ).map_err(|_| ERRO_GRAVACAO)?;
        }
        transacao.commit().map_err(|_| ERRO_GRAVACAO.into())
    }

    fn definir_marcacao(
        conexao: &Connection,
        identificador_jogo: &str,
        tipo: &str,
        identificador: &str,
        concluido: bool,
    ) -> rusqlite::Result<usize> {
        let comando = if concluido {
            "INSERT INTO marcacoes (identificador_jogo, tipo, identificador) VALUES (?1, ?2, ?3)
             ON CONFLICT DO NOTHING"
        } else {
            "DELETE FROM marcacoes WHERE identificador_jogo = ?1 AND tipo = ?2 AND identificador = ?3"
        };
        conexao.execute(comando, params![identificador_jogo, tipo, identificador])
    }
}

pub(crate) fn abrir_conexao(pasta_dados: &Path) -> Result<Connection, String> {
    fs::create_dir_all(pasta_dados)
        .map_err(|_| "Não foi possível criar a pasta de dados do progresso.")?;
    let mut conexao = Connection::open(pasta_dados.join("progresso.sqlite"))
        .map_err(|_| "Não foi possível abrir o banco de dados do progresso.")?;
    conexao
        .busy_timeout(Duration::from_secs(5))
        .map_err(|_| ERRO_PREPARACAO)?;
    migrar(&mut conexao)?;
    Ok(conexao)
}

fn ler_versao(conexao: &Connection) -> Result<i64, String> {
    conexao
        .pragma_query_value(None, "user_version", |linha| linha.get(0))
        .map_err(|_| ERRO_PREPARACAO.into())
}

fn migrar(conexao: &mut Connection) -> Result<(), String> {
    if ler_versao(conexao)? == VERSAO_ESQUEMA {
        return Ok(());
    }

    let transacao = conexao
        .transaction_with_behavior(TransactionBehavior::Immediate)
        .map_err(|_| ERRO_PREPARACAO)?;
    let versao = ler_versao(&transacao)?;
    if !(0..=VERSAO_ESQUEMA).contains(&versao) {
        return Err(format!(
            "A versão {versao} do banco de progresso é incompatível com este aplicativo."
        ));
    }
    if versao == 0 {
        // A v0.5.0 já usava essas tabelas, mas não registrava uma versão do esquema.
        transacao
            .execute_batch(
                "CREATE TABLE IF NOT EXISTS roteiros (
                    identificador_jogo TEXT PRIMARY KEY NOT NULL,
                    etapa_atual TEXT,
                    modo_spoilers TEXT NOT NULL DEFAULT 'sem_spoilers'
                        CHECK (modo_spoilers IN ('sem_spoilers', 'baseado_no_progresso', 'completo'))
                );
                CREATE TABLE IF NOT EXISTS marcacoes (
                    identificador_jogo TEXT NOT NULL,
                    tipo TEXT NOT NULL CHECK (tipo IN ('conquista', 'item_de_lista')),
                    identificador TEXT NOT NULL,
                    PRIMARY KEY (identificador_jogo, tipo, identificador)
                );",
            )
            .map_err(|_| ERRO_PREPARACAO)?;
    }
    if versao < 2 {
        transacao
            .execute_batch(
                "CREATE TABLE preferencias_steam (
                    chave INTEGER PRIMARY KEY CHECK (chave = 1),
                    atualizacao_automatica INTEGER NOT NULL CHECK (atualizacao_automatica IN (0, 1))
                );",
            )
            .map_err(|_| ERRO_PREPARACAO)?;
    }
    if versao < 3 {
        transacao
            .execute_batch(
                "CREATE TABLE jogos_rastreados_steam (
                    id_aplicativo INTEGER PRIMARY KEY,
                    pasta_steam TEXT,
                    conta_escolhida INTEGER
                );
                CREATE TABLE conquistas_confirmadas_steam (
                    id_aplicativo INTEGER NOT NULL,
                    id_conta INTEGER NOT NULL,
                    dados TEXT NOT NULL,
                    PRIMARY KEY (id_aplicativo, id_conta)
                );
                PRAGMA user_version = 3;",
            )
            .map_err(|_| ERRO_PREPARACAO)?;
    }
    if versao < 4 {
        transacao.execute_batch(
            "CREATE TABLE atividade_dos_guias (
                identificador_jogo TEXT PRIMARY KEY NOT NULL,
                atividade_em INTEGER NOT NULL
            );
            INSERT OR IGNORE INTO jogos_rastreados_steam (id_aplicativo)
                SELECT 1055540 FROM marcacoes
                WHERE identificador_jogo = 'platinas-locais-fichas-oficiais'
                AND tipo = 'item_de_lista' AND identificador = '12-a-short-hike-steam-pc';
            DELETE FROM marcacoes WHERE identificador_jogo = 'platinas-locais-fichas-oficiais'
                AND tipo = 'item_de_lista' AND identificador = '12-a-short-hike-steam-pc';
            PRAGMA user_version = 4;",
        ).map_err(|_| ERRO_PREPARACAO)?;
    }
    transacao.commit().map_err(|_| ERRO_PREPARACAO.into())
}

fn ler_marcacoes(
    conexao: &Connection,
    identificador_jogo: &str,
    tipo: &str,
) -> Result<Vec<String>, String> {
    let mut consulta = conexao
        .prepare_cached(
            "SELECT identificador FROM marcacoes
             WHERE identificador_jogo = ?1 AND tipo = ?2 ORDER BY identificador",
        )
        .map_err(|_| ERRO_LEITURA)?;
    let marcacoes = consulta
        .query_map(params![identificador_jogo, tipo], |linha| linha.get(0))
        .map_err(|_| ERRO_LEITURA)?;
    marcacoes
        .collect::<Result<_, _>>()
        .map_err(|_| ERRO_LEITURA.into())
}
