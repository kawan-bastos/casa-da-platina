import type { DestinoDoJogo } from './destinos-do-inicio';
import { fonteDoGuia, guiaPublicado } from './guia-publicado';
import { ModoPlatina } from './modo-platina';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';

export function GuiaDoPiloto({ destino }: { destino?: DestinoDoJogo }) {
  const progresso = useProgressoDoJogo(guiaPublicado.jogo.identificador, true);
  return (
    <div className="conteudo-local-jogo-online">
      <ModoPlatina guia={guiaPublicado.guia} controle={progresso} destino={destino} tituloDaSecao="Guia de platina">
        <p>Primeira seção · Gwent · Remastered 5.02 para PC</p>
        <p>Guia independente da Casa da Platina. <a className="ligacao-inicio" href={fonteDoGuia}
          target="_blank" rel="noopener noreferrer">Notas da CD PROJEKT RED (abre em outra janela)</a></p>
      </ModoPlatina>
    </div>
  );
}
