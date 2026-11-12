# Sprint 5C — Proteção dos dados

Base: Sprint 5B validado (commit `45e269e`). Decisões aprovadas pelo José a 11/11/2026:

1. `js/storage.js` pode ser alterado **só na fase 5C-2**, para ler com diagnóstico (ausente, válido, ilegível, tipo
   errado), impedir gravações por cima de dados ilegíveis e identificar a chave (P1-1, P3-3 e a leitura do P1-4).
   `js/v2-store.js`, `js/v2-core.js` e os outros ficheiros protegidos não são alterados.
2. Instalações **comprovadamente vazias** começam em v2, reutilizando `DMStore.migrate()` (fase 5C-3).
3. Instalações com chaves v1, mesmo só com `[]`, ficam em v1 (atualização manual de sempre).
4. Listas ilegíveis: só mensagem e exportação (com o conteúdo bruto). Sem "recomeçar", sem eliminação, sem reparação
   automática, sem chaves novas de recuperação.
5. A cor antiga da interação "moderada" fica no `data.js` e no `tailwind.config.js` (não controla a cor mostrada;
   a prioridade é a revisão farmacêutica).

## Fase 5C-1 — sem ficheiros protegidos

**Funções puras (`js/core.js`)** — não leem nem escrevem armazenamento; recebem o texto guardado e devolvem um
diagnóstico, por isso servem para o localStorage de hoje e para SQLite/Preferences no futuro:

- `classifyStoredJson(raw, kind)` → `absent` (nada guardado: null, undefined ou texto vazio, como o `getJson`
  sempre tratou), `ok`, `corrupt` (JSON inválido) ou `wrong_type` (JSON válido do tipo errado, ex.: um objeto ou
  `null` onde devia estar uma lista). Vai ser usada pelo `storage.js` na fase 5C-2.
- `recyclingEntries(valor)` → separa as entregas que são objetos das que não se conseguem ler (null, números,
  texto, listas); `listOk: false` quando o valor guardado nem sequer é uma lista. Registos antigos ou incompletos
  (ex.: só `{ volume, date }`) continuam válidos.
- `recyclingNumber(v)` → só números finitos e não negativos contam (antes, `"5"` fazia `"05"` nos totais).

**Reciclagem (`js/app.js`) — P3-3, lado da leitura e da interface:**

- Lista guardada que não é uma lista: a página e o histórico mostram um aviso ("formato que a app não reconhece…
  Não foi alterada… Descarrega uma cópia") em vez de "Ainda não registaste nenhuma entrega".
- Entradas que não se leem: aviso com o número de registos não contados ("continuam guardados sem alterações");
  contagem e totais só com as entregas legíveis.
- Registar uma entrega sobre uma lista que não é lista: recusado com a mensagem de lista ilegível, sem gravar e sem
  erro JavaScript (antes: `list.push is not a function`). A gravação fica também protegida contra exceções.
- Ao gravar numa lista com entradas ilegíveis, essas entradas **não** são descartadas.

**Mensagem nova (`js/storage-status.js`):** `damaged_key` — diz qual é a lista afetada, com a concordância certa
("a lista de entregas de reciclagem guardada…", "o histórico de tomas guardado…", "as definições guardadas…"),
que a app não grava por cima, que o conteúdo continua como estava e que se deve descarregar uma cópia. Não promete
reparação. A exportação já inclui o conteúdo bruto de todas as chaves `dailymed_*` (confirmado por teste).

**P1-6:** sem alterações (decisão 5). Teste novo confirma, em v1 e v2, que Xarelto + Brufen aparece com a cor da
paleta para "moderada" (`#E65100`), que a classificação clínica não mudou e que o verde antigo não é usado.

**Fica para a fase 5C-2 (`js/storage.js`):** JSON ilegível ainda é lido como "nada guardado" pelo `getJson`, por isso
uma gravação nova ainda pode escrever por cima (P1-1 e o resto do P3-3). Nesta fase só se confirma que as páginas
abrem sem erros e que abrir não altera nada.

**Testes:** `tests/sprint5c-dados.test.js` (17) e `tests/browser/sprint5c-dados.e2e.js` (80 verificações).
