# Garfeed — artes de loja, versão 1

**Status: versão visual revisável. Não enviar às lojas antes de substituir/validar as telas.**

O pedido menciona anexos com telas reais, mas esses anexos não estavam disponíveis nesta conversa. Para avançar, as composições usam os arquivos existentes em `.kit/Garfeed`. O README desse kit descreve suas telas como referências conceituais. Nenhuma interface foi redesenhada para estas artes. As imagens do kit permanecem inteiras, sem cortes nem distorção, dentro de molduras neutras.

## Entrega

- `google-play`: sete imagens de 1080 × 1920 px e banner de destaque de 1024 × 500 px.
- `app-store-iphone-medio`: sete imagens de 1206 × 2622 px.
- `app-store-iphone-grande`: sete imagens de 1320 × 2868 px.
- `previa-google-play.jpg`: visão geral da sequência.
- `artes.html`: composição editável em HTML/CSS com fontes locais e imagens vinculadas.
- `render.mjs`: exportação reproduzível com Playwright instalado no projeto. Executar na raiz: `node docs/aso-garfeed-v1/render.mjs`.
- `manifesto.json`: dimensões e caminhos dos arquivos.
- `verificacao.json`: verificação dos arquivos exportados.

## Direção de arte

App apresentado como painel do restaurante. Sequência: pedidos → chamados → mesas → cardápio → NFC → mesa ativada → experiência do cliente. A última arte explica que o cliente abre o feed no navegador, sem instalar este aplicativo.

Logo: `docs/referencias/logo-aprovada-original.png`, incorporada sem redesenho, recoloração ou substituição por fonte. Seu fundo original foi preservado dentro de um cartão branco. Fontes: Nunito Black e Inter Regular/SemiBold fornecidas pelas dependências do projeto. Cores das composições obedecem à paleta solicitada. As cores internas das referências permanecem como nos arquivos de origem.

Fotos: asset existente `docs/assets/landing/cta-comida-sem-fundo.png`. Não foram geradas novas imagens por IA. As artes são composições determinísticas com os assets existentes.

## Pendências concretas para envio

1. Substituir as referências conceituais por capturas da versão de produção em cada plataforma, mantendo o desenho externo das artes. Há referências com marcações P7-1/P7-4 e barras de status de iPhone; não devem ser apresentadas como captura Android final.
2. Confirmar os layouts por dispositivo. As artes 01–04 mostram o painel em moldura horizontal de tablet; para o conjunto iPhone, preferir capturas reais do painel no iPhone. Não foi inventada uma versão móvel das telas desktop.
3. Confirmar que a experiência web do cliente mostrada na arte 07 corresponde à experiência publicada. É uma ilustração contextual do navegador, não uma tela do aplicativo do restaurante.
4. Confirmar suporte a iPadOS. Se houver, criar um conjunto dedicado de iPad 13 polegadas a partir de capturas reais desse dispositivo.

O pacote não inclui novo ícone: o pedido exige preservar a marca e o projeto contém versões distintas entre a logo original e os vetores técnicos. Os ícones existentes em `docs/assets/loja-e-icones` não foram alterados nem declarados validados para este envio.

## Especificações consultadas em 11/11/2026

- Google: https://support.google.com/googleplay/android-developer/answer/9866151?hl=en
- Apple: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications

As dimensões de exportação seguem os tamanhos publicados nessas páginas. Dimensão correta não substitui a conferência da interface real nem garante aprovação pelas lojas.
