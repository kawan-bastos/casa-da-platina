use std::{path::PathBuf, sync::Mutex};

use casa_da_platina::backup_local::{
    self, BackupValidado, ResumoDoBackup, NOME_COPIA_DE_RECUPERACAO,
};
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, State, WebviewWindow, Wry};
use tauri_plugin_dialog::{DialogExt, FileDialogBuilder, FilePath};

use crate::executar_com_dados_locais;

const ERRO_SELECAO: &str = "Não foi possível acessar a seleção do backup.";
const ERRO_PREVIA: &str = "Esta prévia não está mais disponível. Selecione o backup novamente.";

#[derive(Default)]
pub(crate) struct RestauracaoPendente(Mutex<SelecaoDeBackup>);

#[derive(Default)]
struct SelecaoDeBackup {
    codigo: u32,
    backup: Option<BackupValidado>,
}

impl SelecaoDeBackup {
    fn iniciar(&mut self) -> u32 {
        self.codigo = self.codigo.wrapping_add(1);
        self.backup = None;
        self.codigo
    }

    fn guardar(&mut self, codigo: u32, backup: BackupValidado) -> Result<(), String> {
        if self.codigo != codigo {
            return Err(ERRO_PREVIA.into());
        }
        self.backup = Some(backup);
        Ok(())
    }

    fn retirar(&mut self, codigo: u32) -> Option<BackupValidado> {
        if self.codigo != codigo {
            return None;
        }
        self.backup.take()
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "snake_case")]
pub(crate) enum OrigemDoBackup {
    Arquivo,
    CopiaDeRecuperacao,
}

#[derive(Serialize)]
pub(crate) struct PreviaDaRestauracao {
    codigo: u32,
    nome_arquivo: String,
    resumo: ResumoDoBackup,
}

fn seletor(janela: &WebviewWindow) -> FileDialogBuilder<Wry> {
    janela
        .dialog()
        .file()
        .set_parent(janela)
        .add_filter("Backup da Casa da Platina", &["json"])
}

fn caminho_do_arquivo(selecao: Option<FilePath>) -> Result<Option<PathBuf>, String> {
    selecao
        .map(|arquivo| {
            arquivo
                .into_path()
                .map_err(|_| "Selecione um arquivo local para o backup.".into())
        })
        .transpose()
}

#[tauri::command]
pub(crate) async fn exportar_backup(
    janela: WebviewWindow,
    aplicativo: AppHandle,
) -> Result<Option<String>, String> {
    let seletor = seletor(&janela)
        .set_title("Salvar backup do progresso")
        .set_file_name("casa-da-platina-backup.json");
    executar_com_dados_locais(
        aplicativo,
        "Não foi possível exportar o backup.",
        move |pasta| {
            let Some(destino) = caminho_do_arquivo(seletor.blocking_save_file())? else {
                return Ok(None);
            };
            backup_local::exportar(pasta, &destino)?;
            Ok(Some(destino.to_string_lossy().into_owned()))
        },
    )
    .await
}

#[tauri::command]
pub(crate) async fn preparar_restauracao_backup(
    janela: WebviewWindow,
    aplicativo: AppHandle,
    origem: OrigemDoBackup,
) -> Result<Option<PreviaDaRestauracao>, String> {
    let codigo = aplicativo
        .state::<RestauracaoPendente>()
        .0
        .lock()
        .map_err(|_| ERRO_SELECAO)?
        .iniciar();
    let seletor = seletor(&janela).set_title("Abrir backup do progresso");
    let gerenciador = aplicativo.clone();
    executar_com_dados_locais(
        aplicativo,
        "Não foi possível conferir o backup.",
        move |pasta| {
            let caminho = match origem {
                OrigemDoBackup::Arquivo => {
                    let Some(caminho) = caminho_do_arquivo(seletor.blocking_pick_file())? else {
                        return Ok(None);
                    };
                    caminho
                }
                OrigemDoBackup::CopiaDeRecuperacao => pasta.join(NOME_COPIA_DE_RECUPERACAO),
            };
            let backup = BackupValidado::abrir(&caminho)?;
            let resumo = backup.resumir(pasta)?;
            gerenciador
                .state::<RestauracaoPendente>()
                .0
                .lock()
                .map_err(|_| ERRO_SELECAO)?
                .guardar(codigo, backup)?;
            let nome_arquivo = caminho
                .file_name()
                .ok_or("O arquivo selecionado precisa ter um nome.")?
                .to_string_lossy()
                .into_owned();
            Ok(Some(PreviaDaRestauracao {
                codigo,
                nome_arquivo,
                resumo,
            }))
        },
    )
    .await
}

#[tauri::command]
pub(crate) fn descartar_previa_backup(
    estado: State<'_, RestauracaoPendente>,
    codigo: u32,
) -> Result<(), String> {
    estado.0.lock().map_err(|_| ERRO_SELECAO)?.retirar(codigo);
    Ok(())
}

#[tauri::command]
pub(crate) async fn restaurar_backup(aplicativo: AppHandle, codigo: u32) -> Result<(), String> {
    let backup = aplicativo
        .state::<RestauracaoPendente>()
        .0
        .lock()
        .map_err(|_| ERRO_SELECAO)?
        .retirar(codigo)
        .ok_or(ERRO_PREVIA)?;
    executar_com_dados_locais(
        aplicativo,
        "Não foi possível restaurar o backup.",
        move |pasta| backup.restaurar(pasta),
    )
    .await
}

#[tauri::command]
pub(crate) async fn existe_copia_de_recuperacao(aplicativo: AppHandle) -> Result<bool, String> {
    executar_com_dados_locais(
        aplicativo,
        "Não foi possível verificar a cópia de recuperação.",
        |pasta| Ok(pasta.join(NOME_COPIA_DE_RECUPERACAO).is_file()),
    )
    .await
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn aplica_apenas_os_dados_da_previa_atual_e_consume_a_selecao() {
        let pasta = tempfile::tempdir().unwrap();
        let caminho = pasta.path().join("backup.json");
        backup_local::exportar(pasta.path(), &caminho).unwrap();
        let mut selecao = SelecaoDeBackup::default();
        let codigo_antigo = selecao.iniciar();
        let codigo_atual = selecao.iniciar();
        assert!(selecao
            .guardar(codigo_antigo, BackupValidado::abrir(&caminho).unwrap())
            .is_err());
        selecao
            .guardar(codigo_atual, BackupValidado::abrir(&caminho).unwrap())
            .unwrap();
        std::fs::write(&caminho, b"arquivo alterado").unwrap();

        assert!(selecao.retirar(codigo_antigo).is_none());
        selecao
            .retirar(codigo_atual)
            .unwrap()
            .restaurar(pasta.path())
            .unwrap();
        assert!(selecao.retirar(codigo_atual).is_none());
        assert!(BackupValidado::abrir(&caminho).is_err());
    }
}
