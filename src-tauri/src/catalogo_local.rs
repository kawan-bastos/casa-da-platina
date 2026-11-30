use std::{fs, path::Path, time::Duration};

use rusqlite::{params, Connection};

use crate::pacotes::{validar_pacote, Pacote};

const LIMITE_TAMANHO_PACOTE: usize = 1024 * 1024;
const ERRO_LISTAGEM: &str = "Não foi possível ler os pacotes instalados.";

pub struct CatalogoLocal {
    conexao: Connection,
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
        if arquivo.len() > LIMITE_TAMANHO_PACOTE {
            return Err("O arquivo do pacote deve ter no máximo 1 MiB (1.048.576 bytes).".into());
        }
        let pacote = validar_pacote(arquivo)?;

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
            return Err("Já existe um pacote com esse identificador ou para esse jogo. Remova o pacote instalado antes de instalar outro.".into());
        }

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
                validar_pacote(&arquivo)
                    .map_err(|erro| format!("Um pacote armazenado está inválido. {erro}"))
            })
            .collect()
    }

    pub fn remover(&self, identificador: &str) -> Result<(), String> {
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

        Ok(())
    }
}
