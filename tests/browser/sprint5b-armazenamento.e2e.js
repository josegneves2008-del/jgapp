/**
 * Testes do Sprint 5B, fase 3 da DailyMed: mensagens certas quando a gravação falha (P2-3 e P2-4 da auditoria).
 *
 * Situações (v1 e v2 onde se aplica):
 *  1. armazenamento cheio (QuotaExceededError) — reciclagem, definições, lista de viagem e registo de toma v2;
 *  2. localStorage bloqueado pelo browser (dados de sites bloqueados) — aviso próprio, sem "dados danificados";
 *  2b. gravação recusada por segurança (SecurityError só ao gravar);
 *  3. dados efetivamente danificados — continua a dizer que estão danificados;
 *  4. separador só de leitura — continua a dizer "só de leitura" e porquê;
 *  5. falha sem causa conhecida — mensagem genérica de sempre.
 * Em todas: nada é gravado nem alterado e a página não diz que guardou.
 *
 * Dados fictícios ("DEMO"); nenhum pedido sai para a internet.
 * Uso: node tests/browser/sprint5b-armazenamento.e2e.js   (arranca um servidor local próprio)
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
function seed() {
  return {
    dailymed_onboarding_done: 'true',
    dailymed_settings: JSON.stringify({ notifications: false, theme: 'light' }),
    dailymed_medications: JSON.stringify([{ id: 'm1', name: 'DEMO Alfa', dosage: '500 mg', quantity: 20, isActive: true, category: 'Febre', expiryDate: '2027-05-01' }]),
    dailymed_reminders: JSON.stringify([{ id: 'r1', medicationId: 'm1', times: ['08:00'], time: '08:00', startDate: '2026-01-01', isActive: true }]),
    dailymed_medication_history: JSON.stringify([{ medicationName: 'DEMO Alfa', dosage: '500 mg', dateTime: '09/11/2026, 08:05:00', notes: '' }]),
    dailymed_recycling_deliveries: JSON.stringify([{ id: 'rc1', date: '2026-10-01', boxes: 1, blisters: 0, bottles: 0, totalPackages: 1, greenUnits: 1, points: 10, pharmacyName: null }]),
  };
}
/** Faz o localStorage recusar gravações dailymed_* com o erro indicado (o sessionStorage não é afetado). */
const failWrites = (name) => `(() => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (this === window.localStorage && /^dailymed_/.test(k)) throw new DOMException('simulado', '${name}'); return o.call(this, k, v); }; })();`;

async function main() {
  if (!BASE) { var srv = await serve(); BASE = 'http://127.0.0.1:' + srv.address().port + '/index.html'; }
  const browser = await chromium.launch();
  const errors = [];
  async function newCtx(init) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT' });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await ctx.clock.setFixedTime(new Date('2026-11-10T11:30:00Z'));
    if (init) await ctx.addInitScript(init);
    return ctx;
  }
  async function newPage(ctx, data, opts = {}) {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { if (!opts.allowErrors) errors.push(e.message); else (p.__errs = p.__errs || []).push(e.message); });
    p.on('dialog', (d) => d.accept());
    await p.goto(BASE + '#home');
    if (data) { await p.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, data); await p.reload(); }
    await p.waitForFunction(() => window.DMStore && document.getElementById('app') && document.getElementById('app').innerHTML.length > 0);
    await p.waitForTimeout(300);
    return p;
  }
  const go = async (p, h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(300); };
  const text = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, sel);
  const snapshot = (p) => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
  const waitWriter = (p) => p.waitForFunction(() => DMStore.status().isWriter, null, { timeout: 10000 });
  async function toV2(p) { await waitWriter(p); await p.evaluate(() => DMStore.migrate()); await p.reload(); await p.waitForFunction(() => window.DMStore && DMStore.mode() === 'v2'); await waitWriter(p); }
  async function submitRecycling(p) { await go(p, '#reciclagem-registar'); await p.check('#rc-vol-pequeno'); await p.check('#rc-done'); await p.click('#rc-submit'); await p.waitForTimeout(400); }
  async function toggleTheme(p) { await go(p, '#definicoes'); await p.click('#setting-theme-dark'); await p.waitForTimeout(250); }

  // ------------------------------------------------------------------
  for (const mode of ['v1', 'v2']) {
    current = '1. armazenamento cheio (' + mode + ')';
    const ctx = await newCtx(); const p = await newPage(ctx, seed());
    if (mode === 'v2') await toV2(p); else await waitWriter(p);
    const before = await snapshot(p);
    await p.evaluate(failWrites('QuotaExceededError'));
    await submitRecycling(p);
    const rc = await text(p, '#rc-errors');
    chk('reciclagem: falha identificada como "cheio"', (await p.getAttribute('#rc-errors', 'data-failure')) === 'quota', await p.getAttribute('#rc-errors', 'data-failure'));
    chk('reciclagem: explica que o armazenamento está cheio e o que fazer', /armazenamento do browser para a DailyMed está cheio/.test(rc) && /libertar espaço/.test(rc) && /descarregar uma cópia/.test(rc), rc);
    chk('reciclagem (P2-3): já não diz "só de leitura" nem fala em perda de dados', !/só de leitura|perdid|apagad|danificad/i.test(rc), rc);
    chk('reciclagem: não navega nem diz que guardou', (await p.evaluate(() => location.hash)) === '#reciclagem-registar' && !/registada com sucesso/.test(await text(p, '#toast-reminder') || ''));
    await toggleTheme(p);
    const th = await text(p, '#set-theme-status');
    chk('definições: tema não muda e a mensagem diz que está cheio', await p.isChecked('#setting-theme-light') && /está cheio/.test(th) && !/só de leitura/.test(th), th);
    await go(p, '#checklist-viagem');
    const cb = p.locator('.travel-check').first();
    await cb.evaluate((e) => e.click()); await p.waitForTimeout(250);
    chk('lista de viagem: a caixa volta atrás e o aviso diz que está cheio', !(await cb.isChecked()) && /está cheio/.test(await text(p, '#toast-reminder') || ''), await text(p, '#toast-reminder'));
    if (mode === 'v2') {
      await go(p, '#home');
      await p.click('[data-slot-row="r1|2026-11-10|08:00"] [data-action="dose-taken"]'); await p.waitForTimeout(400);
      const t = await text(p, '#toast-reminder');
      chk('v2, registar toma: aviso diz que está cheio (e a toma não fica registada)', /está cheio/.test(t || '') && (await p.evaluate(() => !DMStore.getV2().doseRecords.some((r) => r.slotKey === 'r1|2026-11-10|08:00' && !r.voidedAt))), t);
    }
    chk('nada foi alterado no armazenamento', JSON.stringify(await snapshot(p)) === JSON.stringify(before));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = '2. localStorage bloqueado pelo browser';
  {
    const ctx = await newCtx(() => { Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('bloqueado', 'SecurityError'); } }); });
    const p = await newPage(ctx, null, { allowErrors: true });
    const banner = await text(p, '#dm-banners');
    chk('aviso próprio no topo: o browser não deixa usar o armazenamento', /não está a deixar a DailyMed aceder ao armazenamento/.test(banner || '') && (await p.locator('#btn-storage-reload').count()) === 1, banner);
    chk('P2-4: não diz que os dados ou o marcador estão danificados', !/danificad|marcador|incoerente/i.test(banner || ''), banner);
    chk('não promete recuperação e explica o que fazer (permitir dados de sites e recarregar)', !/recuper/i.test(banner || '') && /Permite os dados de sites/.test(banner || ''));
    await go(p, '#atualizar-dados');
    chk('ecrã de recuperação: explica o bloqueio e não oferece reparações que não podem funcionar', (await p.getAttribute('#recovery-reason', 'data-reason')) === 'storage_unavailable' && (await p.locator('[data-action="repair"]').count()) === 0, await text(p, '#recovery'));
    // sem armazenamento a app não sabe que as boas-vindas já foram vistas e mostra-as por cima: clique direto no elemento
    await go(p, '#definicoes'); await p.evaluate(() => document.getElementById('setting-theme-dark').click()); await p.waitForTimeout(250);
    const th = await text(p, '#set-theme-status');
    chk('definições: tentar mudar o tema explica o bloqueio', /não está a deixar a DailyMed usar o armazenamento/.test(th || '') && !/danificad|só de leitura/.test(th || ''), th);
    chk('a app abre e mostra a mensagem (sem ficar em branco)', ((await text(p, '#app')) || '').length > 50);
    await ctx.close();
  }
  {
    current = '2b. gravação recusada por segurança';
    const ctx = await newCtx(); const p = await newPage(ctx, seed()); await waitWriter(p);
    const before = await snapshot(p);
    await p.evaluate(failWrites('SecurityError'));
    await submitRecycling(p);
    chk('reciclagem: classificada como armazenamento indisponível', (await p.getAttribute('#rc-errors', 'data-failure')) === 'unavailable' && /dados de sites/.test(await text(p, '#rc-errors')), await text(p, '#rc-errors'));
    chk('nada foi alterado', JSON.stringify(await snapshot(p)) === JSON.stringify(before));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = '3. dados efetivamente danificados';
  {
    const c0 = await newCtx(); const v = await newPage(c0, seed()); await toV2(v); const V2DATA = await snapshot(v); await c0.close();
    const data = Object.assign({}, V2DATA, { dailymed_schema: '{isto não é json' });
    const ctx = await newCtx(); const p = await newPage(ctx, data); await p.waitForTimeout(300);
    const before = await snapshot(p);
    const banner = await text(p, '#dm-banners');
    chk('aviso de dados danificados mantém-se (é mesmo isso)', /marcador de versão está danificado/.test(banner || '') && /só de leitura/.test(banner || ''), banner);
    chk('não aparece o aviso de armazenamento bloqueado', (await p.locator('#btn-storage-reload').count()) === 0);
    await submitRecycling(p);
    const rc = await text(p, '#rc-errors');
    chk('reciclagem: falha identificada como "danificado"', (await p.getAttribute('#rc-errors', 'data-failure')) === 'damaged' && /estado incoerente/.test(rc) && !/está cheio/.test(rc), rc);
    chk('não promete recuperação automática', !/automaticamente/.test(rc));
    chk('nada foi alterado', JSON.stringify(await snapshot(p)) === JSON.stringify(before));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = '4. separador só de leitura';
  for (const mode of ['v1', 'v2']) {
    const ctx = await newCtx(); const a = await newPage(ctx, seed());
    if (mode === 'v2') await toV2(a); else await waitWriter(a);
    const b = await newPage(ctx, null); await b.waitForTimeout(300);
    chk(mode + ': segundo separador é só de leitura', (await b.evaluate(() => DMStore.status().blockReason)) === 'other_tab');
    const before = await snapshot(b);
    await submitRecycling(b);
    const rc = await text(b, '#rc-errors');
    chk(mode + ': reciclagem diz "só de leitura" e porquê (outro separador)', (await b.getAttribute('#rc-errors', 'data-failure')) === 'read_only' && /só de leitura/.test(rc) && /noutro separador/.test(rc) && !/está cheio/.test(rc), rc);
    await toggleTheme(b);
    chk(mode + ': definições dizem "só de leitura"', /só de leitura/.test(await text(b, '#set-theme-status')), await text(b, '#set-theme-status'));
    chk(mode + ': nada foi alterado', JSON.stringify(await snapshot(b)) === JSON.stringify(before));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = '5. falha sem causa conhecida';
  {
    const ctx = await newCtx(); const p = await newPage(ctx, seed()); await waitWriter(p);
    await p.evaluate(() => { DMStore.writeRaw = () => false; });
    await submitRecycling(p);
    const rc = await text(p, '#rc-errors');
    chk('mensagem genérica de sempre ("recusou a gravação"), sem inventar causa', (await p.getAttribute('#rc-errors', 'data-failure')) === 'write_failed' && /recusou a gravação/.test(rc) && !/cheio|só de leitura|danificad|dados de sites/.test(rc), rc);
    await ctx.close();
  }

  await browser.close();
  if (srv) srv.close();
  current = 'geral';
  chk('sem erros JavaScript da app (fora do caso do localStorage bloqueado)', errors.length === 0, errors);
  const fails = results.filter((r) => !r.ok);
  console.log('\n' + (results.length - fails.length) + ' de ' + results.length + ' verificações passaram.');
  if (fails.length) { console.log('FALHAS:'); fails.forEach((f) => console.log(' - [' + f.group + '] ' + f.name)); process.exit(1); }
}
main().catch((e) => { console.error(e); process.exit(2); });
