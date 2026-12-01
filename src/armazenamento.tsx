import { useEffect, useState } from 'react';
import { caminhoDosJogos } from './catalogo';
import { mensagemDeErro } from './mensagem-de-erro';
import { lerArmazenamentoDePacotes, type ArmazenamentoDePacotes, type ReferenciaDePacote } from './pacotes';
import './armazenamento.css';

export const caminhoDoArmazenamento = '#/armazenamento';

type Estado = { tipo: 'carregando' } | { tipo: 'erro'; mensagem: string }
  | { tipo: 'pronto'; armazenamento: ArmazenamentoDePacotes };

const formatoDeTamanho = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

function formatarTamanho(bytes: number) {
  if (bytes < 1024) return `${formatoDeTamanho.format(bytes)} B`;
  if (bytes < 1024 ** 2) return `${formatoDeTamanho.format(bytes / 1024)} KiB`;
  if (bytes < 1024 ** 3) return `${formatoDeTamanho.format(bytes / 1024 ** 2)} MiB`;
  return `${formatoDeTamanho.format(bytes / 1024 ** 3)} GiB`;
}

export function Armazenamento({ ocupado, aoRemover }: {
  ocupado: boolean;
  aoRemover: (pacote: ReferenciaDePacote) => void;
}) {
  const [estado, definirEstado] = useState<Estado>({ tipo: 'carregando' });
  const [tentativa, definirTentativa] = useState(0);

  useEffect(() => {
    let vigente = true;
    lerArmazenamentoDePacotes().then(
      (armazenamento) => { if (vigente) definirEstado({ tipo: 'pronto', armazenamento }); },
      (erro: unknown) => {
        if (vigente) definirEstado({ tipo: 'erro', mensagem: mensagemDeErro(erro, 'Não foi possível ler o armazenamento.') });
      },
    );
    return () => { vigente = false; };
  }, [tentativa]);

  if (estado.tipo === 'carregando') return <p className="estado-abertura" role="status">Medindo o armazenamento…</p>;
  if (estado.tipo === 'erro') return (
    <section className="estado-vazio">
      <h2>Armazenamento indisponível</h2>
      <p role="alert">{estado.mensagem}</p>
      <button type="button" className="botao botao-secundario" onClick={() => {
        definirEstado({ tipo: 'carregando' });
        definirTentativa((atual) => atual + 1);
      }}>Tentar novamente</button>
    </section>
  );

  const { pacotes, tamanho_catalogo_bytes: tamanhoCatalogo } = estado.armazenamento;
  const tamanhoDosPacotes = pacotes.reduce((total, pacote) => total + pacote.tamanho_bytes, 0);
  return (
    <section className="painel painel-de-armazenamento" aria-labelledby="titulo-pacotes-instalados">
      <h2 id="titulo-pacotes-instalados">Pacotes instalados</h2>
      <dl className="metadados totais-do-armazenamento">
        <div><dt>Conteúdo dos pacotes</dt><dd>{formatarTamanho(tamanhoDosPacotes)}</dd></div>
        <div><dt>Arquivo do catálogo no disco</dt><dd>{formatarTamanho(tamanhoCatalogo)}</dd></div>
      </dl>
      {pacotes.length === 0 ? <p>Nenhum pacote instalado. Selecione <strong>Instalar pacote</strong> para adicionar um arquivo.</p> : (
        <ul className="lista-de-pacotes-instalados">
          {pacotes.map((pacote) => (
            <li key={pacote.identificador}>
              <div>
                <a href={`${caminhoDosJogos}${pacote.identificador_jogo}`}>{pacote.titulo}</a>
                <small>Versão {pacote.versao_pacote}</small>
              </div>
              <span>{formatarTamanho(pacote.tamanho_bytes)}</span>
              <button type="button" className="botao botao-remocao" disabled={ocupado}
                aria-label={`Remover pacote de ${pacote.titulo}`} onClick={() => aoRemover(pacote)}>
                Remover pacote
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
