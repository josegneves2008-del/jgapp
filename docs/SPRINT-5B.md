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

## Fase 2 — Fiabilidade das notificações (P1-2, P1-3, P2-1)

**Problemas:** em v1 o mesmo aviso de toma aparecia várias vezes em poucos minutos (3 vezes em 6 minutos na
auditoria), e um separador só de leitura repetia-o a cada minuto porque não conseguia gravar `lastNotifiedTimes`.
Em v2 a memória dos avisos era só uma variável: recarregar a página ou abrir outro separador voltava a avisar.
Em v1 um lembrete das 08:00 aparecia pela primeira vez às 11:30, como se fosse atual.

**Mecanismo** (`js/notify-guard.js`, usado por `js/app.js`; nenhum ficheiro protegido foi alterado):

1. **Só o separador escritor avisa.** É o mesmo separador que o `DMStore` já elege com Web Locks para gravar.
   Separadores só de leitura nunca avisam. Quando um separador passa a escritor (por exemplo, o outro fechou),
   verifica os avisos pendentes nesse momento. Sem Web Locks não há coordenação possível e o separador avisa (como antes).
2. **Um aviso por horário de toma.** Cada horário tem uma chave (`v1|lembrete|data|hora` ou `v2|slotKey`). A chave é
   registada **antes** de avisar:
   - em `sessionStorage` (`dailymed_notify_session`): só deste separador, sobrevive a recarregar a página, desaparece
     ao fechá-lo; não é dado da app e não vai para o localStorage nem para as exportações;
   - e anunciada por `BroadcastChannel('dailymed-notify')` aos outros separadores abertos, que a registam também
     (assim, se o escritor fechar, o separador que fica não repete o aviso).
   Em v1 continua a contar também o campo `lastNotifiedTimes` que já existia (gravado só se o separador puder gravar).
3. **Só até 30 minutos depois da hora prevista** (o limite que o v2 já usava; agora também em v1 e nos temporizadores).
   Depois disso não há aviso, mas a toma continua visível e pode ser registada normalmente.
4. **Adiar 15 min (v2):** o fim do adiamento ("lembrar às …") dá um aviso, uma vez por adiamento, também com o
   limite de 30 minutos. Antes este aviso nunca chegava a aparecer. Só lê os adiamentos já gravados.
5. **Toma já registada:** quando o temporizador dispara, confirma o estado atual; se a toma já foi registada, não avisa.

Os avisos **não escrevem** nada em v2 e, em v1, só atualizam `lastNotifiedTimes` (campo existente, mesmo formato).
Tomas, histórico, stock, medicamentos e migração não são tocados.

**Fora desta fase:** os alertas diários de validade e stock ("Alertas DailyMed") têm o seu próprio controlo de uma
vez por dia e não foram alterados. Limitação conhecida: se o utilizador fechar **todos** os separadores e abrir a app
de novo dentro dos 30 minutos, a memória da sessão é nova e em v2 o aviso desse horário pode aparecer mais uma vez
(em v1 o `lastNotifiedTimes` evita-o). Resolver isto exige guardar a marca no localStorage, ou seja, uma chave
persistente nova, que precisa de autorização.

**Testes:** `tests/sprint5b-notify.test.js` (12, lógica pura) e `tests/browser/sprint5b-notificacoes.e2e.js`
(61 verificações, v1 e v2 em separado: antes da hora, depois da hora, recarregar, dois e três separadores, só de
leitura, verificações repetidas no mesmo minuto, atrasos dentro e fora dos 30 minutos, adiar, toma registada antes da
hora, avisos desligados, tomas e histórico intactos).

## Fase 3 — Fiabilidade, armazenamento e testes (P2-3, P2-4, P2-10, P3-2)

**P2-3 e P2-4 — a mensagem certa para cada falha de gravação** (`js/storage-status.js`, usado por `js/app.js` e
`js/app-v2.js`; nenhum ficheiro protegido foi alterado). Antes, quase todas as falhas diziam "este separador está só
de leitura" (mesmo com o armazenamento cheio) e, com o localStorage bloqueado pelo browser, a app dizia que o
marcador de versão estava danificado. Agora cada falha é classificada:

| Situação | Como é detetada | Mensagem (resumo) |
|---|---|---|
| Armazenamento indisponível / bloqueado | uma leitura de teste (`getItem`) falha, ou o browser recusa a gravação com `SecurityError` | o browser não está a deixar usar o armazenamento; permitir os dados de sites e recarregar |
| Dados danificados | diagnóstico do `DMStore` (`blockReason: 'damaged'`) com o armazenamento acessível | dados num estado incoerente; app só de leitura; descarregar uma cópia |
| Separador só de leitura | `blockReason` do `DMStore` (outro separador, atualização a decorrer, página desatualizada, sem Web Locks em v2) | só de leitura e o motivo concreto |
| Armazenamento cheio | erro `QuotaExceededError` do browser | está cheio; o que estava guardado não mudou; retirar fotografias que já não usas; descarregar uma cópia |
| Outra causa | nenhuma das anteriores | a frase genérica de sempre ("o armazenamento do browser recusou a gravação. Nada foi alterado.") |

A verificação só lê; não grava nem cria chaves. Com o armazenamento bloqueado, o aviso do topo e o ecrã de
recuperação explicam o bloqueio (sem falar em dados danificados) e já não oferecem reparações que não podem funcionar.
Limitação conhecida (fora desta fase): sem armazenamento, as boas-vindas aparecem sempre, porque a app não consegue
saber que já foram vistas.

**P2-10 — datas nos testes.** `sprint4.e2e.js` e `sprint4-relatorio.e2e.js` criavam as validades a partir da data
real do computador, mas fixavam a página a 06/11/2026; a partir de 11/11/2026 "há 5 dias" deixou de estar expirado.
Agora as datas seguem o relógio do contexto (o relógio controlado do teste quando existe), no fuso de Lisboa. As
verificações não mudaram. Confirmado com a data do processo de teste em 05/11/2026, 20/12/2026 e 01/06/2027 (as
versões antigas falham nessas datas, as novas passam).

**P3-2 — `npm run test:all` completo** (`scripts/run-all-tests.js`). Corre todas as suites mesmo que alguma falhe,
mostra uma tabela com aprovadas e falhadas por suite e o total, lista as verificações que falharam (ou o fim do
registo se a suite rebentar), guarda o registo completo de cada suite em `test-results/` (fora do git) e termina com
código 1 se houver falhas. Também falha se existir um ficheiro de suite de browser que não esteja na lista, para
nenhuma suite ficar esquecida. `npm run test:browser` usa o mesmo mecanismo só para as suites de browser.

**Testes:** `tests/sprint5b-storage.test.js` (14, lógica pura) e `tests/browser/sprint5b-armazenamento.e2e.js`
(38 verificações: cheio em v1 e v2 — reciclagem, definições, lista de viagem, registo de toma —, localStorage
bloqueado, gravação recusada por segurança, dados danificados, só de leitura em v1 e v2, falha sem causa conhecida;
nada alterado em nenhum caso).
