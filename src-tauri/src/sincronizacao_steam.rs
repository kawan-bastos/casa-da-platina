use std::{
    collections::{BTreeMap, BTreeSet},
    num::NonZeroU32,
    path::Path,
    time::{SystemTime, UNIX_EPOCH},
};

use serde::Serialize;

use crate::{
    catalogo_local::CatalogoLocal,
    steam_local::{
        ids_da_biblioteca, BibliotecaSteam, ConquistasDoJogoSteam, EstadoSteam, ImportacaoSteam,
        SteamLocal,
    },
    steam_proxy::{resposta_invalida, ErroSteam, ProxySteam},
};

const INTERVALO_CONQUISTAS_SEGUNDOS: u64 = 30 * 60;
const LIMITE_CONQUISTAS_AUTOMATICAS: usize = 10;

#[derive(Debug, Serialize)]
pub struct ResultadoSteam {
    pub importacao: ImportacaoSteam,
    pub falhas_de_conquistas: Vec<FalhaDeConquistas>,
}

#[derive(Debug, Serialize)]
pub struct FalhaDeConquistas {
    pub id_aplicativo: NonZeroU32,
    pub erro: ErroSteam,
}

pub fn vincular(
    pasta: &Path,
    proxy: &ProxySteam,
    perfil: &str,
) -> Result<ResultadoSteam, ErroSteam> {
    let banco = SteamLocal::abrir(pasta)?;
    let estado = banco.ler()?;
    if estado.importacao.is_some() {
        return Err(ErroSteam::novo(
            "perfil_ja_vinculado",
            "Desvincule o perfil atual antes de conectar outro.",
        ));
    }
    let id_steam64 = proxy.resolver_perfil(perfil)?;
    conferir_revisao(&banco, estado.revisao, estado.atualizacao_automatica)?;
    let biblioteca = consultar_biblioteca(proxy, &id_steam64)?;
    let importacao = ImportacaoSteam {
        id_steam64,
        atualizacao_automatica: estado.atualizacao_automatica,
        biblioteca,
        conquistas_por_jogo: Vec::new(),
    };
    concluir(pasta, &banco, proxy, estado.revisao, importacao, false)
}

pub fn atualizar(
    pasta: &Path,
    proxy: &ProxySteam,
    somente_conquistas_pendentes: bool,
) -> Result<ResultadoSteam, ErroSteam> {
    let banco = SteamLocal::abrir(pasta)?;
    let EstadoSteam {
        revisao,
        importacao,
        ..
    } = banco.ler()?;
    let mut importacao = importacao.ok_or_else(|| {
        ErroSteam::novo(
            "perfil_nao_vinculado",
            "Vincule um perfil Steam antes de atualizar.",
        )
    })?;
    if somente_conquistas_pendentes && !importacao.atualizacao_automatica {
        return Err(ErroSteam::novo(
            "atualizacao_automatica_desativada",
            "A atualização automática da Steam está desativada.",
        ));
    }
    if !somente_conquistas_pendentes {
        importacao.biblioteca = consultar_biblioteca(proxy, &importacao.id_steam64)?;
    }
    concluir(
        pasta,
        &banco,
        proxy,
        revisao,
        importacao,
        somente_conquistas_pendentes,
    )
}

fn consultar_biblioteca(
    proxy: &ProxySteam,
    id_steam64: &str,
) -> Result<BibliotecaSteam, ErroSteam> {
    let jogos = proxy.biblioteca(id_steam64)?;
    Ok(BibliotecaSteam {
        atualizada_em: agora(),
        jogos,
    })
}

fn concluir(
    pasta: &Path,
    banco: &SteamLocal,
    proxy: &ProxySteam,
    revisao: i64,
    mut importacao: ImportacaoSteam,
    somente_conquistas_pendentes: bool,
) -> Result<ResultadoSteam, ErroSteam> {
    conferir_revisao(banco, revisao, importacao.atualizacao_automatica)?;
    let jogos_da_biblioteca = ids_da_biblioteca(&importacao.biblioteca.jogos);
    if jogos_da_biblioteca.len() != importacao.biblioteca.jogos.len() {
        return Err(resposta_invalida());
    }
    let jogos_instalados: BTreeSet<_> = CatalogoLocal::abrir(pasta)?
        .listar()?
        .into_iter()
        .filter_map(|pacote| pacote.jogo.id_aplicativo_steam)
        .filter(|id| jogos_da_biblioteca.contains(id))
        .collect();
    let mut conquistas_por_jogo: BTreeMap<_, _> =
        std::mem::take(&mut importacao.conquistas_por_jogo)
            .into_iter()
            .filter(|jogo| jogos_da_biblioteca.contains(&jogo.id_aplicativo))
            .map(|jogo| (jogo.id_aplicativo, jogo))
            .collect();
    let instante = agora();
    let mut jogos_para_consultar: Vec<_> = jogos_instalados
        .into_iter()
        .filter(|id| {
            !somente_conquistas_pendentes
                || conquistas_por_jogo.get(id).is_none_or(|jogo| {
                    instante.saturating_sub(jogo.atualizadas_em) >= INTERVALO_CONQUISTAS_SEGUNDOS
                })
        })
        .collect();
    jogos_para_consultar.sort_by_key(|id| {
        (
            conquistas_por_jogo.get(id).map(|jogo| jogo.atualizadas_em),
            *id,
        )
    });
    if somente_conquistas_pendentes {
        jogos_para_consultar.truncate(LIMITE_CONQUISTAS_AUTOMATICAS);
    }

    let mut falhas_de_conquistas = Vec::new();
    let mut alterada = !somente_conquistas_pendentes;
    for id_aplicativo in jogos_para_consultar {
        conferir_revisao(banco, revisao, importacao.atualizacao_automatica)?;
        match proxy.conquistas(&importacao.id_steam64, id_aplicativo) {
            Ok(conquistas) => {
                conquistas_por_jogo.insert(
                    id_aplicativo,
                    ConquistasDoJogoSteam {
                        id_aplicativo,
                        atualizadas_em: agora(),
                        conquistas,
                    },
                );
                alterada = true;
            }
            Err(erro) => {
                let interromper = matches!(
                    erro.codigo,
                    "limite_proxy"
                        | "limite_requisicoes"
                        | "sem_conexao"
                        | "servico_indisponivel"
                        | "credencial_indisponivel"
                );
                falhas_de_conquistas.push(FalhaDeConquistas {
                    id_aplicativo,
                    erro,
                });
                if interromper {
                    break;
                }
            }
        }
    }
    importacao.conquistas_por_jogo = conquistas_por_jogo.into_values().collect();

    if alterada {
        if !banco.salvar(revisao, &importacao)? {
            return Err(vinculo_alterado());
        }
    } else {
        conferir_revisao(banco, revisao, importacao.atualizacao_automatica)?;
    }
    Ok(ResultadoSteam {
        importacao,
        falhas_de_conquistas,
    })
}

fn conferir_revisao(
    banco: &SteamLocal,
    revisao: i64,
    atualizacao_automatica: bool,
) -> Result<(), ErroSteam> {
    if !banco.revisao_vigente(revisao, atualizacao_automatica)? {
        return Err(vinculo_alterado());
    }
    Ok(())
}

pub fn definir_atualizacao_automatica(
    pasta: &Path,
    id_steam64: &str,
    ativada: bool,
) -> Result<ImportacaoSteam, ErroSteam> {
    SteamLocal::abrir(pasta)?
        .definir_atualizacao_automatica(id_steam64, ativada)?
        .ok_or_else(vinculo_alterado)
}

fn vinculo_alterado() -> ErroSteam {
    ErroSteam::novo("vinculo_alterado", "Os dados da Steam mudaram durante a consulta. Abra a integração novamente para ver o estado atual.")
}

fn agora() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs()
}
