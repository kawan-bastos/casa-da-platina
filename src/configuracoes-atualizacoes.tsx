import { useEffect, useRef, useSyncExternalStore } from 'react';
import {
  acompanharAtualizacoes, adiarAtualizacao, baixarEInstalarAtualizacao, caminhoDasAtualizacoes,
  concluirPreviaDaAtualizacao, fecharNotasDaAtualizacao, fecharPreviaDaAtualizacao,
  iniciarVerificacaoDeAtualizacoes, lerEstadoDasAtualizacoes, verificarAtualizacoes,
} from './atualizacoes-do-aplicativo';
import { Confirmacao } from './confirmacao';
import { Icone } from './inicio';
import './configuracoes-atualizacoes.css';

const textos = {
  inicial: ['Atualizações do aplicativo', 'Você pode verificar se há uma nova versão.'],
  'sem-canal': ['Atualizações indisponíveis', 'O serviço de atualizações está indisponível nesta compilação.'],
  verificando: ['Verificando atualizações', 'Buscando uma nova versão da Casa da Platina.'],
  'em-dia': ['Você está em dia', 'A versão mais recente já está instalada.'],
  disponivel: ['Atualização disponível', 'O aplicativo fechará após o download e reabrirá ao concluir a instalação.'],
  download: ['Baixando atualização', 'Você pode continuar usando o aplicativo durante o download.'],
  instalacao: ['Instalando atualização', 'O aplicativo fechará e reabrirá assim que o instalador terminar.'],
  'falha-na-verificacao': ['Falha na verificação', ''],
  'falha-na-instalacao': ['Falha na atualização', ''],
};

const dataEHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const data = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' });
const hora = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short' });

function horarioDaVerificacao(instante: number) {
  return data.format(instante) === data.format(Date.now()) ? `Hoje, ${hora.format(instante)}` : dataEHora.format(instante);
}

export function AvisoDeAtualizacaoNaAbertura() {
  useEffect(iniciarVerificacaoDeAtualizacoes, []);
  const { avisoNaAbertura, situacao, versaoAdiada, versaoDaPrevia, notasDaAtualizacaoInstalada } =
    useSyncExternalStore(acompanharAtualizacoes, lerEstadoDasAtualizacoes);

  if (notasDaAtualizacaoInstalada) {
    return (
      <Confirmacao
        key="notas-da-versao"
        titulo="O que mudou"
        descricao={<>A Casa da Platina foi atualizada para a versão <strong>{notasDaAtualizacaoInstalada.versao}</strong>.</>}
        textoAcao="Continuar"
        textoCancelar={null}
        estiloAcao="principal"
        ocupado={false}
        aoCancelar={fecharNotasDaAtualizacao}
        aoConfirmar={fecharNotasDaAtualizacao}
      >
        <div className="texto-das-notas-da-atualizacao" role="region" aria-label="Notas da versão" tabIndex={0}>
          {notasDaAtualizacaoInstalada.texto}
        </div>
      </Confirmacao>
    );
  }

  const versaoDisponivel = avisoNaAbertura && situacao.etapa === 'disponivel' && situacao.versao !== versaoAdiada
    ? situacao.versao : undefined;
  const versao = versaoDaPrevia ?? versaoDisponivel;
  if (!versao) return null;

  return (
    <Confirmacao
      key="versao-disponivel"
      titulo={textos.disponivel[0]}
      descricao={<>A versão <strong>{versao}</strong> da Casa da Platina está disponível. {textos.disponivel[1]}</>}
      textoAcao="Baixar e instalar"
      textoCancelar="Agora não"
      estiloAcao="principal"
      ocupado={false}
      aoCancelar={versaoDaPrevia ? fecharPreviaDaAtualizacao : adiarAtualizacao}
      aoConfirmar={versaoDaPrevia ? concluirPreviaDaAtualizacao : () => {
        window.location.hash = caminhoDasAtualizacoes;
        void baixarEInstalarAtualizacao();
      }}
    />
  );
}

export function Atualizacoes() {
  const { situacao, ultimaVerificacao, versaoInstalada, versaoAdiada } =
    useSyncExternalStore(acompanharAtualizacoes, lerEstadoDasAtualizacoes);
  const painel = useRef<HTMLElement>(null);
  const verificar = useRef<HTMLButtonElement>(null);
  const { etapa } = situacao;
  const [titulo, descricao] = textos[etapa];
  const versaoNova = 'versao' in situacao ? situacao.versao : undefined;
  const adiada = etapa === 'disponivel' && versaoNova === versaoAdiada;
  const verificacaoIndisponivel = ['sem-canal', 'verificando', 'download', 'instalacao'].includes(etapa);
  const podeInstalar = etapa === 'disponivel' || etapa === 'falha-na-instalacao';

  return (
    <>
      <section className="painel-de-atualizacao" aria-labelledby="estado-da-atualizacao" ref={painel} tabIndex={-1}>
        <div className="cabecalho-da-atualizacao">
          <div className="icone-da-atualizacao"><Icone nome="atualizacoes" /></div>
          <div>
            <h3 id="estado-da-atualizacao">{titulo}</h3>
            {versaoInstalada && (
              <dl className="versoes-da-atualizacao">
                <div><dt>Versão instalada</dt><dd>{versaoInstalada}</dd></div>
                {versaoNova && <div><dt>Nova versão</dt><dd>{versaoNova}</dd></div>}
              </dl>
            )}
          </div>
        </div>
        <div role="status" aria-atomic="true">
          <span className="somente-leitor-de-tela">{titulo}. </span>
          <p>{'mensagem' in situacao ? situacao.mensagem : descricao}</p>
          {adiada && <p>Você pode voltar aqui para instalar a nova versão quando quiser.</p>}
        </div>
        {situacao.etapa === 'download' && (
          <div className="progresso-da-atualizacao">
            <progress aria-label="Progresso do download" value={situacao.percentual} max={100} />
            {situacao.percentual !== undefined && <span aria-hidden="true">{situacao.percentual}%</span>}
          </div>
        )}
        {(podeInstalar || etapa === 'falha-na-verificacao') && (
          <div className="acoes-da-atualizacao">
            {podeInstalar && (
              <button className="botao botao-principal" type="button" onClick={() => {
                painel.current?.focus({ preventScroll: true });
                void baixarEInstalarAtualizacao();
              }}>{etapa === 'disponivel' ? 'Baixar e instalar' : 'Tentar baixar novamente'}</button>
            )}
            {etapa === 'disponivel' && !adiada && (
              <button className="botao botao-secundario" type="button" onClick={() => {
                painel.current?.focus({ preventScroll: true });
                adiarAtualizacao();
              }}>Agora não</button>
            )}
            {etapa === 'falha-na-verificacao' && (
              <button className="botao botao-principal" type="button" onClick={() => {
                verificar.current?.focus();
                void verificarAtualizacoes();
              }}>Tentar verificar novamente</button>
            )}
          </div>
        )}
      </section>
      <div className="linha-da-verificacao">
        <dl>
          <dt>Última verificação</dt>
          <dd>{ultimaVerificacao
            ? <time dateTime={new Date(ultimaVerificacao).toISOString()}>{horarioDaVerificacao(ultimaVerificacao)}</time>
            : 'Ainda não realizada'}</dd>
        </dl>
        <button className="botao botao-secundario" type="button" ref={verificar}
          aria-disabled={verificacaoIndisponivel} onClick={() => void verificarAtualizacoes()}>
          Verificar atualizações
        </button>
      </div>
    </>
  );
}
