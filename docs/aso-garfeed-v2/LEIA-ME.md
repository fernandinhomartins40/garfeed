# Garfeed · artes de loja v2

21 PNGs RGB, sem transparência: sete por pasta, em 1080×1920, 1320×2868 e 1206×2622. As duas prévias JPEG mostram a sequência completa. Direção visual da v1, com logo original e fontes locais Nunito/Inter.

| Arte | Captura real |
| --- | --- |
| 01 · Pedidos em tempo real | painel-03-ao-vivo.png |
| 02 · Chamados e conta | painel-03-ao-vivo.png, inteira, sem destaque sobre a interface |
| 03 · Cada mesa | painel-05-mesas-gerenciar.png |
| 04 · Organize os opcionais | painel-08-opcionais.png |
| 05 · Vincule a placa | painel-10-vincular-placa.png |
| 06 · Mesa ativada | cardapio-07-mesa.png, experiência do cliente no navegador |
| 07 · Cliente no navegador | cardapio-08-chamar-garcom.png |

Todas as 21 capturas fornecidas foram abertas antes da seleção. As seis selecionadas estão copiadas em `assets/`, sem alterações; o renderizador compara SHA-256 com os originais em `../lojas/capturas-android/`. Nenhum recorte, máscara de cantos, retoque ou distorção é aplicado. Só escala proporcional dentro da moldura neutra. Algumas fontes têm 1170×2397, em vez de 1170×2532; suas proporções reais são preservadas.

A orientação adicional do usuário proibiu **qualquer valor monetário**, inclusive pratos e totais das mesas. Por isso, a sequência usa gerenciamento de mesas, opcionais e atendimento no navegador no lugar do mapa com totais, cardápio com preços e feed. A arte 04 mostra o estado real ainda sem grupos cadastrados. A arte 06 mostra os serviços da Mesa 3 no navegador, não uma confirmação do assistente de ativação. Telas de plano, assinatura e cadastro não são usadas.

Para reproduzir, na raiz do repositório, com Node e Playwright já instalados:

```sh
node docs/aso-garfeed-v2/render.mjs
```

O comando exporta os PNGs, cria as prévias e atualiza `manifesto.json` e `verificacao.json`. Confere dimensões diretamente no cabeçalho PNG, RGB de 8 bits sem alfa, integridade das capturas, fontes, proporção, enquadramento e ausência de sobreposição dos elementos principais.

Pendências: revisão editorial final antes do envio. Para recuperar os temas de mapa, foto/vídeo e feed da sugestão original, são necessárias novas capturas de produção sem valores monetários, idealmente com opcionais já preenchidos e confirmação de ativação. Nenhuma captura atual foi alterada para simular esses estados.

Banner adicionado: `google-play/play-store-feature-1024x500.png`, em 1024×500, PNG RGB de 24 bits sem transparência. Fonte editável: `banner.html`; gerado pelo mesmo comando acima e registrado nos dois JSONs. Usa o logo original e a captura integral `painel-03-ao-vivo.png`, sem valores monetários. O banner antigo em `docs/assets/loja-e-icones/` foi preservado.

Especificações conferidas na [documentação oficial do Google Play](https://support.google.com/googleplay/android-developer/answer/9866151).

O app nativo é o painel do restaurante: `apps/mobile/capacitor.config.json` define `appId` como `br.com.garfeed.painel` e abre `https://painel.garfeed.com.br/ao-vivo`. O cardápio do cliente é acessado pelo navegador.

Não foram gerados ícone ou artes para iPad. Não houve commit nem push.
