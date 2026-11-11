/**
 * Testes no browser (Chromium real, via Playwright) do Sprint 4 da DailyMed (redesign visual, fase 1):
 * design system, Home "Ritmo do dia" e Armário como biblioteca visual — ligação às funções reais,
 * responsividade (320 px, iPhone SE, Pixel 7, desktop), temas claro e escuro, contraste, alvos de toque e foco.
 * Dados 100% fictícios. localStorage, sessionStorage e histórico do browser reais.
 *
 * Uso: node tests/browser/sprint4.e2e.js   (arranca um servidor local próprio)
 *      DM_SHOTS=<pasta> node tests/browser/sprint4.e2e.js   (guarda capturas de ecrã)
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

  // ------------------------------------------------------------------
  current = 'design system';
  {
    const ctx = await clockCtx(NOW); const p = await v2Install(ctx);
    await go(p, '#home');
    chk('folha do design system carregada depois do custom.css', await p.evaluate(() => { const l = [...document.querySelectorAll('link[rel=stylesheet]')].map((x) => x.getAttribute('href')); const a = l.findIndex((h) => /custom\.css/.test(h)), b = l.findIndex((h) => /design-system\.css/.test(h)); return a >= 0 && b > a; }));
    chk('tokens definidos (cor da marca, raio, tipografia)', await p.evaluate(() => { const cs = getComputedStyle(document.body); return cs.getPropertyValue('--ds-brand').trim() === '#6b55a8' && cs.getPropertyValue('--ds-r-card').trim() === '20px' && /Manrope/.test(cs.getPropertyValue('--ds-font')); }));
    chk('Home v2 usa o design system (body.ds-screen)', await p.evaluate(() => document.body.classList.contains('ds-screen') && !!document.querySelector('#app .ds-page')));
    for (const [h, sel] of [['#medicacao-detalhes?id=m1', '.ds-md-detail'], ['#medicacao', '.ds-md-page']]) { // redesenhadas na fase 5D
      await go(p, h);
      chk('página redesenhada na fase 5D usa o design system: ' + h, await p.evaluate((s) => document.body.classList.contains('ds-screen') && !!document.querySelector('.ds-page' + s), sel));
    }
    await go(p, '#definicoes');
    chk('página redesenhada na fase 5C usa o design system: #definicoes', await p.evaluate(() => document.body.classList.contains('ds-screen') && !!document.querySelector('.ds-page.ds-set-page')));
    await p.evaluate(() => { setSettings({ theme: 'dark' }); document.getElementById('body-theme').classList.add('dark'); });
    await go(p, '#home');
    chk('tema escuro: fundo grafite e superfícies diferentes (não é inversão)', await p.evaluate(() => {
      const bg = getComputedStyle(document.body).backgroundColor, card = getComputedStyle(document.querySelector('.slot-row')).backgroundColor, hero = getComputedStyle(document.querySelector('.ds-today')).backgroundColor;
      return bg === 'rgb(18, 16, 22)' && card === 'rgb(28, 25, 34)' && hero === 'rgb(42, 35, 64)'; }));
    await ctx.close();
    // v1: a Home antiga não muda e continua a oferecer a atualização
    const c1 = await fresh(); const q = await newPage(c1);
    await q.goto(BASE + '#home'); await q.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, v1Data()); await q.reload(); await ready(q);
    chk('dados v1: Home da versão 1 inalterada (sem design system novo, com "Nova versão dos dados")', await q.evaluate(() => !document.body.classList.contains('ds-screen') && !!document.getElementById('card-migrate')));
    await go(q, '#medicacao-armario');
    chk('dados v1: o Armário novo funciona (cartões, sem botão Stock da v2)', (await q.locator('.ds-page .med-card').count()) === 3 && (await q.locator('a[href^="#medicacao-stock"]').count()) === 0);
    chk('dados v1: nada foi migrado ao abrir as páginas', await q.evaluate(() => DMStore.status().loadedStatus === 'v1'));
    await c1.close();
  }

  // ------------------------------------------------------------------
  current = 'Home';
  {
    const ctx = await clockCtx(NOW); const p = await v2Install(ctx);
    const reqHosts = new Set(); p.on('request', (r) => { try { reqHosts.add(new URL(r.url()).hostname); } catch (e) { /* data: */ } });
    await go(p, '#home');
    chk('cabeçalho: logótipo, saudação pela hora e data', (await p.locator('.ds-topbar img[alt="DailyMed"]').count()) === 1 && (await p.textContent('.ds-greeting')).trim() === 'Bom dia' && (await p.textContent('#day-date')).trim() === 'Sexta-feira, 6 de novembro');
    chk('cabeçalho: acesso às Definições funciona', await (async () => { await p.click('.ds-topbar a[aria-label="Definições"]'); await p.waitForTimeout(250); const ok = (await hash(p)) === '#definicoes'; await go(p, '#home'); return ok; })());
    chk('resumo: número registado em destaque (≥ 48 px) e texto completo', (await p.textContent('#progress-today')).trim() === '0 de 3 tomas registadas' && await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.ds-today__n')).fontSize) >= 48));
    chk('hierarquia: um só cartão de destaque e títulos de secção de 22 px', await p.evaluate(() => document.querySelectorAll('.ds-card--hero').length === 1 && [...document.querySelectorAll('.ds-home .ds-h2')].every((h) => getComputedStyle(h).fontSize === '22px')));
    chk('linha do dia: um ponto por toma, com o estado calculado pela app', JSON.stringify(await lineStates(p)) === JSON.stringify(await slotStates(p)), [await lineStates(p), await slotStates(p)]);
    chk('linha do dia: posição pela hora (08:00 = 33,3 %, 13:00 = 54,2 %) e "agora" às 09:30 (39,6 %)', await p.evaluate(() => {
      const left = (sel) => document.querySelector(sel).style.left;
      return left('[data-line-slot="r1|2026-11-06|08:00"]') === '33.3%' && left('[data-line-slot="r2|2026-11-06|13:00"]') === '54.2%' && left('.ds-dayline__now') === '39.6%'; }));
    chk('resumo: frase factual separa o que falta registar do que ainda está previsto', (await p.textContent('#day-status')).trim() === '1 toma por registar. 2 tomas previstas para mais logo.', await p.textContent('#day-status'));
    chk('resumo: contagens em "Até agora" (tomadas, não tomadas, por registar) e "Mais logo" (adiadas, previstas)', await p.evaluate(() => {
      const g = (sel) => [...document.querySelectorAll(sel + ' [data-count]')].map((e) => e.dataset.count).join(',');
      return g('.ds-counts__group--now') === 'taken,not_taken,due' && g('.ds-counts__group--later') === 'snoozed,upcoming' && document.querySelector('.ds-counts__group--now .ds-counts__title').textContent === 'Até agora' && document.querySelector('.ds-counts__group--later .ds-counts__title').textContent === 'Mais logo'; }));
    chk('barra: segmentos tomadas, não tomadas, por registar e "mais logo" (riscado, não é falta) somam 100 %', await p.evaluate(() => {
      const w = (c) => parseFloat(document.querySelector('.ds-progress .' + c).style.width);
      const later = getComputedStyle(document.querySelector('.ds-progress__later')).backgroundImage;
      return w('progress-bar__taken') === 0 && w('ds-progress__due') === 33.3 && w('ds-progress__later') === 66.7 && /repeating-linear-gradient/.test(later); }));
    chk('linha do dia: antes de "agora" linha cheia, depois tracejada, com a etiqueta "Agora"', await p.evaluate(() => document.querySelector('.ds-dayline__past').style.width === '39.6%' && document.querySelector('.ds-dayline__future').style.left === '39.6%' && /repeating-linear-gradient/.test(getComputedStyle(document.querySelector('.ds-dayline__future')).backgroundImage) && document.querySelector('.ds-dayline__nowlabel').textContent === 'Agora'));
    chk('linha do dia: descrição para leitores de ecrã', /08:00 por registar, 13:00 prevista, 20:00 prevista/.test(await p.getAttribute('#day-line', 'aria-label')));
    await p.click('[data-slot-row="r1|2026-11-06|08:00"] [data-action="dose-taken"]'); await p.waitForTimeout(300);
    chk('"Tomei" atualiza o cartão, o resumo e a linha do dia', (await p.textContent('#progress-today')).trim() === '1 de 3 tomas registadas' && await p.evaluate(() => document.querySelector('[data-line-slot="r1|2026-11-06|08:00"]').dataset.state === 'taken') && JSON.stringify(await lineStates(p)) === JSON.stringify(await slotStates(p)));
    chk('estado da toma visível em cada cartão (Tomada / Prevista)', /Tomada/.test(await p.textContent('[data-slot-row="r1|2026-11-06|08:00"] .slot-status')) && /Prevista/.test(await p.textContent('[data-slot-row="r2|2026-11-06|13:00"] .slot-status')));
    chk('botões da toma por esta ordem: Tomei, Não tomei, Adiar, motivo (com legenda)', await p.evaluate(() => [...document.querySelectorAll('[data-slot-row="r2|2026-11-06|13:00"] .slot-actions > *')].map((e) => e.dataset.action || e.className).join(',') === 'dose-taken,dose-not-taken,dose-snooze,slot-reason-wrap'));
    await p.click('[data-slot-row="r2|2026-11-06|13:00"] [data-action="dose-snooze"]'); await p.waitForTimeout(300);
    chk('"Adiar" mostra a toma como adiada na linha do dia e no resumo ("mais logo", não falta)', await p.evaluate(() => document.querySelector('[data-line-slot="r2|2026-11-06|13:00"]').dataset.state === 'adiada') && (await p.textContent('#day-status')).trim() === 'Nada por registar até agora. 2 tomas previstas para mais logo (1 adiada).', await p.textContent('#day-status'));
    await p.selectOption('[data-slot-row="r2|2026-11-06|13:00"] .slot-reason', 'esqueci');
    await p.click('[data-slot-row="r2|2026-11-06|13:00"] [data-action="dose-not-taken"]'); await p.waitForTimeout(300);
    chk('"Não tomei" com motivo: registado e mostrado (neutro, sem culpa)', await p.evaluate(() => { const r = DMStore.getV2().doseRecords.find((x) => x.reminderId === 'r2' && x.scheduledTime === '13:00'); return r && r.status === 'not_taken' && r.notTakenReason === 'esqueci'; }) && /Não tomada/.test(await p.textContent('[data-slot-row="r2|2026-11-06|13:00"]')));
    chk('próxima toma: 20:00 DEMO Alfa', /20:00.*DEMO Alfa/.test(await p.textContent('#next-dose')));
    chk('Atenção: stock baixo e validade próxima, com ligação para o filtro', (await p.getAttribute('#alert-low', 'href')) === '#medicacao-armario?filter=baixo' && (await p.getAttribute('#alert-expiring', 'href')) === '#medicacao-armario?filter=expirando');
    const sc = await p.$$eval('.ds-home .home-action', (els) => els.map((e) => e.getAttribute('href')));
    chk('atalhos: Adicionar medicamento, Criar lembrete, Armário, Histórico, Calendário, Relatório', JSON.stringify(sc) === JSON.stringify(['#medicacao-adicionar', '#lembretes-novo', '#medicacao-armario', '#medicacao-historico', '#calendario', '#relatorio']), sc);
    chk('atalhos: os dois principais têm mais destaque', await p.evaluate(() => { const a = document.getElementById('shortcut-add-med').getBoundingClientRect(), b = document.getElementById('shortcut-history').getBoundingClientRect(); return a.height > b.height * 1.5; }));
    const okRoutes = [];
    for (const h of sc.concat(['#lembretes'])) { await go(p, '#home'); await p.click('.ds-home a[href="' + h + '"]'); await p.waitForTimeout(250); okRoutes.push((await hash(p)) === h && (await p.locator('#app main').count()) > 0); }
    chk('todos os atalhos e a ligação "Lembretes" abrem a página certa (nenhum botão decorativo)', okRoutes.every(Boolean), okRoutes);
    await go(p, '#home'); await p.click('#alert-low'); await p.waitForTimeout(250);
    chk('alerta abre o Armário já filtrado', (await hash(p)) === '#medicacao-armario?filter=baixo' && (await p.inputValue('#armario-filter')) === 'baixo');
    chk('Home: sem pedidos a serviços novos (só os CDNs já usados)', [...reqHosts].every((h) => ['127.0.0.1', 'cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'unpkg.com'].includes(h)), [...reqHosts]);
    await shot(p, 'sprint4-home');
    await ctx.close();
  }
  {
    // só ver não grava nada
    const ctx = await clockCtx(NOW); const p = await v2Install(ctx);
    const before = await snapshot(p);
    for (const h of ['#home', '#medicacao-armario', '#medicacao-armario?filter=ativos', '#home']) await go(p, h);
    const after = await snapshot(p);
    const changed = Object.keys(Object.assign({}, before, after)).filter((k) => before[k] !== after[k]);
    chk('abrir a Home e o Armário não altera os dados guardados', changed.length === 0, changed);
    await ctx.close();
  }
  {
    // horário inexistente (mudança de hora): fora da linha do dia
    const ctx = await clockCtx('2026-03-29T12:00:00Z'); const p = await v2Install(ctx);
    await p.evaluate(() => { DMStore.applyV2({ operationId: 'dst1', type: 'reminder_upsert', reminder: { id: 'r1', medicationId: 'm1', times: ['01:30', '08:00'], isActive: true } }); runRoute(); }); await p.waitForTimeout(300);
    chk('29/03: o horário 01:30 inexistente não aparece na linha do dia e é explicado', (await p.locator('[data-line-slot$="|01:30"]').count()) === 0 && (await p.locator('#day-line [data-line-slot]').count()) === 2 && (await p.locator('#day-nonexistent').count()) === 1);
    await ctx.close();
  }
  {
    // estados vazios
    const ctx = await fresh(); const p = await newPage(ctx);
    await p.goto(BASE + '#home'); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('dailymed_onboarding_done', 'true'); });
    await p.reload(); await ready(p); await p.waitForFunction(() => DMStore.status().isWriter); await p.evaluate(() => DMStore.migrate()); await p.reload(); await ready(p); await p.waitForFunction(() => DMStore.status().isWriter);
    chk('vazio: sem linha do dia, sem contagens, sem "Atenção"', (await p.locator('#day-line').count()) === 0 && (await p.locator('.day-chips').count()) === 0 && (await p.locator('#h-alerts').count()) === 0);
    chk('vazio: ilustração, texto e ação real', (await p.locator('#home-empty.ds-empty .ds-empty__art').count()) === 1 && await (async () => { await p.click('#home-empty a'); await p.waitForTimeout(250); return (await hash(p)) === '#medicacao-adicionar'; })());
    await go(p, '#medicacao-armario');
    chk('Armário vazio: estado vazio com "Adicionar medicamento"', (await p.getAttribute('#armario-empty', 'data-empty')) === 'none' && (await p.locator('#armario-empty a[href="#medicacao-adicionar"]').count()) === 1);
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'Armário';
  {
    const ctx = await clockCtx(NOW); const p = await v2Install(ctx);
    const cards = async () => p.$$eval('.med-card-detail', (els) => els.map((e) => e.dataset.id));
    await go(p, '#medicacao');
    await p.click('a[href="#medicacao-armario"]'); await p.waitForTimeout(250);
    chk('título grande e contagem', (await p.textContent('.ds-armario .ds-greeting')).trim() === 'Armário' && (await p.textContent('#armario-count')).trim() === '3 medicamentos');
    chk('telemóvel (390 px): cartões numa coluna, fotografia à esquerda', await p.evaluate(() => getComputedStyle(document.querySelector('.ds-library')).gridTemplateColumns.split(' ').length === 1 && getComputedStyle(document.querySelector('.med-card__main')).flexDirection === 'row'));
    chk('ações com o nome visível: Editar, Stock e Remover', await p.evaluate(() => [...document.querySelectorAll('[data-med-card="m1"] .med-card__act-l')].map((e) => e.getBoundingClientRect().width > 20 ? e.textContent : '').join(',') === 'Editar,Stock,Remover'));
    chk('cartão: fotografia, nome, dosagem, stock, validade e estado', await p.evaluate(() => { const c = document.querySelector('[data-med-card="m1"]'); return !!c.querySelector('img.med-card__thumb') && c.querySelector('.med-card__name').textContent === 'DEMO Alfa' && c.querySelector('.med-card__dose').textContent === '500 mg' && /10 comprimidos/.test(c.querySelector('.med-card__stock').textContent) && /Validade: /.test(c.textContent) && c.querySelector('.med-card__state').textContent === 'Ativo'; }));
    chk('sem fotografia: marcador neutro com ícone discreto (sem imagem inventada) e igual em todos os cartões', await p.evaluate(() => {
      const t = [...document.querySelectorAll('.med-card__thumb--empty')];
      return t.length === 2 && t.every((e) => e.tagName === 'SPAN' && e.getAttribute('aria-hidden') === 'true' && e.querySelector('.material-icons').textContent === 'medication' && !e.querySelector('img'))
        && getComputedStyle(t[0]).backgroundImage === getComputedStyle(t[1]).backgroundImage && /linear-gradient/.test(getComputedStyle(t[0]).backgroundImage); }));
    chk('inativo: etiqueta "Inativo"', (await p.textContent('[data-med-card="m3"] .med-card__state')) === 'Inativo');
    chk('alertas no cartão: stock baixo e expira em breve (m2), expirado (m3)', /Stock baixo/.test(await p.textContent('[data-med-card="m2"] .med-card__badges')) && /Expira em breve/.test(await p.textContent('[data-med-card="m2"] .med-card__badges')) && /Expirado/.test(await p.textContent('[data-med-card="m3"] .med-card__badges')));
    chk('ações com nome acessível (Editar, Stock, Remover + nome do medicamento)', await p.evaluate(() => ['Editar DEMO Alfa', 'Stock de DEMO Alfa', 'Remover DEMO Alfa'].every((l) => document.querySelector('[data-med-card="m1"] [aria-label="' + l + '"]'))));
    // filtros rápidos
    const histLen = await p.evaluate(() => history.length);
    chk('filtros rápidos: 5 ligações, "Todos" ativo', (await p.locator('#armario-chips a.ds-chip').count()) === 5 && (await p.getAttribute('#armario-chips [aria-current="true"]', 'data-filter')) === 'todos');
    await p.click('#armario-chips [data-filter="ativos"]'); await p.waitForTimeout(300);
    chk('filtro rápido "Ativos": filtra, marca o chip e o seletor, sem nova entrada no histórico', JSON.stringify((await cards()).sort()) === '["m1","m2"]' && (await p.getAttribute('#armario-chips [aria-current="true"]', 'data-filter')) === 'ativos' && (await p.inputValue('#armario-filter')) === 'ativos' && (await p.evaluate(() => history.length)) === histLen);
    await p.fill('#armario-search', 'beta'); await p.waitForTimeout(500);
    chk('pesquisa + filtro: o chip mantém a pesquisa', (await hash(p)) === '#medicacao-armario?filter=ativos&q=beta' && JSON.stringify(await cards()) === '["m2"]' && /q=beta/.test(await p.getAttribute('#armario-chips [data-filter="baixo"]', 'href')));
    await p.click('#armario-chips [data-filter="todos"]'); await p.waitForTimeout(300);
    chk('"Todos" remove o filtro e mantém a pesquisa', (await hash(p)) === '#medicacao-armario?q=beta');
    chk('seletor com todos os filtros existentes', JSON.stringify(await p.$$eval('#armario-filter option', (o) => o.map((x) => x.value))) === JSON.stringify(['todos', 'ativos', 'inativos', 'baixo', 'expirando', 'expirados', 'stock', 'semlembretes']));
    await go(p, '#medicacao-armario?q=fabricante-inexistente');
    chk('pesquisa sem resultados: estado vazio e "Limpar" funciona', await (async () => { await p.click('#armario-clear'); await p.waitForTimeout(250); return (await hash(p)) === '#medicacao-armario' && (await cards()).length === 3; })());
    await p.evaluate(() => { DMStore.applyV2({ operationId: 'mf', type: 'medication_upsert', medication: Object.assign({}, DMStore.getV2().medications.find((m) => m.id === 'm3'), { manufacturer: 'Laboratório Fictício' }) }); runRoute(); }); await p.waitForTimeout(200);
    await go(p, '#medicacao-armario?q=laboratorio ficticio');
    chk('pesquisa por fabricante (sem acentos)', JSON.stringify(await cards()) === '["m3"]');
    // ações reais
    await go(p, '#medicacao-armario');
    await p.click('[data-med-card="m1"] a[aria-label="Editar DEMO Alfa"]'); await p.waitForTimeout(250);
    chk('Editar abre o formulário de edição', (await hash(p)) === '#medicacao-editar?id=m1' && (await p.locator('#form-edit-med').count()) === 1);
    await go(p, '#medicacao-armario'); await p.click('[data-med-card="m1"] a[aria-label="Stock de DEMO Alfa"]'); await p.waitForTimeout(250);
    chk('Stock abre o stock do medicamento', (await hash(p)) === '#medicacao-stock?id=m1' && (await p.locator('#stock-balance').count()) === 1);
    await go(p, '#medicacao-armario'); await p.click('.med-card-detail[data-id="m2"]'); await p.waitForTimeout(250);
    chk('tocar no cartão abre a ficha completa (ações, horários, campos)', (await hash(p)) === '#medicacao-detalhes?id=m2' && (await p.locator('.med-quick-actions a').count()) === 4);
    await go(p, '#medicacao-armario?cat=Febre');
    chk('categoria: título é a categoria', (await p.textContent('.ds-armario .ds-greeting')).trim() === 'Febre' && JSON.stringify(await cards()) === '["m1"]');
    await p.click('.ds-armario .back-btn'); await p.waitForTimeout(300);
    chk('"Voltar" do Armário fica na app', (await hash(p)).startsWith('#medicacao'));
    await shot(p, 'sprint4-armario');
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
    const ctx = await clockCtx(NOW, Object.assign({}, opts, { timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }));
    const p = await v2Install(ctx);
    for (const theme of ['claro', 'escuro']) {
      if (theme === 'escuro') await p.evaluate(() => { setSettings({ theme: 'dark' }); document.getElementById('body-theme').classList.add('dark'); });
      const bad = [], low = [];
      for (const h of ['#home', '#medicacao-armario', '#medicacao-armario?filter=baixo']) {
        await go(p, h);
        const r = await p.evaluate(() => {
          const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
          window.scrollTo(0, document.documentElement.scrollHeight);
          const nav = document.getElementById('bottom-nav').getBoundingClientRect();
          const all = [...document.querySelectorAll('#app main *')].filter((e) => e.getBoundingClientRect().height > 0);
          const last = all[all.length - 1]; const lastBottom = last ? last.getBoundingClientRect().bottom : 0;
          const wide = [...document.querySelectorAll('.ds-page *')].filter((e) => e.getBoundingClientRect().right > vw + 0.5).map((e) => e.className);
          const small = [...document.querySelectorAll('.ds-page a, .ds-page button, .ds-page select, .ds-page input, .ds-page [role="link"]')]
            .filter((e) => e.offsetParent).map((e) => ({ c: e.className || e.id, b: e.getBoundingClientRect() })).filter((x) => x.b.height < 43.5 || x.b.width < 43.5).map((x) => x.c);
          const chips = document.getElementById('armario-chips'); const chipsHidden = chips ? [...chips.children].filter((c) => { const b = c.getBoundingClientRect(), k = chips.getBoundingClientRect(); return b.left < k.left - 0.5 || b.right > k.right + 0.5; }).map((c) => c.textContent) : [];
          const labels = [...document.querySelectorAll('.med-card__act-l')].filter((e) => e.getBoundingClientRect().width < 20).length;
          return { overflow: sw > vw, wide, hidden: lastBottom > nav.top + 1, small, chipsHidden, labels };
        });
        if (r.overflow || r.wide.length || r.hidden || r.small.length || r.chipsHidden.length || r.labels) bad.push(h + ' ' + JSON.stringify(r));
        await p.evaluate(() => window.scrollTo(0, 0));
        const all = await p.evaluate((src) => eval(src)(), CONTRAST);
        if (all.length < 20) low.push(h + ': só ' + all.length + ' textos medidos');
        all.filter((x) => x.ratio < x.need).forEach((x) => low.push(h + ' "' + x.text + '" ' + x.ratio));
      }
      chk(label + ', ' + theme + ': sem scroll horizontal, nada tapado pela barra, alvos de toque ≥ 44 × 44 px, todos os filtros visíveis, ações com nome', bad.length === 0, bad);
      chk(label + ', ' + theme + ': todo o texto da Home e do Armário com contraste WCAG AA', low.length === 0, low.slice(0, 10));
      if (SHOTS) for (const h of ['#home', '#medicacao-armario']) { await go(p, h); await shot(p, 'sprint4-' + h.slice(1) + '-' + label.replace(/\W+/g, '') + '-' + theme); }
    }
    if (label === 'desktop') {
      await go(p, '#medicacao-armario');
      chk('desktop: biblioteca em duas colunas, ações com ícone e nome', await p.evaluate(() => getComputedStyle(document.querySelector('.ds-library')).gridTemplateColumns.split(' ').length === 2 && [...document.querySelectorAll('.med-card__act-l')].every((e) => e.getBoundingClientRect().width > 20)));
    }
    if (label === '320 px') {
      await go(p, '#medicacao-armario');
      chk('320 px: os 5 filtros rápidos passam para várias linhas (nenhum escondido)', await p.evaluate(() => { const k = document.getElementById('armario-chips'); const tops = new Set([...k.children].map((c) => Math.round(c.getBoundingClientRect().top))); return k.children.length === 5 && tops.size >= 2 && k.scrollWidth <= k.clientWidth; }));
      await go(p, '#home');
      const broken = await p.evaluate(() => [...document.querySelectorAll('.day-chip__l')].filter((e) => {
        const cs = getComputedStyle(e); const c = document.createElement('canvas').getContext('2d'); c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        return Math.max(...e.textContent.split(/\s+/).map((w) => c.measureText(w).width)) > e.clientWidth + 0.5; }).map((e) => e.textContent));
      chk('320 px: contagens sem palavras partidas', broken.length === 0, broken);
    }
    await ctx.close();
  }
  {
    // teclado e foco visível
    const ctx = await clockCtx(NOW); const p = await v2Install(ctx);
    const outlineOf = (sel) => p.evaluate((s) => { const e = document.querySelector(s); e.focus({ focusVisible: true }); const cs = getComputedStyle(e); return cs.outlineStyle + ' ' + cs.outlineWidth; }, sel);
    await go(p, '#home');
    const o1 = await outlineOf('#shortcut-add-med'), o2 = await outlineOf('#slots-today [data-action="dose-taken"]'), o3 = await outlineOf('#next-dose');
    await go(p, '#medicacao-armario');
    const o4 = await outlineOf('#armario-chips [data-filter="ativos"]'), o5 = await outlineOf('[data-med-card="m1"] .delete-med');
    chk('foco visível (contorno de 3 px) em atalhos, botões das tomas, próxima toma, filtros e ações dos cartões', [o1, o2, o3, o4, o5].every((o) => /solid 3px/.test(o)), [o1, o2, o3, o4, o5]);
    await p.focus('#armario-chips [data-filter="baixo"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    chk('teclado: Enter num filtro rápido aplica o filtro', JSON.stringify(await p.$$eval('.med-card-detail', (els) => els.map((e) => e.dataset.id))) === '["m2"]');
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
