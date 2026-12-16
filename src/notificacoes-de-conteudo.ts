import { isTauri } from '@tauri-apps/api/core';
import { compararVersoes, consultarCatalogo, ehIdentificador, ehObjeto, ehVersao, lerCache } from './catalogo-dos-guias-online';
import { caminhoDaFicha, caminhoDaFichaOficial, type DestinoDoJogo } from './destinos-do-inicio';
import { jogoDoCuphead, resumoDoCuphead } from './guia-do-cuphead';
import { guiaPublicado } from './guia-publicado';
import { jogoDoSilentHill, resumoDoSilentHill } from './guia-do-silent-hill';
import { registrarNotificacoes, type Notificacao } from './historico-de-notificacoes';

const chaveDasVersoes = 'casa-da-platina:notificacoes:versoes-de-conteudo:1';
const fichasDosPilotos = new Map<string, Parameters<typeof caminhoDaFicha>[0]>([
  [resumoDoCuphead.id, jogoDoCuphead],
  [resumoDoSilentHill.id, jogoDoSilentHill],
  ['the-witcher-3', guiaPublicado.jogo],
]);

type Versoes = { guia: string; mapa?: string };
let consulta: Promise<void> | undefined;

function destinoDaNotificacao(id: string, secao: 'guia' | 'mapa') {
  const destino: DestinoDoJogo = { secao };
  const piloto = fichasDosPilotos.get(id);
  return piloto ? caminhoDaFicha(piloto, destino, 'guias') : caminhoDaFichaOficial(id, destino);
}

function lerVersoesConhecidas() {
  const versoes = new Map<string, Versoes>();
  const gravadas = lerCache(chaveDasVersoes);
  if (!ehObjeto(gravadas)) return versoes;
  for (const [id, entrada] of Object.entries(gravadas)) {
    if (!ehIdentificador(id) || !ehObjeto(entrada) || !ehVersao(entrada.guia)) continue;
    versoes.set(id, { guia: entrada.guia, mapa: ehVersao(entrada.mapa) ? entrada.mapa : undefined });
  }
  return versoes;
}

export function consultarNotificacoesDeConteudo() {
  if (!isTauri()) return;
  consulta ??= consultarCatalogo().then((guias) => {
    if (guias.length === 0) return;
    const versoes = lerVersoesConhecidas();
    const primeiraConsulta = versoes.size === 0;
    const notificacoes: Notificacao[] = [];
    const criadaEm = Date.now();
    for (const { id, titulo, versao, mapa } of guias) {
      const anterior = versoes.get(id);
      const guiaNovo = !anterior;
      const guiaAtualizado = anterior && compararVersoes(versao, anterior.guia) > 0;
      const mapaAtualizado = mapa && (!anterior?.mapa || compararVersoes(mapa.versao, anterior.mapa) > 0);
      versoes.set(id, {
        guia: guiaAtualizado ? versao : anterior?.guia ?? versao,
        mapa: mapaAtualizado ? mapa?.versao : anterior?.mapa,
      });
      if (primeiraConsulta) continue;
      if (guiaNovo || guiaAtualizado) {
        notificacoes.push({
          identificador: `conteudo:guia:${id}:${versao}`,
          tipo: 'guia', criadaEm, lida: false, destino: destinoDaNotificacao(id, 'guia'),
          titulo: guiaNovo ? `Novo guia de ${titulo}` : `Guia de ${titulo} atualizado`,
          detalhes: `A versão ${versao} do guia de platina está disponível.`,
        });
      }
      if (anterior && mapa && mapaAtualizado) {
        notificacoes.push({
          identificador: `conteudo:mapa:${id}:${mapa.versao}`,
          tipo: 'guia', criadaEm, lida: false, destino: destinoDaNotificacao(id, 'mapa'),
          titulo: anterior.mapa ? `Mapa de ${titulo} atualizado` : `Novo mapa de ${titulo}`,
          detalhes: `A versão ${mapa.versao} do mapa interativo está disponível.`,
        });
      }
    }
    if (primeiraConsulta || notificacoes.length > 0) {
      registrarNotificacoes(notificacoes);
      localStorage.setItem(chaveDasVersoes, JSON.stringify(Object.fromEntries(versoes)));
    }
  }).catch(() => {
    // Uma falha de rede ou de armazenamento mantém a última referência para a próxima consulta.
  }).finally(() => { consulta = undefined; });
}
