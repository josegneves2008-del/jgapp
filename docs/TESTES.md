# Testes da DailyMed

Todos os testes usam só dados fictícios.

## Versões testadas

| Ferramenta | Versão | Onde está declarada |
|---|---|---|
| Node.js | 22.x (testado com 22.23.4) | `package.json` → `engines` |
| npm | 10.x (testado com 10.9.9) | — |
| Vitest | 5.1.0 | `package.json` → `devDependencies` (versão exata) + `package-lock.json` |
| Playwright (Node) | 1.63.0 | `package.json` → `devDependencies` (versão exata) + `package-lock.json` |
| Chromium do Playwright | o da versão 1.63.0 (testado com 153.0.8010.12) | instalado com `npm run browsers` |
| Python | 3.x (testado com 3.13.18) | — |
| Playwright (Python) | 1.63.0 | `tests/browser/requirements.txt` |

Não foram testadas outras versões.

## Instalação limpa

```bash
git clone --branch dailymed-sprint2-integration https://github.com/josegneves2008-del/jgapp.git
cd jgapp
npm ci                       # instala exatamente o que está no package-lock.json
npm run browsers             # descarrega o Chromium do Playwright (precisa de acesso à internet)
python -m venv .venv         # opcional, recomendado
# Windows: .venv\Scripts\activate    ·    Linux/macOS: source .venv/bin/activate
pip install -r tests/browser/requirements.txt
python -m playwright install chromium
```

## Correr os testes

| Comando | O que corre |
|---|---|
| `npm test` (ou `npx vitest run`) | testes unitários (Vitest), em `Europe/Lisbon`: regras v2, navegação, painel do dia, calendário e relatório |
| `npm run test:browser` | todas as suites de browser em Node (Playwright, Chromium real, localStorage, sessionStorage, histórico e Web Locks reais), mesmo que alguma falhe |
| `npm run test:browser:sprint2` / `npm run test:browser:sprint3` | só uma das suites de browser |
| `npm run test:browser:sprint5b-seguranca` | Sprint 5B: dependências locais, CSP, zero pedidos externos, sem internet, mapa |
| `npm run test:browser:sprint5b-notificacoes` | Sprint 5B: avisos de toma sem duplicados (recarregar, vários separadores, só leitura) e limite de 30 min |
| `npm run test:etapa1` | teste no browser da Etapa 1 (Python); arranca o próprio servidor local |
| `npm run test:all` | todas as suites (unitários, browser e Etapa 1), mesmo que alguma falhe; tabela final com aprovadas/falhadas por suite e o total; registos em `test-results/`; código de saída 1 se alguma falhar |
| `npm run test:browser:sprint5c-dados` | Sprint 5C: reciclagem com dados em formato inesperado, mensagem de lista ilegível, cor das interações |
| `npm run test:browser:sprint5b-armazenamento` | Sprint 5B: mensagens certas para armazenamento cheio, bloqueado, danificado e só de leitura |

Os testes de browser arrancam um servidor local próprio numa porta livre, por isso não é preciso ter a app aberta.
Também aceitam um URL: `node tests/browser/sprint2.e2e.js http://127.0.0.1:8765/index.html` e
`python tests/browser/teste-browser-etapa1.py http://127.0.0.1:8765/index.html <pasta-para-capturas>`.

Se o Python não se chamar `python3` (Linux/macOS) ou `python` (Windows), indica-o com a variável `PYTHON`.

## Dependências locais (Sprint 5B)

A app já não usa CDN. O Tailwind é compilado para `css/tailwind.css` e o Leaflet, a Manrope e os Material Icons
estão em `vendor/`, com as versões fixadas em `package.json`. Depois de mudar classes em `index.html` ou `js/`:

```
npm run build:css      # regenera css/tailwind.css
npm run build:vendor   # só se mudar a versão do Leaflet ou das letras
```

O teste `sprint5b-seguranca` falha se `css/tailwind.css` não corresponder ao código atual.

## Datas nos testes

As datas dos dados de teste seguem o relógio do contexto do Playwright (`ctx.clock`), no fuso de Lisboa, e não a
data do computador. Para confirmar que um teste não depende da data real (Linux, com `faketime` instalado):

```
echo "delete process.env.LD_PRELOAD; delete process.env.FAKETIME;" > /tmp/sem-faketime.js
FAKETIME_DONT_FAKE_MONOTONIC=1 faketime -f "@2027-06-01 09:00:00" node -r /tmp/sem-faketime.js tests/browser/sprint4.e2e.js
```

(muda só a data do processo de teste; o browser arranca normalmente)

## Fuso horário

A app usa de propósito o fuso horário do dispositivo: os lembretes seguem o relógio do utente.
Para os testes não dependerem da máquina:

- Vitest: `vitest.config.mjs` fixa `TZ=Europe/Lisbon`, e um teste confirma o fuso antes dos testes de mudança de hora.
- Browser: todos os contextos do Playwright usam `timezoneId: 'Europe/Lisbon'`. Um contexto em `America/New_York` confirma que a app segue o fuso do dispositivo.

Para confirmar que os resultados não dependem do fuso da máquina: `TZ=America/New_York npm test` e `TZ=Asia/Tokyo npm run test:browser`.

## Sem acesso à internet para o Chromium

`npm run browsers` descarrega o browser do servidor do Playwright. Se já existir uma instalação dos browsers do Playwright 1.63.0 noutra pasta, indica-a com `PLAYWRIGHT_BROWSERS_PATH=<pasta>`.

## Capturas de ecrã

`DM_SHOTS=<pasta> npm run test:browser:sprint3` guarda capturas de ecrã e o PDF do relatório nessa pasta.
Os testes da Sprint 3 fixam o relógio (`clock.setFixedTime`) nos cenários que dependem da hora.
