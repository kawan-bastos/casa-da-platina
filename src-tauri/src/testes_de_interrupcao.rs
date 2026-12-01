use std::{
    env, fs,
    io::{self, Read},
    path::{Path, PathBuf},
    process::{Command, Stdio},
    thread,
    time::{Duration, Instant},
};

use rusqlite::Transaction;

const PASTA_DO_PROCESSO: &str = "CASA_DA_PLATINA_TESTE_DE_INTERRUPCAO";
const MARCADOR: &str = "transacao-nao-confirmada";

pub(crate) fn pasta_do_subprocesso() -> Option<PathBuf> {
    env::var_os(PASTA_DO_PROCESSO).map(PathBuf::from)
}

pub(crate) fn aguardar_interrupcao(pasta: &Path, transacao: &Transaction<'_>) {
    transacao.cache_flush().unwrap();
    fs::write(pasta.join(MARCADOR), b"").unwrap();
    let _ = io::stdin().read_exact(&mut [0]);
}

pub(crate) fn interromper_subprocesso(pasta: &Path, teste: &str, nome_do_banco: &str) {
    let mut processo = Command::new(env::current_exe().unwrap())
        .args(["--ignored", "--exact", teste])
        .env(PASTA_DO_PROCESSO, pasta)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .unwrap();
    let marcador = pasta.join(MARCADOR);
    let limite = Instant::now() + Duration::from_secs(10);
    while !marcador.exists() && Instant::now() < limite && processo.try_wait().unwrap().is_none() {
        thread::sleep(Duration::from_millis(20));
    }
    let diario_existe = pasta.join(format!("{nome_do_banco}-journal")).exists();
    let encerramento = processo.kill();
    let saida = processo.wait_with_output().unwrap();
    assert!(
        marcador.exists(),
        "O subprocesso não chegou à gravação antes da interrupção.\n{}\n{}",
        String::from_utf8_lossy(&saida.stdout),
        String::from_utf8_lossy(&saida.stderr)
    );
    encerramento.unwrap();
    assert!(diario_existe);
    assert!(!saida.status.success());
}
