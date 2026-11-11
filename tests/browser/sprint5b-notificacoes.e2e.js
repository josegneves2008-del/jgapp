/**
 * Testes do Sprint 5B, fase 2 da DailyMed: fiabilidade das notificações de toma (P1-2, P1-3 e P2-1 da auditoria
 * de 11/11/2026). Chromium real (Playwright), relógio simulado, Web Locks e BroadcastChannel reais.
 *
 * Para v1 e para v2, separadamente:
 *  1. abrir antes da hora do lembrete;            5. separador só de leitura;
 *  2. abrir depois da hora prevista;              6. várias verificações no mesmo minuto;
 *  3. recarregar dentro da janela de aviso;       7. atrasos dentro e fora dos 30 minutos;
 *  4. dois separadores ao mesmo tempo;            8. tomas e histórico intactos.
 * E os casos exatos da auditoria (N1, N2, N3).
 *
 * A API Notification é simulada: cada aviso fica registado com a hora (window.__shown) e a permissão é "granted".
 * Dados fictícios ("DEMO"); nenhum pedido sai para a internet.
 *
 * Uso: node tests/browser/sprint5b-notificacoes.e2e.js   (arranca um servidor local próprio)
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
// 10/11/2026 em Lisboa = UTC+0
const at = (hhmm) => new Date('2026-11-10T' + hhmm + ':00Z');
const MIN = 60 * 1000;
const NOTIF_MOCK = `(() => {
  window.__shown = [];
  function N(title, o) { window.__shown.push({ at: new Date().toISOString().slice(11, 16), body: (o && o.body) || '' }); }
  Object.defineProperty(N, 'permission', { get: () => 'granted' });
  N.requestPermission = () => Promise.resolve('granted');
  window.Notification = N;
})();`;
function v1Seed() {
  return {
    dailymed_onboarding_done: 'true',
    dailymed_settings: JSON.stringify({ notifications: true, theme: 'light' }),
    dailymed_medications: JSON.stringify([
      { id: 'm1', name: 'DEMO Alfa', dosage: '500 mg', quantity: 40, isActive: true, category: 'Febre', expiryDate: '2027-05-01' },
      { id: 'm2', name: 'DEMO Beta', dosage: '5 ml', quantity: 40, isActive: true, category: 'Tosse', expiryDate: '2027-05-01' },
    ]),
    dailymed_reminders: JSON.stringify([
      { id: 'r1', medicationId: 'm1', times: ['08:00', '20:00'], time: '08:00', startDate: '2026-01-01', isActive: true },
      { id: 'r2', medicationId: 'm2', times: ['13:00'], time: '13:00', startDate: '2026-01-01', isActive: true },
    ]),
    dailymed_medication_history: JSON.stringify([{ medicationName: 'DEMO Alfa', dosage: '500 mg', dateTime: '09/11/2026, 08:05:00', notes: '' }]),
  };
}

async function main() {
  if (!BASE) { var srv = await serve(); BASE = 'http://127.0.0.1:' + srv.address().port + '/index.html'; }
  const browser = await chromium.launch();
  const errors = [];

  async function newCtx(time) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT' });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await ctx.addInitScript(NOTIF_MOCK);
    await ctx.clock.install({ time });
    return ctx;
  }
  async function openPage(ctx, seed) {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('dialog', (d) => d.accept());
    await p.goto(BASE + '#home');
    if (seed) { await p.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, seed); await p.reload(); }
    await p.waitForFunction(() => window.DMStore && window.DMNotify && document.getElementById('app').innerHTML.length > 0);
    return p;
  }
  async function settle(ctx, ms = 2000) { await ctx.clock.runFor(ms); }
  /** O separador escritor é eleito com Web Locks (tempo real, fora do relógio simulado): esperar por ele. */
  async function writerReady(p, ctx) { await p.waitForFunction(() => DMStore.status().isWriter, null, { timeout: 10000 }); await ctx.clock.runFor(500); }
  const shown = (p) => p.evaluate(() => window.__shown);
  const isWriter = (p) => p.evaluate(() => DMStore.status().isWriter);
  const snapshot = (p) => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });

  // ---- dados v2: migração feita pela própria app, às 06:00 (antes de qualquer lembrete) ----
  let V2SEED;
  {
    const ctx = await newCtx(at('06:00')); const p = await openPage(ctx, v1Seed());
    await p.waitForFunction(() => DMStore.status().isWriter);
    await p.evaluate(() => DMStore.migrate()); await p.reload();
    await p.waitForFunction(() => window.DMStore && DMStore.status().isWriter && DMStore.mode() === 'v2');
    V2SEED = await snapshot(p);
    await ctx.close();
  }

  for (const mode of ['v1', 'v2']) {
    const seed = () => (mode === 'v1' ? v1Seed() : Object.assign({}, V2SEED)); // sempre uma cópia
    const dataKeys = mode === 'v1' ? ['dailymed_medications', 'dailymed_medication_history'] : Object.keys(V2SEED).filter((k) => /^dailymed_v2|^dailymed_schema|^dailymed_medications|^dailymed_reminders|^dailymed_medication_history/.test(k));

    // 1. abrir antes da hora; o aviso chega à hora certa, uma vez
    current = mode + ' · 1. antes da hora';
    {
      const ctx = await newCtx(at('07:50')); const p = await openPage(ctx, seed()); await settle(ctx); await writerReady(p, ctx);
      const before = await snapshot(p);
      chk('ao abrir às 07:50: nenhum aviso', (await shown(p)).length === 0, await shown(p));
      await ctx.clock.runFor(10 * MIN + 30 * 1000); // 08:00:30 (+2 s do settle)
      const s1 = await shown(p);
      chk('às 08:00: exatamente 1 aviso, para DEMO Alfa', s1.length === 1 && /DEMO Alfa/.test(s1[0].body) && s1[0].at === '08:00', s1);
      await ctx.clock.runFor(40 * MIN); // 08:40: a verificação de minuto a minuto não repete
      chk('até às 08:40 (40 verificações periódicas): continua 1 aviso', (await shown(p)).length === 1, await shown(p));
      const after = await snapshot(p);
      chk('tomas e histórico intactos', dataKeys.every((k) => before[k] === after[k]), dataKeys.filter((k) => before[k] !== after[k]));
      if (mode === 'v2') chk('v2: os avisos não escrevem nada no armazenamento', JSON.stringify(before) === JSON.stringify(after));
      await ctx.close();
    }

    // 2. abrir depois da hora (dentro dos 30 min) e 3. recarregar dentro da janela (auditoria N2)
    current = mode + ' · 2/3. depois da hora e recarregar';
    {
      const ctx = await newCtx(at('08:10')); const p = await openPage(ctx, seed()); await settle(ctx); await writerReady(p, ctx);
      const s1 = await shown(p);
      chk('ao abrir às 08:10: 1 aviso (lembrete das 08:00, dentro dos 30 min)', s1.length === 1 && /DEMO Alfa/.test(s1[0].body), s1);
      await ctx.clock.runFor(3 * MIN);
      await p.reload(); await p.waitForFunction(() => window.DMNotify && document.getElementById('app').innerHTML.length > 0); await settle(ctx); await writerReady(p, ctx);
      chk('recarregar às 08:13 (auditoria N2): nenhum aviso repetido', (await shown(p)).length === 0, await shown(p));
      await ctx.clock.runFor(10 * MIN);
      chk('depois de recarregar, 10 minutos depois: continua sem repetir', (await shown(p)).length === 0, await shown(p));
      chk('o registo da sessão é só deste separador (sessionStorage, não localStorage)', await p.evaluate(() => !!sessionStorage.getItem('dailymed_notify_session') && !Object.keys(localStorage).some((k) => /notify/.test(k))));
      await ctx.close();
    }

    // 4. dois separadores ao mesmo tempo (auditoria N3) e 5. separador só de leitura
    current = mode + ' · 4/5. dois separadores';
    {
      const ctx = await newCtx(at('07:58')); const a = await openPage(ctx, seed()); await settle(ctx); await writerReady(a, ctx);
      const b = await openPage(ctx, null); await settle(ctx);
      chk('A é o separador escritor; B é só de leitura', (await isWriter(a)) === true && (await isWriter(b)) === false);
      await ctx.clock.runFor(3 * MIN); // 08:01
      const sa = await shown(a), sb = await shown(b);
      chk('às 08:00 com dois separadores: 1 aviso no total (no escritor)', sa.length === 1 && sb.length === 0, { sa, sb });
      await ctx.clock.runFor(5 * MIN);
      chk('separador só de leitura: 0 avisos em 5 minutos (auditoria N1: não repete a cada minuto)', (await shown(b)).length === 0 && (await shown(a)).length === 1, { a: await shown(a), b: await shown(b) });
      chk('B soube do aviso do A (BroadcastChannel)', await b.evaluate((k) => DMNotify.wasNotified(k), mode === 'v1' ? 'v1|r1|2026-11-10|08:00' : 'v2|r1|2026-11-10|08:00'));
      // o escritor fecha: B passa a escritor e NÃO repete o aviso
      await a.close(); await settle(ctx, 3000);
      chk('A fechado: B passa a escritor', await b.waitForFunction(() => DMStore.status().isWriter, null, { timeout: 10000 }).then(() => true, () => false));
      await ctx.clock.runFor(500);
      await ctx.clock.runFor(5 * MIN);
      chk('B como novo escritor, dentro dos 30 min: não repete o aviso das 08:00', (await shown(b)).length === 0, await shown(b));
      // novo horário depois da troca: B avisa uma vez
      await ctx.clock.setSystemTime(at('12:58')); await ctx.clock.runFor(3 * MIN);
      const s13 = await shown(b);
      chk('às 13:00 (outro horário): o novo escritor avisa 1 vez', s13.length === 1 && /DEMO Beta/.test(s13[0].body), s13);
      await ctx.close();
    }
    {
      // dois separadores abertos DEPOIS da hora (os dois arrancam dentro da janela)
      const ctx = await newCtx(at('08:05'));
      const a = await openPage(ctx, seed()); const b = await openPage(ctx, null); const c = await openPage(ctx, null);
      await settle(ctx, 3000); await writerReady(a, ctx); await ctx.clock.runFor(2 * MIN);
      const n = (await shown(a)).length + (await shown(b)).length + (await shown(c)).length;
      chk('três separadores abertos às 08:05: 1 aviso no total', n === 1, n);
      await ctx.close();
    }

    // 6. várias verificações no mesmo minuto
    current = mode + ' · 6. mesmo minuto';
    {
      const ctx = await newCtx(at('08:02')); const p = await openPage(ctx, seed()); await settle(ctx); await writerReady(p, ctx);
      await p.evaluate(() => { checkDueRemindersNow(); checkDueRemindersNow(); scheduleReminderNotifications(); checkDueRemindersNow(); });
      await ctx.clock.runFor(30 * 1000);
      chk('arranque + 4 verificações seguidas no mesmo minuto: 1 aviso', (await shown(p)).length === 1, await shown(p));
      chk('as tentativas seguintes ficaram registadas como "repetido"', await p.evaluate(() => DMNotify.log().filter((l) => /\|08:00$/.test(l.key) && l.decision === 'repetido').length >= 3));
      await ctx.close();
    }

    // 7. atrasos dentro e fora dos 30 minutos (P2-1; auditoria N1: 08:00 avisado às 11:30)
    current = mode + ' · 7. atrasos';
    // o limite exato (08:30:00) está nos testes unitários (o arranque da app demora uma fração de segundo)
    for (const [hhmm, expected] of [['08:29', 1], ['08:31', 0], ['11:30', 0]]) {
      const ctx = await newCtx(at(hhmm)); const p = await openPage(ctx, seed()); await settle(ctx); await writerReady(p, ctx);
      await ctx.clock.runFor(2 * MIN);
      chk('aberto às ' + hhmm + ': ' + expected + ' aviso(s) do lembrete das 08:00', (await shown(p)).length === expected, await shown(p));
      if (hhmm === '11:30') {
        if (mode === 'v2') {
          chk('fora da janela, a toma das 08:00 continua visível "por registar" na Home', await p.evaluate(() => { const r = document.querySelector('[data-slot-row="r1|2026-11-10|08:00"]'); return !!r && r.dataset.status === 'por_registar'; }));
          await p.click('[data-slot-row="r1|2026-11-10|08:00"] [data-action="dose-taken"]'); await p.waitForTimeout(400);
          chk('… e pode ser registada ("Tomei") normalmente', await p.evaluate(() => DMStore.getV2().doseRecords.some((r) => r.slotKey === 'r1|2026-11-10|08:00' && r.status === 'taken' && !r.voidedAt)));
          chk('registar não gera aviso', (await shown(p)).length === 0);
        } else {
          await p.evaluate(() => { location.hash = '#lembretes'; }); await p.waitForTimeout(400);
          chk('fora da janela, o lembrete continua em Lembretes com "Tomado" disponível', await p.evaluate(() => !!document.querySelector('.taken-btn[data-id="r1"]')));
          await p.click('.taken-btn[data-id="r1"]'); await p.waitForTimeout(400);
          chk('… e pode ser registado normalmente (histórico +1)', await p.evaluate(() => JSON.parse(localStorage.getItem('dailymed_medication_history')).length === 2));
          chk('registar não gera aviso', (await shown(p)).length === 0);
        }
      }
      await ctx.close();
    }

    // avisos desligados nas Definições
    current = mode + ' · avisos desligados';
    {
      const s = seed(); s.dailymed_settings = JSON.stringify({ notifications: false, theme: 'light' });
      const ctx = await newCtx(at('07:59')); const p = await openPage(ctx, s); await settle(ctx); await writerReady(p, ctx); await ctx.clock.runFor(5 * MIN);
      chk('com os avisos desligados: nenhum aviso', (await shown(p)).length === 0);
      await ctx.close();
    }
  }

  // v2: "Adiar 15 min" → um aviso no fim do adiamento (uma vez); a toma registada não volta a avisar
  current = 'v2 · adiar e registar';
  {
    const ctx = await newCtx(at('08:01')); const p = await openPage(ctx, Object.assign({}, V2SEED)); await settle(ctx); await writerReady(p, ctx);
    chk('08:01: 1 aviso do horário', (await shown(p)).length === 1, await shown(p));
    await p.click('[data-slot-row="r1|2026-11-10|08:00"] [data-action="dose-snooze"]'); await p.waitForTimeout(300);
    chk('"Adiar 15 min" gravado', await p.evaluate(() => (DMStore.getV2().snoozes || []).some((s) => s.slotKey === 'r1|2026-11-10|08:00')));
    await ctx.clock.runFor(10 * MIN);
    chk('durante o adiamento: nenhum aviso novo', (await shown(p)).length === 1, await shown(p));
    await ctx.clock.runFor(7 * MIN); // passa o fim do adiamento (~08:16)
    const s = await shown(p);
    chk('fim do adiamento ("lembrar às …"): exatamente 1 aviso novo', s.length === 2 && s[1].at >= '08:16' && s[1].at <= '08:17', s);
    await p.reload(); await p.waitForFunction(() => window.DMNotify && document.getElementById('app').innerHTML.length > 0); await settle(ctx); await writerReady(p, ctx);
    await ctx.clock.runFor(5 * MIN);
    chk('recarregar depois: nem o aviso do horário nem o do adiamento se repetem', (await shown(p)).length === 0, await shown(p));
    await p.click('[data-slot-row="r1|2026-11-10|08:00"] [data-action="dose-taken"]'); await p.waitForTimeout(300);
    await ctx.clock.runFor(10 * MIN);
    chk('toma registada: sem mais avisos', (await shown(p)).length === 0);
    await ctx.close();
  }
  {
    // registar "Tomei" antes de o temporizador disparar: o aviso desse horário já não aparece
    const ctx = await newCtx(at('12:58')); const p = await openPage(ctx, Object.assign({}, V2SEED)); await settle(ctx); await writerReady(p, ctx);
    await ctx.clock.runFor(5 * MIN); // controlo: sem registo, às 13:00 há 1 aviso
    const n0 = (await shown(p)).length;
    await ctx.close();
    const ctx2 = await newCtx(at('12:58')); const q = await openPage(ctx2, Object.assign({}, V2SEED)); await settle(ctx2); await writerReady(q, ctx2);
    const rec = await q.evaluate(() => DMStore.applyV2({ operationId: 'op-cedo', type: 'record_dose', reminderId: 'r2', date: '2026-11-10', time: '13:00', status: 'taken' }));
    chk('controlo: sem registo, o lembrete das 13:00 avisa 1 vez', n0 === 1, n0);
    chk('toma das 13:00 registada às 12:58', rec && rec.status === 'applied', rec);
    await ctx2.clock.runFor(5 * MIN);
    chk('… e às 13:00 não aparece aviso (o temporizador verifica o registo)', (await shown(q)).length === 0, await shown(q));
    await ctx2.close();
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
