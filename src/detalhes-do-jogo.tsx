import { useMemo } from 'react';
import { Confirmacao } from './confirmacao';
import type { DestinoDoJogo } from './destinos-do-inicio';
import { MapasDoJogo } from './mapas-do-jogo';
import { ModoPlatina } from './modo-platina';
import { nomesDosConteudos, type Pacote, type TipoConteudo } from './pacotes';
import { useRastreamentoSteam } from './rastreamento-steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { conquistasDoGuiaDesbloqueadas } from './vinculos-com-a-steam';

type PropriedadesDosDetalhes = {
  pacote: Pacote;
  aoAtualizar: () => void;
  aoRemover: () => void;
  ocupado: boolean;
  atualizando: boolean;
  destino?: DestinoDoJogo;
};

export function DetalhesDoJogo({ pacote, aoAtualizar, aoRemover, ocupado, atualizando, destino }: PropriedadesDosDetalhes) {
  const { manifesto, jogo, conteudos, guia, mapas } = pacote;
  const tipos = Object.keys(nomesDosConteudos) as TipoConteudo[];
  const progresso = useProgressoDoJogo(jogo.identificador, Boolean(guia));
  const desbloqueios = useRastreamentoSteam().estado?.desbloqueios;
  const conquistasSteam = useMemo(() => conquistasDoGuiaDesbloqueadas(guia, jogo.id_aplicativo_steam, desbloqueios),
    [guia, jogo.id_aplicativo_steam, desbloqueios]);

  return (
    <>
      <p className="descricao-jogo">{jogo.descricao}</p>
      <ul className="plataformas" aria-label="Plataformas">
        {jogo.plataformas.map((plataforma) => <li key={plataforma}>{plataforma.trim()}</li>)}
      </ul>

      <MapasDoJogo pacote={manifesto.identificador} mapas={mapas} guia={guia} controle={progresso}
        conquistasSteam={conquistasSteam} abrirAoEntrar={destino?.secao === 'mapa'} />
      {guia && <ModoPlatina guia={guia} controle={progresso} conquistasSteam={conquistasSteam}
        destino={destino?.secao === 'mapa' ? undefined : destino} />}

      <div className="detalhes-jogo">
        {((!guia && !mapas) || conteudos.length > 0) && (
          <section className="painel" aria-labelledby="titulo-conteudos">
            <h2 id="titulo-conteudos">{guia || mapas ? 'Notas e referências' : 'Conteúdo disponível'}</h2>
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
          <div className="acoes-do-pacote">
            <button className="botao botao-secundario" type="button" disabled={ocupado} onClick={aoAtualizar}>
              {atualizando ? 'Atualizando pacote…' : 'Atualizar pacote'}
            </button>
            <button className="botao botao-remocao" type="button" disabled={ocupado} onClick={aoRemover}>
              Remover pacote
            </button>
          </div>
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
  return (
    <Confirmacao
      titulo="Remover pacote?"
      descricao={<>
        Os guias, mapas e demais conteúdos de <strong>{tituloDoJogo}</strong> serão removidos deste computador.
        Suas marcações, etapas e preferências ficam salvas. Para voltar a usar o conteúdo, selecione o arquivo em <strong>Instalar pacote</strong>.
      </>}
      textoAcao={removendo ? 'Removendo…' : 'Remover pacote'}
      ocupado={removendo}
      aoCancelar={aoCancelar}
      aoConfirmar={aoConfirmar}
    />
  );
}
