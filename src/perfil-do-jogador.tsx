import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Icone } from './inicio';
import { caminhoDaSteam } from './integracao-steam';
import './perfil-do-jogador.css';

type Perfil = { nome: string; foto: string | null };

const chaveDoPerfil = 'casa-da-platina:perfil-do-jogador';
const perfilPadrao: Perfil = { nome: 'Jogador', foto: null };
const limiteDoNome = 40;
const formatosDaFoto = ['image/jpeg', 'image/png', 'image/webp'];

function lerPerfil(): Perfil {
  try {
    const dados = localStorage.getItem(chaveDoPerfil);
    if (!dados) return perfilPadrao;
    const perfil: Partial<Perfil> | null = JSON.parse(dados);
    const nome = typeof perfil?.nome === 'string' ? perfil.nome.trim().slice(0, limiteDoNome) : '';
    return { nome: nome || perfilPadrao.nome, foto: typeof perfil?.foto === 'string' ? perfil.foto : null };
  } catch {
    return perfilPadrao;
  }
}

async function prepararFoto(arquivo: File) {
  const imagem = await createImageBitmap(arquivo);
  try {
    const quadro = document.createElement('canvas');
    quadro.width = 192;
    quadro.height = 192;
    const contexto = quadro.getContext('2d');
    if (!contexto) throw new Error('Prévia da foto indisponível.');
    const lado = Math.min(imagem.width, imagem.height);
    contexto.drawImage(imagem, (imagem.width - lado) / 2, (imagem.height - lado) / 2,
      lado, lado, 0, 0, quadro.width, quadro.height);
    return quadro.toDataURL('image/png').split(',')[1];
  } finally {
    imagem.close();
  }
}

function AvatarDoJogador({ foto }: { foto: string | null }) {
  const [endereco, definirEndereco] = useState<string>();

  useEffect(() => {
    definirEndereco(undefined);
    if (!foto) return;
    let url: string;
    try {
      const bytes = Uint8Array.from(atob(foto), (caractere) => caractere.charCodeAt(0));
      url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
    } catch {
      return;
    }
    definirEndereco(url);
    return () => URL.revokeObjectURL(url);
  }, [foto]);

  return (
    <span className="avatar-do-jogador" aria-hidden="true">
      <Icone nome="jogador" />
      {endereco && <img key={endereco} src={endereco} alt="" onError={(evento) => { evento.currentTarget.hidden = true; }} />}
    </span>
  );
}

function EditorDoPerfil({ perfil, aoFechar, aoSalvar }: {
  perfil: Perfil;
  aoFechar: () => void;
  aoSalvar: (perfil: Perfil) => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const campoDaFoto = useRef<HTMLInputElement>(null);
  const titulo = useId();
  const ajudaDaFoto = useId();
  const [nome, definirNome] = useState(perfil.nome);
  const [foto, definirFoto] = useState(perfil.foto);
  const [preparando, definirPreparando] = useState(false);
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

  async function escolherFoto(evento: ChangeEvent<HTMLInputElement>) {
    const campo = evento.currentTarget;
    const arquivo = campo.files?.[0];
    campo.value = '';
    if (!arquivo) return;
    definirErro('');
    if (!formatosDaFoto.includes(arquivo.type) || arquivo.size > 10 * 1024 * 1024) {
      definirErro('Escolha uma foto JPG, PNG ou WebP de até 10 MB.');
      return;
    }

    definirPreparando(true);
    try {
      definirFoto(await prepararFoto(arquivo));
    } catch {
      definirErro('Não foi possível abrir a foto. Escolha outra imagem.');
    } finally {
      definirPreparando(false);
    }
  }

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (preparando) return;
    try {
      aoSalvar({ nome: nome.trim() || perfilPadrao.nome, foto });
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
      <header><h2 id={titulo}>Meu perfil</h2><p>Salvo neste computador.</p></header>
      <form onSubmit={salvar}>
        <label className="nome-do-perfil">Nome de exibição
          <input value={nome} maxLength={limiteDoNome} onChange={(evento) => definirNome(evento.currentTarget.value)} />
        </label>
        <div className="foto-do-perfil">
          <AvatarDoJogador foto={foto} />
          <div className="opcoes-da-foto">
            <strong>Foto de perfil</strong>
            <button className="botao botao-secundario escolher-foto-do-perfil" type="button" disabled={preparando}
              aria-describedby={ajudaDaFoto} onClick={() => campoDaFoto.current?.click()}>
              {foto ? 'Trocar foto' : 'Escolher foto'}
            </button>
            <input ref={campoDaFoto} type="file" hidden accept={formatosDaFoto.join(',')}
              onChange={(evento) => void escolherFoto(evento)} />
            <small id={ajudaDaFoto}>JPG, PNG ou WebP, até 10 MB.</small>
            {foto && <button className="remover-foto-do-perfil" type="button" disabled={preparando} onClick={() => definirFoto(null)}>Remover foto</button>}
          </div>
        </div>
        {preparando && <p role="status">Preparando foto…</p>}
        {erro && <p className="erro-do-perfil" role="alert">{erro}</p>}
        <div className="acoes-do-perfil">
          <button className="botao botao-secundario" type="button" onClick={fechar}>Cancelar</button>
          <button className="botao botao-principal" type="submit" disabled={preparando}>Salvar perfil</button>
        </div>
      </form>
      <a className="steam-no-perfil" href={caminhoDaSteam} onClick={fechar}>
        <Icone nome="steam" /> Integração Steam <Icone nome="avancar" />
      </a>
    </dialog>
  );
}

export function PerfilDoJogador() {
  const [perfil, definirPerfil] = useState(lerPerfil);
  const [editando, definirEditando] = useState(false);

  function salvarPerfil(atualizado: Perfil) {
    localStorage.setItem(chaveDoPerfil, JSON.stringify(atualizado));
    definirPerfil(atualizado);
  }

  return (
    <>
      <button className="perfil-inicio" type="button" aria-haspopup="dialog" onClick={() => definirEditando(true)}>
        <AvatarDoJogador foto={perfil.foto} />
        <span className="rotulo-do-perfil">
          <strong title={perfil.nome}>{perfil.nome}</strong>
          <small>Meu perfil</small>
        </span>
        <Icone nome="avancar" />
      </button>
      {editando && <EditorDoPerfil perfil={perfil} aoSalvar={salvarPerfil} aoFechar={() => definirEditando(false)} />}
    </>
  );
}
