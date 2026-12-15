import { useEffect, useId, useRef } from 'react';
import { CartaoDeConquistaDoPasso, IconeDaConquista } from './conquistas-steam';
import { ConsultaExterna } from './consulta-externa';
import { caminhoDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import {
  AvisoDoGuia, ColecionaveisDoCapitulo, EstruturaDoGuia, focarAoReabrirGuia, focarNoGuia, GrupoRecolhivelDoCapitulo, IndiceDoGuia, ObjetivosDoGuia,
  PassoDoGuia, ProgressoDaPlatinaNoGuia, SecaoDaEstruturaDoGuia, SeletorDePlataformaDoGuia, VideoDoPasso,
} from './estrutura-do-guia';
import { capitulosDoCuphead, dlcDoCuphead, edicoesDoCuphead, fontesDoCuphead, guiasDoCuphead,
  idDaPlatinaDoCuphead, idSteamDoCuphead, jogoDoCuphead, podeOcultarConquistaDoCuphead, type PlataformaDoCuphead } from './guia-do-cuphead';
import type { ParteDoGuia } from './guia-publicado';
import { Icone } from './inicio';
import type { Conquista } from './pacotes';
import { SituacaoDaPlatinaSteam } from './rastreamento-steam';
import { ListasDeVerificacao } from './roteiro-de-platina';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { criarConsultaDeSpoilers } from './spoilers';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';
import { videosDoCuphead } from './midias-do-cuphead';

const secoes = [
  { parte: 'preparacao', titulo: 'Antes de começar', icone: 'informacao' },
  { parte: 'roteiro', titulo: 'Roteiro', icone: 'lista' },
  { parte: 'jogo-base', titulo: 'Jogo base', icone: 'trofeu' },
  { parte: 'expansoes', titulo: dlcDoCuphead, icone: 'trofeu' },
  { parte: 'checklist', titulo: 'Checklist', icone: 'lista' },
  { parte: 'fontes', titulo: 'Fontes e validação', icone: 'livro' },
] as const;
const opcoes = [
  { valor: 'steam', rotulo: 'Steam', simbolo: 'steam' }, { valor: 'xbox', rotulo: 'Xbox', simbolo: 'xbox' },
  { valor: 'playstation', rotulo: 'PlayStation', simbolo: 'playstation' },
] as const;
const idDaSecao = (parte: ParteDoGuia) => `cuphead-${parte}`;
const tituloDoGuia = 'titulo-guia-cuphead';
const descricoesDasImagens: Record<string, string> = {
  'fundamentos.svg': 'Esquema: pular, pressionar pular de novo no objeto rosa para parry, encher cartas e escolher EX ou super.',
  'notas.svg': 'Esquema: Regular permite A; Expert permite S; P vale para Run & Gun sem matar. Notas e vitórias Expert têm registros separados.',
  'cemiterio.svg': 'Esquema da grade de nove túmulos. Todas as direções são relativas ao centro, inclusive a segunda e terceira pistas.',
};
function ImagemInstrutiva({ arquivo }: { arquivo: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const descricao = descricoesDasImagens[arquivo];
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
export function GuiaDoCuphead({ destino, origem, plataforma, aoEscolher, avisoDaEscolha, controle, desbloqueios, icones }: {
  destino?: DestinoDoJogo; origem?: OrigemDaFicha; plataforma: PlataformaDoCuphead;
  aoEscolher: (plataforma: PlataformaDoCuphead) => void; avisoDaEscolha: boolean;
  controle: ControleDoProgresso; desbloqueios: ReadonlySet<string>; icones: ReadonlyMap<string, string>;
}) {
  const { estado, salvar, gravando, aviso, recarregar } = controle;
  const guia = guiasDoCuphead[plataforma];
  const progresso = estado.estado === 'pronto' ? estado.progresso : undefined;
  const consulta = progresso && criarConsultaDeSpoilers(guia.etapas, progresso);
  const alvo = destino?.secao === 'guia' ? destino.alvo : undefined;
  const parte = destino?.secao === 'checklists' ? 'checklist' : destino?.secao === 'roteiro' ? 'roteiro'
    : destino?.secao === 'guia' ? destino.parte : undefined;
  const secao = secoes.find((s) => s.parte === parte) ?? secoes[0];
  const etapaPedida = alvo?.startsWith('guia-etapa-') ? alvo.slice('guia-etapa-'.length)
    : destino?.secao === 'roteiro' ? destino.etapa : undefined;
  const capitulo = capitulosDoCuphead.find(({ id }) => id === (etapaPedida ?? progresso?.etapa_atual)) ?? capitulosDoCuphead[0];
  const etapa = guia.etapas.find(({ identificador }) => identificador === capitulo.id)!;
  const idDoCapitulo = `guia-etapa-${capitulo.id}`;
  const foco = alvo ?? (secao.parte === 'roteiro' ? idDoCapitulo : parte ? idDaSecao(secao.parte) : tituloDoGuia);
  const marcadas = new Set([...progresso?.conquistas_concluidas ?? [], ...desbloqueios]);
  useEffect(() => {
    if (document.activeElement?.closest('.plataformas-guia-publicado')) return;
    focarNoGuia(document.getElementById(foco) ? foco : idDaSecao(secao.parte));
  }, [foco, secao.parte, plataforma]);
  const caminho = (parte: ParteDoGuia, alvo?: string) => caminhoDaFicha(jogoDoCuphead, { secao: 'guia', parte, alvo }, origem);
  const lista = (id: string) => guia.listas.find(({ identificador }) => identificador === id)!;
  function links(ids: string[]) {
    return ids.length > 0 && <ul className="vinculos-guia-publicado" aria-label="Checklists relacionados">
      {ids.map((id) => <li key={id}><a href={caminho('checklist', `guia-lista-${id}`)}>{lista(id).titulo}</a></li>)}
    </ul>;
  }
  const iconeDaMeta = (meta: Conquista) => <IconeDaConquista arquivo={icones.get(meta.identificador) ?? null} idAplicativo={idSteamDoCuphead} />;
  const indice = capitulosDoCuphead.indexOf(capitulo);
  const listasDoCapitulo = guia.listas.filter(({ identificador }) => etapa.listas.includes(identificador));
  return <EstruturaDoGuia idTitulo={tituloDoGuia}
    plataformas={<SeletorDePlataformaDoGuia nome="plataforma-guia-cuphead" opcoes={opcoes} selecionada={plataforma} aoEscolher={aoEscolher} />}
    progresso={progresso && <ProgressoDaPlatinaNoGuia key={plataforma}
      conquistas={guia.conquistas} concluidas={marcadas} idDaPlatina={idDaPlatinaDoCuphead} />}
    indice={<IndiceDoGuia idTitulo="indice-guia-cuphead" entradas={secoes.map((s) => ({ titulo: s.titulo,
      destino: caminho(s.parte), alvo: idDaSecao(s.parte), ativa: s === secao }))} />}>
    {avisoDaEscolha && <p role="alert">Não foi possível guardar a plataforma escolhida.</p>}
    {estado.estado === 'carregando' && <p role="status">Carregando progresso local…</p>}
    {estado.estado === 'erro' && <div className="aviso aviso-erro" role="alert"><p>{estado.mensagem}</p>
      <button className="botao botao-secundario" onClick={recarregar}>Tentar novamente</button></div>}
    {aviso?.origem === 'roteiro' && <p role="alert">{aviso.mensagem}</p>}
    <SecaoDaEstruturaDoGuia id={idDaSecao(secao.parte)} titulo={secao.titulo} icone={secao.icone}>
      {secao.parte === 'preparacao' && <>
        <AvisoDoGuia titulo="O roteiro contém spoilers">Os passos revelam chefes, os dois desfechos e o segredo do DLC. Abra os capítulos conforme chegar às áreas. Você pode ocultar as condições secretas nas listas de conquistas.</AvisoDoGuia>
        <ul className="avisos-de-preparacao">
          <li><h4>Seu objetivo e sua edição</h4><p>{edicoesDoCuphead[plataforma]}. {plataforma === 'playstation'
            ? 'A platina Grand Uproar exige os outros 28 troféus base. São 29 no base e 43 contando os 14 do DLC. A edição PS4 funciona no PS5; não é uma lista nativa nova de PS5.'
            : 'São 28 conquistas do jogo base e 14 de The Delicious Last Course: 42 no total. A expansão é necessária para o 100% da lista atual.'}</p>
            <p>O roteiro explica as ações em português e mantém nomes ingleses de fases, equipamentos e conquistas para ajudar a reconhecê-los nas listas. A tradução dos nomes pode variar por plataforma.</p></li>
          <li><h4>Uma campanha Regular, repetições e Expert</h4><p>Comece no Regular. Simple serve para treinar, mas não entrega os contratos necessários para avançar até o final. Ao vencer o Diabo, Expert fica disponível em cada chefe do mesmo arquivo.</p>
            <p>Depois faça os 19 chefes base no Expert, uma nota S, A- ou melhor em todos e P nas seis Run & Gun. Uma nota S não é exigida em todos os chefes. O DLC pede A- nos seis chefes e S em um deles.</p></li>
          <li><h4>Não há perdível definitivo nem save manual</h4><p>As fases, notas, moedas e escolhas finais podem ser refeitas no mesmo save. O jogo salva automaticamente. Espere o ícone de salvamento sumir e use Sair para o título; não crie um arquivo novo para fazer o outro final.</p>
            <p>As moedas coletadas numa tentativa só ficam guardadas ao concluir a fase. Morrer ou abandonar exige pegá-las de novo nessa tentativa. Moedas já guardadas permanecem, mesmo depois das compras.</p></li>
          <li><h4>Equipamento e expectativa para iniciantes</h4><p>Use Smoke Bomb para o dash invulnerável e aprenda tiro, salto, parry e troca de arma no tutorial. EX gasta uma carta; Super Art equipada usa cinco. Recomeçar uma luta é parte do aprendizado e não consome moedas.</p>
            <p>Dificuldade editorial: 9/10. Reserve 25–50 h para os objetivos base; o DLC pode acrescentar 8–15 h. O tempo varia muito com experiência em jogos de ação. O pacote básico não exige comprar o DLC; sua Cálice e armas podem facilitar as repetições.</p></li>
          <li><h4>Checklist e acompanhamento</h4><p>Marque somente o que confirmou no resultado. Notas A, vitórias Expert, P e moedas têm listas próprias. Na Steam, os desbloqueios vêm do cliente Steam após Iniciar platina. Checklist não desbloqueia conquistas. As marcações de cada plataforma ficam separadas.</p></li>
        </ul>
        <a className="botao botao-secundario abrir-roteiro-da-preparacao" href={caminho('roteiro', 'guia-etapa-fundamentos')}>Começar pelo tutorial <Icone nome="avancar" /></a>
        {progresso?.etapa_atual && <a className="ligacao-inicio" href={caminho('roteiro', `guia-etapa-${progresso.etapa_atual}`)}>Retomar etapa salva</a>}
      </>}
      {secao.parte === 'roteiro' && <>
        <p>Regular → coleta e notas → pacifista → Expert → DLC. Você pode antecipar o capítulo 12 após o primeiro mausoléu se já tiver a expansão.</p>
        <form className="navegacao-capitulos" aria-label="Capítulos do roteiro" onSubmit={(e) => {
          e.preventDefault(); const id = new FormData(e.currentTarget).get('capitulo');
          const hash = caminho('roteiro', `guia-etapa-${id}`);
          if (hash === window.location.hash) focarNoGuia(`guia-etapa-${id}`); else window.location.hash = hash;
        }}>
          <label className="campo">Escolher capítulo<select key={capitulo.id} name="capitulo" defaultValue={capitulo.id}>
            {capitulosDoCuphead.map(({ id, titulo }) => <option value={id} key={id}>{titulo}</option>)}
          </select></label><button className="botao botao-secundario">Abrir capítulo</button>
        </form>
        <article className="leitura-do-capitulo" key={capitulo.id} aria-labelledby={idDoCapitulo}>
          <header className="topo-do-capitulo"><h4 id={idDoCapitulo} tabIndex={-1}>{capitulo.titulo}</h4>
            {progresso && (progresso.etapa_atual === capitulo.id ? <p className="etapa-atual">Etapa salva</p>
              : <button type="button" className="botao botao-secundario" disabled={gravando} onClick={async () => {
                if (await salvar({ tipo: 'etapa_atual', identificador: capitulo.id }, 'roteiro')) focarNoGuia(idDoCapitulo);
              }}>Salvar como etapa atual</button>)}
          </header><p>{capitulo.local}</p>
          <AvisoDoGuia titulo="Antes de avançar">{capitulo.alerta}</AvisoDoGuia>
          <ol className="passos-do-capitulo">{capitulo.passos.map((p) => <PassoDoGuia key={p.titulo}
            titulo={p.titulo} onde={p.onde} antes={p.antes} como={p.como} conferir={p.conferir}
            midia={p.imagem && <ImagemInstrutiva arquivo={p.imagem} />}
            video={(videosDoCuphead[p.titulo] ?? p.video) && <VideoDoPasso {...(videosDoCuphead[p.titulo] ?? p.video)!}
              resumo="O vídeo pode antecipar áreas posteriores se continuar depois do trecho." />} />)}</ol>
          <p><ConsultaExterna endereco={fontesDoCuphead.roteiro}>Consultar demonstrações e estratégias por fase · Neoseeker</ConsultaExterna></p>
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
          {links(etapa.listas.filter((id) => !id.startsWith('moedas')))}
          <nav className="continuar-capitulo" aria-label="Continuar o roteiro">
            {[capitulosDoCuphead[indice - 1], capitulosDoCuphead[indice + 1]].map((vizinho, lado) => vizinho &&
              <a key={vizinho.id} className={lado ? 'capitulo-seguinte' : 'capitulo-anterior'} href={caminho('roteiro', `guia-etapa-${vizinho.id}`)}>
                <span><small>{lado ? 'Próximo capítulo' : 'Capítulo anterior'}</small><strong>{vizinho.titulo}</strong></span><Icone nome="avancar" />
              </a>)}
          </nav>
        </article>
      </>}
      {(secao.parte === 'jogo-base' || secao.parte === 'expansoes') && <ObjetivosDoGuia key={`${plataforma}-${secao.parte}`}
        objetivos={guia.conquistas.filter(({ dlc }) => secao.parte === 'jogo-base' ? !dlc : Boolean(dlc))}
        rotulo={plataforma === 'playstation' ? 'troféus' : 'conquistas'} concluidas={marcadas} sincronizadas={desbloqueios}
        alvo={alvo} icone={iconeDaMeta} controles={progresso && <SeletorDeSpoilers modo={progresso.modo_spoilers} gravando={gravando}
          aoAlterar={(modo) => void salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
        descricao={(meta) => {
          if (!podeOcultarConquistaDoCuphead(meta.identificador) || marcadas.has(meta.identificador)
            || alvo === `guia-conquista-${meta.identificador}`) return meta.texto;
          const etapa = guia.etapas.find(({ conquistas }) => conquistas.includes(meta.identificador));
          return etapa ? consulta?.({ revelar_na_etapa: etapa.identificador, texto: meta.texto }) ?? null : null;
        }} detalhes={(meta) => {
          const etapa = guia.etapas.find(({ conquistas }) => conquistas.includes(meta.identificador));
          return <>{etapa && <a href={caminho('roteiro', `guia-etapa-${etapa.identificador}`)}>Ver no roteiro</a>}{links(meta.listas)}</>;
        }} />}
      {secao.parte === 'checklist' && <>
        <p>Progresso de {edicoesDoCuphead[plataforma]}. Só marque moedas depois de concluir a fase. Notas e vitórias Expert são confirmações diferentes.</p>
        <div className="capitulos-guia-publicado">{guia.listas.map((l) => <details key={l.identificador}>
          <summary id={`guia-lista-${l.identificador}`} tabIndex={0}>{l.titulo}</summary>
          <div className="conteudo-capitulo-publicado"><ListasDeVerificacao listas={[l]} idDoItem={(id) => `guia-item-${id}`} controles={{
            itens: new Set(progresso?.itens_concluidos), gravando: !progresso || gravando,
            aoSalvar: (a) => salvar(a, 'roteiro'), textoDoSpoiler: () => null,
          }} />
            <a href={caminho('roteiro', `guia-etapa-${guia.etapas.find(({ listas }) => listas.includes(l.identificador))!.identificador}`)}>Voltar ao capítulo</a>
          </div></details>)}</div>
      </>}
      {secao.parte === 'fontes' && <>
        <p>Texto original da Casa da Platina, revisado por referências em 6 de dezembro de 2026. As listas foram comparadas com Steam, Xbox e PlayStation. O tempo é uma faixa editorial para iniciantes.</p>
        <ul>{Object.entries(fontesDoCuphead).map(([nome, endereco]) => <li key={nome}><ConsultaExterna endereco={endereco}>{nome}</ConsultaExterna></li>)}</ul>
        <p>Ícones oficiais do jogo consultados no catálogo Exophase, carregados por referência; capturas oficiais StudioMDHR na Steam. Esquemas próprios identificados como ilustrações. Vídeos continuam nos canais de origem.</p>
        <p>A campanha completa e os desbloqueios reais em cada console ainda precisam de conferência em jogo. Os pontos individuais das moedas devem ser cruzados com a demonstração visual se houver dúvida de posição. Confira o índice dos guias no repositório para o alcance da validação desta edição.</p>
      </>}
    </SecaoDaEstruturaDoGuia>
    <footer className="rodape-guia-publicado">
      {plataforma === 'steam' && <SituacaoDaPlatinaSteam idAplicativo={idSteamDoCuphead} />}
      <a className="ligacao-inicio" href={caminho('checklist')} onClick={(e) => focarAoReabrirGuia(e, idDaSecao('checklist'))}>Abrir checklist</a>
    </footer>
  </EstruturaDoGuia>;
}
