import { useCallback, useEffect, useRef } from 'react';
import { caminhoDaFicha, type OrigemDaFicha } from './destinos-do-inicio';
import { guiaPublicado } from './guia-publicado';
import { guiasDoWitcher, type PlataformaDoGuia } from './guia-do-witcher';
import { alvoDoPassoDoMapa, fonteDoMapaDoWitcher, mapasDoWitcher, passoDoMarcadorDoWitcher } from './mapa-do-witcher';
import { MapasDoJogo } from './mapas-do-jogo';
import type { MarcadorVisivel } from './marcadores-do-mapa';
import { useRastreamentoSteam } from './rastreamento-steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { cartografiaDePomarBranco } from './cartografia-do-witcher';
import { identificadorDoMapaUnico, prepararProgressoDoMapa } from './progresso-do-mapa-witcher';

const semConquistas = new Set<string>();

type Propriedades = {
  plataforma: PlataformaDoGuia; origem?: OrigemDaFicha; marcador?: string;
};

export function MapaDoWitcher(propriedades: Propriedades) {
  const { estado } = useRastreamentoSteam();
  const conta = estado?.conta;
  const identificador = identificadorDoMapaUnico(conta?.identificador);
  return <ConteudoDoMapa key={identificador} {...propriedades} identificador={identificador} conta={conta?.identificador}
    perfil={conta ? `Perfil: ${conta.nome}` : 'Perfil local deste dispositivo'} />;
}

function ConteudoDoMapa({ plataforma, identificador, conta, perfil, origem, marcador }: Propriedades & {
  identificador: string; conta?: number; perfil: string;
}) {
  const preparar = useCallback(() => prepararProgressoDoMapa(conta), [conta]);
  const controle = useProgressoDoJogo(identificador, true, preparar);
  const topo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    topo.current?.focus({ preventScroll: true });
  }, [marcador]);
  const marcados = controle.estado.estado === 'pronto' ? new Set(controle.estado.progresso.itens_concluidos) : null;
  const pontos = mapasDoWitcher[0].regioes[0].marcadores;
  function vinculos(ponto: MarcadorVisivel) {
    const passo = passoDoMarcadorDoWitcher(ponto.camada, ponto.titulo);
    const itens = guiasDoWitcher[plataforma].listas.flatMap(({ itens }) => itens).filter(({ texto }) =>
      ponto.titulo.startsWith('Aldert') ? texto.startsWith('Zoltan Chivay ·')
        : ponto.titulo.startsWith('Elsa') || ponto.titulo.startsWith('Bram') ? texto.includes('Comprar de Elsa,')
          : ponto.camada === 'contratos' ? texto.startsWith('Demônio do Poço ·') : false);
    return <nav className="vinculos-guia-publicado" aria-label="Guia e fontes deste ponto">
      {passo && <a href={caminhoDaFicha(guiaPublicado.jogo, {
        secao: 'guia', parte: 'roteiro', alvo: alvoDoPassoDoMapa(passo),
      }, origem)}>Ver no guia</a>}
      {itens.map((item) => <a key={item.identificador} href={caminhoDaFicha(guiaPublicado.jogo, {
        secao: 'guia', parte: 'checklist', alvo: `guia-lista-item-${item.identificador}`,
      }, origem)}>{item.texto.split(' · ')[0]} · checklist</a>)}
    </nav>;
  }
  return <div ref={topo} tabIndex={-1} aria-label="Mapa interativo de Pomar Branco" className="mapa-do-witcher">
    <MapasDoJogo pacote="mapa-incluido-pomar-branco" mapas={mapasDoWitcher} guia={guiasDoWitcher[plataforma]}
      controle={controle} conquistasSteam={semConquistas} abrirAoEntrar focarAoAbrir={false} cartografia={cartografiaDePomarBranco} integrado
      informacaoDoMapa={<p className="progresso-do-mapa" title={perfil} role="status">{marcados ? `${pontos.filter(({ identificador }) => marcados.has(identificador)).length} de ${pontos.length} pontos concluídos` : 'Carregando progresso…'}</p>}
      conclusaoIndividual renderizarVinculos={vinculos} marcadorInicial={marcador} />
    <details className="fontes-ficha creditos-do-mapa">
      <summary>Progresso, fontes e licença · mapa da comunidade</summary>
      <p>{perfil}. Marque cada ponto depois de conferir o resultado no jogo. O aplicativo não detecta visitas ou coletas.
        As marcações do mapa, os checklists do guia e os desbloqueios Steam são independentes.
        O mapa é único, sem divisão por plataforma. Contas identificadas mantêm perfis próprios.</p>
      <p>Terreno e ícones são carregados dos repositórios Witcher 3 Map e exigem internet. Os marcadores e seu progresso ficam no aplicativo.</p>
      <p>Dados de {fonteDoMapaDoWitcher.autoria}, adaptados do Witcher 3 Map: seleção, conversão de coordenadas,
        descrições em português e vínculos editoriais. Dados adaptados sob CC BY-NC-SA 4.0, com uso não comercial e compartilhamento pela mesma licença.</p>
      <a href={fonteDoMapaDoWitcher.endereco} target="_blank" rel="noopener noreferrer">Conjunto original e revisão</a>
      <a href="/licencas/mapa-pomar-branco.txt" target="_blank" rel="noopener noreferrer">Créditos e licença incluídos</a>
      <a href="https://github.com/witcher3map/witcher3map-maps/blob/df7fa74609df7587afc324e569d2574cf5b4f1ec/README.md"
        target="_blank" rel="noopener noreferrer">Origem do terreno e créditos de extração</a>
      <p>Terreno e ícones pertencem à CD PROJEKT RED; extração creditada a DesignGears e hhrhhr. São referências remotas para consulta pessoal,
        sem cópias no instalador. A licença comunitária dos dados não licencia a arte do jogo. A fonte declara uso sem permissão específica;
        a redistribuição offline desses recursos permanece sem autorização comprovada.
        Pontos e serviços foram conferidos em fontes; esta entrega não afirma uma verificação presencial de todos os locais no jogo.
        Outras regiões e DLCs ficam para etapas futuras.</p>
      <p>Projeto de fã não oficial, sem aprovação ou endosso da CD PROJEKT RED. The Witcher e suas marcas pertencem aos respectivos titulares.</p>
    </details>
  </div>;
}
