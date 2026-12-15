# Uso de CPU na janela do aplicativo

## Diagnóstico de 15 de dezembro de 2026

A investigação usou o executável debug da v0.11.0, WebView2 158.0.4370.61, Windows com 16 processadores lógicos e um perfil temporário do WebView2. As coletas foram feitas sem jogo aberto. Os percentuais representam o tempo de CPU agregado dos processos do WebView2, normalizado pela capacidade total da máquina.

| Cenário antes da mudança | CPU do WebView2 |
| --- | ---: |
| Início maximizado e depois minimizado na barra de tarefas, maior coleta de 10 segundos | 7,39% em média, com pico de 8,71% em um segundo |
| Início na barra de tarefas, repetição | 3,01% em média |
| Mesma repetição, com o brilho do perfil pausado temporariamente | 1,50% em média |
| Aplicativo recolhido para a área de notificação, entre as coletas | 0,004% a 0,019% em média |

O WebView2 continuava com `document.visibilityState === 'visible'` ao minimizar pela barra de tarefas. O brilho do perfil, o carrossel e a borda WebGL mantinham atividade mesmo com a janela minimizada. Ao recolher para a área de notificação, a página passava para `hidden`. O pico variou entre as coletas. O impacto no FPS dos jogos ficou fora da medição.

## Implementação no Windows

A inicialização registra um ouvinte de eventos na janela principal. O Windows envia `WM_SIZE` ao minimizar e ao restaurar, e o Tauri encaminha essa mensagem como `WindowEvent::Resized`. O ouvinte consulta `is_minimized()` e só ajusta o WebView2 quando o estado muda. Isso cobre o botão **Minimizar janela** e as ações de minimizar e restaurar do Windows. [Mensagem WM_SIZE](https://learn.microsoft.com/en-us/windows/win32/winmsg/wm-size)

Ao minimizar, o ouvinte oculta o WebView2 com a mesma operação de visibilidade usada ao recolher para a área de notificação. Ao restaurar, exibe o WebView2 na janela existente e a página retoma a renderização. A janela nativa continua acessível pela barra de tarefas. A preferência **Minimizar ao fechar** usa o fluxo próprio da área de notificação, que controla o ícone e a reabertura. [Visibilidade do controlador WebView2](https://learn.microsoft.com/en-us/microsoft-edge/webview2/reference/win32/icorewebview2controller?view=webview2-1.0.4258.31#get_isvisible)

O acompanhamento de conquistas Steam roda no processo nativo, com leitura periódica a cada dois segundos. A pausa de renderização atua no WebView2. [Monitor Steam](../src-tauri/src/comandos_de_rastreamento_steam.rs) · [Ouvinte de minimização](../src-tauri/src/visibilidade_da_janela.rs) · [Área de notificação](../src-tauri/src/area_de_notificacao.rs)

## Validação pendente

A alteração foi registrada sem compilação, testes ou nova coleta. Os números acima são da investigação anterior à implementação. A faixa medida com o app na área de notificação serve como referência para a medição após minimizar pela barra de tarefas.

- Repetir ciclos de minimização e restauração pela barra de tarefas, começando com a janela normal e maximizada. Conferir `hidden` e `visible`, retomada da renderização, navegação por teclado e permanência na mesma página.
- Repetir o recolhimento e a reabertura pela área de notificação com **Minimizar ao fechar** ativado.
- Medir a CPU do WebView2 com a janela minimizada e conferir se uma conquista Steam registrada nesse período aparece após restaurar.

## Brilho do cartão do perfil com a janela aberta

No ensaio anterior à alteração, pausar temporariamente só a animação do perfil reduziu a média do WebView2 no Início de **2,83% para 1,46%**. O relato de aproximadamente 7% no mapa e quase 10% no Guia de Platina foi observado durante o uso dessas telas. A economia do brilho durante esse uso ainda precisa ser medida.

O contorno do cartão do perfil agora exibe o gradiente estático em repouso. Ao passar o ponteiro ou ao receber foco visível, o brilho percorre o contorno uma vez em 750 ms e volta à mesma posição. O modo **Reduzido** do aplicativo e a preferência de movimento reduzido do sistema mantêm o contorno estático durante a interação. [Estilos do perfil](../src/perfil-do-jogador.css)

A revisão foi registrada sem compilação, testes ou nova coleta. Ficam pendentes a conferência do efeito com ponteiro e teclado e a medição no Início, no mapa e no Guia de Platina.

## Transição do carrossel do Início

O ensaio anterior mediu cerca de **1% de CPU do WebView2** com só o carrossel ativo. O zoom do cenário durava 4,6 segundos e seu término avançava o destaque. Agora um temporizador conserva o intervalo de 4,6 segundos enquanto cenário, capa e texto ficam estáticos entre as trocas. Ao trocar de jogo, cenário e capa usam uma transição de opacidade de 260 ms e o texto entra em 220 ms. [Controle do destaque](../src/destaque-do-jogo.tsx) · [Estilos da transição](../src/destaque-do-jogo.css)

As setas no canto superior direito percorrem os mesmos destaques. A rotação automática pausa quando o ponteiro está sobre o carrossel, quando um de seus controles ou links tem foco e quando o WebView2 informa que a página está oculta. Ao retomar, o destaque tem um novo intervalo completo. O modo **Reduzido** e a preferência de movimento reduzido do sistema mantêm a navegação manual com as setas.

A revisão foi registrada sem compilação, testes ou nova coleta. Ficam pendentes a conferência da troca automática e manual, das pausas, do modo reduzido e da CPU com os mesmos destaques da medição anterior.

## Uso de CPU observado no debug com brilho estático e transição curta

O usuário observou estes valores com a janela aberta, usando o debug v0.11.0 registrado em `3cf8578`. As leituras são aproximadas e a duração das amostras ficou sem registro.

| Tela | Debug anterior | Novo debug |
| --- | --- | --- |
| Início | Cerca de 2,9% a 3,3% | Cerca de 0,7% em repouso, com picos breves ao passar o ponteiro sobre o brilho do perfil. |
| Mapa interativo | Cerca de 7% durante o uso | Picos de 6% a 8% no carregamento e ao dar zoom, com queda para cerca de 2% logo depois. O usuário relatou navegação sem travamentos. |
| Guia de Platina | Quase 10% durante o uso | Picos perto de 3%, com quedas para menos de 1%. |

O mapa foi mantido como está porque os picos acompanham o carregamento e o zoom, o consumo cai logo depois e a navegação permaneceu fluida. Este registro reúne as observações do usuário. A comparação controlada entre os dois executáveis continua pendente.
