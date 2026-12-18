import { useCallback, useEffect, useRef, useState, type MouseEventHandler, type ReactNode } from 'react';
import type { OrigemDaFicha } from './destinos-do-inicio';
import { caminhoDoPiloto } from './guia-publicado';
import { Icone } from './inicio';
import type { DadosDoJogoOnline } from './jogos-do-catalogo';
import { lerDefinicoesConquistasSteam, lerErroSteam, type DefinicaoConquistaSteam } from './steam';
import './conquistas-steam.css';
import { urlDoIconeDaConquista } from './url-do-icone-da-conquista';

export type DefinicoesCarregadas = { jogo: DadosDoJogoOnline; dados: DefinicaoConquistaSteam[] };

const filtros = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'alcancadas', rotulo: 'Alcançadas' },
  { valor: 'pendentes', rotulo: 'Pendentes' },
] as const;
export type FiltroDeConquistas = (typeof filtros)[number]['valor'];

type EstadoDasDefinicoes =
  | { tipo: 'carregando'; jogo: DadosDoJogoOnline }
  | { tipo: 'erro'; jogo: DadosDoJogoOnline; mensagem: string }
  | ({ tipo: 'pronto' } & DefinicoesCarregadas);

export function chaveDaConquista(identificador: string) {
  const bytes = new TextEncoder().encode(identificador);
  return 'steam-' + Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function caminhoDasConquistasSteam({ conquista, origem }: { conquista?: DefinicaoConquistaSteam; origem?: OrigemDaFicha }) {
  const consulta = new URLSearchParams({ 'conquista-steam': conquista ? chaveDaConquista(conquista.identificador) : '' });
  if (origem) consulta.set('origem', origem);
  return `${caminhoDoPiloto}?${consulta}`;
}

export function useDefinicoesSteam() {
  const [estado, definirEstado] = useState<EstadoDasDefinicoes>();
  const emAndamento = useRef(false);

  const consultar = useCallback(async (jogo: DadosDoJogoOnline & { id_aplicativo_steam: number }) => {
    if (emAndamento.current) return;
    emAndamento.current = true;
    definirEstado({ tipo: 'carregando', jogo });
    try {
      const dados = await lerDefinicoesConquistasSteam(jogo.id_aplicativo_steam);
      definirEstado({ tipo: 'pronto', jogo, dados });
    } catch (erro: unknown) {
      const { codigo, mensagem, tentar_novamente_em_segundos: espera } = lerErroSteam(erro, 'Não foi possível carregar as conquistas da Steam.');
      const indisponivel = codigo === 'proxy_nao_configurado' || codigo === 'proxy_invalido';
      definirEstado({ tipo: 'erro', jogo, mensagem: indisponivel ? 'As conquistas Steam estão indisponíveis agora.'
        : espera ? `${mensagem} Aguarde ${espera} s para tentar novamente.` : mensagem });
    } finally {
      emAndamento.current = false;
    }
  }, []);

  return { estado, consultar };
}

export function BuscaDeConquistasDaFicha({ rotulo, valor, aoBuscar, placeholder = 'Buscar conquistas…' }: {
  rotulo: string; valor: string; aoBuscar: (valor: string) => void; placeholder?: string;
}) {
  return <div className="busca-conquistas-steam">
    <Icone nome="busca" />
    <input type="search" aria-label={rotulo} value={valor} maxLength={120} placeholder={placeholder}
      onChange={(evento) => aoBuscar(evento.currentTarget.value)} />
  </div>;
}

export function ControlesDeConquistasDaFicha({ filtro, aoFiltrar, podeFiltrar = true, spoilers }: {
  filtro: FiltroDeConquistas; aoFiltrar: (valor: FiltroDeConquistas) => void; podeFiltrar?: boolean;
  spoilers?: { ocultar: boolean; aoAlternar: (ocultar: boolean) => void };
}) {
  return <div className="controles-conquistas-steam">
    <div className="filtros-conquistas-steam" role="group" aria-label="Situação das conquistas">
      {filtros.map(({ valor, rotulo }) => <button type="button" key={valor} aria-pressed={filtro === valor}
        onClick={() => aoFiltrar(valor)} disabled={valor !== 'todas' && !podeFiltrar}>{rotulo}</button>)}
    </div>
    {spoilers && <label>
      <input type="checkbox" checked={spoilers.ocultar} onChange={(evento) => spoilers.aoAlternar(evento.currentTarget.checked)} />
      Sem spoilers
    </label>}
  </div>;
}

export function IconeDaConquista({ arquivo, idAplicativo = 0, publica = false, pendente = false }: {
  arquivo: string | null; idAplicativo?: number; publica?: boolean; pendente?: boolean;
}) {
  const [falhou, definirFalha] = useState(false);
  const url = publica ? arquivo : urlDoIconeDaConquista(arquivo, idAplicativo);
  useEffect(() => definirFalha(false), [url]);
  return (
    <span className={`icone-ficha-atalho icone-conquista-steam${pendente ? ' icone-conquista-pendente' : ''}`}>
      {url && !falhou ? (
        <img src={url}
          alt="" width={56} height={56} loading="lazy" decoding="async" referrerPolicy="no-referrer"
          onError={() => definirFalha(true)} />
      ) : <Icone nome="trofeu" />}
    </span>
  );
}

export function ListaDeConquistasDaFicha({ children }: { children: ReactNode }) {
  return <ul className="lista-conquistas-steam">{children}</ul>;
}

export function CartaoDeConquistaDoPasso({ href, titulo, descricao, icone, concluida, onClick }: {
  href: string; titulo: string; descricao: string; icone: ReactNode; concluida?: boolean; onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return <a className="cartao-conquista-do-passo" href={href} onClick={onClick}>
    {icone}<span><strong className={concluida ? 'objetivo-do-guia-concluido' : undefined}>{titulo}</strong>
      <span>{descricao}</span>{concluida && <small>Concluída</small>}</span>
  </a>;
}

export function CartaoDeConquistaDaFicha({ id, titulo, descricao, icone, alcancada, recolhivel, children }: {
  id: string; titulo: string; descricao?: string | null; icone: ReactNode;
  alcancada?: boolean;
  recolhivel?: { situacao?: string; metadados?: ReactNode }; children?: ReactNode;
}) {
  if (recolhivel) {
    return <li className="cartao-conquista-recolhivel">
      <details>
        <summary id={id} className="cabecalho-conquista-recolhivel">
          {icone}
          <strong>{titulo}</strong>
          <span className="informacoes-conquista-recolhivel">
            {recolhivel.metadados}
            {recolhivel.situacao && <small>{recolhivel.situacao}</small>}
            <Icone nome="chevron" />
          </span>
        </summary>
        {children}
      </details>
    </li>;
  }
  return (
    <li id={id} tabIndex={-1}>
      {icone}
      <div>
        <h4>{titulo}</h4>
        {descricao && <p>{descricao}</p>}
        {children}
      </div>
      {alcancada !== undefined && <small className={`estado-do-cartao-de-conquista${alcancada ? ' alcancada' : ''}`}>
        {alcancada ? <><span aria-hidden="true">✓</span> Alcançada</> : 'Pendente'}
      </small>}
    </li>
  );
}
