import { useEffect, useRef } from 'react';
import { ModoPlatina } from './modo-platina';
import { nomesDosConteudos, type Pacote, type TipoConteudo } from './pacotes';

type PropriedadesDosDetalhes = { pacote: Pacote; aoRemover: () => void; ocupado: boolean };

export function DetalhesDoJogo({ pacote, aoRemover, ocupado }: PropriedadesDosDetalhes) {
  const { manifesto, jogo, conteudos, guia } = pacote;
  const tipos = Object.keys(nomesDosConteudos) as TipoConteudo[];

  return (
    <>
      <p className="descricao-jogo">{jogo.descricao}</p>
      <ul className="plataformas" aria-label="Plataformas">
        {jogo.plataformas.map((plataforma) => <li key={plataforma}>{plataforma.trim()}</li>)}
      </ul>

      {guia && <ModoPlatina key={jogo.identificador} identificadorJogo={jogo.identificador} guia={guia} />}

      <div className="detalhes-jogo">
        {(!guia || conteudos.length > 0) && (
          <section className="painel" aria-labelledby="titulo-conteudos">
            <h2 id="titulo-conteudos">{guia ? 'Notas e referências' : 'Conteúdo disponível'}</h2>
            {conteudos.length === 0 && <p>Este jogo não tem conteúdo adicional no pacote.</p>}
            {tipos.map((tipo) => {
              const itens = conteudos.filter((conteudo) => conteudo.tipo === tipo);
              if (itens.length === 0) return null;

              return (
                <section className="grupo-conteudos" key={tipo}>
                  <h3>{nomesDosConteudos[tipo]}</h3>
                  <ul className="lista-conteudos">
                    {itens.map((item) => (
                      <li key={item.identificador}>
                        <h4>{item.titulo}</h4>
                        <p>{item.texto}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </section>
        )}

        <section className="painel" aria-labelledby="titulo-pacote">
          <h2 id="titulo-pacote">Pacote instalado</h2>
          <dl className="metadados">
            <div>
              <dt>Versão</dt>
              <dd>{manifesto.versao_pacote}</dd>
            </div>
            <div>
              <dt>Fonte</dt>
              <dd>
                {manifesto.fonte.nome}
                {manifesto.fonte.endereco && <small>{manifesto.fonte.endereco}</small>}
              </dd>
            </div>
            <div>
              <dt>Autoria</dt>
              <dd>{manifesto.fonte.autoria}</dd>
            </div>
            <div>
              <dt>Licença</dt>
              <dd>
                {manifesto.licenca.identificador}
                {manifesto.licenca.endereco && <small>{manifesto.licenca.endereco}</small>}
              </dd>
            </div>
          </dl>
          <button className="botao botao-remocao" type="button" disabled={ocupado} onClick={aoRemover}>
            Remover pacote
          </button>
        </section>
      </div>
    </>
  );
}

type PropriedadesDaConfirmacao = {
  tituloDoJogo: string;
  aoCancelar: () => void;
  aoConfirmar: () => void;
  removendo: boolean;
};

export function ConfirmacaoDeRemocao({ tituloDoJogo, aoCancelar, aoConfirmar, removendo }: PropriedadesDaConfirmacao) {
  const referencia = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = referencia.current;
    dialogo?.showModal();
    return () => { dialogo?.close(); };
  }, []);

  return (
    <dialog
      ref={referencia}
      className="confirmacao"
      aria-labelledby="titulo-confirmacao"
      aria-describedby="descricao-confirmacao"
      onCancel={(evento) => {
        evento.preventDefault();
        if (!removendo) aoCancelar();
      }}
    >
      <h2 id="titulo-confirmacao">Remover pacote?</h2>
      <p id="descricao-confirmacao"><strong>{tituloDoJogo}</strong> será removido do catálogo deste computador.</p>
      <div className="acoes-confirmacao">
        <button className="botao botao-secundario" type="button" autoFocus disabled={removendo} onClick={aoCancelar}>
          Cancelar
        </button>
        <button className="botao botao-perigo" type="button" disabled={removendo} onClick={aoConfirmar}>
          {removendo ? 'Removendo…' : 'Remover pacote'}
        </button>
      </div>
    </dialog>
  );
}
