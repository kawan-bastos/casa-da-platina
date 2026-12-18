import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { normalizarTextoDeBusca } from './busca';
import { BuscaDeConquistasDaFicha, CartaoDeConquistaDaFicha, ControlesDeConquistasDaFicha, IconeDaConquista,
  ListaDeConquistasDaFicha, type FiltroDeConquistas } from './conquistas-steam';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { AbasDaFicha } from './estrutura-da-ficha';
import { Icone } from './inicio';
import './ficha-de-conquistas.css';

export type ConquistaNaFicha = {
  id: string;
  atalhos?: readonly string[];
  titulo: string;
  descricao?: string | null;
  expansao?: string | null;
  icone: string | null;
  oculta?: boolean;
  alcancada?: boolean;
};

type Propriedades = Pick<ComponentProps<typeof DestaqueDoJogo>, 'jogo' | 'tituloRef' | 'contexto' | 'imagens' | 'children'> & {
  abas: ComponentProps<typeof AbasDaFicha>['abas'];
  conquistas: readonly ConquistaNaFicha[];
  edicao?: string;
  trofeus?: boolean;
  alvo?: string;
  integracao?: ReactNode;
};

const jogoBase = 'Jogo base';
const todasAsListas = '';

export function FichaDeConquistas({ jogo, tituloRef, contexto, imagens, children, abas, conquistas, edicao,
  trofeus, alvo, integracao }: Propriedades) {
  const titulo = useId();
  const cabecalho = useRef<HTMLHeadingElement>(null);
  const [busca, definirBusca] = useState('');
  const [semSpoilers, definirSemSpoilers] = useState(true);
  const [filtro, definirFiltro] = useState<FiltroDeConquistas>('todas');
  const [listaEscolhida, escolherLista] = useState<string>();
  const grupos = new Map<string, ConquistaNaFicha[]>([[jogoBase, []]]);
  for (const conquista of conquistas) {
    const nome = conquista.expansao ?? jogoBase;
    const grupo = grupos.get(nome);
    if (grupo) grupo.push(conquista);
    else grupos.set(nome, [conquista]);
  }
  const nomesDosGrupos = [...grupos].flatMap(([nome, itens]) => itens.length ? [nome] : []);
  const conquistaEmFoco = alvo ? conquistas.find(({ id, atalhos }) => id === alvo || atalhos?.includes(alvo)) : undefined;
  const idEmFoco = conquistaEmFoco?.id;
  const lista = listaEscolhida === todasAsListas || (listaEscolhida && nomesDosGrupos.includes(listaEscolhida))
    ? listaEscolhida
    : conquistaEmFoco?.expansao ?? nomesDosGrupos[0];
  const escopo = lista === todasAsListas ? conquistas : grupos.get(lista ?? jogoBase) ?? [];
  const progressoDisponivel = escopo.length > 0 && escopo.every(({ alcancada }) => alcancada !== undefined);
  const alcancadas = escopo.filter(({ alcancada }) => alcancada).length;
  const filtroAplicado = progressoDisponivel ? filtro : 'todas';
  const termo = normalizarTextoDeBusca(busca);
  const rotulosDeOcultas = trofeus ? ['troféu oculto', 'troféus ocultos'] : ['conquista oculta', 'conquistas ocultas'];
  const gruposVisiveis = (lista === todasAsListas ? nomesDosGrupos : lista ? [lista] : []).flatMap((nome) => {
    const itens = grupos.get(nome) ?? [];
    const correspondentes = itens.filter(({ alcancada }) => filtroAplicado === 'todas' || alcancada === (filtroAplicado === 'alcancadas'));
    const ocultas = semSpoilers && !termo ? correspondentes.filter(({ oculta, id }) => oculta && id !== idEmFoco).length : 0;
    const visiveis = correspondentes.filter(({ id, oculta, titulo, descricao }) =>
      (!oculta || !semSpoilers || id === idEmFoco) && (!termo || normalizarTextoDeBusca(`${titulo} ${descricao ?? ''}`).includes(termo)));
    return visiveis.length || ocultas ? [{ nome, visiveis, ocultas }] : [];
  });
  useEffect(() => {
    const quadro = requestAnimationFrame(() => {
      const cartao = idEmFoco && document.getElementById(idEmFoco);
      if (cartao) cartao.focus();
      else cabecalho.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(quadro);
  }, [idEmFoco]);

  return <div className="ficha-de-conquistas">
    <DestaqueDoJogo jogo={jogo} tituloRef={tituloRef} contexto={contexto} imagens={imagens} classe="destaque-da-ficha-de-conquistas">
      {children}
    </DestaqueDoJogo>
    <AbasDaFicha abas={abas} selecionada="conquistas" />
    <section className="conquistas-da-ficha" aria-labelledby={titulo}>
      <header className="cabecalho-da-ficha-de-conquistas">
        <h2 id={titulo} ref={cabecalho} tabIndex={-1}>{trofeus ? 'Troféus' : 'Conquistas'}</h2>
        {edicao && <span>{edicao}</span>}
      </header>
      {conquistas.length > 0 && <div className="progresso-da-ficha-de-conquistas">
        {progressoDisponivel ? <>
          <div role="status">
            <span><strong>{alcancadas} de {escopo.length}</strong> {trofeus ? 'desbloqueados' : 'desbloqueadas'}</span>
            <strong>{Math.round(alcancadas * 100 / escopo.length)}%</strong>
          </div>
          <progress max={escopo.length} value={alcancadas} aria-label={`Progresso em ${lista || 'todas as listas'}`} />
        </> : <p role="status"><strong>{escopo.length} {trofeus ? 'troféus' : 'conquistas'}</strong> · Progresso indisponível</p>}
      </div>}
      {integracao}
      {conquistas.length > 0 ? <>
        <div className="busca-e-lista-da-ficha-de-conquistas">
          <BuscaDeConquistasDaFicha rotulo={trofeus ? 'Buscar troféus' : 'Buscar conquistas'} valor={busca} aoBuscar={definirBusca}
            placeholder={trofeus ? 'Buscar troféus…' : 'Buscar conquistas…'} />
          {nomesDosGrupos.length > 1 && <label className="seletor-da-ficha-de-conquistas">
            Lista
            <select value={lista} onChange={(evento) => escolherLista(evento.currentTarget.value)}>
              {nomesDosGrupos.map((nome) => <option key={nome} value={nome}>{nome}</option>)}
              <option value={todasAsListas}>Todas as listas</option>
            </select>
          </label>}
        </div>
        <ControlesDeConquistasDaFicha filtro={filtroAplicado} aoFiltrar={definirFiltro} podeFiltrar={progressoDisponivel}
          spoilers={conquistas.some(({ oculta }) => oculta) ? { ocultar: semSpoilers, aoAlternar: definirSemSpoilers } : undefined} />
        {gruposVisiveis.length ? <div className="grupos-da-ficha-de-conquistas">
          {gruposVisiveis.map(({ nome, visiveis, ocultas }) => <section key={nome}>
            <h3>{nome}</h3>
            <ListaDeConquistasDaFicha>
              {visiveis.map(({ id, titulo, descricao, icone, alcancada }) => <CartaoDeConquistaDaFicha key={id} id={id}
                titulo={titulo} descricao={descricao} alcancada={alcancada}
                icone={<IconeDaConquista key={icone} arquivo={icone} publica pendente={alcancada === false} />} />)}
              {ocultas > 0 && <li>
                <span className="icone-ficha-atalho"><Icone nome="cadeado" /></span>
                <h4>{ocultas} {rotulosDeOcultas[ocultas === 1 ? 0 : 1]}</h4>
              </li>}
            </ListaDeConquistasDaFicha>
          </section>)}
        </div> : <p className="estado-da-ficha-de-conquistas" role="status">
          {trofeus ? 'Nenhum troféu encontrado.' : 'Nenhuma conquista encontrada.'}
        </p>}
      </> : <p className="estado-da-ficha-de-conquistas" role="status">
        {trofeus ? 'Lista de troféus indisponível para esta edição.' : 'Lista de conquistas indisponível para este jogo.'}
      </p>}
    </section>
  </div>;
}
