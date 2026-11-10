/**
 * Testes no browser (Chromium real, via Playwright) do Sprint 3 da DailyMed:
 * navegação, Home, Armário, calendário, relatório, impressão, persistência e ecrãs de telemóvel.
 * Dados 100% fictícios. localStorage, sessionStorage e histórico do browser reais.
 *
 * Uso: node tests/browser/sprint3.e2e.js   (arranca um servidor local próprio)
 *      DM_SHOTS=<pasta> node tests/browser/sprint3.e2e.js   (guarda capturas de ecrã)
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

  // ------------------------------------------------------------------
  current = 'navegação';
  {
    const ctx = await fresh(); const p0 = await v2Install(ctx); await p0.close();
    const p = await openFresh(ctx, '#home');
    // 1. Home → Armário → Categoria → Medicamento → Editar → Voltar (x4)
    await p.click('#bottom-nav a[data-route="medicacao"]'); await p.waitForTimeout(250);
    await p.click('a[href="#medicacao-armario?cat=Febre"]'); await p.waitForTimeout(250);
    await p.click('.med-card-detail[data-id="m1"]'); await p.waitForTimeout(250);
    await p.click('a[href="#medicacao-editar?id=m1"]'); await p.waitForTimeout(250);
    chk('1. chegou a Editar', (await hash(p)) === '#medicacao-editar?id=m1');
    chk('1. Voltar → ficha do medicamento', (await clickBack(p)) === '#medicacao-detalhes?id=m1');
    chk('1. Voltar → categoria (com parâmetro)', (await clickBack(p)) === '#medicacao-armario?cat=Febre');
    chk('1. Voltar → categorias', (await clickBack(p)) === '#medicacao');
    chk('1. Voltar → Home', (await clickBack(p)) === '#home');
    // 2. Home → Armário → Medicamento → Stock → Voltar
    await p.click('#bottom-nav a[data-route="medicacao"]'); await p.waitForTimeout(250);
    await p.click('a[href="#medicacao-armario"]'); await p.waitForTimeout(250);
    await p.click('.med-card-detail[data-id="m2"]'); await p.waitForTimeout(250);
    await p.click('a[href^="#medicacao-stock?id=m2"]'); await p.waitForTimeout(250);
    chk('2. Stock aberto', (await hash(p)) === '#medicacao-stock?id=m2');
    chk('2. Voltar → ficha', (await clickBack(p)) === '#medicacao-detalhes?id=m2');
    chk('2. Voltar → Armário', (await clickBack(p)) === '#medicacao-armario');
    // 3. Home → Lembretes → Novo → Voltar
    await p.click('#bottom-nav a[data-route="home"]'); await p.waitForTimeout(200);
    await p.click('#bottom-nav a[data-route="lembretes"]'); await p.waitForTimeout(200);
    await p.click('a[href="#lembretes-novo"]'); await p.waitForTimeout(200);
    chk('3. Voltar de Novo lembrete → Lembretes', (await clickBack(p)) === '#lembretes');
    // 4. Lembretes → Editar → Voltar
    await p.click('a[href="#lembretes-editar?id=r1"]'); await p.waitForTimeout(200);
    chk('4. Voltar de Editar lembrete → Lembretes', (await clickBack(p)) === '#lembretes');
    // depois de guardar um lembrete, o formulário sai do histórico
    await p.click('a[href="#lembretes-editar?id=r1"]'); await p.waitForTimeout(200);
    await p.click('#form-edit-reminder button[type="submit"], form[id^="form-"] button[type="submit"]'); await p.waitForTimeout(400);
    chk('4b. guardar lembrete volta a Lembretes', (await hash(p)) === '#lembretes');
    await p.goBack(); await p.waitForTimeout(300);
    chk('4b. voltar do browser não regressa ao formulário já guardado', (await hash(p)) !== '#lembretes-editar?id=r1', await hash(p));
    // 7. cinco separadores inferiores
    const tabs = ['home', 'medicacao', 'lembretes', 'reciclagem', 'dicas'];
    let tabsOk = true;
    for (const t of tabs) { await p.click('#bottom-nav a[data-route="' + t + '"]'); await p.waitForTimeout(200); if ((await hash(p)) !== '#' + t) tabsOk = false;
      const active = await p.getAttribute('#bottom-nav a[data-route="' + t + '"]', 'aria-current'); if (active !== 'page') tabsOk = false; }
    chk('7. os cinco separadores inferiores navegam e marcam o ativo (aria-current)', tabsOk);
    // 8. botão voltar do browser percorre o mesmo caminho
    await p.goBack(); await p.waitForTimeout(250);
    chk('8. voltar do browser → separador anterior', (await hash(p)) === '#reciclagem');
    await p.goForward(); await p.waitForTimeout(250);
    chk('8. avançar do browser', (await hash(p)) === '#dicas');
    // pesquisa e filtro no Armário não criam entradas
    await p.click('#bottom-nav a[data-route="medicacao"]'); await p.waitForTimeout(200);
    await p.click('a[href="#medicacao-armario"]'); await p.waitForTimeout(200);
    await p.type('#armario-search', 'DEMO', { delay: 60 }); await p.waitForTimeout(500);
    const focused = await p.evaluate(() => document.activeElement && document.activeElement.id);
    await p.type('#armario-search', ' B', { delay: 60 }); await p.waitForTimeout(500);
    chk('pesquisa: o campo mantém o foco e o texto enquanto se escreve', focused === 'armario-search' && (await p.inputValue('#armario-search')) === 'DEMO B');
    chk('pesquisa: resultado filtrado', (await p.locator('.med-card-detail').count()) === 1);
    await p.selectOption('#armario-filter', 'inativos'); await p.waitForTimeout(300);
    chk('pesquisa e filtro não criam entradas: Voltar → categorias', (await clickBack(p)) === '#medicacao');
    await ctx.close();
  }
  {
    // 5. medicamento aberto diretamente por URL → Voltar (vindo de fora da app)
    const ctx = await fresh(); const p0 = await v2Install(ctx); await p0.close();
    const p = await openFresh(ctx, '#medicacao-detalhes?id=m1');
    chk('5. aberto diretamente: Voltar usa o destino (Armário), não sai da app', (await clickBack(p)) === '#medicacao-armario' && p.url().startsWith(BASE));
    chk('5. Voltar outra vez → categorias → Home (sem ciclos)', (await clickBack(p)) === '#medicacao' && (await clickBack(p)) === '#home');
    await p.goBack(); await p.waitForTimeout(300);
    chk('5. o destino substituiu a entrada: o voltar do browser sai para onde o utilizador estava antes (não fica preso)', !p.url().startsWith(BASE + '#medicacao-detalhes'));
    // 6. página recarregada → Voltar
    const q = await openFresh(ctx, '#home');
    await q.click('#bottom-nav a[data-route="medicacao"]'); await q.waitForTimeout(200);
    await q.click('a[href="#medicacao-armario"]'); await q.waitForTimeout(200);
    await q.click('.med-card-detail[data-id="m1"]'); await q.waitForTimeout(200);
    await q.reload(); await ready(q);
    chk('6. depois de recarregar: Voltar → página anterior real (Armário)', (await clickBack(q)) === '#medicacao-armario');
    chk('6. e de novo → categorias', (await clickBack(q)) === '#medicacao');
    // app → outro site no mesmo separador → app outra vez (URL escrito/ligação): "Voltar" não pode ir para o outro site
    {
      const r = await openFresh(ctx, '#home');
      await r.click('#bottom-nav a[data-route="medicacao"]'); await r.waitForTimeout(200);
      await r.goto(ORIGIN + '/css/custom.css'); // "outro site" (página fora da app) no mesmo separador
      await r.goto(BASE + '#medicacao-detalhes?id=m2'); await ready(r);
      const h1 = await clickBack(r);
      chk('regresso à app depois de outra página no mesmo separador: Voltar fica na app (destino data-back)', r.url().startsWith(BASE) && h1 === '#medicacao-armario', { url: r.url(), h1 });
      await r.close();
    }
    // eventos duplicados: muitos renders e um só "voltar" recua uma só página
    await q.click('#bottom-nav a[data-route="lembretes"]'); await q.waitForTimeout(150);
    await q.click('a[href="#lembretes-novo"]'); await q.waitForTimeout(150);
    for (let i = 0; i < 5; i++) await q.evaluate(() => runRoute());
    chk('um clique em Voltar recua só uma página (sem listeners duplicados)', (await clickBack(q)) === '#lembretes');
    await ctx.close();
  }

  // ------------------------------------------------------------------
  // Relógio fixo para os testes que dependem da hora (Europe/Lisbon, 6/11/2026)
  async function clockCtx(isoUtc, opts) { const ctx = await fresh(opts); await ctx.clock.setFixedTime(new Date(isoUtc)); return ctx; }

  current = 'compatibilidade v1/v2';
  {
    // Cada estado é preparado com dados fictícios; depois a app é aberta DIRETAMENTE no calendário e no relatório.
    // Em nenhum caso a app pode migrar, gravar ou apagar dados por causa destas vistas.
    async function stateCheck(name, prepare, expectCal, expectReportRows) {
      const ctx = await fresh(); const p = await newPage(ctx);
      await p.goto(BASE + '#home');
      await p.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, await prepare());
      const before = await snapshot(p);
      const q = await newPage(ctx); await p.close();
      await q.goto(BASE + '#calendario'); await ready(q); await q.waitForTimeout(500);
      const cal = (await q.locator('#cal-grid').count()) ? 'grid' : await q.getAttribute('#cal-unavailable', 'data-reason');
      chk(name + ': calendário aberto diretamente → ' + expectCal, cal === expectCal, cal);
      await q.goto(BASE + '#relatorio'); await ready(q); await q.waitForTimeout(300);
      chk(name + ': relatório aberto diretamente → ' + expectReportRows + ' medicamento(s)', (await q.locator('#report-table tbody tr').count()) === expectReportRows);
      await q.goto(BASE + '#home'); await ready(q); await q.waitForTimeout(300);
      const after = await snapshot(q);
      // A recuperação do Sprint 2 pode acrescentar recoveryPending ao marcador "migrating"; mais nada pode mudar.
      const sameMarker = (x, y) => { try { const a = JSON.parse(x), b = JSON.parse(y); delete b.recoveryPending; return a.status === 'migrating' && JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; } };
      const changed = Object.keys(Object.assign({}, before, after)).filter((k) => before[k] !== after[k] && k !== 'dailymed_v2_diagnostics' && !(k === 'dailymed_schema' && sameMarker(before[k], after[k])));
      chk(name + ': nenhuma migração nem alteração de dados (diagnóstico à parte)', changed.length === 0, changed);
      await ctx.close();
      return q;
    }
    const v1 = v1Data();
    // v1 / migração ainda não feita
    await stateCheck('v1 (sem migração)', async () => v1, 'v1', 3);
    // v2 normal
    const ctxV2 = await fresh(); const pv = await v2Install(ctxV2); const V2SNAP = await snapshot(pv); await ctxV2.close();
    await stateCheck('v2', async () => V2SNAP, 'grid', 3);
    // recuperação com dados v2 legíveis (marcador desaparecido): mostra os dados, só leitura
    await stateCheck('recuperação (v2 sem marcador)', async () => { const d = Object.assign({}, V2SNAP); delete d.dailymed_schema; return d; }, 'grid', 3);
    // recuperação com dados v2 ilegíveis
    await stateCheck('recuperação (v2 corrompido)', async () => Object.assign({}, V2SNAP, { dailymed_v2: V2SNAP.dailymed_v2.slice(0, 100) }), 'recovery', 3);
    // atualização interrompida com reposição pendente (sem cópia de segurança): continua "migrating"
    // conteúdo das imagens = exatamente o da migração (SHA-256), mas sem cópia de segurança → reposição pendente
    const IMG = '{"img_demo":"x"}';
    const intent = 'sha256:' + require('crypto').createHash('sha256').update(IMG, 'utf8').digest('hex');
    await stateCheck('atualização por concluir (reposição pendente)', async () => Object.assign({}, v1, { dailymed_v2_images: IMG,
      dailymed_schema: JSON.stringify({ status: 'migrating', migrationId: 'mig_x', backupKey: 'dailymed_backup_v1_mig_x', journal: { version: 1, keys: { dailymed_v2_images: { pre: 'sha256:' + 'a'.repeat(64), intent } } } }) }), 'recovery', 3);
  }

  current = 'Home';
  {
    const ctx = await clockCtx('2026-11-06T09:30:00Z'); const p = await v2Install(ctx);
    await p.evaluate(() => { location.hash = '#home'; }); await p.waitForTimeout(300);
    chk('data legível', (await p.textContent('#day-date')).trim() === 'Sexta-feira, 6 de novembro', await p.textContent('#day-date'));
    const counts = async () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-count]')].map((e) => [e.dataset.count, +e.querySelector('.day-chip__n').textContent])));
    let c = await counts();
    chk('09:30: 1 por registar (08:00), 2 previstas, 0 tomadas', c.due === 1 && c.upcoming === 2 && c.taken === 0 && c.not_taken === 0, c);
    chk('progresso "0 de 3 tomas registadas"', (await p.textContent('#progress-today')).trim() === '0 de 3 tomas registadas');
    chk('próxima toma destacada: 13:00 DEMO Beta', /13:00.*DEMO Beta/.test(await p.textContent('#next-dose')));
    await p.click('[data-slot-row="r1|2026-11-06|08:00"] [data-action="dose-taken"]'); await p.waitForTimeout(300);
    c = await counts();
    chk('depois de "Tomei": 1 tomada e "1 de 3"', c.taken === 1 && c.due === 0 && (await p.textContent('#progress-today')).trim() === '1 de 3 tomas registadas', c);
    await p.selectOption('[data-slot-row="r2|2026-11-06|13:00"] .slot-reason', 'esqueci');
    await p.click('[data-slot-row="r2|2026-11-06|13:00"] [data-action="dose-snooze"]'); await p.waitForTimeout(300);
    c = await counts();
    chk('adiar conta como adiada (não como em falta)', c.snoozed === 1 && c.upcoming === 1, c);
    await p.click('[data-slot-row="r2|2026-11-06|13:00"] [data-action="dose-not-taken"]'); await p.waitForTimeout(300);
    c = await counts();
    chk('"Não tomei" conta como não tomada e como registada', c.not_taken === 1 && (await p.textContent('#progress-today')).trim() === '2 de 3 tomas registadas', c);
    chk('barra de progresso dividida (tomadas / não tomadas)', await p.evaluate(() => { const t = document.querySelector('.progress-bar__taken').style.width, n = document.querySelector('.progress-bar__not').style.width; return parseFloat(t) > 33 && parseFloat(n) > 33; }));
    chk('alerta de stock baixo (DEMO Beta: 3 tomas restantes)', (await p.locator('#alert-low').count()) === 1);
    chk('alerta de validade próxima com ligação para o filtro', (await p.getAttribute('#alert-expiring', 'href')) === '#medicacao-armario?filter=expirando');
    chk('atalhos: adicionar medicamento e criar lembrete', (await p.getAttribute('#shortcut-add-med', 'href')) === '#medicacao-adicionar' && (await p.getAttribute('#shortcut-add-reminder', 'href')) === '#lembretes-novo');
    // stock por confirmar: toma com stock insuficiente
    await p.evaluate(() => DMStore.applyV2({ operationId: 'adj0', type: 'stock_adjustment', medicationId: 'm1', newQuantity: 0 }));
    await p.click('[data-slot-row="r1|2026-11-06|20:00"] [data-action="dose-taken"]'); await p.waitForTimeout(300);
    chk('alerta separado de stock por confirmar', (await p.locator('#alert-review').count()) === 1);
    await shot(p, 'sprint3-home');
    await ctx.close();
  }
  {
    // horário inexistente (mudança de hora) não conta como em falta
    const ctx = await clockCtx('2026-03-29T12:00:00Z'); const p = await v2Install(ctx);
    await p.evaluate(() => { DMStore.applyV2({ operationId: 'dst1', type: 'reminder_upsert', reminder: { id: 'r1', medicationId: 'm1', times: ['01:30', '08:00'], isActive: true } }); runRoute(); }); await p.waitForTimeout(300);
    chk('29/03: horário 01:30 inexistente fora do total e explicado (contam 08:00 e 13:00; 01:30 não)', (await p.textContent('#progress-today')).trim() === '0 de 2 tomas registadas' && (await p.locator('#day-nonexistent').count()) === 1,
      await p.textContent('#progress-today'));
    await ctx.close();
  }
  {
    // estados vazios
    const ctx = await fresh(); const p = await newPage(ctx);
    await p.goto(BASE + '#home'); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('dailymed_onboarding_done', 'true'); });
    await p.reload(); await ready(p); await p.waitForFunction(() => DMStore.status().isWriter); await p.evaluate(() => DMStore.migrate()); await p.reload(); await ready(p); await p.waitForFunction(() => DMStore.status().isWriter);
    chk('sem medicamentos: estado vazio com "Adicionar medicamento"', (await p.getAttribute('#home-empty', 'data-empty')) === 'no-meds' && (await p.locator('#home-empty a[href="#medicacao-adicionar"]').count()) === 1);
    chk('sem tomas no dia: sem "0 de 0" nem contagens a zero no painel', (await p.textContent('#progress-today')).trim() === 'Sem tomas previstas para hoje' && (await p.locator('.day-chips').count()) === 0);
    await p.evaluate(() => { DMStore.applyV2({ operationId: 'e1', type: 'medication_upsert', medication: { id: 'mx', name: 'DEMO X', isActive: true } }); runRoute(); }); await p.waitForTimeout(200);
    chk('com medicamento sem lembretes: estado vazio com "Criar lembrete"', (await p.getAttribute('#home-empty', 'data-empty')) === 'no-reminders');
    await go(p, '#medicacao-armario');
    await ctx.close();
  }

  current = 'Armário';
  {
    const ctx = await fresh(); const p = await v2Install(ctx);
    const cards = async () => p.$$eval('.med-card-detail', (els) => els.map((e) => e.dataset.id));
    await go(p, '#medicacao-armario?q=' + encodeURIComponent('teste beta'));
    chk('pesquisa por substância ativa', JSON.stringify(await cards()) === '["m2"]');
    await go(p, '#medicacao-armario?q=SUBSTANCIA');
    chk('pesquisa sem acentos nem maiúsculas ("SUBSTANCIA" encontra as 3 substâncias)', (await cards()).length === 3);
    await go(p, '#medicacao-armario?filter=inativos');
    chk('filtro inativos', JSON.stringify(await cards()) === '["m3"]');
    await go(p, '#medicacao-armario?filter=ativos');
    chk('filtro ativos', JSON.stringify((await cards()).sort()) === '["m1","m2"]');
    await go(p, '#medicacao-armario?filter=baixo');
    chk('filtro stock baixo', JSON.stringify(await cards()) === '["m2"]');
    await go(p, '#medicacao-armario?filter=expirando');
    chk('filtro validade próxima', JSON.stringify(await cards()) === '["m2"]');
    await go(p, '#medicacao-armario?filter=inativos&q=alfa');
    chk('sem resultados: estado vazio com "Limpar"', (await p.getAttribute('#armario-empty', 'data-empty')) === 'filtered' && (await p.locator('#armario-clear').count()) === 1);
    await go(p, '#medicacao-armario');
    const card = await p.textContent('[data-med-card="m1"]');
    chk('cartão: nome, dosagem, substância, validade e stock com unidade', /DEMO Alfa/.test(card) && /500 mg/.test(card) && /Substância Teste Alfa/.test(card) && /Validade:/.test(card) && /10 comprimidos/.test(card), card);
    chk('cartão: fotografia validada', (await p.locator('[data-med-card="m1"] img.med-card__thumb').count()) === 1 && (await p.locator('[data-med-card="m2"] .med-card__thumb--empty').count()) === 1);
    chk('contagem visível', (await p.textContent('#armario-count')).includes('3 medicamentos'));
    // id com aspas: escapado e funcional
    await p.evaluate(() => { DMStore.applyV2({ operationId: 'q1', type: 'medication_upsert', medication: { id: 'id"<x>', name: 'DEMO Aspas', isActive: true } }); runRoute(); }); await p.waitForTimeout(200);
    const ids = await cards();
    chk('id com aspas e < > não parte o HTML', ids.includes('id"<x>') && (await p.locator('.med-card').count()) === 4);
    await p.click('.med-card-detail[data-id="id\\"<x>"]'); await p.waitForTimeout(250);
    chk('id com aspas abre a ficha certa', (await p.textContent('main')).includes('DEMO Aspas'));
    // ficha
    await go(p, '#medicacao-detalhes?id=m1');
    chk('ficha: ações rápidas (Editar, Stock, Histórico, Calendário)', (await p.locator('.med-quick-actions a').count()) === 4);
    chk('ficha: horários configurados', (await p.textContent('#med-schedule')).includes('08:00') && (await p.textContent('#med-schedule')).includes('20:00'));
    chk('ficha: campos existentes mantidos (substância, posologia, validade, notas)', await p.evaluate(() => ['Substância ativa', 'Posologia', 'Data de validade', 'Notas'].every((t) => document.querySelector('main').textContent.includes(t))));
    // confirmação antes de remover
    await go(p, '#medicacao-armario');
    p.removeAllListeners('dialog'); let asked = '';
    p.once('dialog', (d) => { asked = d.message(); d.dismiss(); });
    await p.click('[data-med-card="m2"] .delete-med'); await p.waitForTimeout(300);
    p.on('dialog', (d) => d.accept());
    chk('remover pede confirmação; cancelar não remove', /Remover/.test(asked) && (await p.locator('[data-med-card="m2"]').count()) === 1);
    await shot(p, 'sprint3-armario');
    // validação clara do formulário
    await go(p, '#medicacao-adicionar');
    await p.click('#form-add-med button[type="submit"]'); await p.waitForTimeout(200);
    const invalid = await p.evaluate(() => { const el = document.querySelector('#form-add-med :invalid'); return el ? { name: el.name, msg: el.validationMessage } : null; });
    chk('formulário: campos obrigatórios validados pelo browser antes de gravar', invalid && invalid.name === 'name' && invalid.msg.length > 0, invalid);
    await ctx.close();
  }

  current = 'calendário';
  {
    const ctx = await clockCtx('2026-11-06T15:00:00Z'); const p = await v2Install(ctx);
    await p.evaluate(() => {
      DMStore.applyV2({ operationId: 'k1', type: 'record_dose', reminderId: 'r1', date: '2026-11-05', time: '08:00', status: 'taken' });
      DMStore.applyV2({ operationId: 'k2', type: 'record_dose', reminderId: 'r1', date: '2026-11-05', time: '20:00', status: 'not_taken', reason: 'esqueci' });
      DMStore.applyV2({ operationId: 'k3', type: 'record_dose', reminderId: 'r1', date: '2026-11-06', time: '08:00', status: 'taken' });
    });
    const before = await p.evaluate(() => localStorage.getItem('dailymed_v2'));
    await p.click('#bottom-nav a[data-route="home"]'); await p.waitForTimeout(200);
    await p.click('a[href="#calendario"]'); await p.waitForTimeout(300);
    const cell = async (d) => p.$eval('.cal-day[data-date="' + d + '"]', (e) => ({ t: +e.dataset.taken, n: +e.dataset.not, l: +e.dataset.legacy, p: +e.dataset.pending }));
    chk('título do mês', (await p.textContent('#cal-title')).trim() === 'Novembro 2026');
    chk('5/11: 1 tomada e 1 não tomada', JSON.stringify(await cell('2026-11-05')) === JSON.stringify({ t: 1, n: 1, l: 0, p: 0 }));
    chk('2/11: registo importado (não confirmado)', (await cell('2026-11-02')).l === 1);
    chk('hoje: 1 tomada e 2 sem registo (13:00 por registar, 20:00 prevista)', JSON.stringify(await cell('2026-11-06')) === JSON.stringify({ t: 1, n: 0, l: 0, p: 2 }));
    chk('dia passado sem registos: nada inventado', JSON.stringify(await cell('2026-11-04')) === JSON.stringify({ t: 0, n: 0, l: 0, p: 0 }));
    chk('dia futuro: sem pendentes nem registos', JSON.stringify(await cell('2026-11-20')) === JSON.stringify({ t: 0, n: 0, l: 0, p: 0 }));
    chk('hoje: lista "ainda sem registo" só hoje', (await p.locator('#cal-day-pending li').count()) === 2);
    await p.click('.cal-day[data-date="2026-11-05"]'); await p.waitForTimeout(250);
    chk('selecionar dia: mostra os registos desse dia', (await p.locator('#cal-day-records li').count()) === 2 && (await p.locator('#cal-day-pending').count()) === 0 &&
      (await p.textContent('#cal-day-records')).includes('Esqueci-me'));
    chk('resumo semanal com base nos registos', (await p.textContent('#cal-week-text')).includes('4 registos em 3 dias: 2 tomada(s), 1 não tomada(s), 1 importada(s)'), await p.textContent('#cal-week-text'));
    await p.selectOption('#cal-med', 'm2'); await p.waitForTimeout(250);
    chk('filtro por medicamento: DEMO Beta não tem registos no dia 5', (await cell('2026-11-05')).t === 0 && (await p.locator('#cal-day-records[data-empty="true"]').count()) === 1);
    await p.selectOption('#cal-med', ''); await p.waitForTimeout(200);
    await p.click('#cal-prev'); await p.waitForTimeout(250);
    chk('mês anterior', (await p.textContent('#cal-title')).trim() === 'Outubro 2026');
    chk('outubro sem registos: nenhuma marca', await p.$$eval('.cal-day', (els) => els.every((e) => e.querySelectorAll('.cal-dot').length === 0)));
    chk('histórico completo acessível', (await p.getAttribute('#cal-full-history', 'href')) === '#medicacao-historico');
    chk('trocar de dia/mês/filtro não cria entradas: Voltar → Home', (await clickBack(p)) === '#home');
    chk('o calendário não alterou dados', (await p.evaluate(() => localStorage.getItem('dailymed_v2'))) === before);
    await p.goto(BASE + '#calendario?m=2026-11&d=2026-11-05'); await ready(p);
    chk('aberto por URL com dia escolhido', (await p.textContent('#cal-day-title')).includes('5 de novembro'));
    await shot(p, 'sprint3-calendario');
    await ctx.close();
  }

  current = 'relatório e impressão';
  {
    const ctx = await clockCtx('2026-11-06T15:00:00Z'); const p = await v2Install(ctx);
    const before = await snapshot(p);
    const external = [];
    p.on('request', (r) => { const u = r.url(); if (!u.startsWith(ORIGIN) && !u.startsWith('data:')) external.push(u); });
    await go(p, '#definicoes');
    await p.click('#link-report'); await p.waitForTimeout(300);
    const rows = await p.$$eval('#report-table tbody tr', (els) => els.map((e) => e.dataset.med));
    chk('relatório: uma linha por medicamento, ativos primeiro', JSON.stringify(rows) === '["m1","m2","m3"]', rows);
    const t1 = await p.textContent('.report-row[data-med="m1"]');
    chk('linha completa: nome, dosagem, substância, posologia, horários, estado, stock, validade',
      /DEMO Alfa/.test(t1) && /500 mg/.test(t1) && /Substância Teste Alfa/.test(t1) && /1 comprimido de manhã \(texto fictício\)/.test(t1) && /08:00 · 20:00/.test(t1) && /Ativo/.test(t1) && /10 comprimidos/.test(t1) && /\d{2}\/\d{2}\/\d{4}/.test(t1), t1);
    chk('inativo marcado', (await p.textContent('.report-row[data-med="m3"]')).includes('Inativo'));
    chk('nota obrigatória visível', (await p.textContent('#report-disclaimer')).includes('Informação introduzida pelo utilizador. Deve ser confirmada com um profissional de saúde.'));
    chk('data e hora de geração', /6 de novembro de 2026|06 de novembro de 2026/.test(await p.textContent('#report-generated')) && (await p.getAttribute('#report-generated', 'datetime')) === '2026-11-06T15:00:00.000Z');
    chk('não se apresenta como receita/prescrição', !/(?<!não é uma )receita médica|prescrevo|recomendamos/i.test(await p.textContent('#report')));
    let printed = 0; await p.exposeFunction('__countPrint', () => { printed++; });
    await p.evaluate(() => { window.print = () => window.__countPrint(); });
    await p.click('#btn-print-report'); await p.waitForTimeout(200);
    chk('botão "Imprimir / Guardar como PDF" chama a impressão do browser', printed === 1);
    await p.emulateMedia({ media: 'print' });
    const vis = await p.evaluate(() => ({ nav: getComputedStyle(document.getElementById('bottom-nav')).display, header: getComputedStyle(document.querySelector('.subpage-header')).display,
      toolbar: getComputedStyle(document.querySelector('.report-toolbar')).display, fab: document.getElementById('fab-root') ? getComputedStyle(document.getElementById('fab-root')).display : 'none',
      report: getComputedStyle(document.getElementById('report')).display, thead: getComputedStyle(document.querySelector('#report-table thead')).display }));
    chk('impressão: sem navegação, cabeçalho, botões nem "+"; tabela com cabeçalho', vis.nav === 'none' && vis.header === 'none' && vis.toolbar === 'none' && vis.fab === 'none' && vis.report !== 'none' && vis.thead === 'table-header-group', vis);
    // Sprint 4: o PDF é gerado em modo de impressão (como no browser). Antes voltava ao modo de ecrã antes de p.pdf(),
    // o que gerava o PDF com os estilos do ecrã; com o ecrã redesenhado isso dava 3 páginas que nenhum utilizador vê.
    const pdf = await p.pdf({ format: 'A4', printBackground: true });
    await p.emulateMedia({ media: 'screen' });
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    chk('PDF real (motor de impressão do Chromium): A4, 1 página para 3 medicamentos', pdf.length > 1000 && pages === 1, { bytes: pdf.length, pages });
    if (SHOTS) fs.writeFileSync(path.join(SHOTS, 'sprint3-relatorio.pdf'), pdf);
    chk('nenhum pedido a servidores externos ao gerar/imprimir', external.filter((u) => !/fonts\.|tailwindcss|unpkg/.test(u)).length === 0 && external.length === 0, external);
    chk('relatório não alterou dados', JSON.stringify(await snapshot(p)) === JSON.stringify(before));
    await ctx.close();
    // modo v1 também gera relatório
    const c1 = await fresh(); const q = await newPage(c1);
    await q.goto(BASE + '#home'); await q.evaluate((d) => { localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, v1Data()); await q.reload(); await ready(q);
    await go(q, '#relatorio');
    chk('modo v1: relatório com os 3 medicamentos e quantidade em unidades', (await q.locator('#report-table tbody tr').count()) === 3 && (await q.textContent('.report-row[data-med="m1"]')).includes('10 unidades'));
    await c1.close();
  }

  current = 'dados v2 e persistência';
  {
    const ctx = await clockCtx('2026-11-06T09:30:00Z'); const p = await v2Install(ctx);
    const v2Before = await p.evaluate(() => localStorage.getItem('dailymed_v2'));
    for (const h of ['#home', '#medicacao', '#medicacao-armario?filter=baixo&q=demo', '#medicacao-detalhes?id=m1', '#calendario', '#calendario?m=2026-10&d=2026-10-01&med=m1', '#relatorio', '#definicoes', '#lembretes']) await go(p, h);
    chk('navegar por todas as vistas novas não altera dailymed_v2', (await p.evaluate(() => localStorage.getItem('dailymed_v2'))) === v2Before);
    chk('a navegação só usa sessionStorage (nenhuma chave nova no localStorage)', await p.evaluate(() => Object.keys(localStorage).every((k) => k.startsWith('dailymed_')) && !('dailymed_nav_session' in localStorage) && !!sessionStorage.getItem('dailymed_nav_session')));
    chk('estado v2 continua válido', (await p.evaluate(() => DailyMedV2.validateState(DMStore.getV2()))).length === 0);
    await go(p, '#home');
    await p.click('[data-slot-row="r1|2026-11-06|08:00"] [data-action="dose-taken"]'); await p.waitForTimeout(300);
    await p.close();
    const q = await newPage(ctx); await q.goto(BASE + '#home'); await ready(q);
    chk('fechar e reabrir: a toma registada continua e a Home mostra-a', (await q.textContent('#progress-today')).trim() === '1 de 3 tomas registadas' && (await q.locator('[data-slot-row="r1|2026-11-06|08:00"][data-status="taken"]').count()) === 1);
    await go(q, '#calendario');
    chk('fechar e reabrir: o calendário mostra o registo', (await q.$eval('.cal-day[data-date="2026-11-06"]', (e) => +e.dataset.taken)) === 1);
    await ctx.close();
  }

  current = 'telemóvel e acessibilidade';
  for (const [label, opts] of [['iPhone SE', devices['iPhone SE']], ['320 px', { viewport: { width: 320, height: 640 } }], ['Pixel 7', devices['Pixel 7']]]) {
    const ctx = await clockCtx('2026-11-06T09:30:00Z', Object.assign({}, opts, { timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }));
    const p = await v2Install(ctx);
    const bad = [];
    for (const h of ['#home', '#medicacao', '#medicacao-armario', '#medicacao-detalhes?id=m1', '#medicacao-stock?id=m1', '#calendario', '#relatorio', '#lembretes', '#definicoes']) {
      await go(p, h);
      const r = await p.evaluate(() => {
        const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
        window.scrollTo(0, document.documentElement.scrollHeight); // o último conteúdo não fica escondido pela barra inferior
        const nav = document.getElementById('bottom-nav').getBoundingClientRect();
        const all = [...document.querySelectorAll('#app main *')].filter((e) => e.getBoundingClientRect().height > 0 && getComputedStyle(e).position !== 'fixed');
        const last = all[all.length - 1]; const lastBottom = last ? last.getBoundingClientRect().bottom : 0;
        const small = [...document.querySelectorAll('#bottom-nav .nav-link, .back-btn, .slot-btn, .home-action, .med-quick, .cal-nav, .btn-link, #btn-print-report')]
          .filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect()).filter((b) => b.height < 43.5 || b.width < 43.5).length;
        return { overflow: sw > vw, hidden: lastBottom > nav.top + 1, small };
      });
      if (r.overflow || r.hidden || r.small) bad.push(h + ' ' + JSON.stringify(r));
    }
    chk(label + ': sem scroll horizontal, conteúdo não tapado pela barra inferior, alvos de toque ≥ 44 px', bad.length === 0, bad);
    if (label === 'iPhone SE') { await go(p, '#home'); await shot(p, 'sprint3-home-iphone-se'); await go(p, '#calendario'); await shot(p, 'sprint3-calendario-iphone-se'); }
    await ctx.close();
  }
  {
    // Legibilidade medida: palavras inteiras nas etiquetas (320 px) e contraste ≥ 4,5:1 no tema escuro (WCAG AA)
    const CONTRAST = `(() => {
      const parse = (c) => { const m = c.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const v = m[1].split(',').map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
      const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
      const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.5) return c; } return { r: 255, g: 255, b: 255 }; };
      return (sel) => [...document.querySelectorAll(sel)].filter((e) => e.offsetParent && e.textContent.trim()).map((e) => { const fg = parse(getComputedStyle(e).color), bg = bgOf(e); const L1 = lum(fg), L2 = lum(bg); return { sel, text: e.textContent.trim().slice(0, 30), ratio: Math.round(100 * (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) / 100 }; });
    })()`;
    const ctx = await clockCtx('2026-11-06T09:30:00Z', { viewport: { width: 320, height: 640 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT' });
    const p = await v2Install(ctx);
    await go(p, '#home');
    const broken = await p.evaluate(() => [...document.querySelectorAll('.day-chip__l')].filter((e) => {
      const cs = getComputedStyle(e); const c = document.createElement('canvas').getContext('2d'); c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      const longest = Math.max(...e.textContent.split(/\s+/).map((w) => c.measureText(w).width));
      return longest > e.clientWidth + 0.5; }).map((e) => e.textContent));
    chk('320 px: etiquetas das contagens sem palavras partidas', broken.length === 0, broken);
    const low = [];
    for (const theme of ['claro', 'escuro']) {
    if (theme === 'escuro') await p.evaluate(() => { setSettings({ theme: 'dark' }); document.getElementById('body-theme').classList.add('dark'); });
    for (const [h, sels] of [['#calendario?m=2026-11&d=2026-11-05', ['label[for="cal-med"]', '#cal-day-title', '#cal-week .med-detail-title', '#cal-week-text', '.cal-rec__main strong', '.cal-rec__status', '#cal-title', '.cal-day__n']],
      ['#medicacao-detalhes?id=m1', ['.med-detail-title', '#med-schedule p', '.ds-md-card dd, .ds-md-card p']] /* fase 5D: os cartões da ficha passaram a .ds-md-card */, ['#home', ['#day-date', '#progress-today', '.day-chip__l', '.slot-name', '.section-label']],
      ['#medicacao-armario', ['label[for="armario-filter"]', '.med-card__name', '.med-card__meta', '#armario-count']], ['#relatorio', ['.report-title', '.report-table td']]]) {
      await go(p, h);
      const all = await p.evaluate(([src, list]) => { const f = eval(src); return list.flatMap((s) => f(s)); }, [CONTRAST, sels]);
      all.filter((r) => r.ratio < 4.5).forEach((r) => low.push(theme + ' ' + h + ' ' + r.sel + ' "' + r.text + '" ' + r.ratio));
    }
    }
    chk('temas claro e escuro: texto com contraste ≥ 4,5:1 (calendário, ficha, Home, Armário, relatório)', low.length === 0, low.slice(0, 12));
    await ctx.close();
  }
  {
    // teclado e foco visível
    const ctx = await fresh(); const p = await v2Install(ctx);
    await go(p, '#medicacao-armario');
    await p.focus('.med-card-detail[data-id="m1"]');
    const outline = await p.evaluate(() => { const e = document.activeElement; e.blur(); e.focus({ focusVisible: true }); const cs = getComputedStyle(e); return cs.outlineStyle + ' ' + cs.outlineWidth; });
    await p.keyboard.press('Enter'); await p.waitForTimeout(250);
    chk('teclado: Enter num cartão abre a ficha', (await hash(p)) === '#medicacao-detalhes?id=m1');
    chk('foco visível (contorno)', /solid 3px/.test(outline), outline);
    await p.keyboard.press('Tab');
    chk('teclado: Tab chega aos controlos (sem armadilhas de foco)', await p.evaluate(() => document.activeElement && document.activeElement !== document.body));
    chk('campos com label (pesquisa do Armário)', await (async () => { await go(p, '#medicacao-armario'); return p.evaluate(() => !!document.querySelector('label[for="armario-search"]') && !!document.querySelector('label[for="armario-filter"]')); })());
    chk('navegação inferior com rótulos acessíveis', await p.evaluate(() => [...document.querySelectorAll('#bottom-nav a')].every((a) => a.getAttribute('aria-label'))));
    await ctx.close();
  }
  {
    // feedback depois de guardar / separador só de leitura
    const ctx = await fresh(); const a = await v2Install(ctx);
    const b = await newPage(ctx); await b.goto(BASE + '#definicoes'); await ready(b);
    await b.click('#setting-theme-dark'); await b.waitForTimeout(250); // fase 5C: o tema passou de lista a botões de opção
    chk('Definições num separador só de leitura: não finge que gravou (volta atrás e avisa)', (await b.isChecked('#setting-theme-light')) && /só de leitura/.test(await b.textContent('#toast-reminder')));
    await a.evaluate(() => { location.hash = '#definicoes'; }); await a.waitForTimeout(250);
    await a.check('#setting-theme-dark'); await a.waitForTimeout(250);
    chk('Definições no separador de escrita: grava e confirma', /Tema guardado/.test(await a.textContent('#toast-reminder')) && JSON.parse(await a.evaluate(() => localStorage.getItem('dailymed_settings'))).theme === 'dark');
    await a.evaluate(() => setSettings({ theme: 'light' }));
    chk('arranque sem aviso "não pode gravar" (gravações automáticas esperam pela escrita)', await (async () => { const c = await newPage(ctx); await c.goto(BASE + '#home'); await ready(c); await c.waitForTimeout(300); const t = await c.evaluate(() => (document.getElementById('toast-reminder') || {}).textContent || ''); return !/não pode gravar/.test(t); })());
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
