import { isIP } from 'node:net';
import { criarServidorSteam } from './servidor-steam.mjs';

function lerInteiro(variavel) {
  const valor = process.env[`CASA_DA_PLATINA_STEAM_${variavel}`];
  if (valor === undefined) return undefined;
  return /^[0-9]+$/.test(valor) ? Number(valor) : NaN;
}

try {
  const endereco = process.env.CASA_DA_PLATINA_STEAM_ENDERECO ?? '127.0.0.1';
  const porta = lerInteiro('PORTA') ?? 8787;
  if (!isIP(endereco)) throw new Error('Configure um endereço IP para a escuta do proxy Steam.');
  if (!Number.isInteger(porta) || porta < 1 || porta > 65_535) {
    throw new Error('Configure uma porta entre 1 e 65535 para o proxy Steam.');
  }

  const servidor = criarServidorSteam({
    chave: process.env.CASA_DA_PLATINA_STEAM_CHAVE,
    enderecoProxyConfiavel: process.env.CASA_DA_PLATINA_STEAM_PROXY_CONFIAVEL,
    limites: {
      cotaDiaria: lerInteiro('COTA_DIARIA'),
      porOrigem: lerInteiro('ORIGEM_POR_MINUTO'),
      porPerfil: lerInteiro('PERFIL_POR_MINUTO'),
      concorrencia: lerInteiro('CONCORRENCIA'),
    },
  });
  servidor.on('error', () => {
    console.error('Não foi possível abrir o endereço e a porta do proxy Steam.');
    process.exitCode = 1;
  });
  servidor.listen(porta, endereco, () => console.log('O proxy Steam está em execução.'));
} catch (erro) {
  console.error(erro.message);
  process.exitCode = 1;
}
