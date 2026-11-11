/**
 * Testes no browser (Chromium real, via Playwright) do Sprint 4, fase 4 da DailyMed: Relatório de Medicação.
 * Página e pré-visualização no design system, conteúdo (só o que o utilizador registou), seleção opcional,
 * impressão (window.print só por ação do utilizador), PDF real A4 com várias páginas, v1/v2, estados vazios,
 * nenhum pedido externo, nada alterado, responsividade (320 px, iPhone SE, Pixel 7, desktop), temas e contraste.
 *
 * Uso: node tests/browser/sprint4-relatorio.e2e.js   (arranca um servidor local próprio)
 *      DM_SHOTS=<pasta> node tests/browser/sprint4-relatorio.e2e.js   (guarda capturas e o PDF de teste)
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
// Sprint 5B, fase 3 (P2-10): as datas dos dados de teste seguem o relógio do contexto (o relógio controlado pelo
// teste quando existe), no fuso de Lisboa. Antes usavam a data real do computador e, com a página fixada a
// 06/11/2026, "há 5 dias" deixava de estar expirado a partir de 11/11/2026.
let CLOCK_NOW = null; // instante do relógio controlado do contexto criado por último (null = relógio real)
function isoDay(offset) {
  const ref = CLOCK_NOW ? new Date(CLOCK_NOW) : new Date();
  const d = new Date(ref.toLocaleDateString('en-CA', { timeZone: 'Europe/Lisbon' }) + 'T12:00:00Z'); // dia de calendário em Lisboa
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}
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
  const fresh = async (opts = {}) => { CLOCK_NOW = null; return browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }, opts)); };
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

  async function clockCtx(isoUtc, opts) { const ctx = await fresh(opts); await ctx.clock.setFixedTime(new Date(isoUtc)); CLOCK_NOW = isoUtc; return ctx; }
  const NOW = '2026-11-06T09:30:00Z'; // 09:30 em Lisboa (sexta-feira)
  const slotStates = (p) => p.$$eval('#slots-today .slot-row', (els) => els.map((e) => [e.dataset.slotRow, e.dataset.status]).filter((x) => x[1] !== 'inexistente'));
  const lineStates = (p) => p.$$eval('#day-line [data-line-slot]', (els) => els.map((e) => [e.dataset.lineSlot, e.dataset.state]));

  const R_NOW = '2026-11-06T15:00:00Z';
  const pdfPages = (pdf) => (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  const pdfA4 = (pdf) => { const m = pdf.toString('latin1').match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/); return !!m && Math.abs(+m[1] - 595) < 2 && Math.abs(+m[2] - 842) < 2; };
  async function richer(p) {
    await p.evaluate(() => {
      const s = DMStore.getV2(); const m1 = s.medications.find((m) => m.id === 'm1');
      DMStore.applyV2({ operationId: 'rich1', type: 'medication_upsert', medication: Object.assign({}, m1, { manufacturer: 'Laboratório Fictício', indication: 'Indicação fictícia escrita pelo utilizador', notes: 'Nota pessoal fictícia' }) });
      DMStore.applyV2({ operationId: 'rich2', type: 'reminder_upsert', reminder: { id: 'r1b', medicationId: 'm1', times: ['13:30'], startDate: '2026-11-01', endDate: '2026-12-31', isActive: true } });
    });
  }

  // ------------------------------------------------------------------
  current = 'página e documento';
  {
    const ctx = await clockCtx(R_NOW); const p = await v2Install(ctx); await richer(p);
    const external = []; p.on('request', (r) => { const u = r.url(); if (!u.startsWith(ORIGIN) && !u.startsWith('data:')) external.push(u); });
    let printed = 0; await p.exposeFunction('__countPrint', () => { printed++; });
    await p.evaluate(() => { window.print = () => window.__countPrint(); });
    const before = await snapshot(p);
    await go(p, '#home'); await p.click('#shortcut-report'); await p.waitForTimeout(300);
    chk('abre a partir da Home; design system; título e explicação', (await hash(p)) === '#relatorio' && await p.evaluate(() => document.body.classList.contains('ds-screen') && document.querySelector('.ds-relatorio h1').textContent === 'Relatório de Medicação') && /compilação dos dados que registaste/.test(await p.textContent('.ds-relatorio .ds-subtitle')));
    chk('página: número de medicamentos, ativos/inativos, data e hora, privacidade', (await p.textContent('#report-intro-title')).trim() === '3 medicamentos incluídos' && /2 ativos · 1 inativo\. Gerado agora, 06 de novembro de 2026, 15:00, neste dispositivo: nada é enviado para a internet\./.test(await p.textContent('#report-intro-meta')), await p.textContent('#report-intro-meta'));
    chk('abrir o relatório não chama a impressão', printed === 0);
    chk('documento: cabeçalho, data de geração, versão e finalidade', (await p.textContent('#report-title')) === 'Relatório Pessoal de Medicação' && (await p.getAttribute('#report-generated', 'datetime')) === '2026-11-06T15:00:00.000Z' && /Versão do relatório: 2 · Dados da app: versão 2/.test(await p.textContent('.report-meta')) && /Compilação informativa/.test(await p.textContent('.report-purpose')));
    chk('resumo: 2 ativos, 1 inativo, 2 com stock configurado (só contagens)', (await p.$$eval('#report-summary li', (e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()).join(' | '))) === '2 ativos | 1 inativo | 2 com stock configurado', await p.textContent('#report-summary'));
    chk('nota completa no rodapé', (await p.textContent('.report-foot__note')) === 'Informação introduzida pelo utilizador. Este documento não constitui uma prescrição médica nem substitui a orientação de um profissional de saúde. Confirma sempre a medicação, posologia e horários com um profissional de saúde.');
    const t1 = (await p.textContent('.report-row[data-med="m1"]')).replace(/\s+/g, ' ');
    chk('ficha m1: identificação, utilização, horários com datas, stock e validade', /DEMO Alfa/.test(t1) && /500 mg/.test(t1) && /Ativo/.test(t1) && /Substância Teste Alfa/.test(t1) && /Fabricante: Laboratório Fictício/.test(t1) && /Categoria: Febre/.test(t1) &&
      /Posologia: 1 comprimido de manhã \(texto fictício\)/.test(t1) && /Indicação: Indicação fictícia escrita pelo utilizador/.test(t1) && /Notas: Nota pessoal fictícia/.test(t1) &&
      /08:00 · 13:30 · 20:00/.test(t1) && /08:00 · 20:00: desde 1 jan 2026/.test(t1) && /13:30: 1 nov 2026 a 31 dez 2026/.test(t1) && /10 comprimidos/.test(t1) && /1 comprimido por toma/.test(t1) && /\d{2}\/\d{2}\/\d{4}/.test(t1), t1);
    const t2 = (await p.textContent('.report-row[data-med="m2"]')).replace(/\s+/g, ' ');
    chk('ficha m2: campos em falta não aparecem; "Sem informação registada"; validade próxima', !/Fabricante|Indicação|Posologia|Notas/.test(t2) && /Sem informação registada/.test(t2) && /15 ml/.test(t2) && /5 ml por toma/.test(t2) && /Expira em breve/.test(t2), t2);
    const t3 = (await p.textContent('.report-row[data-med="m3"]')).replace(/\s+/g, ' ');
    chk('ficha m3 (inativo): estado, sem lembretes, stock não configurado, expirado', /Inativo/.test(t3) && /Sem lembretes ativos/.test(t3) && /Não configurado/.test(t3) && /Expirado/.test(t3), t3);
    chk('nada inventado: sem "---", "null", "undefined" nem "NaN" no documento', !/---|null|undefined|NaN/.test(await p.textContent('#report')));
    chk('não se apresenta como receita/prescrição', !/(?<!não é uma )(?<!não constitui uma )(receita|prescrição) médica|prescrevo|recomendamos|recomenda-se/i.test(await p.textContent('#report')));
    chk('pré-visualização no ecrã: folha clara e fichas (cabeçalho da tabela escondido)', await p.evaluate(() => getComputedStyle(document.getElementById('report')).backgroundColor === 'rgb(255, 255, 255)' && getComputedStyle(document.querySelector('#report-table thead')).display === 'none' && getComputedStyle(document.querySelector('.report-row')).display === 'block'));
    // seleção
    const histLen = await p.evaluate(() => history.length);
    await p.click('#report-include-ativos'); await p.waitForTimeout(300);
    chk('"Só ativos": 2 fichas, resumo e explicação; sem entrada nova no histórico; foco mantido', JSON.stringify(await p.$$eval('#report-table tbody tr', (e) => e.map((x) => x.dataset.med))) === '["m1","m2"]' && /inativos ficam de fora/.test(await p.textContent('.report-include')) && (await p.$$eval('#report-summary li', (e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()).join(' | '))) === '2 ativos | 0 inativos | 2 com stock configurado' && (await p.evaluate(() => history.length)) === histLen && (await p.evaluate(() => document.activeElement.id)) === 'report-include-ativos', [await p.$$eval('#report-table tbody tr', (e) => e.map((x) => x.dataset.med)), await p.textContent('#report-summary'), await p.evaluate(() => [history.length, document.activeElement.id])]);
    chk('a seleção não põe dados de saúde no endereço', (await hash(p)) === '#relatorio?incluir=ativos');
    await p.click('#report-include-todos'); await p.waitForTimeout(300);
    chk('"Todos" volta a incluir os inativos (marcados)', (await p.locator('#report-table tbody tr').count()) === 3 && /marcados como "Inativo"/.test(await p.textContent('.report-include')));
    // imprimir
    await p.click('#btn-print-report'); await p.waitForTimeout(200);
    chk('"Imprimir / Guardar como PDF" chama a impressão do browser uma vez', printed === 1);
    await p.evaluate(() => { setSettings({ theme: 'dark' }); document.getElementById('body-theme').classList.add('dark'); });
    await p.emulateMedia({ media: 'print' });
    const vis = await p.evaluate(() => { const d = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).display : 'none'; };
      return { nav: d('#bottom-nav'), top: d('.ds-topbar'), intro: d('.report-intro'), head: d('.ds-pagehead'), fab: d('#fab-root'), banners: d('#dm-banners'), report: d('#report'), thead: d('#report-table thead'), row: d('.report-row'),
        brk: getComputedStyle(document.querySelector('.report-row')).breakInside, bg: getComputedStyle(document.body).backgroundColor, shadow: getComputedStyle(document.getElementById('report')).boxShadow }; });
    chk('impressão (tema escuro): só o documento, fundo branco, tabela com cabeçalho repetível e fichas sem cortes', vis.nav === 'none' && vis.top === 'none' && vis.intro === 'none' && vis.head === 'none' && vis.fab === 'none' && vis.banners === 'none' && vis.report === 'block' && vis.thead === 'table-header-group' && vis.row === 'table-row' && vis.brk === 'avoid' && vis.bg === 'rgb(255, 255, 255)' && vis.shadow === 'none', vis);
    const pdf = await p.pdf({ preferCSSPageSize: true, printBackground: true });
    chk('PDF real (Chromium): A4, 1 página para 3 medicamentos', pdfA4(pdf) && pdfPages(pdf) === 1, { bytes: pdf.length, pages: pdfPages(pdf) });
    if (SHOTS) fs.writeFileSync(path.join(SHOTS, 'sprint4-relatorio-3.pdf'), pdf);
    await p.emulateMedia({ media: 'screen' });
    chk('nenhum pedido externo ao abrir, escolher e imprimir', external.filter((u) => !/fonts\.|tailwindcss|unpkg/.test(u)).length === 0, external);
    const aft = await snapshot(p);
    chk('abrir, escolher e imprimir não alterou os dados (só a escolha de tema feita pelo teste)', aft.dailymed_v2 === before.dailymed_v2 && JSON.stringify(Object.assign({}, aft, { dailymed_settings: null, dailymed_v2_shared: null })) === JSON.stringify(Object.assign({}, before, { dailymed_settings: null, dailymed_v2_shared: null })), Object.keys(Object.assign({}, before, aft)).filter((k) => before[k] !== aft[k]));
    await ctx.close();
  }
  {
    // 12 medicamentos: várias páginas A4, cabeçalho em cada página
    const ctx = await clockCtx(R_NOW); const p = await v2Install(ctx);
    await p.evaluate(() => { for (let i = 4; i <= 12; i++) {
      DMStore.applyV2({ operationId: 'mm' + i, type: 'medication_upsert', medication: { id: 'm' + i, name: 'DEMO Extra ' + i + (i % 3 ? '' : ' com um nome fictício bastante comprido'), dosage: i + ' mg', substance: 'Substância Fictícia ' + i, posology: 'Texto fictício de posologia ' + i + ', escrito pelo utilizador para testar quebras de linha.', notes: i % 2 ? 'Nota pessoal fictícia ' + i : '', isActive: true } });
      DMStore.applyV2({ operationId: 'rr' + i, type: 'reminder_upsert', reminder: { id: 'rx' + i, medicationId: 'm' + i, times: ['09:00', '21:00'], startDate: '2026-10-01', isActive: true } }); } });
    await go(p, '#relatorio');
    chk('12 medicamentos: 12 fichas', (await p.locator('#report-table tbody tr').count()) === 12);
    await p.emulateMedia({ media: 'print' });
    const pdf = await p.pdf({ preferCSSPageSize: true, printBackground: true });
    chk('PDF com 12 medicamentos: A4 com 2 a 4 páginas', pdfA4(pdf) && pdfPages(pdf) >= 2 && pdfPages(pdf) <= 4, pdfPages(pdf));
    chk('cabeçalho da tabela repetível e nenhuma ficha partida entre páginas', await p.evaluate(() => getComputedStyle(document.querySelector('#report-table thead')).display === 'table-header-group' && [...document.querySelectorAll('.report-row')].every((r) => getComputedStyle(r).breakInside === 'avoid')));
    if (SHOTS) fs.writeFileSync(path.join(SHOTS, 'sprint4-relatorio-12.pdf'), pdf);
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'v1, vazio e um medicamento';
  {
    const c1 = await fresh(); const q = await newPage(c1);
    await q.goto(BASE + '#home'); await q.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, v1Data()); await q.reload(); await ready(q);
    const before = await snapshot(q);
    await go(q, '#relatorio');
    const t = (await q.textContent('.report-row[data-med="m1"]')).replace(/\s+/g, ' ');
    chk('v1: 3 fichas, quantidade em unidades, sem "por toma" (não existe em v1)', (await q.locator('#report-table tbody tr').count()) === 3 && /10 unidades/.test(t) && !/por toma/.test(t) && /Dados da app: versão 1/.test(await q.textContent('.report-meta')));
    chk('v1: resumo com "quantidade registada"', /com quantidade registada/.test(await q.textContent('#report-summary')));
    chk('v1: nada migrado nem alterado', JSON.stringify(await snapshot(q)) === JSON.stringify(before) && await q.evaluate(() => DMStore.status().loadedStatus === 'v1'));
    await c1.close();
    const ctx = await fresh(); const p = await newPage(ctx);
    await p.goto(BASE + '#home'); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('dailymed_onboarding_done', 'true'); });
    await p.reload(); await ready(p); await p.waitForFunction(() => DMStore.status().isWriter); await p.evaluate(() => DMStore.migrate()); await p.reload(); await ready(p); await p.waitForFunction(() => DMStore.status().isWriter);
    await go(p, '#relatorio');
    chk('sem medicamentos: mensagem, sem tabela nem botão de imprimir, e ação para adicionar', (await p.locator('#report-empty').count()) === 1 && (await p.locator('#report-table').count()) === 0 && (await p.locator('#btn-print-report').count()) === 0 && (await p.locator('.report-intro a[href="#medicacao-adicionar"]').count()) === 1 && (await p.textContent('#report-intro-title')).trim() === '0 medicamentos incluídos');
    await p.evaluate(() => DMStore.applyV2({ operationId: 'one', type: 'medication_upsert', medication: { id: 'u1', name: 'DEMO Único', isActive: true } }));
    await go(p, '#home'); await go(p, '#relatorio');
    const tu = (await p.textContent('.report-row[data-med="u1"]')).replace(/\s+/g, ' ');
    chk('um medicamento só com nome: ficha com "Sem informação", "Sem lembretes", "Não configurado", "Sem data"', (await p.textContent('#report-intro-title')).trim() === '1 medicamento incluído' && /Sem informação registada/.test(tu) && /Sem lembretes ativos/.test(tu) && /Não configurado/.test(tu) && /Sem data/.test(tu), tu);
    await ctx.close();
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
    const ctx = await clockCtx(R_NOW, Object.assign({}, opts, { timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }));
    const p = await v2Install(ctx); await richer(p);
    for (const theme of ['claro', 'escuro']) {
      if (theme === 'escuro') await p.evaluate(() => { setSettings({ theme: 'dark' }); document.getElementById('body-theme').classList.add('dark'); });
      const bad = [], low = [];
      for (const h of ['#relatorio', '#relatorio?incluir=ativos']) {
        await go(p, h);
        const r = await p.evaluate(() => {
          const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
          window.scrollTo(0, document.documentElement.scrollHeight);
          const nav = document.getElementById('bottom-nav').getBoundingClientRect();
          const all = [...document.querySelectorAll('#app main *')].filter((e) => e.getBoundingClientRect().height > 0);
          const last = all[all.length - 1]; const lastBottom = last ? last.getBoundingClientRect().bottom : 0;
          const wide = [...document.querySelectorAll('.ds-page *')].filter((e) => e.getBoundingClientRect().right > vw + 0.5).map((e) => e.className);
          const small = [...document.querySelectorAll('.ds-page a, .ds-page button')].filter((e) => e.offsetParent).map((e) => ({ c: e.className || e.id, b: e.getBoundingClientRect() })).filter((x) => x.b.height < 43.5 || x.b.width < 43.5).map((x) => x.c);
          const fs = Math.min(...[...document.querySelectorAll('#report *')].filter((e) => e.offsetParent && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => parseFloat(getComputedStyle(e).fontSize)));
          return { overflow: sw > vw, wide, hidden: lastBottom > nav.top + 1, small, fs };
        });
        if (r.overflow || r.wide.length || r.hidden || r.small.length || r.fs < 12.5) bad.push(h + ' ' + JSON.stringify(r));
        await p.evaluate(() => window.scrollTo(0, 0));
        const all = await p.evaluate((src) => eval(src)(), CONTRAST);
        if (all.length < 30) low.push(h + ': só ' + all.length + ' textos medidos');
        all.filter((x) => x.ratio < x.need).forEach((x) => low.push(h + ' "' + x.text + '" ' + x.ratio));
      }
      chk(label + ', ' + theme + ': sem scroll horizontal, nada tapado, botões ≥ 44 × 44 px, texto do documento ≥ 12,5 px', bad.length === 0, bad);
      chk(label + ', ' + theme + ': contraste WCAG AA em todo o texto (página e pré-visualização)', low.length === 0, low.slice(0, 10));
      if (SHOTS && (label === '320 px' || label === 'desktop')) { await go(p, '#relatorio'); await shot(p, 'sprint4-relatorio-' + label.replace(/\W+/g, '') + '-' + theme); }
    }
    await ctx.close();
  }
  {
    const ctx = await clockCtx(R_NOW); const p = await v2Install(ctx);
    const outlineOf = (sel) => p.evaluate((s) => { const e = document.querySelector(s); e.focus({ focusVisible: true }); const cs = getComputedStyle(e); return cs.outlineStyle + ' ' + cs.outlineWidth; }, sel);
    await go(p, '#relatorio');
    const o = [await outlineOf('#report-include-ativos'), await outlineOf('#btn-print-report'), await outlineOf('.ds-relatorio .back-btn')];
    chk('foco visível (3 px) nas opções, no botão de imprimir e no "Voltar"', o.every((x) => /solid 3px/.test(x)), o);
    let printed = 0; await p.exposeFunction('__cp', () => { printed++; }); await p.evaluate(() => { window.print = () => window.__cp(); });
    await p.focus('#btn-print-report'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
    await p.focus('#report-include-ativos'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    chk('teclado: Enter imprime e escolhe "Só ativos"', printed === 1 && (await hash(p)) === '#relatorio?incluir=ativos');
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
