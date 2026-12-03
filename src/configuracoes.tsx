import { useEffect, type ReactNode, type RefObject } from 'react';
import { BackupERecuperacao } from './backup-e-recuperacao';
import { ConfiguracoesGerais } from './configuracoes-gerais';
import { caminhoDasConfiguracoes } from './destinos-do-inicio';
import { Icone } from './inicio';
import { caminhoDaSteam } from './integracao-steam';
import './configuracoes.css';

const categorias = [
  { identificador: 'geral', titulo: 'Geral', icone: 'configuracoes' },
  { identificador: 'aparencia', titulo: 'Aparência', icone: 'aparencia' },
  { identificador: 'desempenho', titulo: 'Desempenho', icone: 'desempenho' },
  { identificador: 'acessibilidade', titulo: 'Acessibilidade', icone: 'acessibilidade' },
  { identificador: 'atualizacoes', titulo: 'Atualizações', icone: 'atualizacoes' },
  { identificador: 'backup', titulo: 'Backup e recuperação', icone: 'recuperacao' },
  { identificador: 'armazenamento', titulo: 'Armazenamento', icone: 'armazenamento' },
] as const;

type Categoria = (typeof categorias)[number]['identificador'];

export function caminhoDaCategoria(categoria: Categoria) {
  return categoria === 'geral' ? caminhoDasConfiguracoes : `${caminhoDasConfiguracoes}?categoria=${categoria}`;
}

export function categoriaNoCaminho(caminho: string): Categoria | undefined {
  if (caminho === '#/backup') return 'backup';
  if (caminho === '#/armazenamento') return 'armazenamento';
  const [pagina, parametros] = caminho.split('?');
  if (pagina !== caminhoDasConfiguracoes) return;
  const categoria = new URLSearchParams(parametros).get('categoria');
  return categorias.find(({ identificador }) => identificador === categoria)?.identificador ?? 'geral';
}

const descricoesEmPreparacao = {
  aparencia: 'O tema escuro e o espaçamento padrão estão em uso. As opções de aparência estão em preparação.',
  desempenho: 'Os efeitos visuais estão com a configuração padrão.',
  acessibilidade: 'As opções de tamanho do texto e movimento da interface estão em preparação.',
};

export function Configuracoes({ categoria, titulo, armazenamento, aoRestaurar }: {
  categoria: Categoria;
  titulo: RefObject<HTMLHeadingElement | null>;
  armazenamento: ReactNode;
  aoRestaurar: () => void;
}) {
  const selecionada = categorias.find(({ identificador }) => identificador === categoria) ?? categorias[0];

  useEffect(() => {
    window.scrollTo(0, 0);
    titulo.current?.focus();
  }, [categoria, titulo]);

  return (
    <div className="pagina-de-configuracoes">
      <h1><Icone nome="configuracoes" /> Configurações</h1>
      <div className="corpo-das-configuracoes">
        <nav className="categorias-das-configuracoes" aria-label="Categorias de configurações">
          {categorias.map(({ identificador, titulo, icone }) => (
            <a key={identificador} href={caminhoDaCategoria(identificador)} aria-current={categoria === identificador ? 'page' : undefined}>
              <Icone nome={icone} />
              <span>{titulo}</span>
            </a>
          ))}
        </nav>
        <section className="categoria-das-configuracoes" aria-labelledby="titulo-da-categoria">
          <h2 id="titulo-da-categoria" ref={titulo} tabIndex={-1}>{selecionada.titulo}</h2>
          {categoria === 'backup' ? <BackupERecuperacao aoRestaurar={aoRestaurar} />
            : categoria === 'geral' ? <ConfiguracoesGerais />
            : categoria === 'armazenamento' ? armazenamento
            : categoria === 'atualizacoes' ? (
              <>
                <p>A atualização automática do aplicativo está em planejamento.</p>
                <a className="ligacao-inicio" href={caminhoDaSteam}>
                  Configurar atualizações de conquistas da Steam <Icone nome="avancar" />
                </a>
              </>
            )
            : <p>{descricoesEmPreparacao[categoria]}</p>}
        </section>
      </div>
    </div>
  );
}
