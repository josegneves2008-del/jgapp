/**
 * Testes no browser (Chromium real, via Playwright) do Sprint 4, fase 2 da DailyMed:
 * página de Lembretes, formulário de novo/editar lembrete e registo de tomas no design system —
 * operações reais (criar, editar, desativar, reativar, tomei, não tomei, adiar, corrigir, anular),
 * persistência, dados v1, responsividade (320 px, iPhone SE, Pixel 7, desktop), temas, contraste e toque.
 * Dados 100% fictícios. localStorage, sessionStorage e histórico do browser reais.
 *
 * Uso: node tests/browser/sprint4-lembretes.e2e.js   (arranca um servidor local próprio)
 *      DM_SHOTS=<pasta> node tests/browser/sprint4-lembretes.e2e.js   (guarda capturas de ecrã)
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

  const rem = (p, id) => p.evaluate((i) => { const s = DMStore.getV2(); return s ? s.reminders.find((r) => r.id === i) : JSON.parse(localStorage.getItem('dailymed_reminders')).find((r) => r.id === i); }, id);
  const toast = (p) => p.evaluate(() => { const t = document.getElementById('toast-reminder'); return t ? t.textContent : ''; });
  const cardIds = (p, sel) => p.$$eval(sel + ' [data-reminder-card]', (els) => els.map((e) => e.dataset.reminderCard));

  // ------------------------------------------------------------------
  current = 'página de Lembretes';
  {
    const ctx = await clockCtx(NOW); const p = await v2Install(ctx);
    await go(p, '#lembretes');
    chk('usa o design system (body.ds-screen) e título grande', await p.evaluate(() => document.body.classList.contains('ds-screen') && document.querySelector('.ds-lembretes .ds-greeting').textContent === 'Lembretes'));
    chk('contagem e botão "Criar lembrete"', (await p.textContent('#reminders-count')).trim() === '2 lembretes ativos' && (await p.getAttribute('#reminders-new', 'href')) === '#lembretes-novo');
    chk('ordenados pela hora da primeira toma (08:00 antes de 13:00)', JSON.stringify(await cardIds(p, '#reminders-active')) === '["r1","r2"]');
    chk('cartão: nome, dosagem, horários, estado e período', await p.evaluate(() => {
      const c = document.querySelector('[data-reminder-card="r1"]');
      return c.querySelector('.ds-rem__name').textContent === 'DEMO Alfa' && c.querySelector('.ds-rem__dose').textContent === '500 mg' &&
        [...c.querySelectorAll('.ds-time')].map((e) => e.textContent).join(',') === '08:00,20:00' && c.querySelector('.ds-rem__state').textContent === 'Ativo' &&
        c.querySelector('.ds-rem__period').textContent.trim().endsWith('Todos os dias, desde 1 jan 2026 · sem data de fim'); }));
    chk('estado não depende só da cor (texto "Ativo" e ícones com texto)', await p.evaluate(() => [...document.querySelectorAll('.ds-rem__act')].every((b) => b.textContent.replace(/^(edit|notifications_off|notifications_active)/, '').trim().length > 3)));
    chk('Editar e Desativar com nome acessível', (await p.locator('[aria-label="Editar lembrete de DEMO Alfa"]').count()) === 1 && (await p.locator('[aria-label="Desativar lembrete de DEMO Beta"]').count()) === 1);
    chk('tomas de hoje dentro do cartão (2 em r1, 1 em r2)', (await p.locator('[data-reminder-card="r1"] .slot-row').count()) === 2 && (await p.locator('[data-reminder-card="r2"] .slot-row').count()) === 1);
    await p.click('[aria-label="Editar lembrete de DEMO Alfa"]'); await p.waitForTimeout(250);
    chk('"Editar" abre a edição do lembrete', (await hash(p)) === '#lembretes-editar?id=r1');
    await go(p, '#lembretes');
    // desativar / reativar
    await p.click('[aria-label="Desativar lembrete de DEMO Beta"]'); await p.waitForTimeout(300);
    chk('desativar: só muda isActive, com mensagem', (await rem(p, 'r2')).isActive === false && JSON.stringify((await rem(p, 'r2')).times) === '["13:00"]' && /desativado/.test(await toast(p)));
    chk('desativado passa para "Desativados (1)" e a contagem muda', JSON.stringify(await cardIds(p, '#reminders-active')) === '["r1"]' && /Desativados \(1\)/.test(await p.textContent('#reminders-inactive summary')) && (await p.textContent('#reminders-count')).trim() === '1 lembrete ativo · 1 desativado');
    await p.reload(); await ready(p); await go(p, '#home');
    chk('persistência: depois de atualizar, a Home já não mostra a toma das 13:00', (await p.locator('[data-slot-row="r2|2026-11-06|13:00"]').count()) === 0);
    await go(p, '#lembretes'); await p.click('#reminders-inactive summary'); await p.waitForTimeout(150);
    chk('desativado mostra estado e "Reativar"', (await p.textContent('[data-reminder-card="r2"] .ds-rem__state')) === 'Desativado' && (await p.locator('[data-reminder-card="r2"] .reactivate-reminder-btn').count()) === 1);
    await p.click('[aria-label="Reativar lembrete de DEMO Beta"]'); await p.waitForTimeout(300);
    chk('reativar: volta aos ativos, com confirmação no cartão', (await rem(p, 'r2')).isActive === true && JSON.stringify(await cardIds(p, '#reminders-active')) === '["r1","r2"]' && (await p.locator('[data-reminder-card="r2"].is-confirmed .ds-rem__saved').count()) === 1);
    await shot(p, 'sprint4-lembretes');
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'registo de tomas';
  {
    const ctx = await clockCtx(NOW); const p = await v2Install(ctx);
    const recs = () => p.evaluate(() => DMStore.getV2().doseRecords.filter((r) => !r.legacy).map((r) => [r.reminderId, r.scheduledTime, r.status, r.notTakenReason || null, !!r.voidedAt]));
    for (const where of ['#lembretes', '#home']) {
      await go(p, where);
      const row = where === '#home' ? '[data-slot-row="r1|2026-11-06|20:00"]' : '[data-slot-row="r1|2026-11-06|08:00"]';
      chk(where + ': botões com ícone e texto (Tomei, Não tomei, Adiar 15 min) e motivo com legenda visível', await p.evaluate((r) => {
        const t = (a) => document.querySelector(r + ' [data-action="' + a + '"]').textContent.replace(/^(check|close|snooze)/, '');
        const lab = document.querySelector(r + ' .slot-reason-wrap .slot-reason-label');
        return t('dose-taken') === 'Tomei' && t('dose-not-taken') === 'Não tomei' && t('dose-snooze') === 'Adiar 15 min' && lab && lab.offsetParent && /opcional/.test(lab.textContent); }, row));
      if (where === '#home') break;
      await p.click(row + ' [data-action="dose-taken"]'); await p.waitForTimeout(350);
      chk('Tomei (Lembretes): registo criado, mensagem e estado "Tomada"', JSON.stringify(await recs(p)) === '[["r1","08:00","taken",null,false]]' && /Toma registada/.test(await toast(p)) && /Tomada/.test(await p.textContent(row + ' .slot-status')));
      chk('confirmação no cartão da toma e foco no botão seguinte ("Corrigir")', await p.evaluate((r) => document.querySelector(r).classList.contains('is-confirmed') && /Corrigir/.test(document.activeElement.textContent), row));
      await p.click(row + ' [data-action="dose-change"]'); await p.waitForTimeout(350);
      chk('Corrigir: passa a "Não tomada" sem criar outro registo', JSON.stringify((await recs(p)).map((x) => x.slice(0, 3))) === '[["r1","08:00","not_taken"]]' && /Não tomada/.test(await p.textContent(row + ' .slot-status')));
      await p.click(row + ' [data-action="dose-void"]'); await p.waitForTimeout(350);
      chk('Anular (com confirmação): a toma volta a ter "Tomei"', (await p.locator(row + ' [data-action="dose-taken"]').count()) === 1 && /anulado/.test(await toast(p)));
      await p.selectOption(row + ' .slot-reason', 'sem_medicamento');
      await p.click(row + ' [data-action="dose-not-taken"]'); await p.waitForTimeout(350);
      chk('Não tomei com motivo: registado, sem linguagem de culpa', await p.evaluate(() => { const r = DMStore.getV2().doseRecords.filter((x) => !x.legacy && !x.voidedAt && x.scheduledTime === '08:00'); return r.length === 1 && r[0].status === 'not_taken' && r[0].notTakenReason === 'sem_medicamento'; }) && /Não tomada/.test(await p.textContent(row)) && !/falh|esquece|atras/i.test(await p.textContent(row + ' .slot-status')));
      const row2 = '[data-slot-row="r2|2026-11-06|13:00"]';
      await p.click(row2 + ' [data-action="dose-snooze"]'); await p.waitForTimeout(350);
      chk('Adiar 15 min: estado "Adiada", com hora para lembrar', /Adiada/.test(await p.textContent(row2 + ' .slot-status')) && /lembrar às/.test(await p.textContent(row2 + ' .slot-sub')));
      await p.reload(); await ready(p); await go(p, '#home');
      chk('persistência: depois de atualizar, a Home mostra o que foi registado em Lembretes', /Não tomada/.test(await p.textContent(row)) && (await p.textContent('#progress-today')).trim() === '1 de 3 tomas registadas');
    }
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'novo lembrete';
  {
    const ctx = await clockCtx(NOW); const p = await v2Install(ctx);
    await go(p, '#lembretes'); await p.click('#reminders-new'); await p.waitForTimeout(250);
    chk('formulário por passos: Medicamento, Datas, Horários, Confirma', JSON.stringify(await p.$$eval('.ds-step__title', (e) => e.map((x) => x.textContent.replace(/^\d/, '')))) === '["Medicamento","Datas","Horários","Confirma"]');
    chk('só medicamentos ativos (2) com nome e dosagem; data de início = hoje', (await p.locator('#rem-medication-list .med-option').count()) === 2 && (await p.inputValue('#rem-start')) === '2026-11-06');
    const before = await snapshot(p);
    await p.click('#form-new-reminder button[type="submit"]'); await p.waitForTimeout(250);
    chk('guardar vazio: mensagens claras e nada gravado', await p.evaluate(() => { const e = document.getElementById('rem-error'); return !e.hidden && /Escolhe o medicamento/.test(e.textContent) && /pelo menos um horário/.test(e.textContent) && document.activeElement === e; }) && JSON.stringify(await snapshot(p)) === JSON.stringify(before));
    chk('secções com problema assinaladas', (await p.locator('.ds-step.has-error').count()) === 2);
    await p.click('#rem-medication-list .med-option[data-id="m2"]');
    chk('medicamento escolhido fica marcado (aria-pressed) e aparece no resumo', (await p.getAttribute('.med-option[data-id="m2"]', 'aria-pressed')) === 'true' && (await p.getAttribute('.med-option[data-id="m1"]', 'aria-pressed')) === 'false' && /DEMO Beta · 5 ml/.test(await p.textContent('#rem-review')));
    await p.click('.period-option[data-id="almoco"]');
    chk('período "Almoço": horas de 12:00 a 14:00, de 30 em 30 min', JSON.stringify(await p.$$eval('#rem-time-grid [data-time]', (e) => e.map((x) => x.dataset.time))) === '["12:00","12:30","13:00","13:30","14:00"]');
    await p.click('#rem-time-grid [data-time="13:30"]'); await p.click('#rem-time-grid [data-time="12:00"]');
    await p.click('.period-option[data-id="jantar"]'); await p.click('#rem-time-grid [data-time="19:00"]');
    chk('horários escolhidos visíveis, ordenados, e contagem por período', JSON.stringify(await p.$$eval('#rem-selected .ds-chosen__time', (e) => e.map((x) => x.textContent))) === '["12:00","13:30","19:00"]' && (await p.textContent('[data-period-count="almoco"]')) === '2' && (await p.textContent('[data-period-count="jantar"]')) === '1');
    await p.click('#rem-time-grid [data-time="20:00"]');
    chk('4.º horário: mensagem simples, limite de 3 mantido (sem alerta do browser)', !(await p.isHidden('#rem-time-msg')) && /3 horários/.test(await p.textContent('#rem-time-msg')) && (await p.locator('#rem-selected .ds-chosen__item').count()) === 3);
    await p.click('[data-remove-time="13:30"]');
    chk('tirar um horário pelo resumo', JSON.stringify(await p.$$eval('#rem-selected .ds-chosen__time', (e) => e.map((x) => x.textContent))) === '["12:00","19:00"]');
    await p.fill('#rem-end', '2026-11-01'); await p.dispatchEvent('#rem-end', 'change');
    await p.click('#form-new-reminder button[type="submit"]'); await p.waitForTimeout(250);
    chk('data de fim antes do início: mensagem clara, nada gravado', /não pode ser antes/.test(await p.textContent('#rem-error')) && (await p.evaluate(() => DMStore.getV2().reminders.length)) === 2);
    await p.fill('#rem-end', '2026-12-31'); await p.dispatchEvent('#rem-end', 'change');
    chk('resumo antes de guardar', /DEMO Beta · 5 ml/.test(await p.textContent('#rem-review')) && /de 6 nov 2026 a 31 dez 2026/.test(await p.textContent('#rem-review')) && /12:00, 19:00/.test(await p.textContent('#rem-review')));
    await p.click('#form-new-reminder button[type="submit"]'); await p.waitForTimeout(400);
    const created = await p.evaluate(() => DMStore.getV2().reminders.find((r) => !['r1', 'r2'].includes(r.id)));
    chk('lembrete criado com os dados escolhidos (horários pela ordem escolhida)', created && created.medicationId === 'm2' && JSON.stringify(created.times) === '["12:00","19:00"]' && created.startDate === '2026-11-06' && created.endDate === '2026-12-31' && created.isActive === true, created);
    chk('volta aos Lembretes com confirmação no cartão novo', (await hash(p)) === '#lembretes' && /Lembrete criado/.test(await toast(p)) && (await p.locator('[data-reminder-card="' + created.id + '"].is-confirmed').count()) === 1);
    chk('nenhuma toma foi criada automaticamente', (await p.evaluate(() => DMStore.getV2().doseRecords.filter((r) => !r.legacy).length)) === 0);
    await p.reload(); await ready(p); await go(p, '#lembretes');
    chk('persistência: o lembrete novo continua depois de atualizar', (await p.locator('[data-reminder-card="' + created.id + '"]').count()) === 1);
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'editar lembrete';
  {
    const ctx = await clockCtx(NOW); const p = await v2Install(ctx);
    await p.evaluate(() => { DMStore.applyV2({ operationId: 'e1', type: 'record_dose', reminderId: 'r1', date: '2026-11-06', time: '08:00', status: 'taken' }); });
    const before = await p.evaluate(() => JSON.parse(JSON.stringify(DMStore.getV2())));
    await go(p, '#lembretes-editar?id=r1');
    chk('mostra os valores existentes: medicamento, datas e horários', (await p.getAttribute('.med-option[data-id="m1"]', 'aria-pressed')) === 'true' && (await p.inputValue('#rem-start')) === '2026-01-01' && (await p.inputValue('#rem-end')) === '' && JSON.stringify(await p.$$eval('#rem-selected .ds-chosen__time', (e) => e.map((x) => x.textContent))) === '["08:00","20:00"]');
    chk('mesma linguagem visual da criação (passos, resumo) e período da 1.ª hora aberto', (await p.locator('.ds-step').count()) === 4 && (await p.getAttribute('.period-option[data-id="pequeno_almoco"]', 'aria-pressed')) === 'true' && (await p.locator('#rem-time-grid [data-time="08:00"][aria-pressed="true"]').count()) === 1);
    await p.click('[data-remove-time="20:00"]');
    await p.click('.period-option[data-id="ceia"]'); await p.click('#rem-time-grid [data-time="22:30"]');
    await p.fill('#rem-end', '2027-01-31'); await p.dispatchEvent('#rem-end', 'change');
    await p.click('#form-edit-reminder button[type="submit"]'); await p.waitForTimeout(400);
    const after = await p.evaluate(() => JSON.parse(JSON.stringify(DMStore.getV2())));
    const r1 = after.reminders.find((r) => r.id === 'r1'), r1b = before.reminders.find((r) => r.id === 'r1');
    chk('guardado: horários e data de fim alterados, o resto igual', JSON.stringify(r1.times) === '["08:00","22:30"]' && r1.endDate === '2027-01-31' && r1.medicationId === 'm1' && r1.startDate === '2026-01-01' && r1.createdAt === r1b.createdAt && r1.isActive === true, r1);
    chk('registos de tomas e stock não mudaram', JSON.stringify(after.doseRecords) === JSON.stringify(before.doseRecords) && JSON.stringify(after.stockMovements) === JSON.stringify(before.stockMovements));
    chk('confirmação: mensagem e "Lembrete guardado." no cartão', /Lembrete guardado/.test(await toast(p)) && (await hash(p)) === '#lembretes' && /Lembrete guardado/.test(await p.textContent('[data-reminder-card="r1"]')));
    await go(p, '#lembretes-editar?id=r1'); await p.click('.back-btn.ds-btn'); await p.waitForTimeout(300);
    chk('"Cancelar" volta sem gravar', (await hash(p)) === '#lembretes' && JSON.stringify((await rem(p, 'r1')).times) === '["08:00","22:30"]');
    // medicamento inativo continua visível e escolhido
    await p.evaluate(() => { DMStore.applyV2({ operationId: 'mi', type: 'medication_upsert', medication: Object.assign({}, DMStore.getV2().medications.find((m) => m.id === 'm2'), { isActive: false }) }); });
    await go(p, '#lembretes-editar?id=r2');
    chk('medicamento inativo do lembrete aparece escolhido e identificado', (await p.getAttribute('.med-option[data-id="m2"]', 'aria-pressed')) === 'true' && /inativo/.test(await p.textContent('.med-option[data-id="m2"]')));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'estados vazios e dados v1';
  {
    const ctx = await fresh(); const p = await newPage(ctx);
    await p.goto(BASE + '#home'); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('dailymed_onboarding_done', 'true'); });
    await p.reload(); await ready(p); await p.waitForFunction(() => DMStore.status().isWriter); await p.evaluate(() => DMStore.migrate()); await p.reload(); await ready(p); await p.waitForFunction(() => DMStore.status().isWriter);
    await go(p, '#lembretes');
    chk('sem medicamentos: estado vazio explica e leva a adicionar medicamento', (await p.locator('#reminders-empty .ds-empty__art').count()) === 1 && (await p.getAttribute('#reminders-empty a', 'href')) === '#medicacao-adicionar');
    await go(p, '#lembretes-novo');
    chk('novo lembrete sem medicamentos: mensagem com ligação', (await p.locator('#rem-no-meds a[href="#medicacao-adicionar"]').count()) === 1);
    await ctx.close();
    const c1 = await fresh(); const q = await newPage(c1);
    await q.goto(BASE + '#home'); await q.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, v1Data()); await q.reload(); await ready(q);
    await go(q, '#lembretes');
    chk('v1: a página de Lembretes da versão 1 não muda', await q.evaluate(() => !document.querySelector('.ds-page') && !!document.querySelector('.taken-btn')));
    await go(q, '#lembretes-novo');
    await q.click('.med-option[data-id="m2"]'); await q.click('.period-option[data-id="lanche"]'); await q.click('#rem-time-grid [data-time="16:30"]');
    await q.click('#form-new-reminder button[type="submit"]'); await q.waitForTimeout(400);
    chk('v1: o formulário novo grava nos dados da versão 1 (sem migrar)', await q.evaluate(() => { const l = JSON.parse(localStorage.getItem('dailymed_reminders')); const n = l.find((r) => !['r1', 'r2'].includes(r.id)); return l.length === 3 && n && n.time === '16:30' && JSON.stringify(n.times) === '["16:30"]' && localStorage.getItem('dailymed_v2') === null && DMStore.status().loadedStatus === 'v1'; }));
    await go(q, '#lembretes-editar?id=r1'); await q.click('#form-edit-reminder button[type="submit"]'); await q.waitForTimeout(400);
    chk('v1: editar sem mudar nada mantém os horários', await q.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('dailymed_reminders')).find((r) => r.id === 'r1').times) === '["08:00","20:00"]'));
    await c1.close();
  }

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
    await p.evaluate(() => { DMStore.applyV2({ operationId: 'x1', type: 'record_dose', reminderId: 'r1', date: '2026-11-06', time: '08:00', status: 'taken' }); });
    for (const theme of ['claro', 'escuro']) {
      if (theme === 'escuro') await p.evaluate(() => { setSettings({ theme: 'dark' }); document.getElementById('body-theme').classList.add('dark'); });
      const bad = [], low = [];
      for (const h of ['#lembretes', '#lembretes-novo', '#lembretes-editar?id=r1', '#home']) {
        await go(p, h);
        if (h === '#lembretes-novo') { await p.click('#form-new-reminder button[type="submit"]'); await p.waitForTimeout(200); } // mostra também as mensagens de erro
        const r = await p.evaluate(() => {
          const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
          window.scrollTo(0, document.documentElement.scrollHeight);
          const nav = document.getElementById('bottom-nav').getBoundingClientRect();
          const all = [...document.querySelectorAll('#app main *')].filter((e) => e.getBoundingClientRect().height > 0);
          const last = all[all.length - 1]; const lastBottom = last ? last.getBoundingClientRect().bottom : 0;
          const wide = [...document.querySelectorAll('.ds-page *')].filter((e) => e.getBoundingClientRect().right > vw + 0.5).map((e) => e.className);
          const small = [...document.querySelectorAll('.ds-page a, .ds-page button, .ds-page select, .ds-page input, .ds-page summary')]
            .filter((e) => e.offsetParent && !e.closest('.ds-message')).map((e) => ({ c: e.className || e.id, b: e.getBoundingClientRect() })).filter((x) => x.b.height < 43.5 || x.b.width < 43.5).map((x) => x.c);
          return { overflow: sw > vw, wide, hidden: lastBottom > nav.top + 1, small };
        });
        if (r.overflow || r.wide.length || r.hidden || r.small.length) bad.push(h + ' ' + JSON.stringify(r));
        await p.evaluate(() => window.scrollTo(0, 0));
        const all = await p.evaluate((src) => eval(src)(), CONTRAST);
        if (all.length < 15) low.push(h + ': só ' + all.length + ' textos medidos');
        all.filter((x) => x.ratio < x.need).forEach((x) => low.push(h + ' "' + x.text + '" ' + x.ratio));
      }
      chk(label + ', ' + theme + ': Lembretes, novo, editar e tomas sem scroll horizontal, nada tapado, alvos ≥ 44 × 44 px', bad.length === 0, bad);
      chk(label + ', ' + theme + ': contraste WCAG AA em todo o texto', low.length === 0, low.slice(0, 10));
    }
    await ctx.close();
  }
  {
    const ctx = await clockCtx(NOW); const p = await v2Install(ctx);
    const outlineOf = (sel) => p.evaluate((s) => { const e = document.querySelector(s); e.focus({ focusVisible: true }); const cs = getComputedStyle(e); return cs.outlineStyle + ' ' + cs.outlineWidth; }, sel);
    await go(p, '#lembretes-novo');
    const o = [await outlineOf('.med-option'), await outlineOf('.period-option'), await outlineOf('#rem-time-grid .time-chip'), await outlineOf('#rem-start')];
    await go(p, '#lembretes');
    o.push(await outlineOf('.ds-rem__act'), await outlineOf('[data-reminder-card="r2"] [data-action="dose-taken"]'));
    chk('foco visível (3 px) em medicamentos, períodos, horas, datas, ações e botões das tomas', o.every((x) => /solid 3px/.test(x)), o);
    await go(p, '#lembretes-novo');
    await p.focus('.med-option[data-id="m1"]'); await p.keyboard.press('Enter');
    await p.focus('.period-option[data-id="almoco"]'); await p.keyboard.press('Space');
    await p.focus('#rem-time-grid [data-time="12:30"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
    chk('teclado: escolher medicamento, período e hora; o foco fica na hora escolhida', (await p.getAttribute('.med-option[data-id="m1"]', 'aria-pressed')) === 'true' && (await p.evaluate(() => document.activeElement.dataset.time)) === '12:30' && (await p.getAttribute('#rem-time-grid [data-time="12:30"]', 'aria-pressed')) === 'true');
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
