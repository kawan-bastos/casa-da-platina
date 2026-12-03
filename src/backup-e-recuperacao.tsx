import { useEffect, useRef, useState } from 'react';
import {
  descartarPreviaBackup, existeCopiaDeRecuperacao, exportarBackup, prepararRestauracaoBackup,
  restaurarBackup, type OrigemDoBackup, type PreviaDaRestauracao,
  type ResumoDoBackup,
} from './backup';
import { Confirmacao } from './confirmacao';
import { mensagemDeErro } from './mensagem-de-erro';
import type { ReferenciaDePacote } from './pacotes';
import './backup-e-recuperacao.css';

type Acao = 'exportando' | 'conferindo' | 'restaurando';
type Aviso = { tipo: 'sucesso' | 'erro'; mensagem: string };

function ListaDePacotes({ pacotes }: { pacotes: ReferenciaDePacote[] }) {
  return (
    <ul>
      {pacotes.map((pacote) => (
        <li key={pacote.identificador}>
          <strong>{pacote.titulo}</strong> · versão {pacote.versao_pacote}
          <small>{pacote.identificador}</small>
        </li>
      ))}
    </ul>
  );
}

function ConteudoDoBackup({ resumo }: { resumo: ResumoDoBackup }) {
  return (
    <>
      <dl className="metadados totais-do-backup">
        <div><dt>Jogos com progresso</dt><dd>{resumo.jogos_com_progresso}</dd></div>
        <div><dt>Roteiros salvos</dt><dd>{resumo.roteiros}</dd></div>
        <div><dt>Marcações</dt><dd>{resumo.marcacoes}</dd></div>
        <div><dt>Atualização automática da Steam</dt><dd>{resumo.atualizacao_automatica_steam ? 'Ativada' : 'Desativada'}</dd></div>
      </dl>
      {resumo.pacotes_ausentes.length > 0 && (
        <div className="pacotes-do-backup">
          <h4>Pacotes ausentes</h4>
          <p>Instale os pacotes desta lista para usar os guias e mapas associados ao progresso recuperado.</p>
          <ListaDePacotes pacotes={resumo.pacotes_ausentes} />
        </div>
      )}
      {resumo.pacotes_com_outra_versao.length > 0 && (
        <div className="pacotes-do-backup">
          <h4>Pacotes instalados em outra versão</h4>
          <p>As versões registradas no backup estão abaixo. As marcações ficam ligadas aos identificadores dos itens.</p>
          <ListaDePacotes pacotes={resumo.pacotes_com_outra_versao} />
        </div>
      )}
      {resumo.jogos_sem_referencia_de_pacote.length > 0 && (
        <div className="pacotes-do-backup">
          <h4>Jogos sem referência de pacote</h4>
          <p>Procure um pacote pelo identificador do jogo. As marcações ficam salvas até a instalação.</p>
          <ul>{resumo.jogos_sem_referencia_de_pacote.map((jogo) => <li key={jogo}>{jogo}</li>)}</ul>
        </div>
      )}
    </>
  );
}

function liberarPrevia(codigo: number | null) {
  if (codigo !== null) void descartarPreviaBackup(codigo).catch(() => undefined);
}

export function BackupERecuperacao({ aoRestaurar }: { aoRestaurar: () => void }) {
  const [acao, definirAcao] = useState<Acao | null>(null);
  const [aviso, definirAviso] = useState<Aviso | null>(null);
  const [previa, definirPrevia] = useState<PreviaDaRestauracao | null>(null);
  const [restaurado, definirRestaurado] = useState<ResumoDoBackup | null>(null);
  const [confirmando, definirConfirmando] = useState(false);
  const [copiaDisponivel, definirCopiaDisponivel] = useState<boolean | null>(null);
  const codigoDaPrevia = useRef<number | null>(null);
  const paginaAberta = useRef(false);
  const tituloDaPrevia = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let vigente = true;
    paginaAberta.current = true;
    existeCopiaDeRecuperacao().then(
      (existe) => { if (vigente) definirCopiaDisponivel(existe); },
      () => { if (vigente) definirCopiaDisponivel(false); },
    );
    return () => {
      vigente = false;
      paginaAberta.current = false;
      liberarPrevia(codigoDaPrevia.current);
    };
  }, []);

  useEffect(() => {
    if (previa) tituloDaPrevia.current?.focus();
  }, [previa]);

  function cancelarPrevia() {
    liberarPrevia(codigoDaPrevia.current);
    codigoDaPrevia.current = null;
    definirPrevia(null);
    definirConfirmando(false);
  }

  async function exportar() {
    if (acao) return;
    definirAcao('exportando');
    definirAviso(null);
    try {
      const destino = await exportarBackup();
      if (destino) definirAviso({ tipo: 'sucesso', mensagem: `Backup salvo em ${destino}` });
    } catch (erro: unknown) {
      definirAviso({ tipo: 'erro', mensagem: mensagemDeErro(erro, 'Não foi possível exportar o backup.') });
    } finally {
      definirAcao(null);
    }
  }

  async function conferir(origem: OrigemDoBackup) {
    if (acao) return;
    cancelarPrevia();
    definirAcao('conferindo');
    definirAviso(null);
    definirRestaurado(null);
    try {
      const selecionado = await prepararRestauracaoBackup(origem);
      if (selecionado && !paginaAberta.current) {
        liberarPrevia(selecionado.codigo);
        return;
      }
      codigoDaPrevia.current = selecionado?.codigo ?? null;
      definirPrevia(selecionado);
    } catch (erro: unknown) {
      definirAviso({ tipo: 'erro', mensagem: mensagemDeErro(erro, 'Não foi possível conferir o backup.') });
    } finally {
      definirAcao(null);
    }
  }

  async function restaurar() {
    if (!previa || acao) return;
    definirAcao('restaurando');
    definirAviso(null);
    codigoDaPrevia.current = null;
    try {
      await restaurarBackup(previa.codigo);
      aoRestaurar();
      definirCopiaDisponivel(true);
      definirRestaurado(previa.resumo);
      definirAviso({ tipo: 'sucesso', mensagem: 'Progresso restaurado. O estado anterior está na cópia de recuperação.' });
    } catch (erro: unknown) {
      definirAviso({ tipo: 'erro', mensagem: mensagemDeErro(erro, 'Não foi possível restaurar o backup.') });
      void existeCopiaDeRecuperacao().then(definirCopiaDisponivel, () => undefined);
    } finally {
      definirConfirmando(false);
      definirPrevia(null);
      definirAcao(null);
    }
  }

  return (
    <div className="pagina-de-backup">
      {aviso && <p className={`aviso aviso-${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>{aviso.mensagem}</p>}
      <section className="painel painel-de-backup" aria-labelledby="titulo-arquivo-de-backup">
        <h3 id="titulo-arquivo-de-backup">Arquivo de backup</h3>
        <p>Salve suas marcações, etapas e preferências em um arquivo local. Guarde os arquivos dos pacotes separadamente para reinstalar guias e mapas.</p>
        <div className="acoes-de-backup">
          <button type="button" className="botao botao-principal" disabled={acao !== null} onClick={() => void exportar()}>
            {acao === 'exportando' ? 'Salvando backup…' : 'Exportar backup'}
          </button>
          <button type="button" className="botao botao-secundario" disabled={acao !== null} onClick={() => void conferir('arquivo')}>
            Abrir backup
          </button>
        </div>
      </section>
      {acao === 'conferindo' && <p className="estado-abertura" role="status">Aguardando a seleção ou a validação do backup…</p>}
      {previa && (
        <section className="painel painel-de-backup" aria-labelledby="titulo-previa-backup">
          <h3 id="titulo-previa-backup" ref={tituloDaPrevia} tabIndex={-1}>Prévia da restauração</h3>
          <p>{previa.nome_arquivo}</p>
          <ConteudoDoBackup resumo={previa.resumo} />
          <div className="acoes-de-backup">
            <button type="button" className="botao botao-principal" disabled={acao !== null} onClick={() => definirConfirmando(true)}>
              Restaurar estes dados
            </button>
            <button type="button" className="botao botao-secundario" disabled={acao !== null} onClick={cancelarPrevia}>
              Descartar prévia
            </button>
          </div>
        </section>
      )}
      {restaurado && (
        <section className="painel painel-de-backup" aria-labelledby="titulo-dados-restaurados">
          <h3 id="titulo-dados-restaurados">Dados restaurados</h3>
          <ConteudoDoBackup resumo={restaurado} />
        </section>
      )}
      <section className="painel painel-de-backup" aria-labelledby="titulo-copia-de-recuperacao">
        <h3 id="titulo-copia-de-recuperacao">Cópia de recuperação</h3>
        <p>{copiaDisponivel
          ? 'Use a cópia para recuperar o progresso e as preferências que estavam neste computador antes da restauração.'
          : 'O aplicativo cria uma cópia do seu progresso antes de aplicar uma restauração.'}</p>
        <div className="acoes-de-backup">
          <button type="button" className="botao botao-secundario" disabled={!copiaDisponivel || acao !== null}
            onClick={() => void conferir('copia_de_recuperacao')}>
            Abrir cópia de recuperação
          </button>
        </div>
      </section>
      {confirmando && previa && (
        <Confirmacao titulo="Substituir o progresso local?"
          descricao="Suas marcações de conquistas e checklists, as etapas atuais e as preferências serão substituídas pelos dados da prévia. O aplicativo guardará uma cópia de recuperação."
          textoAcao={acao === 'restaurando' ? 'Restaurando…' : 'Restaurar e substituir'} ocupado={acao === 'restaurando'}
          aoCancelar={() => definirConfirmando(false)} aoConfirmar={() => void restaurar()} />
      )}
    </div>
  );
}
