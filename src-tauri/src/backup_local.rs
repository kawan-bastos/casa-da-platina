use std::{
    collections::{BTreeSet, HashMap, HashSet},
    fs::File,
    io::{ErrorKind, Read, Write},
    path::Path,
};

use base64::{engine::general_purpose::STANDARD, Engine};
use rusqlite::{params, Connection, Transaction, TransactionBehavior};
use semver::Version;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use tempfile::NamedTempFile;

use crate::{
    catalogo_local::{CatalogoLocal, ReferenciaDePacote},
    pacotes::validar_identificador,
    progresso_local::{self, ModoSpoilers},
    steam_local::SteamLocal,
};

pub const NOME_COPIA_DE_RECUPERACAO: &str = "recuperacao-do-progresso.json";
const FORMATO: &str = "casa-da-platina-backup";
const VERSAO: u32 = 1;
const LIMITE_TAMANHO: usize = 64 * 1024 * 1024;
const ERRO_TAMANHO: &str = "O arquivo de backup deve ter no máximo 64 MiB.";
const ERRO_FORMATO: &str = "O arquivo de backup está inválido ou incompleto.";
const ERRO_LEITURA: &str = "Não foi possível ler os dados locais para o backup.";
const ERRO_RESTAURACAO: &str =
    "Não foi possível restaurar o progresso. Os dados anteriores foram preservados.";

#[derive(Deserialize)]
struct Cabecalho {
    formato: String,
    versao: u32,
}

#[derive(Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
struct ArquivoDeBackup<Dados> {
    formato: String,
    versao: u32,
    soma_sha256: String,
    dados: Dados,
}

#[derive(Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
struct DadosDoBackup {
    roteiros: Vec<RoteiroSalvo>,
    marcacoes: Vec<MarcacaoSalva>,
    atualizacao_automatica_steam: bool,
    pacotes: Vec<ReferenciaDePacote>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    atividade_dos_guias: Vec<AtividadeSalva>,
}

#[derive(Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
struct AtividadeSalva {
    identificador_jogo: String,
    atividade_em: i64,
}

#[derive(Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
struct RoteiroSalvo {
    identificador_jogo: String,
    etapa_atual: Option<String>,
    modo_spoilers: ModoSpoilers,
}

#[derive(Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
struct MarcacaoSalva {
    identificador_jogo: String,
    tipo: TipoMarcacao,
    identificador: String,
}

#[derive(Clone, Copy, Deserialize, Eq, Hash, PartialEq, Serialize)]
#[serde(rename_all = "snake_case")]
enum TipoMarcacao {
    Conquista,
    ItemDeLista,
}

impl TipoMarcacao {
    fn codigo(self) -> &'static str {
        match self {
            Self::Conquista => "conquista",
            Self::ItemDeLista => "item_de_lista",
        }
    }
}

pub struct BackupValidado {
    dados: DadosDoBackup,
}

#[derive(Debug, PartialEq, Eq, Serialize)]
pub struct ResumoDoBackup {
    pub jogos_com_progresso: usize,
    pub roteiros: usize,
    pub marcacoes: usize,
    pub atualizacao_automatica_steam: bool,
    pub pacotes_ausentes: Vec<ReferenciaDePacote>,
    pub pacotes_com_outra_versao: Vec<ReferenciaDePacote>,
    pub jogos_sem_referencia_de_pacote: Vec<String>,
}

pub fn exportar(pasta_dados: &Path, destino: &Path) -> Result<(), String> {
    preparar_preferencia_legada(pasta_dados);
    let pacotes = CatalogoLocal::abrir(pasta_dados)?.listar_referencias()?;
    let mut conexao = progresso_local::abrir_conexao(pasta_dados)?;
    let transacao = conexao.transaction().map_err(|_| ERRO_LEITURA)?;
    let dados = ler_dados(&transacao, pacotes)?;
    transacao.commit().map_err(|_| ERRO_LEITURA)?;
    gravar_arquivo(destino, &dados, false)
}

impl BackupValidado {
    pub fn abrir(caminho: &Path) -> Result<Self, String> {
        let arquivo =
            File::open(caminho).map_err(|_| "Não foi possível abrir o arquivo de backup.")?;
        let mut bytes = Vec::new();
        arquivo
            .take(LIMITE_TAMANHO as u64 + 1)
            .read_to_end(&mut bytes)
            .map_err(|_| "Não foi possível ler o arquivo de backup.")?;
        if bytes.len() > LIMITE_TAMANHO {
            return Err(ERRO_TAMANHO.into());
        }
        let cabecalho: Cabecalho = serde_json::from_slice(&bytes).map_err(|_| ERRO_FORMATO)?;
        if cabecalho.formato != FORMATO {
            return Err("Este arquivo não é um backup da Casa da Platina.".into());
        }
        if cabecalho.versao != VERSAO {
            return Err(format!(
                "A versão {} do backup é incompatível com este aplicativo.",
                cabecalho.versao
            ));
        }
        let arquivo: ArquivoDeBackup<DadosDoBackup> =
            serde_json::from_slice(&bytes).map_err(|_| ERRO_FORMATO)?;
        if arquivo.soma_sha256 != calcular_soma(&arquivo.dados)? {
            return Err(
                "A verificação de integridade do backup falhou. O arquivo pode estar corrompido."
                    .into(),
            );
        }
        arquivo.dados.validar()?;
        Ok(Self {
            dados: arquivo.dados,
        })
    }

    pub fn resumir(&self, pasta_dados: &Path) -> Result<ResumoDoBackup, String> {
        let instalados = CatalogoLocal::abrir(pasta_dados)?.listar_referencias()?;
        let por_jogo: HashMap<_, _> = instalados
            .iter()
            .map(|pacote| (pacote.identificador_jogo.as_str(), pacote))
            .collect();
        let jogos_com_referencia: HashSet<_> = self
            .dados
            .pacotes
            .iter()
            .map(|pacote| pacote.identificador_jogo.as_str())
            .collect();
        let jogos_com_progresso: BTreeSet<_> = self
            .dados
            .roteiros
            .iter()
            .map(|roteiro| roteiro.identificador_jogo.as_str())
            .chain(
                self.dados
                    .marcacoes
                    .iter()
                    .map(|marcacao| marcacao.identificador_jogo.as_str()),
            )
            .collect();

        let mut pacotes_ausentes = Vec::new();
        let mut pacotes_com_outra_versao = Vec::new();
        for pacote in &self.dados.pacotes {
            match por_jogo.get(pacote.identificador_jogo.as_str()) {
                Some(instalado) if instalado.identificador == pacote.identificador => {
                    if instalado.versao_pacote != pacote.versao_pacote {
                        pacotes_com_outra_versao.push(pacote.clone());
                    }
                }
                _ => pacotes_ausentes.push(pacote.clone()),
            }
        }
        let jogos_sem_referencia_de_pacote = jogos_com_progresso
            .iter()
            .filter(|&&jogo| !por_jogo.contains_key(jogo) && !jogos_com_referencia.contains(jogo))
            .map(|jogo| (*jogo).to_owned())
            .collect();
        Ok(ResumoDoBackup {
            jogos_com_progresso: jogos_com_progresso.len(),
            roteiros: self.dados.roteiros.len(),
            marcacoes: self.dados.marcacoes.len(),
            atualizacao_automatica_steam: self.dados.atualizacao_automatica_steam,
            pacotes_ausentes,
            pacotes_com_outra_versao,
            jogos_sem_referencia_de_pacote,
        })
    }

    pub fn restaurar(&self, pasta_dados: &Path) -> Result<(), String> {
        preparar_preferencia_legada(pasta_dados);
        let pacotes = CatalogoLocal::abrir(pasta_dados)?.listar_referencias()?;
        let mut conexao = progresso_local::abrir_conexao(pasta_dados)?;
        let transacao = conexao
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(|_| ERRO_RESTAURACAO)?;
        let dados_anteriores = ler_dados(&transacao, pacotes)?;
        gravar_arquivo(
            &pasta_dados.join(NOME_COPIA_DE_RECUPERACAO),
            &dados_anteriores,
            true,
        )
        .map_err(|erro| format!("Não foi possível guardar a cópia de recuperação. {erro}"))?;
        substituir_dados(&transacao, &self.dados).map_err(|_| ERRO_RESTAURACAO)?;
        transacao.commit().map_err(|_| ERRO_RESTAURACAO.into())
    }
}

impl DadosDoBackup {
    fn validar(&self) -> Result<(), String> {
        let mut roteiros = HashSet::new();
        for roteiro in &self.roteiros {
            validar_identificador("identificador do jogo", &roteiro.identificador_jogo)?;
            if let Some(etapa) = &roteiro.etapa_atual {
                validar_identificador("identificador da etapa", etapa)?;
            }
            if !roteiros.insert(&roteiro.identificador_jogo) {
                return Err("O backup contém roteiros repetidos para um jogo.".into());
            }
        }
        let mut marcacoes = HashSet::new();
        for marcacao in &self.marcacoes {
            validar_identificador("identificador do jogo", &marcacao.identificador_jogo)?;
            validar_identificador("identificador da marcação", &marcacao.identificador)?;
            if !marcacoes.insert((
                &marcacao.identificador_jogo,
                marcacao.tipo,
                &marcacao.identificador,
            )) {
                return Err("O backup contém marcações repetidas.".into());
            }
        }
        let mut atividades = HashSet::new();
        for atividade in &self.atividade_dos_guias {
            validar_identificador("identificador do jogo", &atividade.identificador_jogo)?;
            if atividade.atividade_em <= 0 || !atividades.insert(&atividade.identificador_jogo) {
                return Err("O backup contém datas de atividade inválidas ou repetidas.".into());
            }
        }
        let mut pacotes = HashSet::new();
        let mut jogos = HashSet::new();
        for pacote in &self.pacotes {
            validar_identificador("identificador do pacote", &pacote.identificador)?;
            validar_identificador("identificador do jogo", &pacote.identificador_jogo)?;
            if pacote.titulo.trim().is_empty() || Version::parse(&pacote.versao_pacote).is_err() {
                return Err(
                    "O backup contém uma referência de pacote com título ou versão inválidos."
                        .into(),
                );
            }
            if !pacotes.insert(&pacote.identificador) || !jogos.insert(&pacote.identificador_jogo) {
                return Err("O backup contém referências de pacote ou de jogo repetidas.".into());
            }
        }
        Ok(())
    }
}

fn preparar_preferencia_legada(pasta_dados: &Path) {
    // A migração da Steam roda ao abrir o cache. Um cache indisponível não impede a cópia do progresso.
    if pasta_dados.join("steam.sqlite").is_file() {
        let _ = SteamLocal::abrir(pasta_dados);
    }
}

fn ler_dados(
    conexao: &Connection,
    pacotes: Vec<ReferenciaDePacote>,
) -> Result<DadosDoBackup, String> {
    let mut consulta = conexao.prepare(
        "SELECT identificador_jogo, etapa_atual, modo_spoilers FROM roteiros ORDER BY identificador_jogo",
    ).map_err(|_| ERRO_LEITURA)?;
    let linhas = consulta
        .query_map([], |linha| {
            Ok((linha.get(0)?, linha.get(1)?, linha.get::<_, String>(2)?))
        })
        .map_err(|_| ERRO_LEITURA)?;
    let mut roteiros = Vec::new();
    for linha in linhas {
        let (identificador_jogo, etapa_atual, codigo) = linha.map_err(|_| ERRO_LEITURA)?;
        roteiros.push(RoteiroSalvo {
            identificador_jogo,
            etapa_atual,
            modo_spoilers: ModoSpoilers::do_codigo(&codigo)?,
        });
    }

    let mut consulta = conexao.prepare(
        "SELECT identificador_jogo, tipo, identificador FROM marcacoes ORDER BY identificador_jogo, tipo, identificador",
    ).map_err(|_| ERRO_LEITURA)?;
    let linhas = consulta
        .query_map([], |linha| {
            Ok((linha.get(0)?, linha.get::<_, String>(1)?, linha.get(2)?))
        })
        .map_err(|_| ERRO_LEITURA)?;
    let mut marcacoes = Vec::new();
    for linha in linhas {
        let (identificador_jogo, codigo, identificador) = linha.map_err(|_| ERRO_LEITURA)?;
        let tipo = match codigo.as_str() {
            "conquista" => TipoMarcacao::Conquista,
            "item_de_lista" => TipoMarcacao::ItemDeLista,
            _ => return Err(ERRO_LEITURA.into()),
        };
        marcacoes.push(MarcacaoSalva {
            identificador_jogo,
            tipo,
            identificador,
        });
    }

    let atualizacao_automatica_steam = conexao.query_row(
        "SELECT COALESCE((SELECT atualizacao_automatica FROM preferencias_steam WHERE chave = 1), 0)",
        [], |linha| linha.get(0),
    ).map_err(|_| ERRO_LEITURA)?;
    let mut consulta = conexao.prepare(
        "SELECT identificador_jogo, atividade_em FROM atividade_dos_guias ORDER BY identificador_jogo",
    ).map_err(|_| ERRO_LEITURA)?;
    let atividade_dos_guias = consulta.query_map([], |linha| Ok(AtividadeSalva {
        identificador_jogo: linha.get(0)?,
        atividade_em: linha.get(1)?,
    })).map_err(|_| ERRO_LEITURA)?
        .collect::<Result<Vec<_>, _>>().map_err(|_| ERRO_LEITURA)?;
    Ok(DadosDoBackup {
        roteiros,
        marcacoes,
        atualizacao_automatica_steam,
        pacotes,
        atividade_dos_guias,
    })
}

fn substituir_dados(transacao: &Transaction<'_>, dados: &DadosDoBackup) -> rusqlite::Result<()> {
    transacao.execute_batch("DELETE FROM marcacoes; DELETE FROM roteiros; DELETE FROM atividade_dos_guias;")?;
    let mut inserir_roteiro = transacao.prepare(
        "INSERT INTO roteiros (identificador_jogo, etapa_atual, modo_spoilers) VALUES (?1, ?2, ?3)",
    )?;
    for roteiro in &dados.roteiros {
        inserir_roteiro.execute(params![
            roteiro.identificador_jogo,
            roteiro.etapa_atual,
            roteiro.modo_spoilers.codigo()
        ])?;
    }
    let mut inserir_marcacao = transacao.prepare(
        "INSERT INTO marcacoes (identificador_jogo, tipo, identificador) VALUES (?1, ?2, ?3)",
    )?;
    for marcacao in &dados.marcacoes {
        inserir_marcacao.execute(params![
            marcacao.identificador_jogo,
            marcacao.tipo.codigo(),
            marcacao.identificador
        ])?;
    }
    let mut inserir_atividade = transacao.prepare(
        "INSERT INTO atividade_dos_guias (identificador_jogo, atividade_em) VALUES (?1, ?2)",
    )?;
    for atividade in &dados.atividade_dos_guias {
        inserir_atividade.execute(params![atividade.identificador_jogo, atividade.atividade_em])?;
    }
    transacao.execute(
        "INSERT INTO preferencias_steam (chave, atualizacao_automatica) VALUES (1, ?1)
         ON CONFLICT (chave) DO UPDATE SET atualizacao_automatica = excluded.atualizacao_automatica",
        [dados.atualizacao_automatica_steam],
    )?;
    Ok(())
}

fn calcular_soma(dados: &DadosDoBackup) -> Result<String, String> {
    // A soma usa a representação compacta dos dados, independente dos espaços no arquivo.
    let bytes = serde_json::to_vec(dados).map_err(|_| ERRO_FORMATO)?;
    Ok(STANDARD.encode(Sha256::digest(bytes)))
}

fn gravar_arquivo(destino: &Path, dados: &DadosDoBackup, substituir: bool) -> Result<(), String> {
    dados.validar()?;
    let arquivo = ArquivoDeBackup {
        formato: FORMATO.into(),
        versao: VERSAO,
        soma_sha256: calcular_soma(dados)?,
        dados,
    };
    let bytes = serde_json::to_vec(&arquivo)
        .map_err(|_| "Não foi possível preparar o arquivo de backup.")?;
    if bytes.len() > LIMITE_TAMANHO {
        return Err(ERRO_TAMANHO.into());
    }
    let pasta = destino
        .parent()
        .filter(|pasta| !pasta.as_os_str().is_empty())
        .unwrap_or_else(|| Path::new("."));
    let mut temporario = NamedTempFile::new_in(pasta)
        .map_err(|_| "Não foi possível criar um arquivo de backup na pasta escolhida.")?;
    temporario
        .write_all(&bytes)
        .and_then(|_| temporario.as_file().sync_all())
        .map_err(|_| "Não foi possível gravar o arquivo de backup.")?;
    let salvo = if substituir {
        temporario.persist(destino)
    } else {
        temporario.persist_noclobber(destino)
    };
    salvo.map(|_| ()).map_err(|erro| {
        if erro.error.kind() == ErrorKind::AlreadyExists {
            "Já existe um arquivo com este nome. Escolha um nome diferente.".into()
        } else {
            "Não foi possível salvar o arquivo de backup na pasta escolhida.".into()
        }
    })
}

#[cfg(test)]
mod testes {
    use super::*;
    use crate::progresso_local::{AlteracaoProgresso, ProgressoDoJogo, ProgressoLocal};
    use crate::testes_de_interrupcao::{
        aguardar_interrupcao, interromper_subprocesso, pasta_do_subprocesso,
    };

    const BACKUP: &str = "vazio.json";
    const JOGO: &str = "jogo-de-teste";

    #[test]
    fn recupera_o_progresso_apos_encerrar_o_processo_antes_da_confirmacao() {
        let pasta = tempfile::tempdir().unwrap();
        exportar(pasta.path(), &pasta.path().join(BACKUP)).unwrap();
        let antes: ProgressoDoJogo = {
            let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
            banco
                .atualizar(
                    JOGO,
                    AlteracaoProgresso::EtapaAtual {
                        identificador: Some("etapa-anterior".into()),
                    },
                )
                .unwrap();
            banco
                .atualizar(
                    JOGO,
                    AlteracaoProgresso::ItemDeLista {
                        identificador: "item-anterior".into(),
                        concluido: true,
                    },
                )
                .unwrap();
            banco.ler(JOGO).unwrap()
        };

        interromper_subprocesso(
            pasta.path(),
            "backup_local::testes::processo_de_restauracao",
            "progresso.sqlite",
        );
        let reaberto = ProgressoLocal::abrir(pasta.path()).unwrap();
        assert_eq!(reaberto.ler(JOGO).unwrap(), antes);
    }

    #[test]
    #[ignore = "Executado como subprocesso do teste de interrupção."]
    fn processo_de_restauracao() {
        let Some(pasta) = pasta_do_subprocesso() else {
            return;
        };
        let backup = BackupValidado::abrir(&pasta.join(BACKUP)).unwrap();
        let mut conexao = progresso_local::abrir_conexao(&pasta).unwrap();
        let transacao = conexao
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .unwrap();
        substituir_dados(&transacao, &backup.dados).unwrap();
        aguardar_interrupcao(&pasta, &transacao);
    }
}
