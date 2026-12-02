import { createHmac, randomBytes } from 'node:crypto';
import { ErroSteam } from './provedor-steam.mjs';

const MINUTO_MS = 60_000;
const DIA_MS = 24 * 60 * MINUTO_MS;
const CAPACIDADE_DE_CONTADORES = 4_096;

function exigirLimite(valor, maximo, nome) {
  if (!Number.isInteger(valor) || valor < 1 || valor > maximo) {
    throw new Error(`Configure ${nome} com um inteiro de 1 a ${maximo}.`);
  }
}

function criarContador(limite, duracao) {
  const contagens = new Map();
  let fimDaJanela = 0;

  return {
    espera(chave, instante) {
      if (instante >= fimDaJanela) {
        fimDaJanela = (Math.floor(instante / duracao) + 1) * duracao;
        contagens.clear();
      }
      const contagem = contagens.get(chave);
      const semEspaco = contagem === undefined && contagens.size >= CAPACIDADE_DE_CONTADORES;
      return semEspaco || contagem >= limite ? Math.ceil((fimDaJanela - instante) / 1000) : 0;
    },
    registrar(chave) {
      contagens.set(chave, (contagens.get(chave) ?? 0) + 1);
    },
  };
}

export function criarControleDeConsultas({
  cotaDiaria = 10_000,
  porOrigem = 60,
  porPerfil = 24,
  concorrencia = 4,
  agora = Date.now,
} = {}) {
  exigirLimite(cotaDiaria, 40_000, 'a cota diária');
  exigirLimite(porOrigem, 600, 'o limite por origem por minuto');
  exigirLimite(porPerfil, 600, 'o limite por perfil por minuto');
  exigirLimite(concorrencia, 16, 'o limite de consultas simultâneas');

  const origens = criarContador(porOrigem, MINUTO_MS);
  const perfis = criarContador(porPerfil, MINUTO_MS);
  const cota = criarContador(cotaDiaria, DIA_MS);
  const emAndamento = new Map();
  const segredoDosContadores = randomBytes(32);
  let falhasConsecutivas = 0;
  let bloqueio;

  function chaveDoContador(tipo, valor) {
    return createHmac('sha256', segredoDosContadores).update(`${tipo}:${valor}`).digest('hex');
  }

  function registrarFalha(erro) {
    if (!(erro instanceof ErroSteam)) return erro;
    let espera;
    switch (erro.codigo) {
      case 'limite_requisicoes':
        espera = Math.max(1, erro.tentarNovamenteEmSegundos ?? 60);
        break;
      case 'servico_indisponivel':
        falhasConsecutivas = Math.min(falhasConsecutivas + 1, 6);
        espera = Math.max(Math.min(60, 2 ** falhasConsecutivas), erro.tentarNovamenteEmSegundos ?? 0);
        break;
      case 'credencial_indisponivel':
        espera = 300;
        break;
      default:
        return erro;
    }

    const instante = agora();
    const fim = instante + espera * 1000;
    if (!bloqueio || bloqueio.fim < fim) bloqueio = { codigo: erro.codigo, fim };
    return new ErroSteam(erro.codigo, Math.ceil((bloqueio.fim - instante) / 1000));
  }

  return {
    limitarOrigem(origem) {
      const chaveOrigem = chaveDoContador('origem', origem);
      const espera = origens.espera(chaveOrigem, agora());
      if (espera) throw new ErroSteam('limite_proxy', espera);
      origens.registrar(chaveOrigem);
    },

    consultar({ operacao, perfil, idAplicativo }, executar) {
      const chave = `${operacao}:${perfil}:${idAplicativo ?? ''}`;
      if (emAndamento.has(chave)) return emAndamento.get(chave);

      const instante = agora();
      if (bloqueio && bloqueio.fim > instante) {
        throw new ErroSteam(bloqueio.codigo, Math.ceil((bloqueio.fim - instante) / 1000));
      }
      if (emAndamento.size >= concorrencia) throw new ErroSteam('limite_proxy', 1);

      const chavePerfil = operacao === 'definicoes' || operacao === 'atualizacoes' ? chaveDoContador('aplicativo', idAplicativo)
        : operacao === 'perfil' ? chaveDoContador('url', perfil.toLowerCase()) : chaveDoContador('id', perfil);
      const espera = Math.max(perfis.espera(chavePerfil, instante), cota.espera('global', instante));
      if (espera) throw new ErroSteam('limite_proxy', espera);
      perfis.registrar(chavePerfil);
      cota.registrar('global');

      const consulta = Promise.resolve().then(executar).then(
        (resultado) => {
          if (!bloqueio || bloqueio.fim <= agora()) falhasConsecutivas = 0;
          return resultado;
        },
        (erro) => { throw registrarFalha(erro); },
      ).finally(() => emAndamento.delete(chave));
      emAndamento.set(chave, consulta);
      return consulta;
    },
  };
}
