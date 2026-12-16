import { useCallback, useEffect, useRef, useState } from 'react';
import { caminhoDaFicha, type OrigemDaFicha } from './destinos-do-inicio';
import { guiaPublicado } from './guia-publicado';
import { guiasDoWitcher, type PlataformaDoGuia } from './guia-do-witcher';
import { alvoDoPassoDoMapa, ePontoDeHeartsOfStone, ePontoDeBloodAndWine, fonteDoMapaDoWitcher, fonteDoMapaDeVelen, fonteDoMapaDeSkellige, fonteDoMapaDeKaerMorhen, fonteDoMapaDeToussaint, mapasDoWitcher, vinculoDoMarcadorDoWitcher } from './mapa-do-witcher';
import type { MarcadorDeMapa, RegiaoDeMapa } from './pacotes';
import { MapasDoJogo } from './mapas-do-jogo';
import type { MarcadorVisivel } from './marcadores-do-mapa';
import { useRastreamentoSteam } from './rastreamento-steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { cartografiasDoWitcher } from './cartografia-do-witcher';
import { identificadorDoMapaUnico, prepararProgressoDoMapa } from './progresso-do-mapa-witcher';
import { usarDescricoesDoMapaOnline } from './mapa-online';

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
  const descricoes = usarDescricoesDoMapaOnline('the-witcher-3');
  const [mostrarHeartsOfStone, definirMostrarHeartsOfStone] = useState(true);
  const filtrarMarcador = useCallback((ponto: Pick<MarcadorDeMapa, 'identificador'>) => mostrarHeartsOfStone || !ePontoDeHeartsOfStone(ponto), [mostrarHeartsOfStone]);
  const topo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Links do guia revelam a expansão para permitir a abertura do ponto solicitado.
    if (marcador && ePontoDeHeartsOfStone({ identificador: marcador })) definirMostrarHeartsOfStone(true);
    topo.current?.focus({ preventScroll: true });
  }, [marcador]);
  const marcados = controle.estado.estado === 'pronto' ? new Set(controle.estado.progresso.itens_concluidos) : null;
  function informacaoDaRegiao(regiao: RegiaoDeMapa) {
    const base = regiao.marcadores.filter((ponto) => !ePontoDeHeartsOfStone(ponto) && !ePontoDeBloodAndWine(ponto));
    const expansao = regiao.marcadores.filter(ePontoDeHeartsOfStone);
    const expansaoDeToussaint = regiao.marcadores.filter(ePontoDeBloodAndWine);
    const grupos = [{ titulo: 'Jogo base', pontos: base }, { titulo: 'Hearts of Stone', pontos: expansao },
      { titulo: 'Blood and Wine', pontos: expansaoDeToussaint }].filter(({ pontos }) => pontos.length > 0);
    return <div className="progresso-do-mapa" title={`${perfil} · ${regiao.titulo} · Pontos concluídos`} role="status">
      {marcados ? grupos.map(({ titulo, pontos }) => <span key={titulo}>{titulo}: <strong>{pontos.filter(({ identificador }) => marcados.has(identificador)).length} de {pontos.length}</strong><span className="rotulo-acessivel"> pontos concluídos</span></span>) : 'Carregando progresso…'}
    </div>;
  }
  function vinculos(ponto: MarcadorVisivel) {
    const vinculo = vinculoDoMarcadorDoWitcher(ponto);
    const itens = guiasDoWitcher[plataforma].listas.flatMap(({ itens }) => itens).filter(({ identificador, texto }) =>
      vinculo?.itens?.includes(identificador) || (ponto.identificador.startsWith('pomar-') && (
      ponto.titulo.startsWith('Aldert') ? texto.startsWith('Zoltan Chivay ·')
        : ponto.titulo.startsWith('Elsa') || ponto.titulo.startsWith('Bram') ? texto.includes('Comprar de Elsa,')
          : ponto.camada === 'contratos' ? texto.startsWith('Demônio do Poço ·') : false)));
    const listas = guiasDoWitcher[plataforma].listas.filter(({ identificador, itens: entradas }) => vinculo?.listas.includes(identificador)
      && !entradas.some(({ identificador: item }) => itens.some((entrada) => entrada.identificador === item)));
    return <nav className="vinculos-guia-publicado" aria-label="Guia e fontes deste ponto">
      {vinculo && <a href={caminhoDaFicha(guiaPublicado.jogo, {
        secao: 'guia', parte: 'roteiro', alvo: alvoDoPassoDoMapa(vinculo.passo, vinculo.capitulo),
      }, origem)}>{vinculo.rotulo ?? 'Ver no guia'}</a>}
      {itens.map((item) => <a key={item.identificador} href={caminhoDaFicha(guiaPublicado.jogo, {
        secao: 'guia', parte: 'checklist', alvo: `guia-lista-item-${item.identificador}`,
      }, origem)}>{item.texto.split(' · ')[0]} · checklist</a>)}
      {listas.map((lista) => <a key={lista.identificador} href={caminhoDaFicha(guiaPublicado.jogo, {
        secao: 'guia', parte: 'checklist', alvo: `guia-lista-${lista.identificador}`,
      }, origem)}>{lista.titulo} · checklist</a>)}
    </nav>;
  }
  return <div ref={topo} tabIndex={-1} aria-label="Mapas interativos de The Witcher 3" className="mapa-do-witcher">
    <MapasDoJogo pacote="mapa-incluido-pomar-branco" mapas={mapasDoWitcher} guia={guiasDoWitcher[plataforma]}
      controle={controle} conquistasSteam={semConquistas} abrirAoEntrar focarAoAbrir={false} cartografias={cartografiasDoWitcher} integrado
      descricoes={descricoes} informacaoDaRegiao={informacaoDaRegiao} filtrarMarcador={filtrarMarcador}
      opcoesDaRegiao={(regiao) => regiao.marcadores.some(ePontoDeHeartsOfStone) && <button type="button" className="botao-filtro-mapa filtro-de-expansao"
        aria-pressed={mostrarHeartsOfStone} onClick={() => definirMostrarHeartsOfStone((atual) => !atual)}>
        Mostrar Hearts of Stone
      </button>}
      conclusaoIndividual renderizarVinculos={vinculos} marcadorInicial={marcador} />
    <details className="fontes-ficha creditos-do-mapa">
      <summary>Progresso, fontes e licença · mapa da comunidade</summary>
      <p>{perfil}. Marque cada ponto depois de conferir o resultado no jogo. O aplicativo não detecta visitas ou coletas.
        As marcações do mapa, os checklists do guia e os desbloqueios Steam são independentes.
        Os contadores separam jogo base, Hearts of Stone e Blood and Wine; ocultar pontos não altera suas conclusões ou os totais de cada grupo.
        O mapa é único, sem divisão por plataforma. Contas identificadas mantêm perfis próprios.</p>
      <p>Terreno e ícones são carregados dos repositórios Witcher 3 Map e exigem internet. Velen e Novigrad usam o terreno ampliado da continuação comunitária, incluindo Hearts of Stone. As descrições de Pomar Branco podem receber revisões pelo catálogo. As posições dos pontos e o progresso ficam no aplicativo.</p>
      <p>Dados de {fonteDoMapaDoWitcher.autoria}, adaptados do Witcher 3 Map: seleção, adaptação de coordenadas,
        descrições em português e vínculos editoriais. Dados adaptados sob CC BY-NC-SA 4.0, com uso não comercial e compartilhamento pela mesma licença.</p>
      <p>Missões e contratos complementados pela continuação de BaHTsIzBEdEvi (root-BB), msinger, Gerignak e colaboradores,
        preservando a autoria original e a mesma licença dos dados. Nomes conferidos nos arquivos de idioma da CD PROJEKT RED, build Steam 26940956.</p>
      <a href={fonteDoMapaDoWitcher.endereco} target="_blank" rel="noopener noreferrer">Pomar Branco · conjunto original e revisão</a>
      <a href={fonteDoMapaDeVelen.endereco} target="_blank" rel="noopener noreferrer">Velen e Novigrad · conjunto original e revisão</a>
      <a href={fonteDoMapaDeSkellige.endereco} target="_blank" rel="noopener noreferrer">Skellige · dados da continuação comunitária e revisão</a>
      <a href={fonteDoMapaDeKaerMorhen.endereco} target="_blank" rel="noopener noreferrer">Kaer Morhen · dados da continuação comunitária e revisão</a>
      <a href={fonteDoMapaDeToussaint.endereco} target="_blank" rel="noopener noreferrer">Toussaint · dados da continuação comunitária e revisão</a>
      <a href="https://github.com/msinger/witcher3map/tree/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/maps/toussaint"
        target="_blank" rel="noopener noreferrer">Terreno de Toussaint · montagem de msinger a partir do REDkit</a>
      <a href="https://github.com/msinger/witcher3map/tree/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/maps/kaer_morhen"
        target="_blank" rel="noopener noreferrer">Terreno de Kaer Morhen · montagem de msinger a partir do REDkit</a>
      <a href="https://github.com/root-BB/witcher3map/blob/b023eb7e882915308dfd4e20cb75249005902d5a/files/scripts/mapdata-skellige.js"
        target="_blank" rel="noopener noreferrer">Skellige · origem das três posições complementares</a>
      <a href="https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/cards.js"
        target="_blank" rel="noopener noreferrer">Skellige · estoques de cartas por taverneiro</a>
      <a href="https://github.com/msinger/witcher3map/tree/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/maps/skellige"
        target="_blank" rel="noopener noreferrer">Terreno de Skellige · montagem de msinger a partir do REDkit</a>
      <a href="https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/mapdata-velen.js"
        target="_blank" rel="noopener noreferrer">Missões, contratos e Hearts of Stone · continuação comunitária e revisão</a>
      <a href="https://github.com/msinger/witcher3map/tree/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/maps/velen"
        target="_blank" rel="noopener noreferrer">Terreno ampliado de Velen e Novigrad · continuação de msinger, extraído do REDkit</a>
      <a href="/licencas/mapa-pomar-branco.txt" target="_blank" rel="noopener noreferrer">Pomar Branco · créditos e licença</a>
      <a href="/licencas/mapa-velen-novigrad.txt" target="_blank" rel="noopener noreferrer">Velen e Novigrad · créditos e licença</a>
      <a href="/licencas/mapa-hearts-of-stone.txt" target="_blank" rel="noopener noreferrer">Hearts of Stone · créditos e licença</a>
      <a href="/licencas/mapa-skellige.txt" target="_blank" rel="noopener noreferrer">Skellige · créditos e licença</a>
      <a href="/licencas/mapa-kaer-morhen.txt" target="_blank" rel="noopener noreferrer">Kaer Morhen · créditos e licença</a>
      <a href="/licencas/mapa-toussaint.txt" target="_blank" rel="noopener noreferrer">Toussaint · créditos e licença</a>
      <a href="https://store.steampowered.com/eula/2684660_eula_1" target="_blank" rel="noopener noreferrer">REDkit · termos da ferramenta, separados da licença dos dados</a>
      <a href="https://github.com/witcher3map/witcher3map-maps/blob/df7fa74609df7587afc324e569d2574cf5b4f1ec/README.md"
        target="_blank" rel="noopener noreferrer">Origem do terreno e créditos de extração</a>
      <p>Terreno e ícones pertencem à CD PROJEKT RED; extração creditada a DesignGears e hhrhhr. São referências remotas para consulta pessoal,
        sem cópias no instalador. A licença comunitária dos dados não licencia a arte do jogo. A fonte declara uso sem permissão específica;
        a redistribuição offline desses recursos permanece sem autorização comprovada.
        Pontos e serviços foram conferidos em fontes; esta entrega não afirma uma verificação presencial de todos os locais no jogo.
        Velen e Novigrad incluem Oxenfurt e Hearts of Stone no mesmo terreno. Os pontos da expansão são identificados no texto e podem ser encontrados pela busca por Hearts of Stone ou HoS.
        Em Velen e Novigrad, os nomes selecionados de placas, equipamentos e missões foram conferidos nos arquivos de idioma do jogo em português do Brasil; os rótulos adicionais são editoriais.
        Os textos de orientação são editoriais; os nomes originais e as grafias anteriores continuam pesquisáveis.
        Skellige usa dados e terreno planos da mesma revisão comunitária, com nomes selecionados por ID e rótulos editoriais diferenciados.
        Kaer Morhen também usa coordenadas planas publicadas e o terreno correspondente, com serviços e encontros condicionados à campanha.
        Toussaint inclui os pontos de Blood and Wine com contador próprio, posições planas e nomes selecionados por ID en/br.
        As cartas do baralho de Skellige da expansão não fazem parte da coleção do jogo base.
        Outros mundos e mapas de interiores ficam para etapas futuras. Pontos de subsolo são indicados sobre a superfície, com aviso de acesso no cartão.</p>
      <p>Projeto de fã não oficial, sem aprovação ou endosso da CD PROJEKT RED. The Witcher e suas marcas pertencem aos respectivos titulares.</p>
    </details>
  </div>;
}
