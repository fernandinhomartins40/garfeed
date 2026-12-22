# Garfeed · cabeçalho da App Store v1

Criado em 12/11/2026 com a ferramenta integrada ImageGen. Arte única gerada com referências; sem colagem de capturas ou montagem posterior.

## Arquivos

- `banner-app-store-header-3840x1646-v1.png`: entrega em 3840 × 1646 px, RGB sem alfa.
- `banner-app-store-master-gerado-v1.png`: original do gerador, 1914 × 822 px.
- `verificacao-v1.json`: dimensões, modo de cor e hash.
- `prompt-v1.txt`: prompt inicial e refinamento.

A entrega foi ampliada com Lanczos a partir do original gerado. O redimensionamento ajusta a dimensão técnica; não representa geração nativa em 4K. Nenhum conteúdo foi colado ou substituído após a geração.

## Análise do workspace e identidade

Já existiam banners Google Play em `../` e `../../../aso-garfeed-v2/google-play/`, além de screenshots para App Store em `../../../aso-garfeed-v2/`. Não foi localizado cabeçalho Apple específico.

Referências consultadas: `docs/KIT-README.md`, `docs/tokens.css`, `docs/manual/01.png`, logo original aprovada e logo técnica horizontal, imagens da landing e documentação das artes de loja v2. O aplicativo nativo é o painel do restaurante, conforme `apps/mobile/capacitor.config.json`.

Paleta de referência: laranja #FE581D; marinho #142433; creme #FFF8F2; pêssego #FFE9DC; branco #FFFFFF. Tipografia de referência: Nunito nos títulos e Inter no apoio. A logo fornecida foi referência de identidade, sem proposta de redesenho. Como raster generativo, o resultado não deve substituir os arquivos vetoriais oficiais da marca, nem implica equivalência pixel a pixel de lettering, fontes ou cores.

Texto da arte: “Seu restaurante. Em tempo real.” e “Pedidos, chamados e mesas.” Ambiente de restaurante, curvas orgânicas e centro creme seguem a direção visual existente. Sem preços, URLs, QR fictício, interface simulada ou selo da Apple.

## Especificação Apple

Destino: **Product page header**, separado de screenshots e de banner Google Play.

Documentação oficial consultada em 12/11/2026:
https://developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications

Cabeçalho: 3840 × 1646 px; PNG/JPEG sem alfa. Área segura: 1646 × 661 px, origem x=1097, y=493. Inspeção visual da arte refinada: logo e textos centralizados dentro dessa área; cenário periférico pode sofrer recorte.

Antes de publicar, conferir o Preview do App Store Connect em iPhone e iPad conforme orientação oficial:
https://developer.apple.com/app-store/asset-best-practices/

Arquivo criado localmente; não houve upload, publicação ou alteração dos assets existentes.

