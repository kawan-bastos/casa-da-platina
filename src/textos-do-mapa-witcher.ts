const descricoesPorTipo: Readonly<Record<string, string>> = {
  abandoned: 'Elimine os monstros e confirme o retorno dos moradores antes de concluir o local.',
  armourer: 'Willis, na forja da vila. Conclua a missão do incêndio para liberar seus serviços de armeiro.',
  armourerstable: 'Use a bancada da guarnição para receber um reforço temporário de armadura.',
  banditcamp: 'Derrote os bandidos e recolha o saque dos baús. Use os sentidos de bruxo para encontrar os recipientes.',
  blacksmith: 'O intendente da guarnição repara equipamentos e fabrica espadas de nível amador.',
  entrance: 'Procure a passagem subterrânea junto ao marcador. Confira no diário se ela faz parte de uma missão ativa.',
  grindstone: 'Use a pedra de amolar para aumentar temporariamente o dano das armas.',
  guarded: 'Tesouro protegido por inimigos. Confira o nível do guardião antes de lutar e procure o saque com os sentidos de bruxo.',
  gwent: 'Salve e vença Aldert na taverna antes de sair de Pomar Branco com Vesemir. Confira a carta Zoltan Chivay no baralho; se Aldert já saiu, veja a alternativa no guia.',
  hidden: 'Examine os corpos e recipientes próximos. Leia os documentos encontrados para acompanhar a caça ao tesouro no diário.',
  innkeep: 'Compre as cinco cartas de Elsa antes de deixar Pomar Branco com Vesemir. Confira cada cópia no checklist. Se ela já saiu, consulte Bram e o guia.',
  monsternest: 'Elimine os monstros e use uma bomba compatível, como Samum, para destruir o ninho. Confirme a destruição antes de marcar.',
  notice: 'Leia o aviso de Demônio do Poço, fale com Odolan e investigue a Vila Abandonada. Conclua este ponto após terminar o contrato e receber a recompensa.',
  pop: 'Segure o botão de interação até absorver o poder. A primeira absorção concede um ponto de habilidade e ativa um bônus temporário para o sinal.',
  signpost: 'Aproxime-se para descobrir a placa. Depois, use uma placa já descoberta para viajar até ela.',
  smugglers: 'Procure os recipientes de saque junto à água. Confira o fôlego e os monstros antes de mergulhar.',
  spoils: 'Mergulhe e procure os recipientes com os sentidos de bruxo. Volte à superfície para recuperar o fôlego.',
};

const descricoesPorLocal: Readonly<Record<string, string>> = {
  'pomar-herbalista-1': 'Tomira vende ingredientes e fórmulas na cabana a leste da Serraria. Durante a caçada ao grifo, pergunte sobre a paciente.',
  'pomar-herbalista-2': 'Liberte o santuário dos monstros. A herbalista começa a vender ingredientes após o retorno dos moradores.',
  'pomar-comerciante-1': 'Bram vende cartas e equipamentos perto da Ponte da Canção Lamuriosa. Nas versões corrigidas, oferece as cartas perdidas de Elsa; confira as cópias no checklist.',
  'pomar-comerciante-2': 'Liberte o local abandonado perto da Serraria. O comerciante que retorna vende ingredientes, pedras rúnicas e comida.',
  'pomar-descoberta-1': 'Examine os corpos e recipientes do campo de batalha para obter itens e dinheiro no início da campanha.',
  'pomar-descoberta-2': 'Nas ruínas ocupadas por bandidos, abra o baú com o diagrama da espada de aço da Víbora. Leia o relatório e confira o diagrama na fabricação.',
  'pomar-descoberta-3': 'Entre na cripta do cemitério perto do Moinho. Abra a porta com Aard ou golpes e examine os restos de Kolgrim para recolher a carta e o diagrama da espada de prata.',
  'pomar-descoberta-4': 'Antes de sair de Pomar Branco, volte à área inicial perto da Encruzilhada. Use os sentidos de bruxo para encontrar a caveira no chão e confira o inventário.',
  'pomar-missao-forja': 'Fale com Willis sobre o incêndio na forja. Salve e siga as pistas atrás do prédio com os sentidos de bruxo; acompanhe a investigação no diário.',
  'pomar-missao-tomira': 'Durante a caçada ao grifo, pergunte a Tomira sobre a mulher ferida. Salve antes de decidir como ajudar e acompanhe a missão no diário.',
};

export function descricaoDoLocalDoWitcher(ponto: { identificador: string; referencia_original: string; texto: string }) {
  return descricoesPorLocal[ponto.identificador] ?? descricoesPorTipo[ponto.referencia_original.split('[')[0]] ?? ponto.texto;
}
