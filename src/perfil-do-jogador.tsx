import { createContext, useContext, useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { caminhoDoMeuPerfil } from './destinos-do-inicio';
import { Icone } from './inicio';
import './perfil-do-jogador.css';

type Perfil = { nome: string; foto: string | null; fundo: string | null; destaques?: string[] };
type Destaque = { chave: string; titulo: string; rotulo: string };
type TipoDeImagem = 'foto' | 'fundo';

const chaveDoPerfil = 'casa-da-platina:perfil-do-jogador';
const perfilPadrao: Perfil = { nome: 'Jogador', foto: null, fundo: null };
const limiteDoNome = 40;
export const limiteDeDestaques = 3;
const formatosDeImagem = ['image/jpeg', 'image/png', 'image/webp'];
const ContextoDoPerfil = createContext<{ perfil: Perfil; salvarPerfil: (perfil: Perfil) => void } | null>(null);

function lerPerfil(): Perfil {
  try {
    const dados = localStorage.getItem(chaveDoPerfil);
    if (!dados) return perfilPadrao;
    const perfil: Partial<Perfil> | null = JSON.parse(dados);
    const nome = typeof perfil?.nome === 'string' ? perfil.nome.trim().slice(0, limiteDoNome) : '';
    const destaques = Array.isArray(perfil?.destaques)
      ? [...new Set(perfil.destaques.filter((chave) => typeof chave === 'string' && chave.length > 0))].slice(0, limiteDeDestaques)
      : undefined;
    return {
      nome: nome || perfilPadrao.nome,
      foto: typeof perfil?.foto === 'string' ? perfil.foto : null,
      fundo: typeof perfil?.fundo === 'string' ? perfil.fundo : null,
      destaques,
    };
  } catch {
    return perfilPadrao;
  }
}

async function prepararImagem(arquivo: File, tipo: TipoDeImagem) {
  const imagem = await createImageBitmap(arquivo);
  try {
    const quadro = document.createElement('canvas');
    const contexto = quadro.getContext('2d');
    if (!contexto) throw new Error('Prévia da imagem indisponível.');
    if (tipo === 'foto') {
      quadro.width = 192;
      quadro.height = 192;
      const lado = Math.min(imagem.width, imagem.height);
      contexto.drawImage(imagem, (imagem.width - lado) / 2, (imagem.height - lado) / 2,
        lado, lado, 0, 0, quadro.width, quadro.height);
      return quadro.toDataURL('image/png').split(',')[1];
    }

    const escala = Math.min(1, 1920 / imagem.width, 1080 / imagem.height);
    quadro.width = Math.max(1, Math.round(imagem.width * escala));
    quadro.height = Math.max(1, Math.round(imagem.height * escala));
    contexto.fillStyle = '#0e1a24';
    contexto.fillRect(0, 0, quadro.width, quadro.height);
    contexto.drawImage(imagem, 0, 0, quadro.width, quadro.height);
    return quadro.toDataURL('image/jpeg', 0.82).split(',')[1];
  } finally {
    imagem.close();
  }
}

export function ImagemDoPerfil({ dados, tipo, classe }: { dados: string | null; tipo: TipoDeImagem; classe?: string }) {
  const [endereco, definirEndereco] = useState<string>();

  useEffect(() => {
    definirEndereco(undefined);
    if (!dados) return;
    let url: string;
    try {
      const bytes = Uint8Array.from(atob(dados), (caractere) => caractere.charCodeAt(0));
      url = URL.createObjectURL(new Blob([bytes], { type: tipo === 'foto' ? 'image/png' : 'image/jpeg' }));
    } catch {
      return;
    }
    definirEndereco(url);
    return () => URL.revokeObjectURL(url);
  }, [dados, tipo]);

  return endereco ? <img key={endereco} className={classe} src={endereco} alt=""
    onError={(evento) => { evento.currentTarget.hidden = true; }} /> : null;
}

export function AvatarDoJogador({ foto }: { foto: string | null }) {
  return (
    <span className="avatar-do-jogador" aria-hidden="true">
      <Icone nome="jogador" />
      <ImagemDoPerfil dados={foto} tipo="foto" />
    </span>
  );
}

export function EditorDoPerfil({ opcoesDeDestaque, aoFechar }: {
  opcoesDeDestaque: readonly Destaque[];
  aoFechar: () => void;
}) {
  const { perfil, salvarPerfil } = usePerfilDoJogador();
  const dialogo = useRef<HTMLDialogElement>(null);
  const campoDaFoto = useRef<HTMLInputElement>(null);
  const campoDoFundo = useRef<HTMLInputElement>(null);
  const titulo = useId();
  const ajudaDaFoto = useId();
  const ajudaDoFundo = useId();
  const tituloDoFundo = useId();
  const [nome, definirNome] = useState(perfil.nome);
  const [foto, definirFoto] = useState(perfil.foto);
  const [fundo, definirFundo] = useState(perfil.fundo);
  const [destaques, definirDestaques] = useState(perfil.destaques);
  const destaquesAutomaticos = opcoesDeDestaque.slice(0, limiteDeDestaques).map(({ chave }) => chave);
  const selecionados = (destaques ?? destaquesAutomaticos).filter((chave) => opcoesDeDestaque.some((opcao) => opcao.chave === chave));
  const [preparando, definirPreparando] = useState<TipoDeImagem | null>(null);
  const [erro, definirErro] = useState('');

  useEffect(() => {
    const janela = dialogo.current;
    janela?.showModal();
    return () => { janela?.close(); };
  }, []);

  function fechar() {
    dialogo.current?.close();
    aoFechar();
  }

  async function escolherImagem(evento: ChangeEvent<HTMLInputElement>, tipo: TipoDeImagem) {
    const campo = evento.currentTarget;
    const arquivo = campo.files?.[0];
    campo.value = '';
    if (!arquivo) return;
    definirErro('');
    if (!formatosDeImagem.includes(arquivo.type) || arquivo.size > 10 * 1024 * 1024) {
      definirErro('Escolha uma imagem JPG, PNG ou WebP de até 10 MB.');
      return;
    }

    definirPreparando(tipo);
    try {
      const imagem = await prepararImagem(arquivo, tipo);
      if (tipo === 'foto') definirFoto(imagem);
      else definirFundo(imagem);
    } catch {
      definirErro(tipo === 'foto' ? 'Não foi possível abrir a foto.' : 'Não foi possível abrir a imagem de fundo.');
    } finally {
      definirPreparando(null);
    }
  }

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (preparando) return;
    try {
      salvarPerfil({ nome: nome.trim() || perfilPadrao.nome, foto, fundo, destaques });
    } catch {
      definirErro('Não foi possível salvar o perfil neste computador.');
      return;
    }
    fechar();
  }

  return (
    <dialog className="editor-do-perfil" ref={dialogo} aria-labelledby={titulo} onCancel={(evento) => {
      evento.preventDefault();
      fechar();
    }}>
      <header><h2 id={titulo}>Editar perfil</h2><p>Salvo neste computador.</p></header>
      <form onSubmit={salvar}>
        <label className="nome-do-perfil">Nome de exibição
          <input value={nome} maxLength={limiteDoNome} onChange={(evento) => definirNome(evento.currentTarget.value)} />
        </label>
        <div className="foto-do-perfil">
          <AvatarDoJogador foto={foto} />
          <div className="opcoes-da-imagem">
            <strong>Foto de perfil</strong>
            <button className="botao botao-secundario escolher-imagem-do-perfil" type="button" disabled={Boolean(preparando)}
              aria-describedby={ajudaDaFoto} onClick={() => campoDaFoto.current?.click()}>
              {foto ? 'Trocar foto' : 'Escolher foto'}
            </button>
            <input ref={campoDaFoto} type="file" hidden accept={formatosDeImagem.join(',')}
              onChange={(evento) => void escolherImagem(evento, 'foto')} />
            <small id={ajudaDaFoto}>JPG, PNG ou WebP, até 10 MB.</small>
            {foto && <button className="remover-imagem-do-perfil" type="button" disabled={Boolean(preparando)} onClick={() => definirFoto(null)}>Remover foto</button>}
          </div>
        </div>
        <section className="opcoes-da-imagem" aria-labelledby={tituloDoFundo}>
          <strong id={tituloDoFundo}>Imagem de fundo</strong>
          <div className="previa-do-fundo-do-perfil" aria-hidden="true">
            <ImagemDoPerfil dados={fundo} tipo="fundo" />
          </div>
          <div className="acoes-do-fundo-do-perfil">
            <button className="botao botao-secundario escolher-imagem-do-perfil" type="button" disabled={Boolean(preparando)}
              aria-describedby={ajudaDoFundo} onClick={() => campoDoFundo.current?.click()}>
              {fundo ? 'Trocar imagem de fundo' : 'Escolher imagem de fundo'}
            </button>
            {fundo && <button className="remover-imagem-do-perfil" type="button" disabled={Boolean(preparando)}
              onClick={() => definirFundo(null)}>Remover fundo</button>}
          </div>
          <input ref={campoDoFundo} type="file" hidden accept={formatosDeImagem.join(',')}
            onChange={(evento) => void escolherImagem(evento, 'fundo')} />
          <small id={ajudaDoFundo}>JPG, PNG ou WebP, até 10 MB.</small>
        </section>
        {opcoesDeDestaque.length > 0 && <fieldset className="editar-destaques-do-perfil">
          <legend>Platinas em destaque</legend>
          <p>Escolha até {limiteDeDestaques} destaques.</p>
          {opcoesDeDestaque.map(({ chave, titulo, rotulo }) => {
            const marcado = selecionados.includes(chave);
            return <label key={chave}>
              <input type="checkbox" checked={marcado} disabled={!marcado && selecionados.length >= limiteDeDestaques}
                onChange={({ currentTarget }) => definirDestaques(currentTarget.checked
                  ? [...selecionados, chave] : selecionados.filter((item) => item !== chave))} />
              <span>{titulo} <small>· {rotulo}</small></span>
            </label>;
          })}
          {destaques && <button className="botao botao-secundario" type="button"
            onClick={() => definirDestaques(undefined)}>Usar os mais recentes</button>}
        </fieldset>}
        {preparando && <p role="status">{preparando === 'foto' ? 'Preparando foto…' : 'Preparando imagem de fundo…'}</p>}
        {erro && <p className="erro-do-perfil" role="alert">{erro}</p>}
        <div className="acoes-do-perfil">
          <button className="botao botao-secundario" type="button" onClick={fechar}>Cancelar</button>
          <button className="botao botao-principal" type="submit" disabled={Boolean(preparando)}>Salvar perfil</button>
        </div>
      </form>
    </dialog>
  );
}

export function ProvedorDoPerfil({ children }: { children: ReactNode }) {
  const [perfil, definirPerfil] = useState(lerPerfil);

  function salvarPerfil(atualizado: Perfil) {
    localStorage.setItem(chaveDoPerfil, JSON.stringify(atualizado));
    definirPerfil(atualizado);
  }

  return <ContextoDoPerfil.Provider value={{ perfil, salvarPerfil }}>{children}</ContextoDoPerfil.Provider>;
}

export function usePerfilDoJogador() {
  const contexto = useContext(ContextoDoPerfil);
  if (!contexto) throw new Error('Perfil do jogador indisponível.');
  return contexto;
}

export function PerfilDoJogador({ ativo }: { ativo: boolean }) {
  const { perfil } = usePerfilDoJogador();
  return (
    <a className="perfil-inicio" href={caminhoDoMeuPerfil} aria-current={ativo ? 'page' : undefined}>
      <AvatarDoJogador foto={perfil.foto} />
      <span className="rotulo-do-perfil">
        <strong title={perfil.nome}>{perfil.nome}</strong>
        <small>Meu perfil</small>
      </span>
      <Icone nome="avancar" />
    </a>
  );
}
