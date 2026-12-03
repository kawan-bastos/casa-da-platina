use serde::Serialize;

#[derive(Default, Serialize)]
pub struct EstadoDaInicializacao {
    disponivel: bool,
    ativa: bool,
    bloqueada_pelo_windows: bool,
}

#[tauri::command]
pub fn ler_inicializacao_windows(
    aplicativo: tauri::AppHandle,
) -> Result<EstadoDaInicializacao, &'static str> {
    #[cfg(windows)]
    return sistema::ler(&aplicativo.config().identifier)
        .map_err(|_| "Não foi possível consultar a inicialização no Windows.");

    #[cfg(not(windows))]
    {
        let _ = aplicativo;
        Ok(EstadoDaInicializacao::default())
    }
}

#[tauri::command]
pub fn definir_inicializacao_windows(
    aplicativo: tauri::AppHandle,
    ativar: bool,
) -> Result<EstadoDaInicializacao, &'static str> {
    #[cfg(windows)]
    return sistema::definir(&aplicativo.config().identifier, ativar);

    #[cfg(not(windows))]
    {
        let _ = (aplicativo, ativar);
        Err("Esta preferência está disponível no aplicativo instalado no Windows.")
    }
}

#[cfg(windows)]
mod sistema {
    use std::io::{self, ErrorKind};

    use tauri::utils::{config::BundleType, platform::bundle_type};
    use winreg::{
        enums::{HKEY_CURRENT_USER, KEY_QUERY_VALUE, KEY_SET_VALUE, REG_BINARY},
        RegKey,
    };

    use super::EstadoDaInicializacao;

    const CHAVE_DE_INICIALIZACAO: &str = r"Software\Microsoft\Windows\CurrentVersion\Run";
    const CHAVE_DE_APROVACAO: &str =
        r"Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run";

    fn opcional<T>(resultado: io::Result<T>) -> io::Result<Option<T>> {
        match resultado {
            Ok(valor) => Ok(Some(valor)),
            Err(erro) if erro.kind() == ErrorKind::NotFound => Ok(None),
            Err(erro) => Err(erro),
        }
    }

    fn comando_da_instalacao() -> io::Result<Option<String>> {
        if bundle_type() != Some(BundleType::Nsis) {
            return Ok(None);
        }
        let executavel = std::env::current_exe()?;
        if !executavel.with_file_name("uninstall.exe").is_file() {
            return Ok(None);
        }
        let caminho = executavel.to_str().ok_or(ErrorKind::InvalidData)?;
        // O Windows interpreta este valor como uma linha de comando, inclusive em pastas com espaços.
        Ok(Some(format!("\"{caminho}\"")))
    }

    fn bloqueada_pelo_windows(usuario: &RegKey, nome: &str) -> io::Result<bool> {
        let Some(chave) =
            opcional(usuario.open_subkey_with_flags(CHAVE_DE_APROVACAO, KEY_QUERY_VALUE))?
        else {
            return Ok(false);
        };
        let Some(valor) = opcional(chave.get_raw_value(nome))? else {
            return Ok(false);
        };
        // Apenas lemos a decisão registrada pelo Windows para esta entrada.
        match (valor.vtype, valor.bytes.get(..4)) {
            (REG_BINARY, Some([2 | 6, 0, 0, 0])) => Ok(false),
            (REG_BINARY, Some([3 | 7, 0, 0, 0])) => Ok(true),
            _ => Err(ErrorKind::InvalidData.into()),
        }
    }

    fn estado(usuario: &RegKey, nome: &str, comando: &str) -> io::Result<EstadoDaInicializacao> {
        let registrada = match opcional(
            usuario.open_subkey_with_flags(CHAVE_DE_INICIALIZACAO, KEY_QUERY_VALUE),
        )? {
            Some(chave) => opcional(chave.get_value::<String, _>(nome))?
                .is_some_and(|valor| valor.eq_ignore_ascii_case(comando)),
            None => false,
        };
        let bloqueada = registrada && bloqueada_pelo_windows(usuario, nome)?;
        Ok(EstadoDaInicializacao {
            disponivel: true,
            ativa: registrada && !bloqueada,
            bloqueada_pelo_windows: bloqueada,
        })
    }

    pub fn ler(nome: &str) -> io::Result<EstadoDaInicializacao> {
        let Some(comando) = comando_da_instalacao()? else {
            return Ok(EstadoDaInicializacao::default());
        };
        estado(&RegKey::predef(HKEY_CURRENT_USER), nome, &comando)
    }

    pub fn definir(nome: &str, ativar: bool) -> Result<EstadoDaInicializacao, &'static str> {
        let comando = comando_da_instalacao()
            .map_err(|_| "Não foi possível localizar o aplicativo instalado.")?
            .ok_or("Esta preferência está disponível no aplicativo instalado no Windows.")?;
        let usuario = RegKey::predef(HKEY_CURRENT_USER);
        if ativar {
            if comando.encode_utf16().count() > 260 {
                return Err(
                    "O caminho da instalação é longo demais para a inicialização do Windows.",
                );
            }
            usuario
                .create_subkey_with_flags(CHAVE_DE_INICIALIZACAO, KEY_SET_VALUE)
                .and_then(|(chave, _)| chave.set_value(nome, &comando))
                .map_err(|_| {
                    "Não foi possível registrar o aplicativo na inicialização do Windows."
                })?;
        } else if let Some(chave) =
            opcional(usuario.open_subkey_with_flags(CHAVE_DE_INICIALIZACAO, KEY_SET_VALUE))
                .map_err(|_| "Não foi possível acessar a inicialização do Windows.")?
        {
            opcional(chave.delete_value(nome)).map_err(|_| {
                "Não foi possível remover o aplicativo da inicialização do Windows."
            })?;
        }
        estado(&usuario, nome, &comando)
            .map_err(|_| "Não foi possível confirmar o estado da inicialização no Windows.")
    }
}
