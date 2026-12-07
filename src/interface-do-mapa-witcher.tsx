import { useEffect, useRef } from 'react';
import { caminhoDaFicha, type OrigemDaFicha } from './destinos-do-inicio';
import { SeletorDePlataformaDoGuia } from './estrutura-do-guia';
import { guiaPublicado } from './guia-publicado';
import { edicoesPlayStation, guiasDoWitcher, nomesDasPlataformasDoGuia, type EdicaoPlayStation, type PlataformaDoGuia } from './guia-do-witcher';
import { alvoDoPassoDoMapa, fonteDoMapaDoWitcher, identificadorDoProgressoDoMapa, mapasDoWitcher, passoDoMarcadorDoWitcher } from './mapa-do-witcher';
import { MapasDoJogo } from './mapas-do-jogo';
import type { MarcadorVisivel } from './marcadores-do-mapa';
import { useRastreamentoSteam } from './rastreamento-steam';
import { useProgressoDoJogo, type ControleDoProgresso } from './usar-progresso-do-jogo';
import { cartografiaDePomarBranco } from './cartografia-do-witcher';

const semConquistas = new Set<string>();
const opcoes = (Object.keys(nomesDasPlataformasDoGuia) as PlataformaDoGuia[]).map((valor) => ({
  valor, rotulo: nomesDasPlataformasDoGuia[valor], simbolo: valor,
}));

type Propriedades = {
  plataforma: PlataformaDoGuia; edicao: EdicaoPlayStation;
  aoEscolher: (plataforma: PlataformaDoGuia, edicao: EdicaoPlayStation) => void;
  guia: ControleDoProgresso; origem?: OrigemDaFicha; marcador?: string; avisoDaEscolha?: string;
};

export function MapaDoWitcher(propriedades: Propriedades) {
  const { estado } = useRastreamentoSteam();
  const conta = propriedades.plataforma === 'steam' ? estado?.conta : undefined;
  const identificador = identificadorDoProgressoDoMapa(propriedades.plataforma, propriedades.edicao, conta?.identificador);
  return <ConteudoDoMapa key={identificador} {...propriedades} identificador={identificador}
    perfil={propriedades.plataforma === 'steam' ? conta ? `Conta Steam: ${conta.nome} (${conta.identificador})`
      : 'Steam · perfil local deste dispositivo, sem conta identificada' : propriedades.plataforma === 'playstation'
        ? edicoesPlayStation[propriedades.edicao] : 'Xbox · Complete Edition / GOTY / Remastered'} />;
}

function ConteudoDoMapa({ plataforma, edicao, aoEscolher, identificador, perfil, guia, origem, marcador, avisoDaEscolha }: Propriedades & {
  identificador: string; perfil: string;
}) {
  const controle = useProgressoDoJogo(identificador, true);
  const topo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!document.activeElement?.closest('.plataformas-guia-publicado')) topo.current?.focus();
  }, [marcador]);
  const marcados = controle.estado.estado === 'pronto' ? new Set(controle.estado.progresso.itens_concluidos) : null;
  const pontos = mapasDoWitcher[0].regioes[0].marcadores;
  const etapaAtual = guia.estado.estado === 'pronto' ? guia.estado.progresso.etapa_atual : null;
  function vinculos(ponto: MarcadorVisivel) {
    const passo = passoDoMarcadorDoWitcher(ponto.camada, ponto.titulo);
    const itens = guiasDoWitcher[plataforma].listas.flatMap(({ itens }) => itens).filter(({ texto }) =>
      ponto.titulo.startsWith('Aldert') ? texto.startsWith('Zoltan Chivay ·')
        : ponto.titulo.startsWith('Elsa') || ponto.titulo.startsWith('Bram') ? texto.includes('Comprar de Elsa,')
          : ponto.camada === 'contratos' ? texto.startsWith('Demônio do Poço ·') : false);
    return <nav className="vinculos-guia-publicado" aria-label="Guia e fontes deste ponto">
      {passo && <a href={caminhoDaFicha(guiaPublicado.jogo, {
        secao: 'guia', parte: 'roteiro', alvo: alvoDoPassoDoMapa(passo),
      }, origem)}>Abrir passo do roteiro</a>}
      {itens.map((item) => <a key={item.identificador} href={caminhoDaFicha(guiaPublicado.jogo, {
        secao: 'guia', parte: 'checklist', alvo: `guia-lista-item-${item.identificador}`,
      }, origem)}>{item.texto.split(' · ')[0]} · checklist</a>)}
      <a href={fonteDoMapaDoWitcher.endereco} target="_blank" rel="noopener noreferrer">Consultar fonte dos marcadores</a>
      {ponto.camada === 'missoes' && <a href="https://www.gamebanshee.com/thewitcher3/walkthrough/location-whiteorchard.php"
        target="_blank" rel="noopener noreferrer">Referência da missão</a>}
    </nav>;
  }
  return <div ref={topo} tabIndex={-1} aria-label="Mapa interativo de Pomar Branco" className="mapa-do-witcher">
    <SeletorDePlataformaDoGuia nome="plataforma-mapa-witcher" opcoes={opcoes} selecionada={plataforma}
      aoEscolher={(valor) => aoEscolher(valor, edicao)} />
    {plataforma === 'playstation' && <label className="campo edicao-do-guia-publicado">Edição PlayStation
      <select value={edicao} onChange={(evento) => aoEscolher(plataforma, evento.currentTarget.value as EdicaoPlayStation)}>
        {Object.entries(edicoesPlayStation).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
      </select>
    </label>}
    {avisoDaEscolha && <p role="alert">{avisoDaEscolha}</p>}
    <p className="aviso-do-mapa"><strong>Pomar Branco · mapa da comunidade.</strong> Terreno e ícones são carregados dos repositórios
      Witcher 3 Map durante a consulta e exigem conexão com a internet. Os marcadores e seu progresso ficam no aplicativo.</p>
    <p>{perfil}. {marcados ? `${pontos.filter(({ identificador }) => marcados.has(identificador)).length} de ${pontos.length} pontos concluídos.` : 'Carregando progresso do mapa…'}</p>
    <p>Marque cada ponto depois de conferir o resultado no jogo. O aplicativo não detecta visitas ou coletas.
      As marcações do mapa, os checklists do guia e os desbloqueios Steam são independentes.
      Sem conta Steam identificada, as marcações ficam no perfil local; ao identificar uma conta, seu mapa próprio será aberto.</p>
    <MapasDoJogo pacote="mapa-incluido-pomar-branco" mapas={mapasDoWitcher} guia={guiasDoWitcher[plataforma]}
      controle={controle} conquistasSteam={semConquistas} abrirAoEntrar focarAoAbrir={false} cartografia={cartografiaDePomarBranco}
      conclusaoIndividual renderizarVinculos={vinculos} marcadorInicial={marcador} etapaAtual={etapaAtual} />
    <details className="fontes-ficha creditos-do-mapa">
      <summary>Fontes, licença e alcance desta etapa</summary>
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
    </details>
    <p className="contagem">Este é um trabalho de fã não oficial e não tem aprovação ou endosso da CD PROJEKT RED.
      The Witcher e suas marcas pertencem aos respectivos titulares.</p>
  </div>;
}
