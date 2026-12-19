mod cache;
mod instalacao;

use std::{
    io::ErrorKind,
    path::{Path, PathBuf},
    thread,
    time::{Duration, SystemTime, UNIX_EPOCH},
};

use rusqlite::{params, Connection, OptionalExtension};
use serde::{Deserialize, Serialize};

use crate::{progresso_local::abrir_conexao, steam_proxy::DefinicaoConquistaSteam};
use cache::{CacheDoJogador, Desbloqueios, Esquema};
use instalacao::{detectar_instalacao, ler_arquivo, pasta_da_steam, ContaSteam, Instalacao};

pub(crate) use cache::identificador_de_conquista_valido;

pub const ID_APLICATIVO: u32 = 292030;
pub const ID_SILENT_HILL: u32 = 2124490;
pub const ID_CUPHEAD: u32 = 268910;

pub fn ler_definicoes_locais(id_aplicativo: u32) -> Option<Vec<DefinicaoConquistaSteam>> {
    if id_aplicativo == 0 {
        return None;
    }
    let pasta = detectar_instalacao(None)?.pasta;
    let caminho = pasta.join(format!(
        "appcache/stats/UserGameStatsSchema_{id_aplicativo}.bin"
    ));
    let bytes = ler_arquivo(&caminho, 4 * 1024 * 1024).ok()?;
    Some(Esquema::ler(&bytes, id_aplicativo)?.definicoes())
}

const ERRO_DADOS: &str = "Não foi possível acessar o rastreamento Steam neste dispositivo.";

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum SituacaoDoRastreamento {
    Inativo,
    Procurando,
    SemInstalacao,
    SemConta,
    EscolherConta,
    AguardandoCache,
    CacheIndisponivel,
    Acompanhando,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct EstadoDoRastreamento {
    pub situacao: SituacaoDoRastreamento,
    pub conta: Option<ContaSteam>,
    pub opcoes_de_conta: Vec<ContaSteam>,
    pub definicoes: Vec<DefinicaoConquistaSteam>,
    pub desbloqueios: Option<Desbloqueios>,
    pub atividade_sem_data_em: Option<u64>,
}

impl EstadoDoRastreamento {
    fn inicial(situacao: SituacaoDoRastreamento) -> Self {
        Self {
            situacao,
            conta: None,
            opcoes_de_conta: Vec::new(),
            definicoes: Vec::new(),
            desbloqueios: None,
            atividade_sem_data_em: None,
        }
    }
}

#[derive(Serialize, Deserialize)]
struct DadosConfirmados {
    definicoes: Vec<DefinicaoConquistaSteam>,
    desbloqueios: Desbloqueios,
    #[serde(default)]
    atividade_sem_data_em: Option<u64>,
}

#[derive(Default)]
struct Configuracao {
    pasta_steam: Option<PathBuf>,
    conta_escolhida: Option<u32>,
}

#[derive(PartialEq, Eq)]
struct ArquivosDoJogo {
    esquema: Result<Vec<u8>, ErrorKind>,
    jogador: Result<Vec<u8>, ErrorKind>,
}

impl ArquivosDoJogo {
    fn ler_aplicativo(pasta: &Path, conta: u32, id_aplicativo: u32) -> Self {
        let pasta = pasta.join("appcache/stats");
        let esquema = pasta.join(format!("UserGameStatsSchema_{id_aplicativo}.bin"));
        let jogador = pasta.join(format!("UserGameStats_{conta}_{id_aplicativo}.bin"));
        Self {
            esquema: ler_arquivo(&esquema, 4 * 1024 * 1024).map_err(|erro| erro.kind()),
            jogador: ler_arquivo(&jogador, 512 * 1024).map_err(|erro| erro.kind()),
        }
    }
}

pub struct RastreadorSteam {
    id_aplicativo: u32,
    conexao: Connection,
    configuracao: Option<Configuracao>,
    estado: EstadoDoRastreamento,
    pasta_detectada: Option<PathBuf>,
    contas_detectadas: Vec<ContaSteam>,
    ultimos_arquivos: Option<ArquivosDoJogo>,
}

impl RastreadorSteam {
    pub fn aplicativos_ativos(pasta_dados: &Path) -> Result<Vec<u32>, String> {
        let conexao = abrir_conexao(pasta_dados)?;
        let mut consulta = conexao
            .prepare("SELECT id_aplicativo FROM jogos_rastreados_steam ORDER BY id_aplicativo")
            .map_err(|_| ERRO_DADOS)?;
        let linhas = consulta
            .query_map([], |linha| linha.get::<_, u32>(0))
            .map_err(|_| ERRO_DADOS)?;
        linhas
            .collect::<Result<Vec<_>, _>>()
            .map_err(|_| ERRO_DADOS.into())
    }

    pub fn abrir(pasta_dados: &Path) -> Result<Self, String> {
        Self::abrir_para(pasta_dados, ID_APLICATIVO)
    }

    pub fn abrir_para(pasta_dados: &Path, id_aplicativo: u32) -> Result<Self, String> {
        let conexao = abrir_conexao(pasta_dados)?;
        let configuracao = conexao.query_row(
            "SELECT pasta_steam, conta_escolhida FROM jogos_rastreados_steam WHERE id_aplicativo = ?1",
            [id_aplicativo],
            |linha| Ok(Configuracao {
                pasta_steam: linha.get::<_, Option<String>>(0)?.map(PathBuf::from),
                conta_escolhida: linha.get(1)?,
            }),
        ).optional().map_err(|_| ERRO_DADOS)?;
        let situacao = if configuracao.is_some() {
            SituacaoDoRastreamento::Procurando
        } else {
            SituacaoDoRastreamento::Inativo
        };
        Ok(Self {
            id_aplicativo,
            conexao,
            configuracao,
            estado: EstadoDoRastreamento::inicial(situacao),
            pasta_detectada: None,
            contas_detectadas: Vec::new(),
            ultimos_arquivos: None,
        })
    }

    pub fn estado(&self) -> &EstadoDoRastreamento {
        &self.estado
    }

    pub fn iniciar(&mut self) -> Result<(), String> {
        if self.configuracao.is_none() {
            self.salvar_configuracao(Configuracao::default())?;
            self.estado.situacao = SituacaoDoRastreamento::Procurando;
        }
        Ok(())
    }

    pub fn desistir(&mut self) -> Result<(), String> {
        self.conexao
            .execute(
                "DELETE FROM jogos_rastreados_steam WHERE id_aplicativo = ?1",
                [self.id_aplicativo],
            )
            .map_err(|_| ERRO_DADOS)?;
        self.configuracao = None;
        self.estado = EstadoDoRastreamento::inicial(SituacaoDoRastreamento::Inativo);
        self.pasta_detectada = None;
        self.contas_detectadas.clear();
        self.ultimos_arquivos = None;
        Ok(())
    }

    pub fn definir_pasta(&mut self, pasta: PathBuf) -> Result<(), String> {
        self.exigir_rastreamento()?;
        if pasta.to_str().is_none() || !pasta_da_steam(&pasta) {
            return Err("Selecione a pasta de instalação que contém o arquivo steam.exe.".into());
        }
        self.salvar_configuracao(Configuracao {
            pasta_steam: Some(pasta),
            conta_escolhida: None,
        })
    }

    pub fn escolher_conta(&mut self, conta: u32) -> Result<(), String> {
        self.atualizar()?;
        let configuracao = self.exigir_rastreamento()?;
        if !self
            .estado
            .opcoes_de_conta
            .iter()
            .any(|opcao| opcao.identificador == conta)
        {
            return Err("Selecione uma das contas reconhecidas nesta instalação da Steam.".into());
        }
        self.salvar_configuracao(Configuracao {
            pasta_steam: configuracao.pasta_steam.clone(),
            conta_escolhida: Some(conta),
        })
    }

    fn exigir_rastreamento(&self) -> Result<&Configuracao, String> {
        self.configuracao
            .as_ref()
            .ok_or_else(|| "Selecione Iniciar platina para acompanhar o jogo.".into())
    }

    fn salvar_configuracao(&mut self, configuracao: Configuracao) -> Result<(), String> {
        self.conexao
            .execute(
                "INSERT INTO jogos_rastreados_steam (id_aplicativo, pasta_steam, conta_escolhida)
             VALUES (?1, ?2, ?3) ON CONFLICT (id_aplicativo) DO UPDATE SET
             pasta_steam = excluded.pasta_steam, conta_escolhida = excluded.conta_escolhida",
                params![
                    self.id_aplicativo,
                    configuracao
                        .pasta_steam
                        .as_ref()
                        .and_then(|pasta| pasta.to_str()),
                    configuracao.conta_escolhida
                ],
            )
            .map_err(|_| ERRO_DADOS)?;
        self.configuracao = Some(configuracao);
        Ok(())
    }

    pub fn atualizar(&mut self) -> Result<(), String> {
        let Some(configuracao) = &self.configuracao else {
            return Ok(());
        };
        self.atualizar_na_instalacao(detectar_instalacao(configuracao.pasta_steam.as_deref()))
    }

    fn atualizar_na_instalacao(&mut self, instalacao: Option<Instalacao>) -> Result<(), String> {
        let configuracao = self.exigir_rastreamento()?;
        let Some(instalacao) = instalacao else {
            self.estado = EstadoDoRastreamento::inicial(SituacaoDoRastreamento::SemInstalacao);
            self.pasta_detectada = None;
            self.contas_detectadas.clear();
            self.ultimos_arquivos = None;
            return Ok(());
        };
        let conta_escolhida = configuracao.conta_escolhida;
        if let Some(ativa) = instalacao.conta_ativa {
            if conta_escolhida.is_some_and(|conta| conta != ativa) {
                self.salvar_configuracao(Configuracao {
                    pasta_steam: configuracao.pasta_steam.clone(),
                    conta_escolhida: None,
                })?;
            }
        }

        if self.pasta_detectada.as_ref() != Some(&instalacao.pasta) {
            self.contas_detectadas.clear();
            self.ultimos_arquivos = None;
            self.pasta_detectada = Some(instalacao.pasta.clone());
        }
        if let Ok(contas) = instalacao.contas() {
            self.contas_detectadas = contas;
        }
        let conta = resolver_conta(
            &self.contas_detectadas,
            instalacao.conta_ativa,
            conta_escolhida,
        );
        let opcoes_de_conta =
            if instalacao.conta_ativa.is_none() && self.contas_detectadas.len() > 1 {
                self.contas_detectadas.clone()
            } else {
                Vec::new()
            };
        let Some(conta) = conta else {
            let situacao = if opcoes_de_conta.is_empty() {
                SituacaoDoRastreamento::SemConta
            } else {
                SituacaoDoRastreamento::EscolherConta
            };
            self.estado = EstadoDoRastreamento {
                opcoes_de_conta,
                ..EstadoDoRastreamento::inicial(situacao)
            };
            self.ultimos_arquivos = None;
            return Ok(());
        };

        if self.estado.conta.as_ref().map(|conta| conta.identificador) != Some(conta.identificador)
        {
            self.estado = EstadoDoRastreamento::inicial(SituacaoDoRastreamento::Procurando);
            self.ultimos_arquivos = None;
            if let Some(dados) = self.ler_confirmados(conta.identificador)? {
                self.estado.definicoes = dados.definicoes;
                self.estado.desbloqueios = Some(dados.desbloqueios);
                self.estado.atividade_sem_data_em = dados.atividade_sem_data_em;
            }
        }
        let identificador = conta.identificador;
        self.estado.conta = Some(conta);
        self.estado.opcoes_de_conta = opcoes_de_conta;
        let arquivos = ArquivosDoJogo::ler_aplicativo(&instalacao.pasta, identificador, self.id_aplicativo);
        if self.ultimos_arquivos.as_ref() == Some(&arquivos) {
            return Ok(());
        }
        // Releitura de arquivos alterados para evitar aceitar uma geração intermediária do cache.
        thread::sleep(Duration::from_millis(80));
        if arquivos != ArquivosDoJogo::ler_aplicativo(&instalacao.pasta, identificador, self.id_aplicativo) {
            self.ultimos_arquivos = None;
            self.estado.situacao = SituacaoDoRastreamento::CacheIndisponivel;
            return Ok(());
        }
        self.ler_progresso(identificador, &arquivos)?;
        self.ultimos_arquivos = Some(arquivos);
        Ok(())
    }

    fn ler_progresso(&mut self, conta: u32, arquivos: &ArquivosDoJogo) -> Result<(), String> {
        use SituacaoDoRastreamento::{Acompanhando, AguardandoCache, CacheIndisponivel};

        let esquema = arquivos
            .esquema
            .as_deref()
            .ok()
            .and_then(|bytes| Esquema::ler(bytes, self.id_aplicativo));
        let Some(esquema) = esquema else {
            self.estado.situacao = if arquivos.esquema == Err(ErrorKind::NotFound) {
                AguardandoCache
            } else {
                CacheIndisponivel
            };
            return Ok(());
        };
        let jogador = match &arquivos.jogador {
            Ok(bytes) => esquema.ler_desbloqueios(bytes),
            Err(ErrorKind::NotFound) => Some(CacheDoJogador::Aguardando),
            Err(_) => None,
        };
        let definicoes = esquema.definicoes();
        match jogador {
            Some(CacheDoJogador::Confirmado(desbloqueios)) => {
                if self.estado.definicoes != definicoes
                    || self.estado.desbloqueios.as_ref() != Some(&desbloqueios)
                {
                    let atividade_sem_data_em = if self.estado.desbloqueios.as_ref().is_some_and(|anteriores|
                        desbloqueios.iter().any(|(id, data)| data.is_none() && !anteriores.contains_key(id)))
                    {
                        SystemTime::now().duration_since(UNIX_EPOCH).ok()
                            .and_then(|tempo| u64::try_from(tempo.as_millis()).ok())
                    } else if desbloqueios.values().any(Option::is_none) {
                        self.estado.atividade_sem_data_em
                    } else {
                        None
                    };
                    let dados = DadosConfirmados {
                        definicoes,
                        desbloqueios,
                        atividade_sem_data_em,
                    };
                    self.salvar_confirmados(conta, &dados)?;
                    self.estado.definicoes = dados.definicoes;
                    self.estado.desbloqueios = Some(dados.desbloqueios);
                    self.estado.atividade_sem_data_em = dados.atividade_sem_data_em;
                }
                self.estado.situacao = Acompanhando;
            }
            _ => {
                if self.estado.desbloqueios.is_none() {
                    self.estado.definicoes = definicoes;
                }
                self.estado.situacao = if jogador.is_some() {
                    AguardandoCache
                } else {
                    CacheIndisponivel
                };
            }
        }
        Ok(())
    }

    fn ler_confirmados(&self, conta: u32) -> Result<Option<DadosConfirmados>, String> {
        let dados: Option<String> = self.conexao.query_row(
            "SELECT dados FROM conquistas_confirmadas_steam WHERE id_aplicativo = ?1 AND id_conta = ?2",
            params![self.id_aplicativo, conta],
            |linha| linha.get(0),
        ).optional().map_err(|_| ERRO_DADOS)?;
        Ok(dados.and_then(|dados| serde_json::from_str(&dados).ok()))
    }

    fn salvar_confirmados(&self, conta: u32, dados: &DadosConfirmados) -> Result<(), String> {
        let dados = serde_json::to_string(dados).map_err(|_| ERRO_DADOS)?;
        self.conexao.execute(
            "INSERT INTO conquistas_confirmadas_steam (id_aplicativo, id_conta, dados) VALUES (?1, ?2, ?3)
             ON CONFLICT (id_aplicativo, id_conta) DO UPDATE SET dados = excluded.dados",
            params![self.id_aplicativo, conta, dados],
        ).map_err(|_| ERRO_DADOS)?;
        Ok(())
    }
}

fn resolver_conta(
    contas: &[ContaSteam],
    ativa: Option<u32>,
    escolhida: Option<u32>,
) -> Option<ContaSteam> {
    let buscar = |identificador| {
        contas
            .iter()
            .find(|conta| conta.identificador == identificador)
            .cloned()
    };
    if let Some(identificador) = ativa {
        return Some(buscar(identificador).unwrap_or_else(|| ContaSteam {
            identificador,
            nome: format!("Conta Steam {identificador}"),
        }));
    }
    match contas {
        [unica] => Some(unica.clone()),
        _ => escolhida.and_then(buscar),
    }
}

#[cfg(test)]
mod testes {
    use std::fs;

    use super::*;
    use crate::progresso_local::{AlteracaoProgresso, ProgressoLocal};
    use cache::testes::{esquema_binario, jogador_binario, numero, secao};

    fn preparar_instalacao(pasta: &Path) -> PathBuf {
        let cache = pasta.join("appcache/stats");
        fs::create_dir_all(&cache).unwrap();
        fs::create_dir_all(pasta.join("config")).unwrap();
        fs::write(
            pasta.join("config/loginusers.vdf"),
            r#""users" {
                "76561197960265729" { "PersonaName" "Uma pessoa" }
                "76561197960265730" { "PersonaName" "Outra pessoa" }
            }"#,
        )
        .unwrap();
        fs::write(
            cache.join("UserGameStatsSchema_292030.bin"),
            esquema_binario(),
        )
        .unwrap();
        cache
    }

    fn atualizar(rastreador: &mut RastreadorSteam, pasta: &Path, conta_ativa: Option<u32>) {
        rastreador
            .atualizar_na_instalacao(Some(Instalacao {
                pasta: pasta.into(),
                conta_ativa,
            }))
            .unwrap();
    }

    #[test]
    fn cadastro_e_idempotente_e_o_cache_so_e_lido_apos_iniciar() {
        let dados = tempfile::tempdir().unwrap();
        let mut rastreador = RastreadorSteam::abrir(dados.path()).unwrap();
        assert_eq!(
            rastreador.estado().situacao,
            SituacaoDoRastreamento::Inativo
        );
        rastreador.atualizar().unwrap();
        assert!(rastreador.pasta_detectada.is_none());
        assert!(rastreador.ultimos_arquivos.is_none());
        rastreador.iniciar().unwrap();
        rastreador.iniciar().unwrap();
        let total: u32 = rastreador
            .conexao
            .query_row("SELECT count(*) FROM jogos_rastreados_steam", [], |linha| {
                linha.get(0)
            })
            .unwrap();
        assert_eq!(total, 1);
        assert_eq!(
            RastreadorSteam::abrir(dados.path())
                .unwrap()
                .estado()
                .situacao,
            SituacaoDoRastreamento::Procurando
        );
        rastreador.desistir().unwrap();
        rastreador.desistir().unwrap();
        rastreador.atualizar().unwrap();
        assert_eq!(
            rastreador.estado().situacao,
            SituacaoDoRastreamento::Inativo
        );
        assert_eq!(
            RastreadorSteam::abrir(dados.path())
                .unwrap()
                .estado()
                .situacao,
            SituacaoDoRastreamento::Inativo
        );
    }

    #[test]
    fn cadastros_e_cache_isolados_por_jogo_ao_reabrir() {
        let dados = tempfile::tempdir().unwrap();
        let mut witcher = RastreadorSteam::abrir(dados.path()).unwrap();
        let mut silent_hill = RastreadorSteam::abrir_para(dados.path(), ID_SILENT_HILL).unwrap();
        let mut cuphead = RastreadorSteam::abrir_para(dados.path(), ID_CUPHEAD).unwrap();
        witcher.iniciar().unwrap();
        silent_hill.iniciar().unwrap();
        cuphead.iniciar().unwrap();
        let confirmado = DadosConfirmados {
            atividade_sem_data_em: None,
            definicoes: vec![],
            desbloqueios: [("EXEMPLO".into(), Some(1))].into(),
        };
        silent_hill.salvar_confirmados(1, &confirmado).unwrap();
        assert!(witcher.ler_confirmados(1).unwrap().is_none());
        assert!(silent_hill.ler_confirmados(2).unwrap().is_none());
        assert!(cuphead.ler_confirmados(1).unwrap().is_none());
        cuphead.salvar_confirmados(2, &confirmado).unwrap();
        assert!(cuphead.ler_confirmados(1).unwrap().is_none());
        witcher.desistir().unwrap();
        let reaberto = RastreadorSteam::abrir_para(dados.path(), ID_SILENT_HILL).unwrap();
        assert_eq!(reaberto.estado().situacao, SituacaoDoRastreamento::Procurando);
        assert_eq!(reaberto.ler_confirmados(1).unwrap().unwrap().desbloqueios, confirmado.desbloqueios);
        let cuphead_reaberto = RastreadorSteam::abrir_para(dados.path(), ID_CUPHEAD).unwrap();
        assert_eq!(cuphead_reaberto.estado().situacao, SituacaoDoRastreamento::Procurando);
        assert_eq!(cuphead_reaberto.ler_confirmados(2).unwrap().unwrap().desbloqueios, confirmado.desbloqueios);
    }

    #[test]
    fn aguarda_cache_preserva_confirmados_e_reconcilia_ao_reabrir_por_conta() {
        let dados = tempfile::tempdir().unwrap();
        let steam = tempfile::tempdir().unwrap();
        let cache = preparar_instalacao(steam.path());
        let jogador = cache.join("UserGameStats_1_292030.bin");
        let outro_jogador = cache.join("UserGameStats_2_292030.bin");
        let desbloqueio = jogador_binario(42, &[secao("54", &[numero("data", 1 << 12)])]);
        let manual = ProgressoLocal::abrir(dados.path()).unwrap();
        manual
            .atualizar(
                "guia",
                AlteracaoProgresso::ItemDeLista {
                    identificador: "checar-carta".into(),
                    concluido: true,
                },
            )
            .unwrap();
        let mut rastreador = RastreadorSteam::abrir(dados.path()).unwrap();
        rastreador.iniciar().unwrap();
        atualizar(&mut rastreador, steam.path(), None);
        assert_eq!(
            rastreador.estado().situacao,
            SituacaoDoRastreamento::EscolherConta
        );
        assert_eq!(rastreador.estado().opcoes_de_conta.len(), 2);
        rastreador
            .salvar_configuracao(Configuracao {
                conta_escolhida: Some(1),
                ..Configuracao::default()
            })
            .unwrap();
        atualizar(&mut rastreador, steam.path(), None);
        assert_eq!(
            rastreador.estado().situacao,
            SituacaoDoRastreamento::AguardandoCache
        );
        assert_eq!(rastreador.estado().definicoes.len(), 2);
        assert!(rastreador.estado().desbloqueios.is_none());

        fs::write(&jogador, jogador_binario(42, &[])).unwrap();
        atualizar(&mut rastreador, steam.path(), None);
        assert_eq!(rastreador.estado().desbloqueios, Some(Desbloqueios::new()));
        fs::write(&jogador, &desbloqueio).unwrap();
        atualizar(&mut rastreador, steam.path(), None);
        assert!(rastreador
            .estado()
            .desbloqueios
            .as_ref()
            .unwrap()
            .contains_key("EP2_11"));
        let total_de_gravacoes = rastreador.conexao.total_changes();
        atualizar(&mut rastreador, steam.path(), None);
        assert_eq!(rastreador.conexao.total_changes(), total_de_gravacoes);

        fs::write(&jogador, &desbloqueio[..20]).unwrap();
        atualizar(&mut rastreador, steam.path(), None);
        assert_eq!(
            rastreador.estado().situacao,
            SituacaoDoRastreamento::CacheIndisponivel
        );
        assert!(rastreador
            .estado()
            .desbloqueios
            .as_ref()
            .unwrap()
            .contains_key("EP2_11"));
        fs::write(&outro_jogador, jogador_binario(0, &[])).unwrap();
        atualizar(&mut rastreador, steam.path(), Some(2));
        assert_eq!(rastreador.estado().conta.as_ref().unwrap().identificador, 2);
        assert!(rastreador.estado().desbloqueios.is_none());
        atualizar(&mut rastreador, steam.path(), None);
        assert_eq!(
            rastreador.estado().situacao,
            SituacaoDoRastreamento::EscolherConta
        );
        atualizar(&mut rastreador, steam.path(), Some(1));
        assert!(rastreador
            .estado()
            .desbloqueios
            .as_ref()
            .unwrap()
            .contains_key("EP2_11"));
        drop(rastreador);

        fs::write(
            &jogador,
            jogador_binario(43, &[secao("54", &[numero("data", (1 << 31) | (1 << 12))])]),
        )
        .unwrap();
        let mut rastreador = RastreadorSteam::abrir(dados.path()).unwrap();
        atualizar(&mut rastreador, steam.path(), Some(1));
        assert_eq!(rastreador.estado().desbloqueios.as_ref().unwrap().len(), 2);
        assert_eq!(
            manual.ler("guia").unwrap().itens_concluidos,
            ["checar-carta"]
        );
    }
}
