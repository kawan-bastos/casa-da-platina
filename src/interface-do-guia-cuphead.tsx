import { useEffect, useId, useRef } from 'react';
import { ChecklistDoGuia, type GrupoDoChecklist } from './checklist-do-guia';
import { CartaoDeConquistaDoPasso, IconeDaConquista } from './conquistas-steam';
import { caminhoDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import {
  PreparacaoDoGuia, AvisoDoGuia, CapituloDoRoteiro, ColecionaveisDoCapitulo, ContinuarRoteiro, EstruturaDoGuia,
  focarNoGuia, focoEmSeletorDoGuia, FontesDoGuia, GrupoRecolhivelDoCapitulo, IndiceDoGuia, NavegacaoDosCapitulos,
  ObjetivosDoGuia, PassoDoGuia, SecaoDaEstruturaDoGuia, SeletorDePlataformaDoGuia, VideoDoPasso,
} from './estrutura-do-guia';
import type { FonteDaFicha } from './formato-do-guia-oficial';
import { dlcDoCuphead, edicoesDoCuphead, idDaPlatinaDoCuphead, idSteamDoCuphead, jogoDoCuphead,
  type DadosDoCuphead, type PlataformaDoCuphead } from './guia-do-cuphead';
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
  { parte: 'expansoes', titulo: dlcDoCuphead, icone: 'trofeu' },
  { parte: 'checklist', titulo: 'Checklist', icone: 'lista' },
  { parte: 'fontes', titulo: tituloDasFontesDoGuia, icone: 'livro' },
] as const;

const apresentacaoDasFontesDoCuphead: Record<string, Omit<FonteDaFicha, 'endereco'>> = {
  listaSteam: { titulo: 'Lista de conquistas na Steam', provedor: 'Steam Community', grupo: 'conquistas' },
  listaXbox: { titulo: 'Lista de conquistas no Xbox', provedor: 'TrueAchievements', grupo: 'conquistas' },
  listaPlayStation: { titulo: 'Lista de troféus no PlayStation', provedor: 'PlayStationTrophies', grupo: 'conquistas' },
  roteiro: { titulo: 'Guia de fases', provedor: 'Neoseeker', grupo: 'roteiro' },
  moedas: { titulo: 'Moedas e segredos', provedor: 'Steam Community', grupo: 'roteiro' },
  dificuldade: { titulo: 'Dificuldade e roteiro de troféus', provedor: 'PlayStationTrophies', grupo: 'roteiro' },
  reliquia: { titulo: 'Relíquia e segredo do cemitério', provedor: 'Gamepressure', grupo: 'roteiro' },
  steam: { titulo: 'Cuphead', provedor: 'Loja Steam', grupo: 'jogo' },
  dlc: { titulo: 'The Delicious Last Course', provedor: 'Loja Steam', grupo: 'jogo' },
};

const passosDosObjetivos = new Map<string, readonly string[]>([
  ['taking-names', ['The Root Pack: aprenda uma fase de cada vez']],
  ['a-walk-in-the-park', ['The Root Pack: aprenda uma fase de cada vez', 'Goopy Le Grande: use o chão como referência',
    'Hilda Berg: aprenda a pilotar antes de atacar', 'Cagney Carnation: leia a flor e o chão', 'Ribby and Croaks: espere o símbolo da máquina']],
  ['a-day-at-the-fair', ['Baroness Von Bon Bon: abra espaço antes de atacar o castelo', 'Beppi the Clown: olhe o trilho antes de pular',
    'Djimmi the Great: use o miniavião para esquivar', 'Wally Warbles: escolha uma faixa de voo', 'Grim Matchstick: escolha o salto antes do tiro']],
  ['a-trip-downtown', ['Rumor Honeybottoms: suba antes de perder a plataforma', 'Captain Brineybeard: o barril denuncia a queda',
    'Sally Stageplay: evite a variante secreta', 'Werner Werman: atravesse a lata com segurança',
    'Dr. Kahl’s Robot: destrua os três pontos iniciais', 'Cala Maria: evite ficar encostado no lado direito',
    'Phantom Express: mova o carrinho pelos comandos rosas']],
  ['cutting-corners', ['Atravesse a montanha e encontre as duas recompensas']],
  ['bouncing-ball', ['Funfair Fever: use o balão rosa sem perder altura']],
  ['magician-lord', ['Faça o primeiro mausoléu', 'Mausoleum II: pegue a segunda Super Art', 'Mausoleum III: obtenha a última arte']],
  ['casino-night', ['King Dice: aprenda o dado antes de buscar a luta sem dano']],
  ['selling-out', ['Veja Selling Out e retome o mesmo arquivo']],
  ['swing-you-sinner', ['The Devil: saia do centro antes do corpo cair']],
  ['butter-and-egg-man', ['Pegue a última moeda antes da porta']],
  ['high-roller', ['Pegue a última moeda antes da porta']],
  ['coffers-full', ['Forest Follies: recolha as cinco moedas e termine', 'Treetop Trouble: suba sem perder os colecionáveis',
    'Funfair Fever: use o balão rosa sem perder altura', 'Funhouse Frazzle: controle a gravidade',
    'Perilous Piers: confira as moedas antes do polvo sair', 'Rugged Ridge: planeje a fuga final']],
  ['parry-persistance', ['Aprenda o parry e a diferença entre EX e Super Art']],
  ['parry-performance', ['Aprenda o parry e a diferença entre EX e Super Art']],
  ['sheriff', ['Complete a revisão de notas dos 19 chefes']],
  ['boss', ['Complete a revisão de notas dos 19 chefes']],
  ['mayor', ['Complete a revisão de notas dos 19 chefes']],
  ['king', ['Complete a revisão de notas dos 19 chefes']],
  ['ceramic-strike', ['Perfect Run, Ceramic Strike e Porcelain Power']],
  ['porcelain-power', ['Perfect Run, Ceramic Strike e Porcelain Power']],
  ['perfect-run', ['Perfect Run, Ceramic Strike e Porcelain Power']],
  ['bravo-zulu-p-26', ['Bravo Zulu P-26: só balas de miniavião']],
  ['rolling-sixes', ['Rolling Sixes: complete o cassino sem ser atingido']],
  ['pacifist', ['Forest Follies e Treetop Trouble sem matar', 'Funfair Fever e Funhouse Frazzle sem matar',
    'Perilous Piers e Rugged Ridge sem matar']],
  ['put-on-a-show', ['Escolha uma luta inicial para a nota S']],
  ['beat-the-devil-at-his-own-game', ['Refaça os cinco chefes da Ilha I no Expert', 'Complete as Ilhas II e III no Expert',
    'Feche King Dice e Diabo no Expert']],
  ['checkmate', ['Peões e Cavalo: use apenas parry', 'Bispo, Torre e Rainha: termine os cinco campeões']],
  ['a-vacation-in-the-wilds', ['Moonshine Mob: espere o nocaute verdadeiro', 'Esther Winchester: faça uma tentativa sem matar os ajudantes',
    'Glumstone: as plataformas também são armadilhas', 'Mortimer Freeze: treine para o S do DLC',
    'The Howling Aces: acompanhe a tela, não a intuição']],
  ['compliments-to-the-chef', ['Chef Saltbaker: ataque entre as sequências de ingredientes']],
  ['the-high-hat', ['Esther Winchester: faça uma tentativa sem matar os ajudantes']],
  ['a-horrible-night-to-have-a-curse', ['Leia as três pistas a partir do túmulo central', 'Venha preparado para o Anjo e Demônio']],
  ['paladin', ['Purifique a relíquia vencendo chefes diferentes']],
  ['alive-and-kicking', ['Dez chefes com Ms. Chalice e o golpe final correto']],
  ['decadent', ['Dez chefes com Ms. Chalice e o golpe final correto']],
  ['the-golden-touch', ['Dez chefes com Ms. Chalice e o golpe final correto']],
  ['the-latest-sensation', ['Dez chefes com Ms. Chalice e o golpe final correto']],
  ['a-kings-admiration', ['A King’s Admiration: cinco campeões numa sequência']],
  ['ranger', ['Ranger e Cooked to Perfection: notas do DLC']],
  ['cooked-to-perfection', ['Ranger e Cooked to Perfection: notas do DLC']],
  ['hearty', ['Hearty: chegue a nove vidas numa tentativa própria']],
]);
const opcoes = [
  { valor: 'steam', rotulo: 'Steam', simbolo: 'steam' }, { valor: 'xbox', rotulo: 'Xbox', simbolo: 'xbox' },
  { valor: 'playstation', rotulo: 'PlayStation', simbolo: 'playstation' },
] as const;
const idDaSecao = (parte: ParteDoGuia) => `cuphead-${parte}`;
const tituloDoGuia = 'titulo-guia-cuphead';

function gruposDoChecklist(guia: Guia, caminhoDoCapitulo: (id: string) => string): GrupoDoChecklist[] {
  return [null, dlcDoCuphead].map((dlc) => ({
    titulo: dlc ?? 'Jogo base',
    grupos: guia.listas.filter((lista) => lista.dlc === dlc).map((lista) => {
      const etapas = guia.etapas.filter(({ listas }) => listas.includes(lista.identificador));
      const etapa = etapas[0];
      return {
        lista, id: `guia-lista-${lista.identificador}`,
        referencias: etapas.map(({ titulo, texto }) => `${titulo} ${texto}`),
        introducao: lista.identificador.startsWith('moedas') && (
          <p className="nota-do-checklist">Marque as moedas da fase depois de concluí-la.</p>
        ),
        rodape: etapa && <div className="vinculos-guia-publicado"><a href={caminhoDoCapitulo(etapa.identificador)}>Voltar ao capítulo</a></div>,
      };
    }),
  })).filter(({ grupos }) => grupos.length > 0);
}
function ImagemInstrutiva({ arquivo, descricao }: { arquivo: string; descricao: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const src = `${import.meta.env.BASE_URL}guias/cuphead/${arquivo}`;
  return <figure className="imagem-do-passo captura-do-passo">
    <button type="button" className="ampliar-captura-do-passo" aria-haspopup="dialog"
      aria-label={`Ampliar imagem. ${descricao}`} onClick={() => ref.current?.showModal()}>
      <img src={src} alt={descricao} loading="lazy" /><span><Icone nome="ampliar" /> Ampliar esquema</span>
    </button>
    <figcaption>{descricao} Ilustração Casa da Platina.</figcaption>
    <dialog ref={ref} className="confirmacao captura-ampliada-do-passo" aria-labelledby={id}>
      <h2 id={id}>Esquema de apoio</h2><img src={src} alt={descricao} />
      <form method="dialog"><button className="botao botao-secundario">Fechar imagem</button></form>
    </dialog>
  </figure>;
}
export function GuiaDoCuphead({ destino, origem, plataforma, aoEscolher, avisoDaEscolha, controle, desbloqueios, icones,
  dados, guia, ocultas }: {
  destino?: DestinoDoJogo; origem?: OrigemDaFicha; plataforma: PlataformaDoCuphead;
  aoEscolher: (plataforma: PlataformaDoCuphead) => void; avisoDaEscolha: boolean;
  controle: ControleDoProgresso; desbloqueios: ReadonlySet<string>; icones: ReadonlyMap<string, string>;
  dados: DadosDoCuphead; guia: Guia; ocultas: ReadonlySet<string>;
}) {
  const { estado, salvar, gravando, aviso, recarregar } = controle;
  const { capitulos, preparacao, descricoesDasImagens, fontes, videos } = dados;
  const progresso = estado.estado === 'pronto' ? estado.progresso : undefined;
  const consulta = progresso && criarConsultaDeSpoilers(guia.etapas, progresso);
  const alvo = destino?.secao === 'guia' ? destino.alvo : undefined;
  const parte = destino?.secao === 'checklists' ? 'checklist' : destino?.secao === 'roteiro' ? 'roteiro'
    : destino?.secao === 'guia' ? destino.parte : undefined;
  const secao = secoes.find((s) => s.parte === parte) ?? secoes[0];
  const etapaPedida = alvo?.startsWith('guia-etapa-') ? alvo.slice('guia-etapa-'.length)
    : destino?.secao === 'roteiro' ? destino.etapa : undefined;
  const capitulo = capitulos.find(({ id }) => id === (etapaPedida ?? progresso?.etapa_atual)) ?? capitulos[0];
  const etapa = guia.etapas.find(({ identificador }) => identificador === capitulo.id)!;
  const idDoCapitulo = `guia-etapa-${capitulo.id}`;
  const foco = alvo ?? (secao.parte === 'roteiro' ? idDoCapitulo : parte ? idDaSecao(secao.parte) : tituloDoGuia);
  const marcadas = new Set([...progresso?.conquistas_concluidas ?? [], ...desbloqueios]);
  useEffect(() => {
    if (focoEmSeletorDoGuia()) return;
    focarNoGuia(document.getElementById(foco) ? foco : idDaSecao(secao.parte));
  }, [foco, secao.parte, plataforma]);
  const caminho = (parte: ParteDoGuia, alvo?: string) => caminhoDaFicha(jogoDoCuphead, { secao: 'guia', parte, alvo }, origem);
  const caminhoDoCapitulo = (id: string) => caminho('roteiro', `guia-etapa-${id}`);
  const etapaSalva = progresso?.etapa_atual;
  const lista = (id: string) => guia.listas.find(({ identificador }) => identificador === id)!;
  function links(ids: string[]) {
    return ids.length > 0 && <ul className="vinculos-guia-publicado" aria-label="Checklists relacionados">
      {ids.map((id) => <li key={id}><a href={caminho('checklist', `guia-lista-${id}`)}>{lista(id).titulo}</a></li>)}
    </ul>;
  }
  const iconeDaMeta = (meta: Conquista) => <IconeDaConquista arquivo={icones.get(meta.identificador) ?? null} idAplicativo={idSteamDoCuphead} />;
  const indice = capitulos.indexOf(capitulo);
  const listasDoCapitulo = guia.listas.filter(({ identificador }) => etapa.listas.includes(identificador));
  return <EstruturaDoGuia idTitulo={tituloDoGuia}
    plataformas={<SeletorDePlataformaDoGuia nome="plataforma-guia-cuphead" opcoes={opcoes} selecionada={plataforma} aoEscolher={aoEscolher} />}
    progresso={{ plataforma, conquistas: guia.conquistas, concluidas: progresso && marcadas, idDaPlatina: idDaPlatinaDoCuphead }}
    indice={<IndiceDoGuia idTitulo="indice-guia-cuphead" entradas={secoes.map((s) => ({ titulo: s.titulo,
      destino: caminho(s.parte), alvo: idDaSecao(s.parte), ativa: s === secao }))} />}>
    {avisoDaEscolha && <p role="alert">Não foi possível guardar a plataforma escolhida.</p>}
    {estado.estado === 'carregando' && <p role="status">Carregando progresso local…</p>}
    {estado.estado === 'erro' && <div className="aviso aviso-erro" role="alert"><p>{estado.mensagem}</p>
      <button className="botao botao-secundario" onClick={recarregar}>Tentar novamente</button></div>}
    {aviso?.origem === 'roteiro' && <p role="alert">{aviso.mensagem}</p>}
    <SecaoDaEstruturaDoGuia id={idDaSecao(secao.parte)} titulo={secao.titulo} icone={secao.icone}
      apresentacao={secao.parte === 'jogo-base' || secao.parte === 'expansoes' ? undefined : secao.parte}>
      {secao.parte === 'preparacao' && <PreparacaoDoGuia aviso={preparacao.aviso} plataforma={plataforma}
        conquistas={guia.conquistas} idDaPlatina={idDaPlatinaDoCuphead}
        decisoes={[
          { titulo: 'Dificuldade dos chefes', paragrafos: [
            <>Escolha <strong>Regular</strong> para receber os contratos. Expert fica disponível depois do final.</>,
          ] },
          { titulo: 'Salvamento e moedas', paragrafos: ['Use o mesmo arquivo. As moedas só ficam guardadas depois de concluir a fase.'] },
        ]}
        plano={[
          { titulo: 'Campanha no Regular', paragrafos: ['Passe pelo tutorial e reúna os contratos dos chefes.'] },
          { titulo: 'Complete o jogo base', paragrafos: ['Volte pelas moedas e notas P. Depois enfrente os chefes no Expert.'] },
          { titulo: dlcDoCuphead, paragrafos: ['Conclua os objetivos da expansão para fechar o 100%.'] },
        ]}
        detalhesDoPlano={preparacao.orientacoes.filter(({ titulo }) => titulo !== 'Checklist e acompanhamento')}
        acompanhamento={[
          { titulo: 'Edição e lista', paragrafos: [`${edicoesDoCuphead[plataforma]}. ${preparacao.metas[plataforma]}`, preparacao.localizacao] },
          ...preparacao.orientacoes.filter(({ titulo }) => titulo === 'Checklist e acompanhamento'),
        ]}
        roteiro={caminhoDoCapitulo(capitulos[0].id)} retomada={etapaSalva ? caminhoDoCapitulo(etapaSalva) : undefined} />}
      {secao.parte === 'roteiro' && <>
        <p>{dados.introducaoDoRoteiro}</p>
        <NavegacaoDosCapitulos capitulo={capitulo.id} caminho={caminhoDoCapitulo}>
          {capitulos.map(({ id, titulo }) => <option value={id} key={id}>{titulo}</option>)}
        </NavegacaoDosCapitulos>
        <CapituloDoRoteiro key={capitulo.id} id={idDoCapitulo} titulo={capitulo.titulo} local={capitulo.local}
          salvo={etapaSalva === capitulo.id} gravando={gravando}
          retomada={etapaSalva && etapaSalva !== capitulo.id ? caminhoDoCapitulo(etapaSalva) : undefined}
          aoSalvar={progresso && (() => salvar({ tipo: 'etapa_atual', identificador: capitulo.id }, 'roteiro'))}>
          <AvisoDoGuia titulo="Antes de avançar">{capitulo.alerta}</AvisoDoGuia>
          <ol className="passos-do-capitulo">{capitulo.passos.map((p) => {
            const video = videos[p.titulo] ?? p.video;
            return <PassoDoGuia key={p.titulo} titulo={p.titulo} onde={p.onde} antes={p.antes} como={p.como} conferir={p.conferir}
              midia={p.imagem && <ImagemInstrutiva arquivo={p.imagem} descricao={descricoesDasImagens[p.imagem]} />}
              video={video && <VideoDoPasso {...video} resumo="O vídeo pode antecipar áreas posteriores se continuar depois do trecho." />} />;
          })}</ol>
          <div className="fecho-do-capitulo">
            <GrupoRecolhivelDoCapitulo key={etapa.identificador} classe="conquistas-do-capitulo"
              titulo={plataforma === 'playstation' ? 'Troféus deste capítulo' : 'Conquistas deste capítulo'} quantidade={etapa.conquistas.length}>
              <ul className="cartoes-das-metas" aria-label="Objetivos deste capítulo">
                {guia.conquistas.filter(({ identificador }) => etapa.conquistas.includes(identificador)).map((meta) => <li key={meta.identificador}>
                  <CartaoDeConquistaDoPasso href={caminho(meta.dlc ? 'expansoes' : 'jogo-base', `guia-conquista-${meta.identificador}`)}
                    titulo={meta.titulo} descricao={meta.texto} concluida={marcadas.has(meta.identificador)} icone={iconeDaMeta(meta)} />
                </li>)}
              </ul>
            </GrupoRecolhivelDoCapitulo>
            <ColecionaveisDoCapitulo listas={listasDoCapitulo.filter(({ identificador }) => identificador.startsWith('moedas'))}
              destino={(l, item) => caminho('checklist', item ? `guia-item-${item.identificador}` : `guia-lista-${l.identificador}`)} />
          </div>
          <ContinuarRoteiro anterior={capitulos[indice - 1]} seguinte={capitulos[indice + 1]} caminho={caminhoDoCapitulo} />
        </CapituloDoRoteiro>
      </>}
      {(secao.parte === 'jogo-base' || secao.parte === 'expansoes') && <ObjetivosDoGuia key={`${plataforma}-${secao.parte}`}
        objetivos={guia.conquistas.filter(({ dlc }) => secao.parte === 'jogo-base' ? !dlc : Boolean(dlc))}
        rotulo={plataforma === 'playstation' ? 'troféus' : 'conquistas'} concluidas={marcadas} sincronizadas={desbloqueios}
        alvo={alvo} icone={iconeDaMeta} controles={progresso && <SeletorDeSpoilers modo={progresso.modo_spoilers} gravando={gravando}
          aoAlterar={(modo) => void salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
        instrucoes={(meta) => {
          if (!ocultas.has(meta.identificador) || marcadas.has(meta.identificador)
            || alvo === `guia-conquista-${meta.identificador}`) return meta.texto;
          const etapa = guia.etapas.find(({ conquistas }) => conquistas.includes(meta.identificador));
          return etapa ? consulta?.({ revelar_na_etapa: etapa.identificador, texto: meta.texto }) ?? null : null;
        }}
        passos={({ identificador }) => {
          const titulos = passosDosObjetivos.get(identificador);
          return titulos ? capitulos.flatMap(({ passos }) => passos.filter(({ titulo }) => titulos.includes(titulo))) : [];
        }}
        detalhes={(meta) => {
          const etapa = guia.etapas.find(({ conquistas }) => conquistas.includes(meta.identificador));
          return <>{etapa && <a href={caminho('roteiro', `guia-etapa-${etapa.identificador}`)}>Ver no roteiro</a>}{links(meta.listas)}</>;
        }} />}
      {secao.parte === 'checklist' && <ChecklistDoGuia key={plataforma}
        grupos={gruposDoChecklist(guia, caminhoDoCapitulo)}
        idDoItem={(id) => `guia-item-${id}`} controles={{
          itens: new Set(progresso?.itens_concluidos), gravando: !progresso || gravando,
          aoSalvar: (alteracao) => salvar(alteracao, 'roteiro'),
        }} />}
      {secao.parte === 'fontes' && <FontesDoGuia notas={dados.notasDasFontes}
        validacao={{
          fontes: 'Listas de conquistas e troféus na Steam, no Xbox e no PlayStation.',
          jogo: 'Em andamento segundo o registro de 15/12/2026. A campanha completa e os desbloqueios nos consoles ainda precisam de conferência.',
        }}
        creditos={[
          'Capturas oficiais do StudioMDHR na Steam. Ícones oficiais consultados no Exophase.',
          'Esquemas da Casa da Platina. Os vídeos são creditados nos passos em que aparecem.',
        ]}
        referencias={Object.entries(fontes).map(([chave, endereco]) => ({
          ...(Object.hasOwn(apresentacaoDasFontesDoCuphead, chave) ? apresentacaoDasFontesDoCuphead[chave] : { titulo: chave }),
          endereco,
        }))} />}
    </SecaoDaEstruturaDoGuia>
  </EstruturaDoGuia>;
}
