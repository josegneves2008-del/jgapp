# Sprint 5B — Segurança e fiabilidade

Base: auditoria global de 11/11/2026 (commit `2854b38`). Este sprint não altera dados, armazenamento,
migração, regras de stock, histórico nem conteúdos clínicos.

## Fase 1 — Segurança e dependências locais (P0-1)

**Problema:** a app carregava código e estilos de outros servidores (Tailwind do CDN sem versão fixa, Leaflet do
unpkg sem verificação, letras e ícones do Google Fonts) e não tinha Content Security Policy. Qualquer um desses
servidores podia correr código com acesso aos dados de saúde guardados no browser, e cada abertura revelava o IP
do utilizador a três empresas.

**O que mudou:**

| Antes | Depois |
|---|---|
| `<script src="https://cdn.tailwindcss.com">` + configuração inline | `css/tailwind.css` compilado com Tailwind 3.4.17 (`npm run build:css`), mesma configuração em `tailwind.config.js` |
| `unpkg.com/leaflet@1.9.4` (JS e CSS) | `vendor/leaflet/` — cópia exata do pacote `leaflet` 1.9.4 |
| Google Fonts (Manrope) | `vendor/fonts/manrope.css` + ficheiros `.woff2` (`@fontsource/manrope` 5.1.0, latin e latin-ext, pesos 400–800) |
| Google Fonts (Material Icons) | `vendor/fonts/material-icons.css` + `.woff2` (`material-icons` 1.13.12) |
| `<script>` inline do tema escuro | `js/theme-boot.js` (o mesmo código; só lê as definições) |
| Sem CSP | `<meta http-equiv="Content-Security-Policy">` no `index.html` (ver abaixo) |

A ordem das folhas de estilo é a mesma que antes (os ícones carregam depois de `design-system.css`, como acontecia
com o Google Fonts), para os tamanhos ficarem iguais.

**Content Security Policy** (o GitHub Pages não permite cabeçalhos HTTP, por isso vai numa `<meta>`):

```
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob: https://*.tile.openstreetmap.org; font-src 'self';
connect-src 'self' https://nominatim.openstreetmap.org; media-src 'none'; object-src 'none';
frame-src 'none'; worker-src 'none'; manifest-src 'self'; base-uri 'self'; form-action 'self'
```

- Scripts: só ficheiros da própria app. Scripts inline, `onerror=`/`onclick=` injetados e `eval` são bloqueados.
- Exceções explícitas e só para o mapa da reciclagem: mosaicos do OpenStreetMap (ao abrir o mapa) e Nominatim
  (só depois de "Mostrar pontos no mapa" ou "Usar a minha localização", como já era).
- `data:` nas imagens: as fotografias dos medicamentos estão guardadas assim.
- **Limitação:** `style-src` mantém `'unsafe-inline'` porque a Home e as barras de progresso usam `style="left:…%"`
  e `style="width:…%"` calculados (`js/app-v2.js`, `js/app.js`, `js/core.js`). Tirar isto exige passar esses
  valores para propriedades CSS definidas por JavaScript; fica para uma fase seguinte. O risco é baixo: com scripts
  bloqueados, estilo injetado não consegue ler nem enviar dados.
- **Limitação do alojamento:** numa `<meta>` não funcionam `frame-ancestors` (impedir que a app seja metida dentro
  de outra página) nem relatórios de violações. Precisam de um alojamento que permita cabeçalhos HTTP.
- O cabeçalho `Referer` fica no comportamento normal do browser (só a origem do site): as regras de utilização do
  OpenStreetMap e do Nominatim pedem que seja enviado.

**Correção encontrada pelo caminho:** com o Tailwind carregado, a regra `button:active { transform: translateY(1px) }`
(`css/custom.css`) anulava o centramento (`-translate-y-1/2`) do botão Voltar dos ecrãs antigos: ao premir, o botão
saltava ~23 px e o clique do rato caía no cabeçalho. Já acontecia com o CDN; os testes antigos não o viam porque
corriam sem Tailwind. Uma regra mais específica mantém o centramento e o efeito de premir.

**Testes:** `tests/browser/sprint5b-seguranca.e2e.js` (77 verificações) — ficheiros e versões, CSS gerado
atualizado, CSP, zero pedidos externos em 30 rotas (v1/v2, claro/escuro) sem internet, letras e ícones locais,
código injetado bloqueado, mapa com Leaflet local, botão Voltar. `sprint4-reciclagem` passou a simular "mapa
indisponível" bloqueando o Leaflet local em vez do unpkg.

**Comparação visual:** 112 capturas (todas as rotas, claro/escuro, v1/v2, 390 px e 1280 px) iguais píxel a píxel
às do commit `2854b38` com o Tailwind 3.4.17 e as mesmas letras.
