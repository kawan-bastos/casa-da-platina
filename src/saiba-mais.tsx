import { useEffect, useState, type MouseEvent, type RefObject } from 'react';
import { invoke, isTauri } from '@tauri-apps/api/core';
import { caminhoDoSobreMais } from './destinos-do-inicio';
import { Icone } from './inicio';
import './saiba-mais.css';

const enderecoDoRepositorio = 'https://github.com/kawan-bastos/casa-da-platina';

const secoes = [
  {
    identificador: 'de-jogador-para-jogador',
    titulo: 'De jogador para jogador',
    paragrafos: [
      'Se você já abriu um monte de abas para descobrir se uma conquista era perdível, sabe por que eu quis criar a Casa da Platina. Às vezes a dica está num vídeo, o mapa está em outro site e o guia que parecia certo foi escrito para outra versão do jogo. Quando você finalmente junta tudo, já gastou um bom tempo que podia estar jogando.',
      'Quero facilitar essa parte. Fiz a Casa da Platina para quem gosta de completar jogos e quer abrir o app, encontrar o jogo e saber o que fazer a seguir. É um projeto de jogador para jogador. Quero que ele seja útil pra você do mesmo jeito que eu gostaria que fosse pra mim.',
    ],
  },
  {
    identificador: 'como-funciona',
    titulo: 'Como funciona',
    paragrafos: [
      'Abra o catálogo online, escolha um jogo e veja o que está disponível para ele. Quando houver um guia publicado, você pode seguir o roteiro, marcar o que já fez e voltar à etapa em que parou. Seu progresso fica salvo no computador. Nos guias compatíveis, Iniciar platina acompanha os desbloqueios registrados pelo cliente Steam neste computador.',
      'Na hora de preparar um guia, eu consulto materiais diferentes, comparo as orientações e confiro a edição e a plataforma. A ideia é fazer esse trabalho de pesquisa por você e reunir o que importa em um roteiro próprio, em português, com os créditos e links de quem ajudou. Quando uma atualização mudar alguma etapa ou alguém apontar uma informação antiga, quero poder revisar o guia. O conteúdo vai chegar aos poucos, e a página de cada jogo mostra o estado do roteiro.',
    ],
  },
  {
    identificador: 'gratuito-e-independente',
    titulo: 'Gratuito e independente',
    paragrafos: [
      'A versão oficial da Casa da Platina é feita para que todo mundo tenha acesso gratuito aos mesmos guias, mapas e recursos. O código é aberto sob a GPLv3, para que qualquer pessoa possa estudar o projeto, contribuir ou criar uma versão própria.',
      'Se o projeto crescer a ponto de os serviços gratuitos deixarem de dar conta, pretendo abrir uma forma de apoio voluntário. A primeira prioridade de qualquer receita será pagar o que for necessário para manter o app funcionando. Eu ficaria feliz se, lá na frente, o projeto também pudesse me remunerar pelo trabalho. O motivo pelo qual comecei continua sendo ajudar quem gosta de platinar e manter a Casa da Platina viva. Quem apoiar e quem usar de graça terá acesso ao mesmo conteúdo.',
    ],
  },
  {
    identificador: 'quem-esta-fazendo',
    titulo: 'Quem está fazendo',
    paragrafos: [
      'Sou estudante de programação e curso Engenharia de Software. Hoje desenvolvo a Casa da Platina por conta própria e vou avançando no tempo que consigo dedicar ao projeto. Ainda tem muita coisa pra implementar, testar e melhorar.',
      'Uso inteligência artificial como apoio no design e na maior parte do desenvolvimento. Falo disso abertamente porque o app também faz parte do meu aprendizado. Conforme vou entendendo melhor as ferramentas e ouvindo quem usa o app, volto ao que fiz, corrijo problemas e vou deixando o projeto mais bem cuidado.',
    ],
  },
  {
    identificador: 'como-participar',
    titulo: 'Como participar',
    paragrafos: [
      'Se quiser ajudar, você pode avisar sobre um guia desatualizado, sugerir uma melhoria, testar uma versão, contribuir com código ou ajudar a escrever um roteiro. Também incentivo quem quiser criar um fork e adaptar o app para outro público ou jeito de jogar, seguindo a GPLv3 e as licenças dos materiais de terceiros.',
      'Por enquanto, o GitHub é onde dá para acompanhar o projeto e participar. Quero criar páginas oficiais no X (Twitter) e no Instagram mais adiante e colocar os links aqui quando estiverem disponíveis. Se a Casa da Platina te ajudar a achar aquele troféu que faltava, já valeu a pena fazer.',
    ],
  },
] as const;

function rolarAteSecao(identificador: string) {
  document.getElementById(`saiba-mais-${identificador}`)?.scrollIntoView({ block: 'start' });
}

export function SaibaMais({ secao, titulo }: {
  secao: string | null;
  titulo: RefObject<HTMLHeadingElement | null>;
}) {
  const destino = secoes.find(({ identificador }) => identificador === secao);
  const ativa = destino ?? secoes[0];
  const [erroAoAbrir, definirErroAoAbrir] = useState(false);

  useEffect(() => {
    if (destino) {
      rolarAteSecao(destino.identificador);
    } else {
      window.scrollTo(0, 0);
      titulo.current?.focus({ preventScroll: true });
    }
  }, [destino, titulo]);

  function abrirRepositorio(evento: MouseEvent<HTMLAnchorElement>) {
    if (!isTauri() || (evento.type === 'auxclick' && evento.button !== 1)) return;
    evento.preventDefault();
    definirErroAoAbrir(false);
    void invoke('abrir_repositorio_no_navegador').catch(() => definirErroAoAbrir(true));
  }

  return (
    <div className="pagina-saiba-mais">
      <h1 id="titulo-saiba-mais" ref={titulo} tabIndex={-1}><Icone nome="informacao" /> Saiba Mais</h1>
      <div className="leitura-saiba-mais">
        <aside className="lateral-saiba-mais">
          <nav aria-labelledby="titulo-indice-saiba-mais">
            <h2 id="titulo-indice-saiba-mais">Nesta página</h2>
            <ul>
              {secoes.map(({ identificador, titulo }) => (
                <li key={identificador}>
                  <a href={`${caminhoDoSobreMais}?secao=${identificador}`}
                    aria-current={ativa.identificador === identificador ? 'location' : undefined}
                    onClick={() => { if (destino?.identificador === identificador) rolarAteSecao(identificador); }}>
                    {titulo}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <section className="painel contribuicao-saiba-mais" aria-labelledby="titulo-contribuicao">
            <h2 id="titulo-contribuicao">Contribua no GitHub</h2>
            <p>Sugira uma melhoria, ajude com um guia ou crie um fork.</p>
            <a className="botao botao-secundario" href={enderecoDoRepositorio} target="_blank" rel="noopener noreferrer"
              aria-label="Ver no GitHub (abre no navegador)" onClick={abrirRepositorio} onAuxClick={abrirRepositorio}>
              Ver no GitHub <Icone nome="linkExterno" />
            </a>
            {erroAoAbrir && <p role="alert">Não foi possível abrir o navegador. Tente novamente.</p>}
          </section>
        </aside>
        <article className="artigo-saiba-mais" aria-labelledby="titulo-saiba-mais">
          {secoes.map(({ identificador, titulo, paragrafos }) => (
            <section key={identificador} aria-labelledby={`saiba-mais-${identificador}`}>
              <h2 id={`saiba-mais-${identificador}`}>{titulo}</h2>
              {paragrafos.map((paragrafo) => <p key={paragrafo}>{paragrafo}</p>)}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
