import type { Ref } from 'react';
import { caminhoDaFicha } from './destinos-do-inicio';
import { guiaPublicado } from './guia-publicado';
import { imagensIncluidasDoWitcher } from './imagens-do-witcher';
import type { Pacote } from './pacotes';

export function PaginaDosMapas({ titulo, pacotes }: { titulo: Ref<HTMLHeadingElement>; pacotes: readonly Pacote[] }) {
  return <>
    <header className="cabecalho-secao"><h1 ref={titulo} tabIndex={-1}>Mapas Interativos</h1>
      <p>Explore uma região, encontre atividades e registre seus pontos concluídos.</p>
    </header>
    <ul className="lista-jogos">
      <li><a className="cartao-jogo cartao-do-mapa-incluido" href={caminhoDaFicha(guiaPublicado.jogo, { secao: 'mapa' }, 'mapas')}>
        <img src={imagensIncluidasDoWitcher.destaque} alt="" />
        <h2>The Witcher 3: Wild Hunt</h2>
        <p className="descricao-cartao">Pomar Branco · terreno detalhado, ícones de locais, busca e progresso individual.</p>
        <p className="plataformas">Steam · Xbox · PlayStation</p>
        <p className="tipos-conteudo">Progresso local · terreno e ícones precisam de internet</p>
        <span className="ligacao-inicio">Abrir Pomar Branco</span>
      </a></li>
      {pacotes.filter(({ mapas }) => mapas?.length).map((pacote) => <li key={pacote.manifesto.identificador}>
        <a className="cartao-jogo" href={caminhoDaFicha(pacote.jogo, { secao: 'mapa' }, 'mapas')}>
          <h2>{pacote.jogo.titulo}</h2>
          <p>{pacote.mapas?.map(({ titulo }) => titulo).join(' · ')}</p>
          <p className="tipos-conteudo">Pacote instalado neste dispositivo</p>
        </a>
      </li>)}
    </ul>
  </>;
}
