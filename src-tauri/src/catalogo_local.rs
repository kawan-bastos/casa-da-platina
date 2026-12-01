use std::{fs, path::Path, time::Duration};

use rusqlite::{params, Connection, OptionalExtension, Transaction, TransactionBehavior};
use semver::Version;
use serde::{Deserialize, Serialize};

use crate::pacotes::{ler_pacote_instalado, validar_pacote, Pacote};

const LIMITE_TAMANHO_PACOTE: usize = 1024 * 1024;
const ERRO_LISTAGEM: &str = "Não foi possível ler os pacotes instalados.";
const ERRO_ATUALIZACAO: &str =
    "Não foi possível salvar a atualização. O pacote anterior foi preservado.";

pub struct CatalogoLocal {
    conexao: Connection,
}

#[derive(Clone, Debug, Deserialize, PartialEq, Eq, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ReferenciaDePacote {
    pub identificador: String,
    pub identificador_jogo: String,
    pub titulo: String,
    pub versao_pacote: String,
}

#[derive(Serialize)]
pub struct PacoteNoArmazenamento {
    #[serde(flatten)]
    pub referencia: ReferenciaDePacote,
    pub tamanho_bytes: u64,
}

#[derive(Serialize)]
pub struct ArmazenamentoDePacotes {
    pub pacotes: Vec<PacoteNoArmazenamento>,
    pub tamanho_catalogo_bytes: u64,
}

#[derive(Debug, Serialize)]
pub struct ResultadoDaRemocao {
    pub catalogo_compactado: bool,
}

impl CatalogoLocal {
    pub fn abrir(pasta_dados: &Path) -> Result<Self, String> {
        fs::create_dir_all(pasta_dados)
            .map_err(|_| "Não foi possível criar a pasta de dados do catálogo.")?;
        let conexao = Connection::open(pasta_dados.join("catalogo.sqlite"))
            .map_err(|_| "Não foi possível abrir o banco de dados do catálogo.")?;
        conexao
            .busy_timeout(Duration::from_secs(5))
            .and_then(|_| {
                conexao.execute_batch(
                    "CREATE TABLE IF NOT EXISTS pacotes (
                        identificador TEXT PRIMARY KEY NOT NULL,
                        identificador_jogo TEXT NOT NULL UNIQUE,
                        arquivo_json TEXT NOT NULL
                    );",
                )
            })
            .map_err(|_| "Não foi possível preparar o banco de dados do catálogo.")?;

        Ok(Self { conexao })
    }

    pub fn instalar(&self, arquivo: &str) -> Result<Pacote, String> {
        let pacote = validar_arquivo(arquivo)?;

        let inseridos = self
            .conexao
            .execute(
                "INSERT INTO pacotes (identificador, identificador_jogo, arquivo_json)
                 VALUES (?1, ?2, ?3) ON CONFLICT DO NOTHING",
                params![
                    pacote.manifesto.identificador,
                    pacote.jogo.identificador,
                    arquivo
                ],
            )
            .map_err(|_| "Não foi possível salvar o pacote no catálogo.")?;
        if inseridos == 0 {
            return Err("Já existe um pacote com esse identificador ou para esse jogo. Para instalar uma nova versão do mesmo pacote, use Atualizar pacote na página do jogo.".into());
        }

        Ok(pacote)
    }

    pub fn atualizar(&self, identificador: &str, arquivo: &str) -> Result<Pacote, String> {
        let pacote = validar_arquivo(arquivo)?;
        let transacao = Transaction::new_unchecked(&self.conexao, TransactionBehavior::Immediate)
            .map_err(|_| ERRO_ATUALIZACAO)?;
        substituir_pacote(&transacao, identificador, arquivo, &pacote)?;
        transacao.commit().map_err(|_| ERRO_ATUALIZACAO)?;
        Ok(pacote)
    }

    pub fn listar(&self) -> Result<Vec<Pacote>, String> {
        let mut consulta = self
            .conexao
            .prepare("SELECT arquivo_json FROM pacotes ORDER BY identificador_jogo")
            .map_err(|_| ERRO_LISTAGEM)?;
        let arquivos = consulta
            .query_map([], |linha| linha.get::<_, String>(0))
            .map_err(|_| ERRO_LISTAGEM)?;

        arquivos
            .map(|arquivo| {
                let arquivo = arquivo.map_err(|_| ERRO_LISTAGEM)?;
                ler_pacote_instalado(&arquivo)
                    .map_err(|erro| format!("Um pacote armazenado está inválido. {erro}"))
            })
            .collect()
    }

    pub fn listar_referencias(&self) -> Result<Vec<ReferenciaDePacote>, String> {
        Ok(ler_pacotes_com_tamanho(&self.conexao)?
            .into_iter()
            .map(|pacote| pacote.referencia)
            .collect())
    }

    pub fn ler_armazenamento(&self) -> Result<ArmazenamentoDePacotes, String> {
        let transacao = self
            .conexao
            .unchecked_transaction()
            .map_err(|_| ERRO_LISTAGEM)?;
        let pacotes = ler_pacotes_com_tamanho(&transacao)?;
        let tamanho_catalogo_bytes = transacao
            .query_row(
                "SELECT page_count * page_size FROM pragma_page_count(), pragma_page_size()",
                [],
                |linha| Ok(linha.get::<_, i64>(0)? as u64),
            )
            .map_err(|_| "Não foi possível medir o tamanho do catálogo.")?;
        transacao.commit().map_err(|_| ERRO_LISTAGEM)?;
        Ok(ArmazenamentoDePacotes {
            pacotes,
            tamanho_catalogo_bytes,
        })
    }

    pub fn ler_imagem_de_mapa(
        &self,
        pacote: &str,
        mapa: &str,
        regiao: &str,
    ) -> Result<Vec<u8>, String> {
        let arquivo: String = self
            .conexao
            .query_row(
                "SELECT arquivo_json FROM pacotes WHERE identificador = ?1",
                [pacote],
                |linha| linha.get(0),
            )
            .optional()
            .map_err(|_| "Não foi possível ler o pacote instalado.")?
            .ok_or("O pacote selecionado não está instalado.")?;
        ler_pacote_instalado(&arquivo)?.ler_imagem_de_mapa(mapa, regiao)
    }

    pub fn remover(&self, identificador: &str) -> Result<ResultadoDaRemocao, String> {
        let removidos = self
            .conexao
            .execute(
                "DELETE FROM pacotes WHERE identificador = ?1",
                [identificador],
            )
            .map_err(|_| "Não foi possível remover o pacote do catálogo.")?;
        if removidos == 0 {
            return Err("O pacote selecionado não está instalado.".into());
        }

        // A remoção já foi confirmada. Se a compactação falhar, as páginas ficam livres no catálogo.
        let catalogo_compactado = self.conexao.execute_batch("VACUUM;").is_ok();
        Ok(ResultadoDaRemocao {
            catalogo_compactado,
        })
    }
}

fn ler_pacotes_com_tamanho(conexao: &Connection) -> Result<Vec<PacoteNoArmazenamento>, String> {
    let mut consulta = conexao
        .prepare(
            "SELECT identificador, identificador_jogo,
                    json_extract(ltrim(arquivo_json, char(65279)), '$.jogo.titulo'),
                    json_extract(ltrim(arquivo_json, char(65279)), '$.manifesto.versao_pacote'),
                    length(CAST(arquivo_json AS BLOB))
             FROM pacotes ORDER BY identificador_jogo",
        )
        .map_err(|_| ERRO_LISTAGEM)?;
    let referencias = consulta
        .query_map([], |linha| {
            Ok(PacoteNoArmazenamento {
                referencia: ReferenciaDePacote {
                    identificador: linha.get(0)?,
                    identificador_jogo: linha.get(1)?,
                    titulo: linha.get(2)?,
                    versao_pacote: linha.get(3)?,
                },
                tamanho_bytes: linha.get::<_, i64>(4)? as u64,
            })
        })
        .map_err(|_| ERRO_LISTAGEM)?;
    referencias
        .collect::<Result<_, _>>()
        .map_err(|_| ERRO_LISTAGEM.into())
}

fn validar_arquivo(arquivo: &str) -> Result<Pacote, String> {
    if arquivo.len() > LIMITE_TAMANHO_PACOTE {
        return Err("O arquivo do pacote deve ter no máximo 1 MiB (1.048.576 bytes).".into());
    }
    validar_pacote(arquivo)
}

fn substituir_pacote(
    transacao: &Transaction<'_>,
    identificador: &str,
    arquivo: &str,
    pacote: &Pacote,
) -> Result<(), String> {
    if pacote.manifesto.identificador != identificador {
        return Err("Escolha um arquivo com o mesmo identificador do pacote instalado.".into());
    }

    let (identificador_jogo, versao_instalada): (String, String) = transacao
        .query_row(
            "SELECT identificador_jogo,
                    json_extract(ltrim(arquivo_json, char(65279)), '$.manifesto.versao_pacote')
             FROM pacotes WHERE identificador = ?1",
            [identificador],
            |linha| Ok((linha.get(0)?, linha.get(1)?)),
        )
        .optional()
        .map_err(|_| "Não foi possível ler a versão do pacote instalado.")?
        .ok_or("O pacote selecionado não está instalado.")?;
    if identificador_jogo != pacote.jogo.identificador {
        return Err("O identificador do jogo precisa ser o mesmo do pacote instalado.".into());
    }

    let versao_instalada = Version::parse(&versao_instalada)
        .map_err(|_| "A versão do pacote instalado é inválida.")?;
    let nova_versao = Version::parse(&pacote.manifesto.versao_pacote)
        .map_err(|_| "A nova versão do pacote é inválida.")?;
    if !nova_versao.cmp_precedence(&versao_instalada).is_gt() {
        return Err(format!(
            "Escolha uma versão mais nova do pacote. Versão instalada {versao_instalada}."
        ));
    }

    let atualizados = transacao
        .execute(
            "UPDATE pacotes SET arquivo_json = ?2 WHERE identificador = ?1",
            params![identificador, arquivo],
        )
        .map_err(|_| ERRO_ATUALIZACAO)?;
    if atualizados != 1 {
        return Err(ERRO_ATUALIZACAO.into());
    }
    Ok(())
}

#[cfg(test)]
mod testes {
    use super::*;
    use crate::progresso_local::{AlteracaoProgresso, ProgressoLocal};
    use crate::testes_de_interrupcao::{
        aguardar_interrupcao, interromper_subprocesso, pasta_do_subprocesso,
    };

    const EXEMPLO: &str = include_str!("../../exemplos/pacotes/arquipelago-do-ambar.json");
    const PACOTE: &str = "casa-da-platina-arquipelago-do-ambar";
    const JOGO: &str = "arquipelago-do-ambar";

    #[test]
    fn recupera_o_pacote_e_o_progresso_apos_interromper_a_atualizacao() {
        let pasta = tempfile::tempdir().unwrap();
        let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
        banco
            .atualizar(
                JOGO,
                AlteracaoProgresso::ItemDeLista {
                    identificador: "diario-da-rota".into(),
                    concluido: true,
                },
            )
            .unwrap();
        let progresso = banco.ler(JOGO).unwrap();
        drop(banco);
        let antigo = CatalogoLocal::abrir(pasta.path())
            .unwrap()
            .instalar(EXEMPLO)
            .unwrap();

        interromper_subprocesso(
            pasta.path(),
            "catalogo_local::testes::processo_de_atualizacao",
            "catalogo.sqlite",
        );

        let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
        let pacotes = catalogo.listar().unwrap();
        assert_eq!(pacotes.len(), 1);
        assert_eq!(
            pacotes[0].manifesto.versao_pacote,
            antigo.manifesto.versao_pacote
        );
        let mapa = &pacotes[0].mapas[0];
        let png = catalogo
            .ler_imagem_de_mapa(PACOTE, &mapa.identificador, &mapa.regioes[0].identificador)
            .unwrap();
        assert!(png.starts_with(b"\x89PNG\r\n\x1a\n"));
        let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
        assert_eq!(banco.ler(JOGO).unwrap(), progresso);
    }

    #[test]
    #[ignore = "Executado como subprocesso do teste de interrupção."]
    fn processo_de_atualizacao() {
        let Some(pasta) = pasta_do_subprocesso() else {
            return;
        };
        let catalogo = CatalogoLocal::abrir(&pasta).unwrap();
        let arquivo = EXEMPLO.replace(r#""versao_pacote": "1.0.0""#, r#""versao_pacote": "1.1.0""#);
        let pacote = validar_arquivo(&arquivo).unwrap();
        let transacao =
            Transaction::new_unchecked(&catalogo.conexao, TransactionBehavior::Immediate).unwrap();
        substituir_pacote(&transacao, PACOTE, &arquivo, &pacote).unwrap();
        aguardar_interrupcao(&pasta, &transacao);
    }
}
