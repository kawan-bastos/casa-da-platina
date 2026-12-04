use std::{
    collections::BTreeMap,
    fs::{self, File},
    io::{self, Read},
    path::{Path, PathBuf},
};

use serde::Serialize;

const BASE_STEAM_ID64: u64 = 76_561_197_960_265_728;

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct ContaSteam {
    pub identificador: u32,
    pub nome: String,
}

pub(super) fn pasta_da_steam(pasta: &Path) -> bool {
    pasta.join("steam.exe").is_file()
}

pub(super) struct Instalacao {
    pub(super) pasta: PathBuf,
    pub(super) conta_ativa: Option<u32>,
}

#[cfg(windows)]
pub(super) fn detectar_instalacao(pasta_escolhida: Option<&Path>) -> Option<Instalacao> {
    use winreg::{enums::*, RegKey};

    const CHAVE_STEAM: &str = r"Software\Valve\Steam";
    let usuario = RegKey::predef(HKEY_CURRENT_USER)
        .open_subkey(CHAVE_STEAM)
        .ok();
    let pasta_do_usuario = usuario
        .as_ref()
        .and_then(|chave| chave.get_value::<String, _>("SteamPath").ok())
        .map(PathBuf::from);
    let maquina = RegKey::predef(HKEY_LOCAL_MACHINE);
    let pastas_da_maquina = [KEY_WOW64_32KEY, KEY_WOW64_64KEY]
        .into_iter()
        .filter_map(|visao| {
            let chave = maquina
                .open_subkey_with_flags(CHAVE_STEAM, KEY_READ | visao)
                .ok()?;
            chave
                .get_value::<String, _>("InstallPath")
                .ok()
                .map(PathBuf::from)
        });
    let pastas_padrao = ["ProgramFiles(x86)", "ProgramFiles"]
        .into_iter()
        .filter_map(std::env::var_os)
        .map(|pasta| PathBuf::from(pasta).join("Steam"));
    let pasta = match pasta_escolhida {
        Some(pasta) if pasta_da_steam(pasta) => pasta.to_owned(),
        _ => pasta_do_usuario
            .iter()
            .cloned()
            .chain(pastas_da_maquina)
            .chain(pastas_padrao)
            .find(|pasta| pasta_da_steam(pasta))?,
    };
    let conta_ativa = usuario.and_then(|chave| {
        let mesma_instalacao = pasta_do_usuario.as_ref().is_none_or(|preferida| {
            fs::canonicalize(preferida)
                .ok()
                .zip(fs::canonicalize(&pasta).ok())
                .is_some_and(|(preferida, atual)| preferida == atual)
        });
        if !mesma_instalacao {
            return None;
        }
        let processo = chave.open_subkey("ActiveProcess").ok()?;
        let pid: u32 = processo.get_value("pid").ok()?;
        if pid == 0 {
            return None;
        }
        processo
            .get_value::<u32, _>("ActiveUser")
            .ok()
            .filter(|&conta| conta != 0)
    });
    Some(Instalacao { pasta, conta_ativa })
}

#[cfg(not(windows))]
pub(super) fn detectar_instalacao(pasta_escolhida: Option<&Path>) -> Option<Instalacao> {
    pasta_escolhida
        .filter(|pasta| pasta_da_steam(pasta))
        .map(|pasta| Instalacao {
            pasta: pasta.into(),
            conta_ativa: None,
        })
}

impl Instalacao {
    pub(super) fn contas(&self) -> io::Result<Vec<ContaSteam>> {
        let bytes = ler_arquivo(&self.pasta.join("config/loginusers.vdf"), 512 * 1024)?;
        let texto = std::str::from_utf8(&bytes).map_err(io::Error::other)?;
        ler_contas(texto).ok_or_else(|| io::ErrorKind::InvalidData.into())
    }
}

pub(super) fn ler_arquivo(caminho: &Path, limite: u64) -> io::Result<Vec<u8>> {
    let mut arquivo = File::open(caminho)?;
    let antes = arquivo.metadata()?;
    if !antes.is_file() || antes.len() > limite {
        return Err(io::ErrorKind::InvalidData.into());
    }
    let mut bytes = Vec::new();
    (&mut arquivo).take(limite + 1).read_to_end(&mut bytes)?;
    let depois = arquivo.metadata()?;
    let atual = fs::metadata(caminho)?;
    if antes.len() != bytes.len() as u64
        || antes.len() != depois.len()
        || depois.len() != atual.len()
        || antes.modified()? != depois.modified()?
        || depois.modified()? != atual.modified()?
    {
        return Err(io::ErrorKind::Interrupted.into());
    }
    Ok(bytes)
}

fn ler_contas(texto: &str) -> Option<Vec<ContaSteam>> {
    let mut entrada = texto.trim_start_matches('\u{feff}');
    (ler_texto(&mut entrada)?.eq_ignore_ascii_case("users") && retirar(&mut entrada, '{'))
        .then_some(())?;
    let mut contas = BTreeMap::new();
    while !retirar(&mut entrada, '}') {
        let id = ler_texto(&mut entrada)?.parse::<u64>().ok()?;
        if !retirar(&mut entrada, '{') {
            return None;
        }
        let mut nome = None;
        let mut login = None;
        while !retirar(&mut entrada, '}') {
            let campo = ler_texto(&mut entrada)?;
            let valor = ler_texto(&mut entrada)?;
            if campo.eq_ignore_ascii_case("PersonaName") && !valor.trim().is_empty() {
                nome = Some(valor);
            } else if campo.eq_ignore_ascii_case("AccountName") && !valor.trim().is_empty() {
                login = Some(valor);
            }
        }
        let Some(identificador) = id
            .checked_sub(BASE_STEAM_ID64)
            .and_then(|id| u32::try_from(id).ok())
            .filter(|id| *id != 0)
        else {
            continue;
        };
        let nome = nome
            .or(login)
            .unwrap_or_else(|| format!("Conta Steam {identificador}"));
        contas.insert(
            identificador,
            ContaSteam {
                identificador,
                nome,
            },
        );
    }
    limpar(&mut entrada);
    entrada.is_empty().then(|| contas.into_values().collect())
}

fn limpar(entrada: &mut &str) {
    *entrada = entrada.trim_start();
    while entrada.starts_with("//") {
        *entrada = entrada
            .split_once('\n')
            .map_or("", |(_, resto)| resto.trim_start());
    }
}

fn retirar(entrada: &mut &str, caractere: char) -> bool {
    limpar(entrada);
    if let Some(resto) = entrada.strip_prefix(caractere) {
        *entrada = resto;
        true
    } else {
        false
    }
}

fn ler_texto(entrada: &mut &str) -> Option<String> {
    if !retirar(entrada, '"') {
        return None;
    }
    let mut texto = String::new();
    let mut caracteres = entrada.chars();
    while let Some(caractere) = caracteres.next() {
        match caractere {
            '"' => {
                *entrada = caracteres.as_str();
                return Some(texto);
            }
            '\\' => {
                let escapado = caracteres.next()?;
                if !matches!(escapado, '\\' | '"') {
                    texto.push('\\');
                }
                texto.push(escapado);
            }
            _ => texto.push(caractere),
        }
    }
    None
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn le_as_contas_sem_tratar_autologin_como_conta_ativa() {
        let texto = r#"// Steam
        "users" {
            "76561197960265729" { "PersonaName" "Pessoa \"Um\"" "AutoLogin" "0" }
            "76561197960265730" { "AccountName" "dois" "AutoLogin" "1" }
        }"#;
        let contas = ler_contas(texto).unwrap();
        assert_eq!(
            contas,
            [
                ContaSteam {
                    identificador: 1,
                    nome: "Pessoa \"Um\"".into()
                },
                ContaSteam {
                    identificador: 2,
                    nome: "dois".into()
                },
            ]
        );
        assert!(ler_contas(&texto[..texto.len() - 1]).is_none());
    }
}
