# Visualização editorial da Casa da Platina Studio

A integração da Studio 0.11.0-beta.1 usa o protocolo editorial **1**. A Casa da Platina abre uma instância independente com a ficha genérica do próprio aplicativo. O protocolo é separado do esquema 2 dos guias publicados e da versão pública do aplicativo.

## Iniciar a prévia

Use o executável da Casa da Platina que inclui esta integração. No Windows, passe o caminho absoluto do executável diretamente à API de criação de processos. O único argumento da Studio é `--visualizacao-editorial`. Use pipes para a entrada e a saída padrão, sem shell. A Studio deve ler a saída enquanto envia o pedido.

1. Prepare um objeto JSON conforme o exemplo abaixo. Serialize em UTF-8 sem BOM. Escreva os bytes na entrada padrão e **feche a entrada**. O fim do fluxo delimita o pedido.
2. Leia a primeira linha JSON da saída padrão. A resposta `pronta` indica que a ficha foi montada. As mídias externas podem continuar carregando.
3. Mantenha a janela aberta enquanto o editor estiver consultando o rascunho. Para aplicar alterações, envie uma nova cópia em outro processo. Cada abertura começa com progresso vazio.
4. **Sair da prévia** e o botão de fechar encerram a instância editorial. A instância normal, se estiver aberta, continua disponível. Para iniciar o aplicativo normal, execute o mesmo binário sem o argumento.

O processo recebe uma única cópia em memória. A Studio pode manter o projeto e suas mídias no local habitual. A integração dispensa um servidor, a publicação, o cadastro no catálogo, a recompilação a cada edição e arquivos temporários. O aplicativo libera as URLs locais ao sair da página e o sistema operacional recupera a memória do processo ao fechar a janela.

### Exemplo de chamada no lado Rust da Studio

```rust
use std::io::{BufRead, BufReader, Write};
use std::process::{Command, Stdio};

let mut processo = Command::new(caminho_do_executavel)
    .arg("--visualizacao-editorial")
    .stdin(Stdio::piped())
    .stdout(Stdio::piped())
    .stderr(Stdio::null())
    .spawn()?;
let mut entrada = processo.stdin.take().unwrap();
let mut saida = BufReader::new(processo.stdout.take().unwrap());
entrada.write_all(&serde_json::to_vec(&pedido)?)?;
drop(entrada);
let mut linha = String::new();
saida.read_line(&mut linha)?;
let resposta: serde_json::Value = serde_json::from_str(&linha)?;
```

Execute a comunicação fora da thread da interface. A Studio deve acompanhar o processo, tratar erros de escrita e manter um prazo de inicialização. Se o processo encerrar sem resposta ou o prazo expirar, informe que a integração está indisponível. Uma instalação antiga pode abrir a interface normal ao receber um argumento desconhecido. Use um executável com suporte explícito ao protocolo e verifique a versão da resposta. A Studio deve recolher o processo filho após o fechamento.

## Pedido

```json
{
  "versao": 1,
  "catalogo": {
    "id": "ilha",
    "titulo": "Ilha",
    "plataformas": ["Steam", "PlayStation"]
  },
  "ficha": {
    "descricao": "Explore a ilha.",
    "edicoes": [
      { "id": "pc", "plataforma": "steam", "rotulo": "Steam" },
      { "id": "ps5", "plataforma": "playstation", "rotulo": "PS5" }
    ],
    "capitulos": [
      {
        "id": "praia",
        "titulo": "Chegada",
        "passos": [
          { "id": "cais", "titulo": "Vá ao cais", "instrucoes": ["Siga a trilha à esquerda."] }
        ],
        "listas": ["coletas"]
      }
    ],
    "listas": [
      { "id": "coletas", "titulo": "Coletas", "itens": [{ "id": "concha", "texto": "Concha do cais" }] }
    ],
    "conquistas": [
      { "id": "chegada", "titulo": "Primeira viagem", "capitulo": "praia", "passos": ["cais"] }
    ]
  }
}
```

O envelope aceita somente `versao`, `catalogo`, `ficha`, `mapa` e `midias`. A versão inteira 1 é obrigatória. Os demais campos são opcionais. Envie os objetos internos diretamente, por exemplo `ficha` recebe o conteúdo de `fonte.ficha`. O menor pedido é `{"versao":1}`.

- **catalogo** fornece título, ID, plataformas, estimativas e artes da ficha. O ID padrão é `rascunho`. O título padrão é “Jogo sem título”. As plataformas podem ser derivadas das edições. Para exibir a dificuldade e o tempo, envie as duas estimativas no formato oficial. `semPerdiveis` é opcional. `ficha.imagem` e `ficha.arte` do catálogo têm prioridade sobre `capa` e `arte` da ficha. Campos de publicação como versões, coleção e destaque ficam fora da composição visual.
- **ficha** usa os campos da [ficha genérica](contrato-dos-guias.md). Edições, capítulos, passos, expansões, conquistas, listas e itens podem estar ausentes ou vazios. A preparação pode faltar. Textos de descrição, títulos, localização, instruções e confirmação ainda em elaboração recebem indicações provisórias. O vídeo aceita início omitido, com valor zero. Use o ID de vídeo do YouTube e os campos de trecho do contrato.
- **mapa** recebe o objeto interno do mapa genérico de formato 2. Envie apenas quando houver camadas e regiões válidas. Marcadores podem estar vazios. O mapa pode usar imagens raster ou os terrenos oficiais. A presença desse objeto habilita a aba. A Studio pode omitir o mapa durante a preparação da cartografia.
- **midias** é um objeto que associa IDs a PNGs estáticos em Base64. A Studio deve converter formatos locais diferentes de PNG antes do envio.

Os registros enviados precisam manter os identificadores e tipos do contrato. A edição exige ID e plataforma. A conquista pode ficar sem capítulo até a definição do vínculo. Quando houver passos associados, o capítulo precisa existir. O vínculo Steam é opcional e pode cobrir um subconjunto das conquistas da edição. Quando fornecido, exige AppID válido e chaves distintas. A Studio deve omitir vínculos ainda sem dados. As referências fornecidas são verificadas, inclusive entre marcadores, capítulos, passos, conquistas e itens. IDs duplicados, âncoras em conflito e referências inexistentes interrompem a abertura.

## Mídias locais e externas

Para uma capa local, envie `ficha.capa` com o valor `local:capa` e `midias.capa` com os bytes do PNG em Base64 padrão, com preenchimento quando necessário. A mesma sintaxe vale para arte, capturas, fotos de passos, ícones de conquistas, ícones de camadas e marcadores e imagens de regiões. A imagem raster da região deve ter as dimensões declaradas no mapa.

Os IDs aceitam até 100 caracteres ASCII, com letras minúsculas e números em grupos separados por hífen simples. A Studio resolve os arquivos do projeto antes do envio. Caminhos absolutos, relativos, URLs de arquivo, URLs de dados e URLs de blob fornecidas pelo editor são rejeitados. A Casa da Platina decodifica os PNGs, verifica as dimensões e gera URLs de blob próprias para as imagens referenciadas. Os valores do rascunho entram nos componentes como dados.

As imagens remotas seguem a lista original de origens HTTPS e a política de conteúdo da janela. O player usa o mesmo endereço de incorporação do YouTube e o mesmo tratamento de trechos. Os links de fontes usam a abertura de referências HTTPS da ficha oficial. A internet é necessária para carregar mídias externas e terrenos remotos.

| Limite | Valor |
| --- | --- |
| Entrada UTF-8 completa | 96 MiB |
| Catálogo e ficha, individualmente | 1 MiB |
| Mapa | 4 MiB |
| Arquivos PNG | 256 |
| Bytes dos PNGs após decodificar o Base64 | 16 MiB por imagem e 64 MiB no conjunto |
| Dimensões do PNG | 8.192 pixels por lado e 32 milhões de pixels no conjunto |
| Lado de uma região | 32.768 unidades |
| Texto, lista e profundidade | 32.768 unidades UTF-16 por texto, 10.000 entradas por lista e 16 níveis por seção |

Os limites das seções usam o tamanho em bytes do JSON compacto. O limite da entrada inclui o Base64 e os espaços da serialização. Os 64 MiB de PNGs ocupam cerca de 85,34 MiB em Base64. O teto de 96 MiB reserva espaço para os 6 MiB de catálogo, ficha e mapa, os identificadores das imagens e o restante do envelope. Prefira JSON compacto.

O aplicativo libera o buffer de entrada após ler o JSON e descarta a representação em Base64 de cada PNG após decodificá-lo. A janela recebe apenas as imagens referenciadas, uma por vez. Os limites de bytes e de pixels se aplicam a todas as imagens enviadas.

## Respostas e compatibilidade

A saída padrão contém uma linha JSON em UTF-8. Use o campo `estado` para decidir como tratar a resposta.

```json
{"estado":"pronta","versao":1}
```

```json
{"estado":"erro","erro":{"codigo":"referencia_invalida","caminho":"/ficha/conquistas/0/capitulo","mensagem":"Capítulo inexistente: inicio"}}
```

Os erros de leitura, JSON, tamanho, versão e PNG são comunicados antes da abertura da janela. O processo encerra com código 3 para versão incompatível e 2 para os demais erros nativos. Erros de estrutura e referências aparecem também na janela editorial, que pode ser fechada pelo usuário. Use `erro.codigo` e `erro.caminho` para localizar o campo. A mensagem é destinada ao usuário. O encerramento normal da janela pode retornar código zero após uma resposta de erro. A resposta inicial tem prioridade sobre o código de saída.

Uma versão de protocolo desconhecida produz `versao_invalida` em `/versao`. A Studio deve indicar a necessidade de uma versão compatível. O protocolo 1 representa a ficha genérica. Os renderizadores específicos de jogos antigos ficam fora deste fluxo.

A ampliação dos limites mantém o protocolo 1 e aceita os pedidos anteriores. Executáveis anteriores à ampliação ainda aplicam os limites de 8 MiB por imagem, 24 MiB no conjunto e 40 MiB por pedido. Para rascunhos maiores, use o executável atualizado. A resposta `tamanho_excedido` indica o limite atingido na mensagem e identifica o pedido em `/` ou a imagem em `/midias/<id>` quando ela ultrapassa o teto individual ou acumulado.

## Isolamento e publicação

A instância editorial usa uma janela privada do Tauri e uma lista própria de comandos. O backend expõe a leitura do pedido em memória, a leitura dos PNGs por ID, a resposta à Studio e a abertura de referências oficiais. A inicialização do perfil, dos serviços Steam, da biblioteca, das atualizações e do catálogo pertence ao processo normal.

A escolha de edição, a jornada simulada, os desbloqueios, a etapa salva, o checklist, os spoilers e os pontos do mapa permanecem em memória. As marcações do roteiro e do mapa usam chaves separadas por jogo e edição. Use **Simular desbloqueios** na aba Conquistas. A ficha e o roteiro exibem o mesmo conjunto de desbloqueios. Desistir da platina simulada conserva as marcações da sessão. Fechar a janela descarta a sessão inteira.

O aplicativo compartilha os componentes da ficha, o roteamento por fragmentos, os estilos e as regras estruturais com o fluxo publicado. A preparação editorial permite dados pendentes e imagens locais. A exportação continua usando os dados originais do projeto, o [contrato oficial](contrato-dos-guias.md) e o fluxo de [integração com a Studio](integracao-com-o-studio.md). A Studio deve substituir as referências locais pelas URLs oficiais autorizadas antes da publicação.
