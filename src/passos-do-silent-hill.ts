import { capitulosDoSilentHill } from './guia-do-silent-hill';

type Marca = [titulo: string, local: string, confira: string];

const marcas: Record<string, Marca[]> = {
  mirante: [
    ['Escolha a dificuldade da rota', 'Menu principal → Novo Jogo', 'Combate e enigmas estão no Leve.'],
    ['Volte pela estrada antes da trilha', 'Estrada atrás do mirante', 'A plataforma registra Não Tem Mais Volta.'],
    ['Pegue o mapa e encontre a trilha', 'Carro de James e saída da plataforma', 'O mapa fica disponível no inventário.'],
    ['Salve antes do cemitério', 'Poço na trilha', 'Há um arquivo manual antes da entrada da cidade.'],
  ],
  'vale-leste': [
    ['Entre na cidade e decida sobre o rádio', 'Rancho e primeira casa em Wiltse Road', 'Tábua e rádio no inventário. Na rota sem rádio, confira que ele está desligado.'],
    ['Recolha as peças da jukebox', 'Texan Cafe, Apartamentos Saul Street e Groovy Music', 'Moeda, botão, meia parte do disco e cola no inventário.'],
    ['Toque o disco', 'Jukebox do Neely’s Bar', 'C e 2 fazem a máquina tocar e liberam a chave.'],
    ['Encontre a chave no pátio', 'Depósito atrás de Neely’s Bar', 'A chave dos apartamentos Wood Side entra no inventário.'],
    ['Entre em Wood Side', 'Katz Street → entrada dos apartamentos', 'A porta abre com a chave do pátio e a conquista Belo e Aconchegante é registrada.'],
  ],
  'wood-side': [
    ['Pegue a lanterna e abra o corredor', 'Recepção, apartamento 202 e pátio do duto', 'A chave do corredor dá acesso aos apartamentos do segundo andar.'],
    ['Estoure os 11 balões a tiros', 'Pistola no 217, balões no 207', 'NADA de Festejar! aparece após o último balão.'],
    ['Abra o cofre do apartamento 206', 'Maçaneta no 108, passagem do 208 ao 206', 'A moeda do homem e a chave de aço saem do cofre.'],
    ['Busque as moedas da mulher e da cobra', 'Lavanderia e piscina do pátio', 'As três moedas ficam no inventário.'],
    ['Resolva o gabinete das moedas', 'Sala atrás da recepção', 'A gaveta entrega a chave do 201.'],
    ['Saia pela porta vermelha', 'Apartamento 201, mesa com o lenço', 'A porta vermelha leva a Blue Creek.'],
  ],
  'blue-creek': [
    ['Coloque o ponteiro das horas', 'Relógio do 212 e rádio suspenso do 307', 'O ponteiro no 9 libera a porta H.'],
    ['Pegue o ponteiro dos minutos e equilibre as aves', 'Banheiro e gangorra do 210', 'O ponteiro no 2 libera a porta M.'],
    ['Abra o cadeado das mariposas', 'Porta M, apartamento 202', 'O ponteiro no 3 completa 9:10:15 e libera a porta S.'],
    ['Confira o corpo e enfrente Pyramid Head', 'Escada antes da porta S', 'Passou aparece após o confronto.'],
  ],
  'vale-oeste': [
    ['Encontre Maria e examine a pizza', 'Rosewater Park e Pete’s Bowl-O-Rama', 'A pizza registra Sobras e conta como vislumbre.'],
    ['Veja o vestido e abra o cofre', 'Quartos 108 e 107 do Jack’s Inn', 'O cofre da recepção libera a chave do portão.'],
    ['Procure as interações opcionais', 'Sociedade Histórica e entrada da Mansão Baldwin', 'Faça as interações com Maria antes de continuar.'],
    ['Alcance Laura pelo cinema', 'Reverie Theater, fileira atrás de Eddie', 'Confira a poltrona antes de sair seguindo Laura.'],
    ['Salve antes de entrar no hospital', 'Entrada do Hospital Brookhaven', 'A chegada ao hospital registra Internado.'],
  ],
  brookhaven: [
    ['Abra a recepção e consiga a escopeta', 'Recepção, vestiário feminino e quarto C5', 'A escopeta entra no inventário. Volte ao C5 nos momentos indicados para favorecer Maria.'],
    ['Procure as pulseiras marcada e ensanguentada', 'Arquivo Médico e piscina', 'Duas pulseiras identificadas no inventário.'],
    ['Limpe as radiografias e abra o D1', 'Posto de Enfermagem, cozinha e visor de raios X', 'A combinação abre o D1 e libera a pulseira suja.'],
    ['Organize as pulseiras', 'Braço na diretoria e sala do cofre', 'As três fileiras formam 92, 45 e 71.'],
    ['Abra o cofre e confira a coleta do telhado', 'Diretoria → passarela do telhado → I3', 'Chave do telhado usada, vislumbre visto e papel da queda recolhido.'],
    ['Enfrente Flesh Lip', 'Sala do confronto após o telhado', 'De Causar Pesadelos confirma a ida ao Outro Mundo.'],
  ],
  'brookhaven-escuro': [
    ['Pegue a ficha e encontre a caixa', 'Cadeira de rodas e segundo andar', 'A ficha está no inventário e a caixa aparece na rota.'],
    ['Ache a chave do olho e o código esquerdo', 'Sala de Raio X e M3', 'Chave obtida e cadeado aberto com 1622 no Leve.'],
    ['Ligue o gerador do código direito', 'Lavanderia, L3, diretoria e I7', 'A máquina exibe 9659.'],
    ['Use os dois anéis', 'Caixa, subsolo e porta ao lado da caixa', 'A porta da escada abre.'],
    ['Pegue o bilhete antes da fuga', 'Primeiro patamar da escada', 'O bilhete está no inventário antes de descer.'],
  ],
  'vale-escuro': [
    ['Salve no motorhome', 'Saída do túnel, lado direito', 'Papel da mesa recolhido e arquivo manual gravado.'],
    ['Atenda o telefone', 'Telefone tocando perto de Martin Street', 'A carta do telefone entra no inventário.'],
    ['Procure a foto no carro', 'Katz Street, em frente ao Lucky Jade', 'A foto aparece no inventário.'],
    ['Examine o mapa de Neely’s Bar', 'Balcão do bar', 'O efeito de vislumbre aparece antes de seguir ao parque.'],
  ],
  'vale-retorno': [
    ['Pegue a chave sob a estátua', 'Rosewater Park', 'A chave da Sociedade Histórica entra no inventário.'],
    ['Revise a parede do quarto 106', 'Jack’s Inn, atrás da cama no 106', 'Tudo Parece em Ordem aparece ao interagir com a parede.'],
    ['Abra a Sociedade Histórica', 'Entrada na Nathan Avenue', 'A chave permite entrar na galeria.'],
  ],
  sociedade: [
    ['Quebre o mostruário antes da escada', 'Salão à esquerda da entrada', 'Foto recolhida. Em NG+, confira também o cálice no salão principal.'],
    ['Saia da sala dos insetos', 'Fundo da escadaria, teclado numérico', 'O teclado destrava com a permutação correta.'],
    ['Abra o alçapão', 'Fim do corredor subterrâneo', 'A queda termina no refeitório da prisão.'],
  ],
  prisao: [
    ['Leia o memorando e pegue os mapas', 'Refeitório e arsenal', 'Os mapas da prisão e o memorando ficam no inventário.'],
    ['Leve o primeiro peso à balança', 'Capela → balança do pátio', 'A balança indica a porta da Serpente.'],
    ['Sobrecarregue o circuito e destranque o arsenal', 'Sala de Testemunhas, corredor de E1 a E10', 'O peso médio está com você, o rifle saiu do armário e a balança liberou a porta do Boi.'],
    ['Recolha os pesos das outras alas', 'Chuveiros do Boi, direção após o Javali e porão da Pomba', 'Você retirou o peso pesado dos chuveiros, o leve da gaveta da direção e o menor do chão da cela F6.'],
    ['Equilibre a balança e escolha a corda', 'Pátio e patíbulo', 'A balança libera a alavanca. A escolha correta leva ao Labirinto.'],
  ],
  labirinto: [
    ['Passe por Abstract Daddy e encontre o cubo', 'Corredores inundados e cubo central', 'O primeiro alinhamento dá acesso à Área Podre.'],
    ['Monte o isqueiro e abra a gaiola', 'Área Podre, lado oeste da gaiola', 'A corda queima. Confira o laço atrás da parede antes de sair.'],
    ['Suba pela escada VI para a foto', 'Área Desolada, câmara octogonal', 'A foto aparece no inventário antes de avançar.'],
    ['Pegue a foto sob o cubo', 'Terceira visita ao cubo, símbolo riscado', 'Segunda foto recolhida. Depois alinhe os triângulos invertidos.'],
    ['Enfrente Eddie', 'Câmara frigorífica', 'Um Ser Humano aparece após a vitória.'],
  ],
  lago: [
    ['Pegue a foto no cais', 'Atrás dos degraus, à direita da construção', 'A foto está no inventário antes de entrar no barco.'],
    ['Aguarde dez minutos no lago', 'Barco no Lago Toluca', 'Castigo no Lago Toluca aparece sem você atracar.'],
    ['Atraque no Hotel Lakeview', 'Luz no horizonte e cais do hotel', 'A entrada no jardim registra Centelha de Esperança.'],
  ],
  hotel: [
    ['Confira o jardim e Achados e Perdidos', 'Fonte, recepção e Café Toluca', 'Mapa, chaves e o memorando exclusivo da campanha normal recolhidos.'],
    ['Arrume os livros da Sala de Leitura', 'Estante da Sala de Leitura', 'A estante abre a passagem secreta.'],
    ['Resolva o espelho do quarto 202', 'Quarto 202, espelho com fragmento faltando', 'O cômodo vizinho libera uma estatueta.'],
    ['Revele a senha da mala', 'Cômodo secreto atrás da estante', 'A mala entrega a chave do elevador de funcionários.'],
    ['Resolva a caixa das gemas', 'Área dos funcionários, gerência e sala de descanso', 'O cofre abre com 7414 e libera a fita e a chave do porão.'],
    ['Examine os pães e recupere seu equipamento', 'Cozinha, porão e Venus Tears Bar', 'É Pão aparece. As armas voltam ao inventário ao recuperar o equipamento.'],
    ['Toque a caixa de música e salve', 'Caixa de música no saguão, antes do quarto 312', 'A chave do corredor do terceiro andar está disponível.'],
  ],
  'hotel-escuro': [
    ['Pegue a foto na pia', 'Quarto 302, banheiro atrás do carrinho', 'Primeira foto do trecho no inventário.'],
    ['Examine o último vislumbre', 'Abaixo do 304 → sofá na Sala de Leitura', 'O efeito de vislumbre aparece. Se coletou os 26 nesta campanha, confira Ecos.'],
    ['Pegue o último memorando', 'Escrivaninha da gerência, via porão alagado', 'O memorando está no inventário. Confira o desbloqueio de Arquivista.'],
    ['Salve nas nove marcas vermelhas', 'Sala do save antes dos dois Pyramid Heads', 'O arquivo separado está gravado antes dos ovos e do corredor.'],
    ['Recolha a foto da passarela', 'Primeira parte da passarela metálica após o corredor', 'Confira as 26 fotos antes de enfrentar o último chefe.'],
  ],
  combate: [
    ['Conte portas trancadas e vidraças', 'Ruas e prédios durante a primeira campanha', 'Nunca se Sabe... e Estilhaços aparecem ao atingir os totais.'],
    ['Finalize os inimigos caídos', 'Combates corpo a corpo', 'Confira Implacável e Traumatismo.'],
    ['Some as mortes a tiros', 'Campanha de coleta, após pegar as armas', 'Nada de Mais aparece após 75 mortes a tiros.'],
  ],
  armas: [
    ['Consiga a morte com a tábua', 'Casa do primeiro encontro', 'Marque uma morte confirmada com a tábua.'],
    ['Consiga a morte com a pistola', 'Pistola do apartamento 217', 'Marque uma morte confirmada com a pistola.'],
    ['Consiga a morte com o cano', 'Travessia com Maria após Jack’s Inn', 'Marque uma morte confirmada com o cano.'],
    ['Consiga a morte com a escopeta', 'Vestiário feminino do Brookhaven', 'Marque uma morte confirmada com a escopeta.'],
    ['Consiga a morte com o rifle', 'Arsenal da Prisão Toluca', 'Confira James Para Toda Obra e feche a lista das cinco armas.'],
  ],
  'finais-normais': [
    ['Prepare Maria desde Rosewater', 'Rosewater → hospital → labirinto → Hotel Lakeview', 'A cena final e a plataforma indicam Maria.'],
    ['Tente o final Leave', 'Save das nove marcas, antes do corredor', 'A cena final e a plataforma indicam Leave.'],
    ['Tente o final In Water', 'Save das nove marcas, antes da luta final', 'A cena indica In Water, que também abre o ramo de Stillness em NG+.'],
    ['Volte a um save anterior em caso de empate', 'Save antes do espelho ou capítulo anterior', 'Confira se o novo ramo mudou a cena final.'],
    ['Registre os finais que obteve', 'Créditos e resumo da campanha', 'Confira os três desbloqueios no mesmo perfil.'],
  ],
  'novo-jogo': [
    ['Pegue o livro ritual no cemitério', 'Cemitério, túmulo isolado junto à água', 'O primeiro dos quatro itens de Rebirth está no inventário.'],
    ['Pegue a motosserra', 'Toras do rancho, logo após o cemitério', 'A plataforma registra Lenhador.'],
    ['Pegue a Chave da Tristeza, se disponível', 'Carro verde depois do túnel de Wiltse Road', 'A chave aparece se In Water foi registrado previamente.'],
    ['Mantenha a rota sem rádio e sem mortes a tiros', 'Primeiro encontro e pontos de save seguintes', 'Rádio desligado e cronômetro abaixo de dez horas.'],
    ['Pegue a primeira peça da chave do cachorro e a gema', 'Pet Center, joalheria ao lado e terraço da Saul Street', 'A chave quebrada está no inventário e a gema reage ao ser examinada no terraço.'],
  ],
  'finais-plus': [
    ['Prepare o final Dog', 'Casinha perto de Jack’s Inn → sala de observação ao lado do 312', 'A chave combinada abre a sala e inicia Dog.'],
    ['Ative a gema para o final UFO', 'Saul Street → Rosewater → cais do hotel → quarto 312', 'A gema reage em cada parada e inicia UFO no 312.'],
    ['Complete o ritual de Rebirth', 'Cemitério, Baldwin, Sociedade Histórica e Achados e Perdidos', 'Os quatro itens estão no inventário antes do chefe final.'],
    ['Ative Bliss antes de usar a fita', 'Pete’s Bowl-O-Rama, jardim do Brookhaven e quarto 312', 'O desfecho opcional começa ao assistir à fita depois de consumir o item.'],
    ['Abra o cofre para Stillness', 'Gerência do Hotel Lakeview no Outro Mundo', 'O cartão-postal está no inventário e o desfecho opcional aparece ao terminar.'],
    ['Confira os seis finais obrigatórios', 'Menu de carregamento e conquistas da plataforma', 'Maria, Leave, In Water, Dog, UFO e Rebirth estão registrados.'],
  ],
};

export const passosDoSilentHill = new Map(capitulosDoSilentHill.map((capitulo) => [capitulo.id,
  marcas[capitulo.id].map(([titulo, onde, conferir], indice) => ({
    titulo, onde, conferir, como: capitulo.acoes[indice].replace(/(?<=[.!?]) (?=\p{Lu})/gu, '\n'),
  })),
]));
