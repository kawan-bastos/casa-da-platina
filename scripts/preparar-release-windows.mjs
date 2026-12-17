import { spawnSync } from 'node:child_process';
import { createHash, createPublicKey, verify } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const releases = 'https://github.com/kawan-bastos/casa-da-platina/releases';
const alvo = 'x86_64-pc-windows-msvc';

function lerJson(...caminho) {
  return JSON.parse(readFileSync(join(raiz, ...caminho), 'utf8'));
}

function lerNotasDaAtualizacao(versao) {
  const arquivoIndicado = process.env.CASA_DA_PLATINA_ARQUIVO_DE_NOTAS;
  const arquivo = arquivoIndicado || join(raiz, 'docs', `notas-da-atualizacao-v${versao}.txt`);
  try {
    const notas = readFileSync(arquivo, 'utf8').trim();
    if (!notas && arquivoIndicado) throw new Error('O arquivo indicado para as notas da atualização está vazio.');
    return notas || undefined;
  } catch (erro) {
    if (erro.code === 'ENOENT' && !arquivoIndicado) return undefined;
    throw erro;
  }
}

function conferirAssinatura(instalador, assinatura, chave, versao) {
  const [, assinaturaCodificada = '', comentario = '', assinaturaDoComentario = ''] = Buffer.from(assinatura, 'base64')
    .toString('utf8').split(/\r?\n/);
  const envelope = Buffer.from(assinaturaCodificada, 'base64');
  const prefixoDoComentario = 'trusted comment: ';
  // Minisign guarda o algoritmo, oito bytes de identificação da chave e a assinatura Ed25519.
  if (envelope.length !== 74 || envelope.subarray(0, 2).toString('ascii') !== 'ED' ||
      !envelope.subarray(2, 10).equals(chave.subarray(2, 10)) ||
      !comentario.startsWith(prefixoDoComentario) || !comentario.endsWith(`\tversion:${versao}`)) {
    throw new Error('A assinatura do instalador precisa corresponder à chave pública e à versão da release.');
  }

  const chaveDer = Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), chave.subarray(10)]);
  const chaveEd25519 = createPublicKey({ key: chaveDer, format: 'der', type: 'spki' });
  const assinaturaDosBytes = envelope.subarray(10);
  const resumo = createHash('blake2b512').update(readFileSync(instalador)).digest();
  const comentarioAssinado = Buffer.concat([assinaturaDosBytes, Buffer.from(comentario.slice(prefixoDoComentario.length))]);
  if (!verify(null, resumo, chaveEd25519, assinaturaDosBytes) ||
      !verify(null, comentarioAssinado, chaveEd25519, Buffer.from(assinaturaDoComentario, 'base64'))) {
    throw new Error('O instalador ou a versão anunciada não confere com a assinatura do Tauri.');
  }
}

function prepararRelease() {
  if (process.platform !== 'win32') {
    throw new Error('Execute o empacotamento da release no Windows.');
  }

  const { version: versao } = lerJson('package.json');
  const configuracaoBase = lerJson('src-tauri', 'tauri.conf.json');
  const manifestoRust = readFileSync(join(raiz, 'src-tauri', 'Cargo.toml'), 'utf8');
  const versaoRust = manifestoRust.match(/^version\s*=\s*"([^"]+)"/m)?.[1];
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(versao) ||
      configuracaoBase.version !== versao || versaoRust !== versao) {
    throw new Error('Use a mesma versão X.Y.Z no package.json, no Cargo.toml e no tauri.conf.json.');
  }

  const chavePublica = process.env.TAURI_SIGNING_PUBLIC_KEY?.trim();
  if (!chavePublica || !process.env.TAURI_SIGNING_PRIVATE_KEY?.trim()) {
    throw new Error('Defina TAURI_SIGNING_PUBLIC_KEY e TAURI_SIGNING_PRIVATE_KEY com o par de produção do Tauri.');
  }

  const [, chaveCodificada = ''] = Buffer.from(chavePublica, 'base64').toString('utf8').split(/\r?\n/);
  const chave = Buffer.from(chaveCodificada, 'base64');
  if (chave.length !== 42) {
    throw new Error('TAURI_SIGNING_PUBLIC_KEY deve conter o texto completo do arquivo .pub do Tauri.');
  }

  const notas = lerNotasDaAtualizacao(versao);
  const pastaReleases = join(raiz, '.tmp', 'release-windows');
  mkdirSync(pastaReleases, { recursive: true });
  const pastaBuild = mkdtempSync(join(pastaReleases, `v${versao}-`));
  const pastaCargo = join(pastaBuild, 'cargo');
  const nomeDasNotas = `notas-da-atualizacao-v${versao}.txt`;
  const caminhoDasNotas = join(pastaBuild, nomeDasNotas);
  writeFileSync(caminhoDasNotas, notas ?? '', 'utf8');
  const caminhoConfig = join(pastaBuild, 'tauri.release.json');
  writeFileSync(caminhoConfig, JSON.stringify({
    bundle: { createUpdaterArtifacts: true, resources: { [caminhoDasNotas]: nomeDasNotas } },
    plugins: {
      updater: {
        pubkey: chavePublica,
        endpoints: [`${releases}/latest/download/latest.json`],
      },
    },
  }));

  const cli = join(raiz, 'node_modules', '@tauri-apps', 'cli', 'tauri.js');
  const build = spawnSync(process.execPath, [
    cli, 'build', '--ci', '--config', caminhoConfig, '--target', alvo, '--bundles', 'nsis',
    '--', '--locked', '--target-dir', pastaCargo,
  ], { cwd: raiz, stdio: 'inherit' });
  if (build.error) throw build.error;
  if (build.status !== 0) throw new Error('O Tauri não concluiu o empacotamento da release.');

  const pastaNsis = join(pastaCargo, alvo, 'release', 'bundle', 'nsis');
  const instaladores = readdirSync(pastaNsis).filter((nome) => nome.endsWith('-setup.exe'));
  if (instaladores.length !== 1) throw new Error('O build precisa gerar um único instalador NSIS.');

  const instalador = join(pastaNsis, instaladores[0]);
  const assinatura = readFileSync(`${instalador}.sig`, 'utf8').trim();
  conferirAssinatura(instalador, assinatura, chave, versao);

  const nomeInstalador = `Casa-da-Platina_${versao}_x64-setup.exe`;
  const manifesto = {
    version: versao,
    notes: notas,
    platforms: {
      'windows-x86_64': {
        url: `${releases}/download/v${versao}/${nomeInstalador}`,
        signature: assinatura,
      },
    },
  };

  const artefatos = join(pastaBuild, 'artefatos');
  mkdirSync(artefatos);
  copyFileSync(instalador, join(artefatos, nomeInstalador));
  copyFileSync(`${instalador}.sig`, join(artefatos, `${nomeInstalador}.sig`));
  writeFileSync(join(artefatos, 'latest.json'), `${JSON.stringify(manifesto, null, 2)}\n`);
  const arquivoResultado = process.env.CASA_DA_PLATINA_RESULTADO_RELEASE;
  if (arquivoResultado) writeFileSync(arquivoResultado, artefatos, 'utf8');
  console.log(`Arquivos da release v${versao} preparados em ${artefatos}`);
}

try {
  prepararRelease();
} catch (erro) {
  console.error(erro.message);
  process.exitCode = 1;
}
