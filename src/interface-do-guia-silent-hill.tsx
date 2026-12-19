import { useEffect, useId, useRef } from 'react';
import { ChecklistDoGuia, type GrupoDoChecklist } from './checklist-do-guia';
import { CartaoDeConquistaDoPasso, IconeDaConquista } from './conquistas-steam';
import { ConsultaExterna } from './consulta-externa';
import { caminhoDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import {
  PreparacaoDoGuia, AvisoDoGuia, CapituloDoRoteiro, ColecionaveisDoCapitulo, ContinuarRoteiro, EstruturaDoGuia,
  focarNoGuia, focoEmSeletorDoGuia, FontesDoGuia, GrupoRecolhivelDoCapitulo, IndiceDoGuia, NavegacaoDosCapitulos,
  ObjetivosDoGuia, PassoDoGuia, SecaoDaEstruturaDoGuia, SeletorDePlataformaDoGuia, VideoDoPasso,
} from './estrutura-do-guia';
import {
  edicoesDoSilentHill, fontesDoSilentHill, idDaPlatinaDoSilentHill, idSteamDoSilentHill, jogoDoSilentHill, podeOcultarConquistaDoSilentHill,
  type DadosDoSilentHill, type MidiaDoPasso, type PlataformaDoSilentHill,
} from './guia-do-silent-hill';
import { tituloDasFontesDoGuia, type ParteDoGuia } from './guia-publicado';
import { Icone } from './inicio';
import type { Conquista, Guia } from './pacotes';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { criarConsultaDeSpoilers } from './spoilers';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';

const secoes = [
  { parte: 'preparacao', titulo: 'Antes de começar', icone: 'informacao' },
  { parte: 'roteiro', titulo: 'Roteiro', icone: 'lista' },
  { parte: 'jogo-base', titulo: 'Jogo base', icone: 'trofeu' },
  { parte: 'checklist', titulo: 'Checklist', icone: 'lista' },
  { parte: 'fontes', titulo: tituloDasFontesDoGuia, icone: 'livro' },
] as const;

const passosDosObjetivos = new Map<string, readonly string[]>([
  ['no-turning-back-now', ['Volte pela estrada antes da trilha']],
  ['enjoy-your-stay', ['Entre na cidade e decida sobre o rádio']],
  ['nice-and-cozy', ['Entre em Wood Side']],
  ['let-s-not-party', ['Estoure os 11 balões a tiros']],
  ['otherworldly', ['Saia pela porta vermelha']],
  ['passed', ['Coloque o ponteiro das horas', 'Pegue o ponteiro dos minutos e equilibre as aves',
    'Abra o cadeado das mariposas', 'Confira o corpo e enfrente Pyramid Head']],
  ['uncanny', ['Encontre Maria e examine a pizza']],
  ['leftovers', ['Encontre Maria e examine a pizza']],
  ['admitted', ['Salve antes de entrar no hospital']],
  ['all-seems-in-order', ['Revise a parede do quarto 106']],
  ['nightmare-fuel', ['Enfrente Flesh Lip']],
  ['alone-again', ['Use os dois anéis', 'Pegue o bilhete antes da fuga']],
  ['into-the-abyss', ['Abra o alçapão']],
  ['unforgivable', ['Passe por Abstract Daddy e encontre o cubo']],
  ['a-human-being', ['Enfrente Eddie']],
  ['scourge-of-toluca-lake', ['Aguarde dez minutos no lago']],
  ['glimmer-of-hope', ['Atraque no Hotel Lakeview']],
  ['truly-special', ['Toque a caixa de música e salve']],
  ['it-s-bread', ['Examine os pães e recupere seu equipamento']],
  ['obsolete', ['Salve nas nove marcas vermelhas']],
  ['pieces-unarranged', ['Recolha a foto da passarela']],
  ['archivist', ['Pegue o último memorando']],
  ['echoes', ['Examine o último vislumbre']],
  ['merciless', ['Finalize os inimigos caídos']],
  ['no-big-deal', ['Some as mortes a tiros']],
  ['blunt-force-trauma', ['Finalize os inimigos caídos']],
  ['you-never-know', ['Conte portas trancadas e vidraças']],
  ['shattered', ['Conte portas trancadas e vidraças']],
  ['james-of-all-trades', ['Consiga a morte com a tábua', 'Consiga a morte com a pistola', 'Consiga a morte com o cano',
    'Consiga a morte com a escopeta', 'Consiga a morte com o rifle']],
  ['making-peace', ['Tente o final Leave']],
  ['vicious-circle', ['Prepare Maria desde Rosewater']],
  ['only-way-out', ['Tente o final In Water']],
  ['lumberjack', ['Pegue a motosserra']],
  ['radio-silence', ['Mantenha a rota sem rádio e sem mortes a tiros']],
  ['faster-than-fog', ['Mantenha a rota sem rádio e sem mortes a tiros']],
  ['as-close-as-you-like', ['Mantenha a rota sem rádio e sem mortes a tiros']],
  ['defy-even-death', ['Pegue o livro ritual no cemitério', 'Complete o ritual de Rebirth']],
  ['the-best-friend', ['Prepare o final Dog']],
  ['tinfoil-hat', ['Ative a gema para o final UFO']],
  ['party-like-it-s-2001', ['Confira os seis finais obrigatórios']],
]);

function instrucoesDoPasso(texto: string) {
  return texto.replace(/(?<=[.!?]) (?=\p{Lu})/gu, '\n');
}
const opcoes = [
  { valor: 'steam', rotulo: 'Steam', simbolo: 'steam' },
  { valor: 'xbox', rotulo: 'Xbox', simbolo: 'xbox' },
  { valor: 'playstation', rotulo: 'PlayStation', simbolo: 'playstation' },
] as const;
const idDaSecao = (parte: ParteDoGuia) => `silent-hill-${parte}`;
const tituloDoGuia = 'titulo-guia-silent-hill';
const eObjetivoParalelo = (id: string) => id === 'combate' || id === 'armas';
const idDoVideo = '2SJtURpWQ68';
const categoriasDeColeta = [
  ['memorandos', 'Memorandos'], ['fotos', 'Fotos estranhas'], ['vislumbres', 'Vislumbres do passado'],
] as const;

function gruposDoChecklist(guia: Guia, caminhoDoCapitulo: (id: string) => string): GrupoDoChecklist[] {
  const listas = guia.listas.map((lista) => {
    const id = lista.identificador;
    const etapa = guia.etapas.find((entrada) => entrada.listas.includes(id));
    const categoria = categoriasDeColeta.find(([tipo]) => id.startsWith(`${tipo}-`));
    return {
      categoria: categoria?.[0],
      grupo: {
        lista, id: `guia-lista-${id}`,
        titulo: categoria ? lista.titulo.slice(categoria[1].length + ' · '.length) : lista.titulo,
        referencias: etapa ? [etapa.titulo] : undefined,
        rodape: etapa && <div className="vinculos-guia-publicado"><a href={caminhoDoCapitulo(etapa.identificador)}>Voltar ao capítulo</a></div>,
      },
    };
  });
  const coletas = categoriasDeColeta.flatMap(([tipo, titulo]) => {
    const grupos = listas.filter(({ categoria }) => categoria === tipo).map(({ grupo }) => grupo);
    return grupos.length ? [{ titulo, grupos }] : [];
  });
  return [...coletas, ...listas.filter(({ categoria }) => !categoria).map(({ grupo }) => grupo)];
}

function ImagemDoPasso({ imagem }: { imagem: MidiaDoPasso }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const titulo = useId();
  const url = 'url' in imagem ? imagem.url : `${import.meta.env.BASE_URL}guias/silent-hill-2/${imagem.arquivo}`;
  return <figure className="imagem-do-passo captura-do-passo">
    <button className="ampliar-captura-do-passo" type="button" aria-haspopup="dialog"
      aria-label={`Ampliar imagem. ${imagem.descricao}`} onClick={() => dialogo.current?.showModal()}>
      <img src={url}  loading="lazy" alt="" />
      <span><Icone nome="ampliar" /> Ampliar imagem</span>
    </button>
    <figcaption>{imagem.legenda}</figcaption>
    <dialog className="confirmacao captura-ampliada-do-passo" ref={dialogo} aria-labelledby={titulo}>
      <h2 id={titulo}>{imagem.legenda}</h2>
      <img src={url} alt={imagem.descricao} />
      <form className="acoes-confirmacao" method="dialog">
        <button className="botao botao-secundario" type="submit" autoFocus>Fechar imagem</button>
      </form>
    </dialog>
  </figure>;
}

export function GuiaDoSilentHill({ destino, origem, plataforma, controle, aoEscolher, avisoDaEscolha, desbloqueios, icones,
  roteiro, guia }: {
  destino?: DestinoDoJogo; origem?: OrigemDaFicha; plataforma: PlataformaDoSilentHill;
  controle: ControleDoProgresso; aoEscolher: (valor: PlataformaDoSilentHill) => void; avisoDaEscolha: boolean;
  desbloqueios: ReadonlySet<string>; icones: ReadonlyMap<string, string>;
  roteiro: DadosDoSilentHill['roteiro']; guia: Guia;
}) {
  const { estado, aviso, gravando, salvar, recarregar } = controle;
  const progresso = estado.estado === 'pronto' ? estado.progresso : undefined;
  const { etapas: capitulos, preparacao } = roteiro;
  const roteiroPrincipal = capitulos.filter(({ id }) => !eObjetivoParalelo(id));
  const objetivosParalelos = capitulos.filter(({ id }) => eObjetivoParalelo(id));
  const consultarSpoiler = progresso && criarConsultaDeSpoilers(guia.etapas, progresso);
  const { parte, alvo } = destino?.secao === 'guia' ? destino : {};
  const secao = secoes.find((item) => item.parte === parte)
    ?? (destino?.secao === 'checklists' ? secoes[3] : destino?.secao === 'roteiro' ? secoes[1] : secoes[0]);
  const etapaSolicitada = secao.parte === 'roteiro'
    ? (alvo?.startsWith('guia-etapa-') ? alvo.slice('guia-etapa-'.length) : destino?.secao === 'roteiro' ? destino.etapa : undefined)
    : undefined;
  const idDaEtapaSalva = progresso?.etapa_atual;
  const capitulo = capitulos.find(({ id }) => id === (etapaSolicitada ?? idDaEtapaSalva)) ?? capitulos[0];
  const etapa = guia.etapas.find(({ identificador }) => identificador === capitulo.id)!;
  const indiceDoCapitulo = roteiroPrincipal.indexOf(capitulo);
  const retomando = destino?.secao === 'roteiro' && !etapaSolicitada && estado.estado === 'carregando';
  const idDoCapitulo = `guia-etapa-${capitulo.id}`;
  const entradaDoGuia = !parte && secao.parte === 'preparacao';
  const focoDaSecao = secao.parte === 'roteiro' && (etapaSolicitada || destino?.secao === 'roteiro')
    ? idDoCapitulo : idDaSecao(secao.parte);
  const foco = alvo ?? (entradaDoGuia ? tituloDoGuia : focoDaSecao);
  const marcadas = new Set([...progresso?.conquistas_concluidas ?? [], ...desbloqueios]);

  useEffect(() => {
    if (retomando || focoEmSeletorDoGuia()) return;
    focarNoGuia(document.getElementById(foco) ? foco : idDaSecao(secao.parte));
  }, [foco, retomando, secao.parte]);

  function caminho(parte: ParteDoGuia, alvo?: string) {
    return caminhoDaFicha(jogoDoSilentHill, { secao: 'guia', parte, alvo }, origem);
  }
  const caminhoDoCapitulo = (id: string) => caminho('roteiro', `guia-etapa-${id}`);

  function linkDeChecklist(identificadores: string[]) {
    if (!identificadores.length) return null;
    return <ul className="vinculos-guia-publicado" aria-label="Checklists relacionados">
      {identificadores.map((id) => <li key={id}><a href={caminho('checklist', `guia-lista-${id}`)}>
        {guia.listas.find(({ identificador }) => identificador === id)?.titulo}
      </a></li>)}
    </ul>;
  }

  function iconeDaMeta({ identificador }: Conquista) {
    const arquivo = icones.get(identificador) ?? null;
    return <IconeDaConquista key={arquivo} arquivo={arquivo} idAplicativo={idSteamDoSilentHill} />;
  }

  function cartao(conquista: Conquista) {
    const id = conquista.identificador;
    return <CartaoDeConquistaDoPasso href={caminho('jogo-base', `guia-conquista-${id}`)} titulo={conquista.titulo}
      descricao={conquista.texto} concluida={marcadas.has(id)} icone={iconeDaMeta(conquista)} />;
  }

  const listasDeColeta = guia.listas.filter(({ identificador }) => etapa.listas.includes(identificador)
    && /^(memorandos|fotos|vislumbres|ritual|dog|ufo)-/.test(identificador));
  const segundosDoVideo = capitulo.segundos;

  return <EstruturaDoGuia idTitulo={tituloDoGuia}
    plataformas={<SeletorDePlataformaDoGuia nome="plataforma-guia-silent-hill" opcoes={opcoes}
      selecionada={plataforma} aoEscolher={aoEscolher} />}
    progresso={{ plataforma, conquistas: guia.conquistas, concluidas: progresso && marcadas, idDaPlatina: idDaPlatinaDoSilentHill }}
    indice={<IndiceDoGuia idTitulo="indice-guia-silent-hill" entradas={secoes.map((item) => ({
      titulo: item.titulo, destino: caminho(item.parte), alvo: idDaSecao(item.parte), ativa: item === secao,
    }))} />}>
    {avisoDaEscolha && <p role="alert">Não foi possível guardar a plataforma escolhida.</p>}
    {estado.estado === 'carregando' && <p role="status">Carregando progresso local…</p>}
    {estado.estado === 'erro' && <div className="aviso aviso-erro" role="alert">
      <p>{estado.mensagem}</p><button type="button" className="botao botao-secundario" onClick={recarregar}>Tentar novamente</button>
    </div>}
    {aviso?.origem === 'roteiro' && <p role="alert">{aviso.mensagem}</p>}

    <SecaoDaEstruturaDoGuia id={idDaSecao(secao.parte)} titulo={secao.titulo} icone={secao.icone}
      apresentacao={secao.parte === 'jogo-base' ? undefined : secao.parte}>
      {secao.parte === 'preparacao' && <PreparacaoDoGuia aviso={preparacao.aviso} plataforma={plataforma}
        conquistas={guia.conquistas} idDaPlatina={idDaPlatinaDoSilentHill} notaDaMeta={preparacao.finais}
        decisoes={[
          { titulo: 'Combate e enigmas', paragrafos: [preparacao.primeiraCampanha[0]] },
          { titulo: 'Saves e colecionáveis', paragrafos: [preparacao.avisoDoRoteiro] },
        ]}
        plano={[
          { titulo: 'Primeira campanha', paragrafos: ['Reúna memorandos, fotos e vislumbres na mesma partida. Prepare os finais da campanha normal.'] },
          { titulo: 'Novo Jogo+', paragrafos: ['Use a motosserra e siga as rotas dos finais adicionais.'] },
        ]}
        detalhesDoPlano={[
          { titulo: 'Primeira campanha', paragrafos: preparacao.primeiraCampanha.slice(1) },
          { titulo: 'Novo Jogo+', paragrafos: preparacao.novoJogo },
        ]}
        acompanhamento={[
          { titulo: 'Edição e lista', paragrafos: [
            `${edicoesDoSilentHill[plataforma]} · ${preparacao.edicoes} ${preparacao.metas[plataforma]} ${preparacao.listaDasEdicoes}`,
          ] },
          { titulo: 'Localização no jogo', paragrafos: [preparacao.mapa] },
        ]}
        roteiro={caminhoDoCapitulo(capitulos[0].id)} retomada={idDaEtapaSalva ? caminhoDoCapitulo(idDaEtapaSalva) : undefined} />}

      {secao.parte === 'roteiro' && <>
        <AvisoDoGuia titulo="Perdíveis na campanha">{preparacao.avisoDoRoteiro}</AvisoDoGuia>
        <NavegacaoDosCapitulos capitulo={capitulo.id} caminho={caminhoDoCapitulo}>
          <optgroup label="Capítulos na ordem de jogo">
            {roteiroPrincipal.map(({ id, titulo }, indice) => <option value={id} key={id}>{indice + 1}. {titulo}</option>)}
          </optgroup>
          {objetivosParalelos.length > 0 && <optgroup label="Objetivos ao longo da primeira campanha">
            {objetivosParalelos.map(({ id, titulo }) => <option value={id} key={id}>{titulo}</option>)}
          </optgroup>}
        </NavegacaoDosCapitulos>
        <CapituloDoRoteiro key={capitulo.id} id={idDoCapitulo} titulo={capitulo.titulo} local={capitulo.local}
          salvo={idDaEtapaSalva === capitulo.id} gravando={gravando}
          retomada={idDaEtapaSalva && idDaEtapaSalva !== capitulo.id ? caminhoDoCapitulo(idDaEtapaSalva) : undefined}
          aoSalvar={progresso && (() => salvar({ tipo: 'etapa_atual', identificador: capitulo.id }, 'roteiro'))}>
          <AvisoDoGuia titulo="Antes de avançar">{capitulo.alerta}</AvisoDoGuia>
          <ol className="passos-do-capitulo">
            {capitulo.passos.map(({ titulo, onde, conferir, imagem, video: videoDoPasso }, indice, passos) => {
              const como = instrucoesDoPasso(capitulo.acoes[indice]);
              const video = videoDoPasso
                ? <VideoDoPasso {...videoDoPasso} />
                : indice === 0 && segundosDoVideo !== null
                  ? <VideoDoPasso video={idDoVideo} inicio={segundosDoVideo} titulo="Vídeo · início da área"
                    canal="PowerPyx" resumo="Há spoilers se continuar para as próximas áreas." />
                  : undefined;
              return <PassoDoGuia key={titulo} titulo={titulo} onde={onde} como={como} conferir={conferir} video={video}
                midia={imagem && <ImagemDoPasso imagem={imagem} />}>
                {indice === 0 && capitulo.id.startsWith('finais') && <p><ConsultaExterna endereco={fontesDoSilentHill.finais}>Demonstrações dos finais · Silent Hill Memories</ConsultaExterna></p>}
                {indice === passos.length - 1 && linkDeChecklist(etapa.listas)}
              </PassoDoGuia>;
            })}
          </ol>
          <div className="fecho-do-capitulo">
            <p className="confirmacao-do-passo"><strong>Ao encerrar o capítulo</strong> {capitulo.conferencia}</p>
            <GrupoRecolhivelDoCapitulo key={etapa.identificador} classe="conquistas-do-capitulo"
              titulo={plataforma === 'playstation' ? 'Troféus deste capítulo' : 'Conquistas deste capítulo'} quantidade={etapa.conquistas.length}>
              <ul className="cartoes-das-metas" aria-label="Objetivos deste capítulo">
                {guia.conquistas.filter(({ identificador }) => etapa.conquistas.includes(identificador)).map((conquista) =>
                  <li key={conquista.identificador}>{cartao(conquista)}</li>)}
              </ul>
            </GrupoRecolhivelDoCapitulo>
            <ColecionaveisDoCapitulo listas={listasDeColeta}
              destino={(lista, item) => caminho('checklist', item ? `guia-item-${item.identificador}` : `guia-lista-${lista.identificador}`)} />
          </div>
          {indiceDoCapitulo >= 0 && <ContinuarRoteiro anterior={roteiroPrincipal[indiceDoCapitulo - 1]}
            seguinte={roteiroPrincipal[indiceDoCapitulo + 1]} caminho={caminhoDoCapitulo} />}
        </CapituloDoRoteiro>
      </>}

      {secao.parte === 'jogo-base' && <ObjetivosDoGuia key={plataforma} objetivos={guia.conquistas}
        rotulo={plataforma === 'playstation' ? 'troféus' : 'conquistas'} concluidas={marcadas}
        sincronizadas={desbloqueios} alvo={alvo} icone={iconeDaMeta}
        controles={progresso && <SeletorDeSpoilers modo={progresso.modo_spoilers} gravando={gravando}
          aoAlterar={(modo) => void salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
        instrucoes={(objetivo) => {
          const relacionada = guia.etapas.find(({ conquistas }) => conquistas.includes(objetivo.identificador));
          const texto = objetivo.texto.split(' Catálogo Xbox em inglês · ', 1)[0];
          if (!podeOcultarConquistaDoSilentHill(objetivo.identificador) || marcadas.has(objetivo.identificador)
            || alvo === `guia-conquista-${objetivo.identificador}`) return texto;
          return relacionada ? consultarSpoiler?.({ revelar_na_etapa: relacionada.identificador, texto }) ?? null : null;
        }}
        passos={({ identificador }) => {
          const titulos = passosDosObjetivos.get(identificador);
          if (!titulos) return [];
          return capitulos.flatMap(({ passos, acoes, alerta }) => passos.flatMap(({ titulo, onde, conferir }, indice) => {
            const texto = acoes[indice];
            if (!titulos.includes(titulo) || !texto) return [];
            return [{ titulo, onde, conferir, antes: titulo === titulos[0] ? alerta : undefined, como: instrucoesDoPasso(texto) }];
          }));
        }}
        detalhes={(objetivo) => {
          const relacionada = guia.etapas.find(({ conquistas }) => conquistas.includes(objetivo.identificador));
          return <>
            {relacionada && <a href={caminho('roteiro', `guia-etapa-${relacionada.identificador}`)}>Ver no roteiro</a>}
            {linkDeChecklist(objetivo.listas)}
          </>;
        }} />}

      {secao.parte === 'checklist' && <ChecklistDoGuia key={plataforma}
        grupos={gruposDoChecklist(guia, caminhoDoCapitulo)}
        idDoItem={(id) => `guia-item-${id}`} controles={{
          itens: new Set(progresso?.itens_concluidos), gravando: !progresso || gravando,
          aoSalvar: (alteracao) => salvar(alteracao, 'roteiro'),
        }} />}
      {secao.parte === 'fontes' && <FontesDoGuia
        validacao={{
          fontes: 'Totais e condições das conquistas nas três plataformas. O roteiro usa referências de coletáveis, enigmas e finais.',
          jogo: 'A rota completa ainda precisa de conferência, incluindo os finais por pontuação e os desbloqueios no Xbox.',
        }}
        creditos={[
          'Capturas oficiais da KONAMI e da Bloober Team na Steam. Os ícones vêm dos arquivos oficiais da Steam e da lista de troféus de PS5.',
          'Referências de localização do PowerPyx. Os vídeos são creditados nos passos em que aparecem.',
        ]}
        referencias={[
          { titulo: 'Lista de conquistas na Steam', endereco: fontesDoSilentHill.listaSteam, provedor: 'Exophase', grupo: 'conquistas' },
          { titulo: 'Lista de conquistas no Xbox', endereco: fontesDoSilentHill.listaXbox, provedor: 'Exophase', grupo: 'conquistas' },
          { titulo: 'Lista de troféus no PlayStation', endereco: fontesDoSilentHill.listaPlayStation, provedor: 'Exophase', grupo: 'conquistas' },
          { titulo: 'Coletáveis da campanha', endereco: fontesDoSilentHill.coletaveis, provedor: 'PowerPyx', grupo: 'roteiro' },
          { titulo: 'Enigmas e dificuldades', endereco: fontesDoSilentHill.enigmas, provedor: 'Silent Hill Memories', grupo: 'roteiro' },
          { titulo: 'Condições dos finais', endereco: fontesDoSilentHill.finais, provedor: 'Silent Hill Memories', grupo: 'roteiro' },
          ...capitulos.flatMap(({ titulo, referencia }) =>
            referencia ? [{ titulo, endereco: referencia, provedor: 'PowerPyx', grupo: 'roteiro' as const }] : []),
        ]} />}
    </SecaoDaEstruturaDoGuia>
  </EstruturaDoGuia>;
}
