/**
 * Testes no browser (Chromium real, via Playwright) do Sprint 4, fase 3 da DailyMed:
 * Calendário e Histórico no design system — só leitura (abrir e filtrar não altera dados),
 * navegação entre meses, seleção de dias (rato e teclado), filtros, estados dos registos, importados,
 * muitos registos, estados vazios, dados v1, responsividade (320 px, iPhone SE, Pixel 7, desktop), temas e contraste.
 * Dados 100% fictícios. localStorage, sessionStorage e histórico do browser reais.
 *
 * Uso: node tests/browser/sprint4-calendario.e2e.js   (arranca um servidor local próprio)
 *      DM_SHOTS=<pasta> node tests/browser/sprint4-calendario.e2e.js   (guarda capturas de ecrã)
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const SHOTS = process.env.DM_SHOTS || null;
let BASE = process.argv[2] || null;
const results = [];
let current = '';
function chk(name, cond, extra) {
  const ok = !!cond;
  results.push({ group: current, name, ok });
  console.log((ok ? 'OK   ' : 'FAIL ') + '[' + current + '] ' + name + (ok || extra === undefined ? '' : '  → ' + JSON.stringify(extra)));
}
function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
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

const PNG_1x1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
function isoDay(offset) { const d = new Date(); d.setDate(d.getDate() + offset); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function v1Data() {
  return {
    dailymed_onboarding_done: 'true',
    dailymed_medications: JSON.stringify([
      { id: 'm1', name: 'DEMO Alfa', dosage: '500 mg', substance: 'Substância Teste Alfa', posology: '1 comprimido de manhã (texto fictício)', quantity: 10, isActive: true, category: 'Febre', expiryDate: isoDay(400), imageUri: PNG_1x1 },
      { id: 'm2', name: 'DEMO Beta', dosage: '5 ml', substance: 'Substância Teste Beta', quantity: 3, isActive: true, category: 'Tosse', expiryDate: isoDay(20) },
      { id: 'm3', name: 'DEMO Gama', dosage: '10 mg', substance: 'Outra Substância', quantity: 0, isActive: false, category: 'Pele', expiryDate: isoDay(-5) },
    ]),
    dailymed_reminders: JSON.stringify([
      { id: 'r1', medicationId: 'm1', times: ['08:00', '20:00'], time: '08:00', startDate: '2026-01-01', isActive: true },
      { id: 'r2', medicationId: 'm2', times: ['13:00'], time: '13:00', startDate: '2026-01-01', isActive: true },
    ]),
    dailymed_medication_history: JSON.stringify([{ medicationName: 'DEMO Alfa', dosage: '500 mg', dateTime: '02/11/2026, 08:05:00' }]),
    dailymed_settings: JSON.stringify({ notifications: false, theme: 'light' }),
  };
}

async function main() {
  let srv = null;
  if (!BASE) { srv = await serve(); BASE = 'http://127.0.0.1:' + srv.address().port + '/index.html'; }
  const ORIGIN = BASE.replace(/\/index\.html.*$/, '');
  const browser = await chromium.launch();
  const errors = [];
  const fresh = async (opts = {}) => browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }, opts));
  async function newPage(ctx) {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { if (!/tailwind/i.test(e.message)) errors.push(e.message); });
    p.on('dialog', (d) => d.accept());
    return p;
  }
  async function ready(p) { await p.waitForFunction(() => window.DMStore && document.getElementById('app') && document.getElementById('app').innerHTML.length > 0); await p.waitForTimeout(200); }
  async function hash(p) { return p.evaluate(() => location.hash); }
  async function go(p, h) { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(250); }
  async function clickBack(p) { await p.click('.back-btn'); await p.waitForTimeout(350); return hash(p); }
  async function snapshot(p) { return p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; }); }
  async function shot(p, name) { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true }); }
  /** Instalação v2 fictícia (migração feita pela própria app). */
  async function v2Install(ctx) {
    const p = await newPage(ctx);
    await p.goto(BASE + '#home');
    await p.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, v1Data());
    await p.reload(); await ready(p);
    await p.waitForFunction(() => DMStore.status().isWriter);
    await p.evaluate(() => DMStore.migrate());
    await p.evaluate(() => { DMStore.applyV2({ operationId: 'cfg1', type: 'stock_config', medicationId: 'm1', unit: 'comprimido', amountPerDose: 1, initialQuantity: 10 });
      DMStore.applyV2({ operationId: 'cfg2', type: 'stock_config', medicationId: 'm2', unit: 'ml', amountPerDose: 5, initialQuantity: 15 }); });
    await p.goto(BASE + '#home'); await p.reload(); await ready(p); await p.waitForFunction(() => DMStore.status().isWriter);
    return p;
  }
  /** Abre a app numa sessão nova do separador, vindo de uma página "de fora" (simula chegar de outro site). */
  async function openFresh(ctx, h) {
    const p = await newPage(ctx);
    await p.goto(ORIGIN + '/css/custom.css'); // página de fora do percurso da app (mesmo servidor)
    await p.goto(BASE + h); await ready(p);
    return p;
  }

  async function clockCtx(isoUtc, opts) { const ctx = await fresh(opts); await ctx.clock.setFixedTime(new Date(isoUtc)); return ctx; }
  const NOW = '2026-11-06T09:30:00Z'; // 09:30 em Lisboa (sexta-feira)
  const slotStates = (p) => p.$$eval('#slots-today .slot-row', (els) => els.map((e) => [e.dataset.slotRow, e.dataset.status]).filter((x) => x[1] !== 'inexistente'));
  const lineStates = (p) => p.$$eval('#day-line [data-line-slot]', (els) => els.map((e) => [e.dataset.lineSlot, e.dataset.state]));

  const CAL_NOW = '2026-11-06T15:00:00Z'; // sexta-feira, 15:00 em Lisboa
  async function seedRecords(p) {
    await p.evaluate(() => {
      DMStore.applyV2({ operationId: 'k1', type: 'record_dose', reminderId: 'r1', date: '2026-11-05', time: '08:00', status: 'taken' });
      DMStore.applyV2({ operationId: 'k2', type: 'record_dose', reminderId: 'r1', date: '2026-11-05', time: '20:00', status: 'not_taken', reason: 'esqueci' });
      DMStore.applyV2({ operationId: 'k3', type: 'record_dose', reminderId: 'r1', date: '2026-11-06', time: '08:00', status: 'taken' });
    });
  }
  const cell = (p, d) => p.$eval('.cal-day[data-date="' + d + '"]', (e) => [...e.querySelectorAll('.ds-mark')].map((m) => m.className.replace(/.*ds-mark--/, '')).join(','));

  // ------------------------------------------------------------------
  current = 'calendário';
  {
    const ctx = await clockCtx(CAL_NOW); const p = await v2Install(ctx); await seedRecords(p);
    const before = await snapshot(p);
    await go(p, '#home'); await p.click('a[href="#calendario"]'); await p.waitForTimeout(300);
    const histLen = await p.evaluate(() => history.length);
    chk('usa o design system: título "Calendário" e mês "Novembro 2026"', await p.evaluate(() => document.body.classList.contains('ds-screen') && document.querySelector('.ds-calendario .ds-greeting').textContent === 'Calendário') && (await p.textContent('#cal-title')).trim() === 'Novembro 2026');
    chk('marcas com forma própria: 5/11 tomada e não tomada, 2/11 importada, hoje sem registo, 4/11 nada', (await cell(p, '2026-11-05')) === 'taken,not_taken' && (await cell(p, '2026-11-02')) === 'legacy_unverified' && (await cell(p, '2026-11-06')) === 'taken,pending' && (await cell(p, '2026-11-04')) === '');
    chk('as formas são diferentes (não só a cor)', await p.evaluate(() => { const f = (k) => { const e = document.querySelector('.ds-legend .ds-mark--' + k); const c = getComputedStyle(e); return c.width + c.height + c.borderRadius + c.boxShadow.slice(0, 5); }; return new Set(['taken', 'not_taken', 'legacy_unverified', 'pending'].map(f)).size === 4; }));
    chk('nota sempre visível no mês: dias sem marcas não querem dizer "não tomou"', /Dias sem marcas não têm registos na app\. Isso não quer dizer que não tomaste\./.test(await p.textContent('#cal-note')));
    chk('legenda com texto para cada marca', JSON.stringify(await p.$$eval('.ds-legend li', (e) => e.map((x) => x.textContent))) === JSON.stringify(['Tomada', 'Não tomada', 'Importada (não confirmada)', 'Sem registo (só hoje)']));
    chk('cada dia tem descrição completa para leitores de ecrã', /5 de novembro: 1 tomada\(s\), 1 não tomada\(s\)/.test(await p.getAttribute('.cal-day[data-date="2026-11-05"]', 'aria-label')) && /\(hoje\)/.test(await p.getAttribute('.cal-day[data-date="2026-11-06"]', 'aria-label')));
    chk('hoje: dia escolhido, com "Hoje" e as tomas ainda sem registo', (await p.getAttribute('.cal-day[data-date="2026-11-06"]', 'aria-current')) === 'date' && /Hoje/.test(await p.textContent('#cal-day-title')) && (await p.locator('#cal-day-pending li').count()) === 2);
    await p.click('.cal-day[data-date="2026-11-05"]'); await p.waitForTimeout(300);
    const recs = await p.$$eval('#cal-day-records li', (e) => e.map((x) => x.textContent.replace(/\s+/g, ' ')));
    chk('dia 5: cartões com hora prevista, medicamento, dosagem, estado e hora do registo', recs.length === 2 && /08:00.*previsto.*DEMO Alfa.*500 mg.*Tomada.*registada (a 6\/11 )?às/.test(recs[0]) && /20:00.*Não tomada.*Esqueci-me/.test(recs[1]), recs);
    chk('seleção visível (aria-current) e sem entrada nova no histórico do browser', (await p.getAttribute('.cal-day[data-date="2026-11-05"]', 'aria-current')) === 'date' && (await p.evaluate(() => history.length)) === histLen);
    chk('o foco volta ao dia escolhido', (await p.evaluate(() => document.activeElement && document.activeElement.dataset.date)) === '2026-11-05');
    chk('resumo da semana: só contagens (2, 1, 1), sem percentagens', JSON.stringify(await p.$$eval('.ds-weekstat__n', (e) => e.map((x) => x.textContent))) === '["2","1","1"]' && !/%/.test(await p.textContent('#cal-week')) && /Não é uma avaliação/.test(await p.textContent('#cal-week')));
    await p.click('.cal-day[data-date="2026-11-04"]'); await p.waitForTimeout(250);
    chk('dia passado sem registos: explica que não é prova de não toma', /Não ter registo não quer dizer que não tomaste/.test(await p.textContent('#cal-day-records')));
    await p.selectOption('#cal-med', 'm2'); await p.waitForTimeout(250);
    chk('filtro DEMO Beta: sem marcas no dia 5 e aviso dos importados', (await cell(p, '2026-11-05')) === '' && /importados/.test(await p.textContent('#calendar')) && (await p.evaluate(() => document.activeElement.id)) === 'cal-med');
    await p.selectOption('#cal-med', ''); await p.waitForTimeout(250);
    await p.click('#cal-prev'); await p.waitForTimeout(250);
    chk('mês anterior: Outubro 2026, sem marcas, foco no botão', (await p.textContent('#cal-title')).trim() === 'Outubro 2026' && (await p.locator('.cal-day .ds-mark').count()) === 0 && (await p.evaluate(() => document.activeElement.id)) === 'cal-prev');
    await p.click('#cal-next'); await p.click('#cal-next'); await p.waitForTimeout(250);
    chk('meses seguintes: Dezembro 2026', (await p.textContent('#cal-title')).trim() === 'Dezembro 2026');
    await p.click('#cal-today'); await p.waitForTimeout(250);
    chk('"Voltar a hoje"', (await p.textContent('#cal-title')).trim() === 'Novembro 2026' && (await p.getAttribute('.cal-day[data-date="2026-11-06"]', 'aria-current')) === 'date' && (await p.locator('#cal-today').count()) === 0);
    chk('teclado: só um dia na ordem do Tab', (await p.locator('#cal-grid a.cal-day:not([tabindex])').count()) === 1);
    await p.focus('.cal-day[data-date="2026-11-06"]'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowLeft');
    chk('teclado: setas movem entre dias (6 → 7 → 14 → 13)', (await p.evaluate(() => document.activeElement.dataset.date)) === '2026-11-13');
    await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    chk('teclado: Enter escolhe o dia', (await p.getAttribute('.cal-day[data-date="2026-11-13"]', 'aria-current')) === 'date' && /13 de novembro/.test(await p.textContent('#cal-day-title')) && (await p.evaluate(() => document.activeElement.dataset.date)) === '2026-11-13');
    await p.click('#cal-full-history'); await p.waitForTimeout(250);
    chk('"Ver histórico completo" abre o histórico', (await hash(p)) === '#medicacao-historico');
    chk('abrir e usar o calendário não altera os dados', JSON.stringify(await snapshot(p)) === JSON.stringify(before), Object.keys(before).filter((k) => before[k] !== (async () => 0)));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'histórico';
  {
    const ctx = await clockCtx(CAL_NOW); const p = await v2Install(ctx); await seedRecords(p);
    await p.evaluate(() => { const r = DMStore.getV2().doseRecords.find((x) => x.scheduledDate === '2026-11-06'); DMStore.applyV2({ operationId: 'chg', type: 'change_status', doseRecordId: r.id, to: 'not_taken', expectedRevision: r.revisions.length });
      const r2 = DMStore.getV2().doseRecords.find((x) => x.scheduledDate === '2026-11-06'); DMStore.applyV2({ operationId: 'chg2', type: 'change_status', doseRecordId: r2.id, to: 'taken', expectedRevision: r2.revisions.length }); });
    const before = await snapshot(p);
    await go(p, '#medicacao-historico');
    const groups = () => p.$$eval('.ds-histday', (e) => e.map((x) => x.querySelector('h2').textContent + ':' + x.querySelectorAll('.history-row').length));
    chk('agrupado por Hoje, Ontem e data (do mais recente para o mais antigo)', JSON.stringify(await groups()) === JSON.stringify(['Hoje:1', 'Ontem:2', 'Segunda-feira, 2 de novembro:1']), await groups());
    chk('dentro do dia, por hora (08:00 antes de 20:00)', JSON.stringify(await p.$$eval('[data-day="2026-11-05"] .ds-rec__time', (e) => e.map((x) => x.firstChild.textContent))) === '["08:00","20:00"]');
    const rows = await p.$$eval('.history-row', (e) => e.map((x) => x.textContent.replace(/\s+/g, ' ')));
    chk('registo: medicamento, dosagem, hora prevista, hora do registo e estado', /08:00.*previsto.*DEMO Alfa.*500 mg.*Tomada.*registada às 15:00/.test(rows[0]), rows[0]);
    chk('correções visíveis ("corrigido 2 vezes")', /corrigido 2 vezes/.test(rows[0]));
    chk('não tomada com motivo', /Não tomada.*Esqueci-me/.test(rows[2]));
    chk('importado: identificado como não confirmado, sem contar como tomada', /Importada.*Registo importado da versão anterior — estado não confirmado/.test(rows[3]) && (await p.locator('.history-row[data-status="legacy_unverified"] .ds-badge--ok').count()) === 0);
    const histLen = await p.evaluate(() => history.length);
    await p.click('#history-chip-tomadas'); await p.waitForTimeout(250);
    chk('filtro "Tomadas": só tomadas, sem importados; chip marcado e foco mantido', JSON.stringify(await p.$$eval('.history-row', (e) => e.map((x) => x.dataset.status))) === '["taken","taken"]' && (await p.getAttribute('#history-chip-tomadas', 'aria-current')) === 'true' && (await p.evaluate(() => document.activeElement.id)) === 'history-chip-tomadas' && (await p.evaluate(() => history.length)) === histLen);
    await p.click('#history-chip-nao'); await p.waitForTimeout(250);
    chk('filtro "Não tomadas"', JSON.stringify(await p.$$eval('.history-row', (e) => e.map((x) => x.dataset.status))) === '["not_taken"]');
    await p.click('#history-chip-importados'); await p.waitForTimeout(250);
    chk('filtro "Importados"', JSON.stringify(await p.$$eval('.history-row', (e) => e.map((x) => x.dataset.status))) === '["legacy_unverified"]' && /1 registo com este filtro/.test(await p.textContent('#history-count')));
    await p.selectOption('#history-filter', 'm1'); await p.waitForTimeout(250);
    chk('medicamento + estado juntos (importados não têm medicamento: nenhum)', (await hash(p)) === '#medicacao-historico?med=m1&estado=importados' && (await p.getAttribute('#history-empty', 'data-empty')) === 'filtered');
    await p.click('#history-chip-todos'); await p.waitForTimeout(250);
    chk('"Todos" mantém o medicamento escolhido', (await hash(p)) === '#medicacao-historico?med=m1' && (await p.locator('.history-row').count()) === 3);
    await p.click('#history-chip-nao'); await p.selectOption('#history-filter', 'm2'); await p.waitForTimeout(250);
    await p.click('#history-clear'); await p.waitForTimeout(250);
    chk('sem resultados: "Ver todos os registos" limpa os filtros', (await hash(p)) === '#medicacao-historico' && (await p.locator('.history-row').count()) === 4);
    chk('filtrar não altera nem apaga dados', JSON.stringify(await snapshot(p)) === JSON.stringify(before));
    await ctx.close();
  }
  {
    // muitos registos: 60 dias com 2 registos cada
    const ctx = await clockCtx(CAL_NOW); const p = await v2Install(ctx);
    // a app só aceita registar dias recentes: avança-se o relógio dia a dia e regista-se como no uso real
    for (let i = 60; i >= 1; i--) {
      const d = new Date(Date.UTC(2026, 10, 6 - i, 21, 0));
      await ctx.clock.setFixedTime(d);
      await p.evaluate((k) => { const ds = DailyMedV2.localDateStr(new Date());
        DMStore.applyV2({ operationId: 'm' + k + 'a', type: 'record_dose', reminderId: 'r1', date: ds, time: '20:00', status: k % 3 ? 'taken' : 'not_taken' });
        DMStore.applyV2({ operationId: 'm' + k + 'b', type: 'record_dose', reminderId: 'r1', date: ds, time: '08:00', status: 'taken' }); }, i);
    }
    await ctx.clock.setFixedTime(new Date(CAL_NOW));
    const n = await p.evaluate(() => DMStore.getV2().doseRecords.filter((r) => !r.legacy && r.status !== 'legacy_unverified').length);
    await go(p, '#medicacao-historico');
    const days = () => p.$$eval('.ds-histday', (e) => e.map((x) => x.dataset.day));
    let d1 = await days();
    const sorted = (arr) => arr.every((x, i) => i === 0 || arr[i - 1] > x || x === 'sem-data');
    chk('muitos registos (' + n + '): mostra 30 dias de cada vez, por ordem', d1.length === 30 && sorted(d1) && d1[0] === '2026-11-05' && (await p.locator('#history-more').count()) === 1, d1.slice(0, 3));
    chk('muitos registos: cada dia com os registos por hora (o importado de 2/11 no meio)', await p.$$eval('.ds-histday', (e) => e.every((x) => { const t = [...x.querySelectorAll('.ds-rec__time')].map((y) => y.firstChild.textContent); return x.dataset.day === '2026-11-02' ? t.join() === '08:00,08:05,20:00' : t.join() === '08:00,20:00'; })));
    const firstNew = '2026-10-06';
    await p.click('#history-more'); await p.waitForTimeout(300);
    d1 = await days();
    chk('"Mostrar dias anteriores": o foco passa para o primeiro dia novo', (await p.evaluate(() => document.activeElement.id)) === 'hd-' + firstNew && d1[30] === firstNew, [await p.evaluate(() => document.activeElement.id), d1[30]]);
    chk('"Mostrar dias anteriores": mais 30 dias, sem repetir nem desordenar', d1.length === 60 && new Set(d1).size === 60 && sorted(d1) && (await p.locator('#history-more').count()) === 0 && (await p.locator('.ds-histday[data-day="2026-11-02"] .history-row').count()) === 3);
    chk('contagem total correta', /^\d+ registos$/.test((await p.textContent('#history-count')).trim()) && parseInt(await p.textContent('#history-count'), 10) === n + 1);
    await ctx.close();
  }
  {
    // vazio
    const ctx = await fresh(); const p = await newPage(ctx);
    await p.goto(BASE + '#home'); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('dailymed_onboarding_done', 'true'); });
    await p.reload(); await ready(p); await p.waitForFunction(() => DMStore.status().isWriter); await p.evaluate(() => DMStore.migrate()); await p.reload(); await ready(p); await p.waitForFunction(() => DMStore.status().isWriter);
    await go(p, '#medicacao-historico');
    chk('histórico vazio: explica onde registar, sem registos inventados', (await p.getAttribute('#history-empty', 'data-empty')) === 'none' && /Home ou nos Lembretes/.test(await p.textContent('#history-empty')) && (await p.locator('.history-row').count()) === 0 && (await p.locator('#history-filter').count()) === 0);
    await go(p, '#calendario');
    chk('calendário sem registos: nenhuma marca e "Sem registos nesta semana"', (await p.locator('.cal-day .ds-mark').count()) === 0 && /Sem registos nesta semana/.test(await p.textContent('#cal-week-text')));
    await ctx.close();
  }
  {
    // v1: mensagem clara, nada migrado
    const c1 = await fresh(); const q = await newPage(c1);
    await q.goto(BASE + '#home'); await q.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, v1Data()); await q.reload(); await ready(q);
    const before = await snapshot(q);
    await go(q, '#calendario');
    chk('v1: calendário explica que precisa da versão 2, sem botão de atualizar direto', (await q.getAttribute('#cal-unavailable', 'data-reason')) === 'v1' && /versão 1 e não são alterados/.test(await q.textContent('#cal-unavailable')) && (await q.textContent('#cal-unavailable a')).trim() === 'Saber mais');
    await go(q, '#medicacao-historico');
    chk('v1: histórico da versão 1 continua a funcionar', /DEMO Alfa/.test(await q.textContent('#app')));
    chk('v1: nada foi migrado nem alterado', JSON.stringify(await snapshot(q)) === JSON.stringify(before) && await q.evaluate(() => DMStore.status().loadedStatus === 'v1'));
    await c1.close();
  }

  // ------------------------------------------------------------------
  current = 'responsividade e acessibilidade';
  const CONTRAST = `(() => {
    const parse = (c) => { const m = c.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const v = m[1].split(',').map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.5) return c; } return { r: 255, g: 255, b: 255 }; };
    return () => [...document.querySelectorAll('.ds-page *')].filter((e) => e.offsetParent && !e.classList.contains('material-icons') && !e.closest('.sr-only') && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
      .map((e) => { const cs = getComputedStyle(e); const fg = parse(cs.color), bg = bgOf(e); const L1 = lum(fg), L2 = lum(bg); const size = parseFloat(cs.fontSize), w = +cs.fontWeight;
        const large = size >= 24 || (size >= 18.66 && w >= 700);
        return { text: e.textContent.trim().slice(0, 30), ratio: Math.round(100 * (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) / 100, need: large ? 3 : 4.5 }; });
  })()`;
  for (const [label, opts] of [['320 px', { viewport: { width: 320, height: 640 } }], ['iPhone SE', devices['iPhone SE']], ['Pixel 7', devices['Pixel 7']], ['desktop', { viewport: { width: 1280, height: 800 } }]]) {
    const ctx = await clockCtx(CAL_NOW, Object.assign({}, opts, { timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }));
    const p = await v2Install(ctx); await seedRecords(p);
    for (const theme of ['claro', 'escuro']) {
      if (theme === 'escuro') await p.evaluate(() => { setSettings({ theme: 'dark' }); document.getElementById('body-theme').classList.add('dark'); });
      const bad = [], low = [];
      for (const h of ['#calendario?m=2026-11&d=2026-11-05', '#calendario', '#medicacao-historico', '#medicacao-historico?estado=importados']) {
        await go(p, h);
        const r = await p.evaluate(() => {
          const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
          window.scrollTo(0, document.documentElement.scrollHeight);
          const nav = document.getElementById('bottom-nav').getBoundingClientRect();
          const all = [...document.querySelectorAll('#app main *')].filter((e) => e.getBoundingClientRect().height > 0);
          const last = all[all.length - 1]; const lastBottom = last ? last.getBoundingClientRect().bottom : 0;
          const wide = [...document.querySelectorAll('.ds-page *')].filter((e) => e.getBoundingClientRect().right > vw + 0.5).map((e) => e.className);
          const small = [...document.querySelectorAll('.ds-page a, .ds-page button, .ds-page select')].filter((e) => e.offsetParent).map((e) => ({ c: e.className || e.id, day: e.classList.contains('cal-day'), b: e.getBoundingClientRect() }))
            .filter((x) => x.b.height < 43.5 || x.b.width < 43.5).map((x) => x.c);
          // dias do calendário: nenhum se sobrepõe ao vizinho nem sai da sua célula
          const dayRects = [...document.querySelectorAll('#cal-grid a.cal-day')].map((a) => ({ a: a.getBoundingClientRect(), td: a.closest('td').getBoundingClientRect(), d: a.dataset.date }));
          const outOfCell = dayRects.filter((x) => x.a.left < x.td.left - 0.5 || x.a.right > x.td.right + 0.5).map((x) => x.d);
          return { overflow: sw > vw, wide, hidden: lastBottom > nav.top + 1, small, outOfCell };
        });
        if (r.overflow || r.wide.length || r.hidden || r.small.length || r.outOfCell.length) bad.push(h + ' ' + JSON.stringify(r));
        await p.evaluate(() => window.scrollTo(0, 0));
        const all = await p.evaluate((src) => eval(src)(), CONTRAST);
        if (all.length < 15) low.push(h + ': só ' + all.length + ' textos medidos');
        all.filter((x) => x.ratio < x.need).forEach((x) => low.push(h + ' "' + x.text + '" ' + x.ratio));
      }
      chk(label + ', ' + theme + ': calendário e histórico sem scroll horizontal, nada tapado, todas as áreas de toque ≥ 44 × 44 px (incluindo os dias) e sem sobreposição', bad.length === 0, bad);
      chk(label + ', ' + theme + ': contraste WCAG AA em todo o texto', low.length === 0, low.slice(0, 10));
      if (false) chk(label + ', ' + theme + ': dias do calendário com pelo menos 44 × 44 px', await p.evaluate(() => { location.hash = '#calendario'; return true; }) && await p.waitForTimeout(250).then(() => p.$$eval('.cal-day', (e) => e.every((x) => { const b = x.getBoundingClientRect(); return b.width >= 43.5 && b.height >= 43.5; }))));
    }
    await ctx.close();
  }
  for (const w of [320, 340, 360]) {
    // ecrãs estreitos: cada dia com pelo menos 44 × 44 px, sem sobreposição, números legíveis e legenda visível
    const ctx = await clockCtx(CAL_NOW, { viewport: { width: w, height: 700 } }); const p = await v2Install(ctx); await seedRecords(p);
    await go(p, '#calendario?m=2026-11&d=2026-11-05');
    const m = await p.evaluate(() => {
      const days = [...document.querySelectorAll('#cal-grid a.cal-day')];
      const r = days.map((a) => a.getBoundingClientRect());
      let overlap = 0;
      for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const a = r[i], b = r[j]; if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) overlap++; }
      const grid = document.getElementById('cal-grid').getBoundingClientRect();
      const lg = document.querySelector('.ds-legend').getBoundingClientRect();
      return { minW: Math.min(...r.map((x) => x.width)), minH: Math.min(...r.map((x) => x.height)), overlap, inside: r.every((x) => x.left >= grid.left - 0.5 && x.right <= grid.right + 0.5),
        num: parseFloat(getComputedStyle(document.querySelector('.cal-day__n')).fontSize), legend: lg.width > 0 && lg.right <= document.documentElement.clientWidth, sw: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        note: /não quer dizer que não tomaste/.test(document.getElementById('cal-note').textContent) && document.getElementById('cal-note').offsetParent !== null };
    });
    chk(w + ' px: dias com ≥ 44 × 44 px (' + m.minW.toFixed(1) + ' × ' + m.minH.toFixed(1) + '), sem sobreposição e dentro da grelha', m.minW >= 44 && m.minH >= 44 && m.overlap === 0 && m.inside, m);
    chk(w + ' px: números a 14 px, legenda e nota visíveis, sem scroll horizontal', m.num >= 14 && m.legend && m.note && m.sw, m);
    const sun = await p.$eval('.cal-day[data-date="2026-11-08"]', (e) => { const b = e.getBoundingClientRect(); return [b.left + 3, b.top + b.height / 2]; });
    await p.mouse.click(sun[0], sun[1]); await p.waitForTimeout(300);
    chk(w + ' px: tocar na borda de um dia escolhe esse dia (não o vizinho)', (await p.getAttribute('.cal-day[data-date="2026-11-08"]', 'aria-current')) === 'date');
    await ctx.close();
  }
  {
    const ctx = await clockCtx(CAL_NOW); const p = await v2Install(ctx); await seedRecords(p);
    const outlineOf = (sel) => p.evaluate((s) => { const e = document.querySelector(s); e.focus({ focusVisible: true }); const cs = getComputedStyle(e); return cs.outlineStyle + ' ' + cs.outlineWidth; }, sel);
    await go(p, '#calendario');
    const o = [await outlineOf('.cal-day[data-date="2026-11-06"]'), await outlineOf('#cal-prev'), await outlineOf('#cal-med'), await outlineOf('#cal-full-history')];
    await go(p, '#medicacao-historico');
    o.push(await outlineOf('#history-chip-tomadas'), await outlineOf('#history-filter'));
    chk('foco visível (3 px) em dias, meses, filtros e ligações', o.every((x) => /solid 3px/.test(x)), o);
    await ctx.close();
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
