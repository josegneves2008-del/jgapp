/**
 * Testes do Sprint 5C, fase 5C-1 da DailyMed: reciclagem com dados em formato inesperado (P3-3, lado da leitura e
 * proteção da gravação feita na interface) e cor das interações (P1-6: o campo "color" dos dados é ignorado).
 *
 * O que fica para a fase 5C-2 (js/storage.js): distinguir JSON ilegível de "nada guardado" e recusar QUALQUER gravação
 * por cima de uma chave ilegível. Aqui só se confirma que, com JSON ilegível, a página abre sem erros.
 *
 * Dados fictícios ("DEMO"); nenhum pedido sai para a internet.
 * Uso: node tests/browser/sprint5c-dados.e2e.js   (arranca um servidor local próprio)
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
let BASE = process.argv[2] || null;
const results = [];
let current = '';
function chk(name, cond, extra) {
  const ok = !!cond;
  results.push({ group: current, name, ok });
  console.log((ok ? 'OK   ' : 'FAIL ') + '[' + current + '] ' + name + (ok || extra === undefined ? '' : '  → ' + JSON.stringify(extra).slice(0, 500)));
}
function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const p = decodeURIComponent(req.url.split('?')[0]);
      const file = path.join(ROOT, p === '/' ? 'index.html' : p);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}
const KEY = 'dailymed_recycling_deliveries';
function seed(recyclingRaw, meds) {
  const d = {
    dailymed_onboarding_done: 'true',
    dailymed_settings: JSON.stringify({ notifications: false, theme: 'light' }),
    dailymed_medications: JSON.stringify(meds || [{ id: 'm1', name: 'DEMO Alfa', dosage: '500 mg', quantity: 20, isActive: true, category: 'Febre', expiryDate: '2027-05-01' }]),
    dailymed_reminders: '[]',
  };
  if (recyclingRaw !== undefined) d[KEY] = recyclingRaw;
  return d;
}

async function main() {
  if (!BASE) { var srv = await serve(); BASE = 'http://127.0.0.1:' + srv.address().port + '/index.html'; }
  const browser = await chromium.launch();
  const errors = [];
  async function newCtx() {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT', acceptDownloads: true });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await ctx.clock.setFixedTime(new Date('2026-11-10T11:30:00Z'));
    return ctx;
  }
  async function newPage(ctx, data) {
    const p = await ctx.newPage();
    p.__errs = [];
    p.on('pageerror', (e) => { p.__errs.push(e.message); errors.push(e.message); });
    p.on('dialog', (d) => d.accept());
    await p.goto(BASE + '#home');
    await p.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, data);
    await p.reload();
    await p.waitForFunction(() => window.DMStore && document.getElementById('app').innerHTML.length > 0);
    await p.waitForFunction(() => DMStore.status().isWriter, null, { timeout: 10000 });
    await p.waitForTimeout(200);
    return p;
  }
  async function toV2(p) { await p.evaluate(() => DMStore.migrate()); await p.reload(); await p.waitForFunction(() => window.DMStore && DMStore.mode() === 'v2'); await p.waitForFunction(() => DMStore.status().isWriter, null, { timeout: 10000 }); }
  const go = async (p, h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(300); };
  const text = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, sel);
  const raw = (p) => p.evaluate((k) => localStorage.getItem(k), KEY);
  /** Atributo sem esperar pelo elemento (se não existir: null), para uma falha aparecer como FAIL e não como espera esgotada. */
  const attr = (p, sel, name) => p.evaluate(([s2, n]) => { const e = document.querySelector(s2); return e ? e.getAttribute(n) : null; }, [sel, name]);
  async function submit(p) { await go(p, '#reciclagem-registar'); await p.check('#rc-vol-pequeno'); await p.check('#rc-done'); await p.click('#rc-submit'); await p.waitForTimeout(400); }
  async function exportedKeys(p) {
    await go(p, '#definicoes');
    const dl = p.waitForEvent('download', { timeout: 8000 });
    await p.click('#btn-export');
    const file = await (await dl).path();
    return JSON.parse(fs.readFileSync(file, 'utf8')).keys;
  }

  // ------------------------------------------------------------------
  for (const mode of ['v1', 'v2']) {
    for (const [label, bad] of [['objeto', '{"x":1}'], ['texto', '"texto"'], ['número', '42'], ['null', 'null']]) {
      current = mode + ' · reciclagem guardada como ' + label;
      const ctx = await newCtx(); const p = await newPage(ctx, seed(mode === 'v1' ? bad : undefined));
      if (mode === 'v2') { await toV2(p); await p.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, bad]); await p.reload(); await p.waitForFunction(() => DMStore.status().isWriter, null, { timeout: 10000 }); }
      await go(p, '#reciclagem');
      chk('página da reciclagem: aviso de formato não reconhecido (e não "Ainda não registaste")', (await attr(p, '#rc-data-notice', 'data-state')) === 'unreadable' && (await p.locator('#rc-empty').count()) === 0, await text(p, '#app main'));
      chk('o aviso diz que não foi alterada e manda descarregar uma cópia', /Não foi alterada/.test(await text(p, '#rc-data-notice')) && /Descarrega uma cópia/.test(await text(p, '#rc-data-notice')));
      await go(p, '#reciclagem-historico');
      chk('histórico: o mesmo aviso, sem "Ainda não há entregas"', (await attr(p, '#rc-data-notice', 'data-state')) === 'unreadable' && (await p.locator('#rc-hist-empty').count()) === 0);
      await submit(p);
      const msg = await text(p, '#rc-errors');
      chk('registar entrega: recusado com a mensagem de lista ilegível (identifica a lista)', (await attr(p, '#rc-errors', 'data-failure')) === 'damaged_key' && /lista de entregas de reciclagem guardada neste browser está ilegível/.test(msg || ''), msg);
      chk('não navega nem diz que guardou', (await p.evaluate(() => location.hash)) === '#reciclagem-registar' && !/registada com sucesso/.test((await text(p, '#toast-reminder')) || ''));
      chk('o conteúdo guardado ficou exatamente igual', (await raw(p)) === bad, await raw(p));
      chk('sem erros JavaScript (antes: "list.push is not a function")', p.__errs.length === 0, p.__errs);
      if (label === 'objeto') {
        const keys = await exportedKeys(p);
        chk('a cópia exportada inclui o conteúdo bruto tal como está', keys[KEY] === bad, keys[KEY]);
      }
      await ctx.close();
    }
  }

  // ------------------------------------------------------------------
  current = 'lista com entradas inválidas';
  {
    const mixed = JSON.stringify([null, 5, 'x', [1],
      { id: 'a', date: '2026-10-02', boxes: 1, blisters: 1, bottles: 0, totalPackages: 2, greenUnits: 3, points: 20, pharmacyName: 'Farmácia DEMO' },
      { id: 'rc1', volume: 'pequeno', date: '2026-10-01' },
      { id: 'b', date: '2026-10-03', totalPackages: '5', greenUnits: 'x', points: '10', pharmacyName: 7 }]);
    const ctx = await newCtx(); const p = await newPage(ctx, seed(mixed));
    await go(p, '#reciclagem');
    chk('aviso: 4 registos não puderam ser lidos (e continuam guardados)', (await attr(p, '#rc-data-notice', 'data-state')) === 'partial' && /^4 registos/.test(await text(p, '#rc-data-notice span:last-child')) && /Continuam guardados/.test(await text(p, '#rc-data-notice')), await text(p, '#rc-data-notice'));
    chk('contagem só com as 3 entregas legíveis (incluindo a antiga e a incompleta)', (await text(p, '#rc-count')) === '3', await text(p, '#rc-count'));
    chk('pontos são um número (20), não texto colado ("02010")', /\b20\b/.test((await text(p, '#rc-game')) || '') && !/02010|2010/.test((await text(p, '#rc-game')) || ''), await text(p, '#rc-game'));
    await go(p, '#reciclagem-historico');
    chk('histórico mostra as 3 entregas legíveis e o mesmo aviso', (await p.locator('.ds-rc-entry').count()) === 3 && (await attr(p, '#rc-data-notice', 'data-state')) === 'partial');
    const before = JSON.parse(await raw(p));
    await submit(p);
    const after = JSON.parse(await raw(p));
    chk('registar entrega funciona (a lista é uma lista)', after.length === before.length + 1 && (await p.evaluate(() => location.hash)) === '#reciclagem');
    chk('as entradas que não se leem NÃO são descartadas ao gravar', JSON.stringify(after.slice(0, before.length)) === JSON.stringify(before));
    chk('sem erros JavaScript', p.__errs.length === 0, p.__errs);
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'JSON ilegível (proteção completa na fase 5C-2)';
  {
    const ctx = await newCtx(); const p = await newPage(ctx, seed('[{'));
    await go(p, '#reciclagem'); await go(p, '#reciclagem-historico');
    chk('as páginas abrem sem erros JavaScript', p.__errs.length === 0 && ((await text(p, '#app')) || '').length > 50, p.__errs);
    chk('o conteúdo não é alterado só por abrir as páginas', (await raw(p)) === '[{');
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'lista normal (sem regressões)';
  for (const mode of ['v1', 'v2']) {
    const ok = JSON.stringify([{ id: 'a', date: '2026-10-02', boxes: 1, blisters: 1, bottles: 0, totalPackages: 2, greenUnits: 3, points: 20, pharmacyName: null }]);
    const ctx = await newCtx(); const p = await newPage(ctx, seed(ok));
    if (mode === 'v2') await toV2(p);
    await go(p, '#reciclagem');
    chk(mode + ': sem aviso, 1 entrega', (await p.locator('#rc-data-notice').count()) === 0 && (await text(p, '#rc-count')) === '1');
    await submit(p);
    chk(mode + ': registar continua a funcionar', JSON.parse(await raw(p)).length === 2 && (await p.evaluate(() => location.hash)) === '#reciclagem');
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await newPage(ctx, seed(undefined));
    await go(p, '#reciclagem');
    chk('nada guardado: estado vazio normal ("Ainda não registaste"), sem aviso', (await p.locator('#rc-empty').count()) === 1 && (await p.locator('#rc-data-notice').count()) === 0);
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'P1-6: cor da interação moderada';
  for (const mode of ['v1', 'v2']) {
    const meds = [{ id: 'x', name: 'Xarelto 20 mg', dosage: '20 mg', quantity: 10, isActive: true }, { id: 'b', name: 'Brufen 400', dosage: '400 mg', quantity: 10, isActive: true }];
    const ctx = await newCtx(); const p = await newPage(ctx, seed(undefined, meds));
    if (mode === 'v2') await toV2(p);
    await go(p, '#medicacao-interacoes');
    const r = await p.evaluate(() => {
      const items = [...document.querySelectorAll('#app li')].filter((e) => /Xarelto/.test(e.textContent));
      return { n: items.length, borders: items.map((e) => getComputedStyle(e).borderLeftColor), sev: items.map((e) => /Gravidade indicada: moderada/.test(e.textContent)), tone: DailyMedCore.INTERACTION_TONES.moderada };
    });
    chk(mode + ': Xarelto + Brufen mostrada com a cor da paleta para "moderada" (laranja #E65100)', r.n > 0 && r.borders.every((b) => b === 'rgb(230, 81, 0)') && r.tone === '#E65100', r);
    chk(mode + ': classificação clínica inalterada ("Gravidade indicada: moderada")', r.sev.every(Boolean), r);
    chk(mode + ': nenhum elemento da página usa o verde antigo (#2E7D32) do campo "color" dos dados', await p.evaluate(() => ![...document.querySelectorAll('#app *')].some((e) => { const c = getComputedStyle(e); return [c.color, c.backgroundColor, c.borderLeftColor].includes('rgb(46, 125, 50)'); })));
    await ctx.close();
  }
  {
    const dataJs = fs.readFileSync(path.join(ROOT, 'js', 'data.js'), 'utf8');
    chk('o valor antigo continua no data.js, sem alterações (decisão 5: fica até à revisão farmacêutica)', /id: 'xarelto-brufen', severity: 'moderada', color: '#2E7D32'/.test(dataJs));
  }

  await browser.close();
  if (srv) srv.close();
  current = 'geral';
  chk('sem erros JavaScript da app', errors.length === 0, errors);
  const fails = results.filter((r) => !r.ok);
  console.log('\n' + (results.length - fails.length) + ' de ' + results.length + ' verificações passaram.');
  if (fails.length) { console.log('FALHAS:'); fails.forEach((f) => console.log(' - [' + f.group + '] ' + f.name)); process.exit(1); }
}
main().catch((e) => { console.error(e); process.exit(2); });
