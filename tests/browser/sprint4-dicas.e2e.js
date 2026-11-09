/**
 * Testes no browser (Chromium real, via Playwright) do Sprint 4, fase 5A da DailyMed: Dicas de Saúde.
 * Biblioteca (cartões), categorias, pesquisa (sem perder o foco nem criar entradas no histórico), artigos,
 * regresso com o contexto, "último lido" (dailymed_last_dica), conteúdos sem imagem/sem fontes (dados de teste),
 * textos preservados, nenhum pedido externo, nada alterado, responsividade (320 px, iPhone SE, Pixel 7, desktop) e temas.
 *
 * Uso: node tests/browser/sprint4-dicas.e2e.js   (arranca um servidor local próprio)
 *      DM_SHOTS=<pasta> node tests/browser/sprint4-dicas.e2e.js   (guarda capturas)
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

  const D_NOW = '2026-11-06T15:00:00Z';
  const cards = (p, sel) => p.$$eval((sel || '#dicas-grid') + ' .ds-dica', (e) => e.map((x) => x.dataset.dica));

  // ------------------------------------------------------------------
  current = 'biblioteca';
  {
    const ctx = await clockCtx(D_NOW); const p = await v2Install(ctx);
    await p.evaluate(() => localStorage.removeItem('dailymed_last_dica'));
    const external = []; p.on('request', (r) => { const u = r.url(); if (!u.startsWith(ORIGIN) && !u.startsWith('data:')) external.push(u); });
    await go(p, '#home'); await p.click('#bottom-nav a[data-route="dicas"]'); await p.waitForTimeout(300);
    chk('separador Dicas: design system, título e finalidade', (await hash(p)) === '#dicas' && await p.evaluate(() => document.body.classList.contains('ds-screen') && document.querySelector('.ds-dicas-page h1').textContent === 'Dicas de Saúde') && /Não substitui o conselho de um médico ou farmacêutico/.test(await p.textContent('.ds-dicas-page .ds-subtitle')) && (await p.getAttribute('#bottom-nav a[data-route="dicas"]', 'aria-current')) === 'page');
    chk('pesquisa com etiqueta e ajuda', (await p.locator('label[for="dicas-search"]').count()) === 1 && (await p.getAttribute('#dicas-search', 'aria-describedby')) === 'dicas-help');
    chk('categorias só com conteúdo real e contagens', JSON.stringify(await p.$$eval('#dicas-cats .ds-chip', (e) => e.map((x) => x.textContent))) === JSON.stringify(['Todas (4)', 'Uso seguro de medicamentos (1)', 'Saúde do dia a dia (3)']));
    chk('4 cartões, pela ordem existente', JSON.stringify(await cards(p)) === '["paracetamol","resfriado","halitose","lactose"]' && (await p.textContent('#dicas-count')).trim() === '4 dicas');
    const info = await p.evaluate(() => DICAS_ARTIGOS.map((a) => ({ id: a.id, words: a.text.split(/\s+/).filter(Boolean).length, first: a.text.split(/\n\n+/)[0] })));
    const c = await p.$$eval('#dicas-grid .ds-dica', (e) => e.map((x) => ({ id: x.dataset.dica, cat: x.querySelector('.ds-dica__cat').textContent, title: x.querySelector('.ds-dica__title').textContent, ex: x.querySelector('.ds-dica__excerpt').textContent, min: x.querySelector('.ds-dica__meta').textContent, alt: x.querySelector('img') ? x.querySelector('img').getAttribute('alt') : null })));
    chk('cartões: categoria, título, resumo tirado do próprio texto, imagem decorativa (alt vazio)', c.every((x) => x.cat && x.title && x.alt === '' && info.find((i) => i.id === x.id).first.startsWith(x.ex.replace(/…$/, ''))), c);
    chk('tempo de leitura calculado (200 palavras/min): 2, 2, 1, 1 min', JSON.stringify(c.map((x) => x.min.replace('schedule', '').trim())) === JSON.stringify(info.map((i) => Math.max(1, Math.ceil(i.words / 200)) + ' min de leitura')), [c.map((x) => x.min), info.map((i) => i.words)]);
    chk('sem "último lido": não aparece "Continuar a ler"', (await p.locator('#h-dica-last').count()) === 0);
    chk('ferramenta "Checklist de viagem" preservada', (await p.getAttribute('#dicas-checklist', 'href')) === '#checklist-viagem' && await (async () => { await p.click('#dicas-checklist'); await p.waitForTimeout(250); const ok = (await hash(p)) === '#checklist-viagem'; await go(p, '#dicas'); return ok; })());
    // pesquisa
    const histLen = await p.evaluate(() => history.length);
    await p.click('#dicas-search'); await p.keyboard.type('leite', { delay: 60 }); await p.waitForTimeout(500);
    chk('pesquisa "leite": 1 resultado, foco mantido, sem entradas novas no histórico', JSON.stringify(await cards(p)) === '["lactose"]' && (await p.evaluate(() => document.activeElement.id)) === 'dicas-search' && (await p.inputValue('#dicas-search')) === 'leite' && (await p.evaluate(() => history.length)) === histLen && (await hash(p)) === '#dicas?q=leite');
    // abrir artigo e voltar com o contexto
    await p.click('[data-dica="lactose"]'); await p.waitForTimeout(300);
    chk('abrir o artigo a partir da pesquisa', (await hash(p)) === '#dicas-artigo?id=lactose' && (await p.textContent('#dica-title')) === 'Intolerância à Lactose: o que precisa de saber');
    await p.click('.ds-dica-page .ds-topbar .back-btn'); await p.waitForTimeout(300);
    chk('"Voltar" regressa à pesquisa (texto e resultados)', (await hash(p)) === '#dicas?q=leite' && (await p.inputValue('#dicas-search')) === 'leite' && JSON.stringify(await cards(p)) === '["lactose"]');
    await p.fill('#dicas-search', 'FIGADO'); await p.waitForTimeout(500);
    chk('pesquisa sem acentos nem maiúsculas, no texto ("FIGADO" → Paracetamol)', JSON.stringify(await cards(p)) === '["paracetamol"]');
    await p.fill('#dicas-search', 'maos higiene'); await p.waitForTimeout(500);
    chk('várias palavras ("maos higiene" → Constipação)', JSON.stringify(await cards(p)) === '["resfriado"]');
    await p.fill('#dicas-search', 'xyzqwerty'); await p.waitForTimeout(500);
    chk('sem resultados: mensagem e "Ver todas as dicas"', (await p.locator('#dicas-empty').count()) === 1 && /Nenhuma dica encontrada para "xyzqwerty"/.test(await p.textContent('#dicas-empty')));
    await p.click('#dicas-clear'); await p.waitForTimeout(300);
    chk('"Ver todas as dicas" limpa a pesquisa', (await hash(p)) === '#dicas' && (await cards(p)).length === 4 && (await p.inputValue('#dicas-search')) === '');
    // categorias
    await p.click('#dicas-cats [data-cat="Saúde do dia a dia"]'); await p.waitForTimeout(300);
    chk('categoria "Saúde do dia a dia": 3 cartões, chip marcado, foco mantido', JSON.stringify(await cards(p)) === '["resfriado","halitose","lactose"]' && (await p.getAttribute('#dicas-cats [data-cat="Saúde do dia a dia"]', 'aria-current')) === 'true' && (await p.evaluate(() => document.activeElement.dataset.cat)) === 'Saúde do dia a dia');
    await p.click('#dicas-search'); await p.keyboard.type('boca', { delay: 40 }); await p.waitForTimeout(500);
    chk('categoria + pesquisa juntas', JSON.stringify(await cards(p)) === '["halitose"]' && /cat=/.test(await hash(p)) && /q=boca/.test(await hash(p)));
    await p.click('[data-dica="halitose"]'); await p.waitForTimeout(300);
    await p.goBack(); await p.waitForTimeout(300);
    chk('botão "voltar" do browser também mantém categoria e pesquisa', JSON.stringify(await cards(p)) === '["halitose"]' && (await p.inputValue('#dicas-search')) === 'boca');
    chk('último lido guardado na chave existente (dailymed_last_dica)', (await p.evaluate(() => localStorage.getItem('dailymed_last_dica'))) === 'halitose');
    await go(p, '#dicas');
    chk('"Continuar a ler" mostra o último artigo lido', (await p.getAttribute('#h-dica-last + .ds-dica', 'data-dica')) === 'halitose');
    chk('nenhum pedido externo (imagens são locais)', external.filter((u) => !/fonts\.|tailwindcss|unpkg/.test(u)).length === 0, external);
    await shot(p, 'sprint4-dicas');
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'artigo';
  {
    const ctx = await clockCtx(D_NOW); const p = await v2Install(ctx);
    const before = await snapshot(p);
    await go(p, '#dicas-artigo?id=resfriado');
    const a = await p.evaluate(() => { const x = DICAS_ARTIGOS.find((y) => y.id === 'resfriado'); return { paras: x.text.split(/\n\n+/).map((t) => t.trim()).filter(Boolean), title: x.title }; });
    chk('categoria, título, data publicada e tempo de leitura', (await p.textContent('.ds-article__cat')) === 'Saúde do dia a dia' && (await p.textContent('#dica-title')) === a.title && (await p.textContent('#dica-meta')) === 'Publicado a 14 jan 2024 · 2 min de leitura');
    chk('texto preservado: introdução = 1.º parágrafo, resto em parágrafos, sem alterações', (await p.textContent('.ds-article__lead')) === a.paras[0] && JSON.stringify(await p.$$eval('.ds-article__body p', (e) => e.map((x) => x.textContent))) === JSON.stringify(a.paras.slice(1)));
    chk('imagem com texto alternativo', /assoar o nariz/.test(await p.getAttribute('.ds-article__img', 'alt')));
    chk('fontes: diz que não estão indicadas (não inventa)', /Fontes: não indicadas neste artigo\./.test(await p.textContent('#dica-sources')));
    chk('nota educativa visível', /Conteúdo educativo e geral\. Não substitui a consulta de um médico ou farmacêutico, nem é um conselho para o teu caso\./.test(await p.textContent('#dica-note')));
    chk('sugestões só da mesma categoria (2)', JSON.stringify(await cards(p, '.ds-dicas--related')) === '["halitose","lactose"]');
    chk('separador Dicas marcado na barra', (await p.getAttribute('#bottom-nav a[data-route="dicas"]', 'aria-current')) === 'page');
    await go(p, '#dicas-artigo?id=paracetamol');
    chk('Paracetamol: sem sugestões (não há outro artigo da categoria)', (await p.locator('#h-dica-related').count()) === 0);
    await go(p, '#dicas-artigo?id=nao-existe');
    chk('artigo inexistente → biblioteca', (await p.locator('.ds-dicas-page').count()) === 1);
    // conteúdos sem imagem e com fontes (dados só de teste)
    await p.evaluate(() => {
      DICAS_ARTIGOS.push({ id: 'teste-sem-imagem', title: 'Artigo fictício de teste sem imagem', category: 'Saúde do dia a dia', publishedAt: '', text: 'Primeiro parágrafo fictício.\n\nSegundo parágrafo fictício.' });
      DICAS_ARTIGOS.push({ id: 'teste-com-fontes', title: 'Artigo fictício de teste com fontes', category: 'Saúde do dia a dia', publishedAt: '2026-01-01', text: 'Texto fictício.', image: '', sources: ['Fonte fictícia de teste A', 'Fonte fictícia de teste B'] });
    });
    await go(p, '#dicas');
    chk('sem imagem: cartão com ilustração DailyMed (ícone), sem imagem externa', (await p.locator('[data-dica="teste-sem-imagem"] .ds-dica-ph .material-icons').count()) === 1 && (await p.locator('[data-dica="teste-sem-imagem"] img').count()) === 0);
    await go(p, '#dicas-artigo?id=teste-sem-imagem');
    chk('sem imagem e sem data: ilustração no artigo e só o tempo de leitura', (await p.locator('.ds-article__media .ds-dica-ph').count()) === 1 && (await p.textContent('#dica-meta')) === '1 min de leitura');
    await go(p, '#dicas-artigo?id=teste-com-fontes');
    chk('com fontes registadas: lista as fontes tal como estão', JSON.stringify(await p.$$eval('#dica-sources li', (e) => e.map((x) => x.textContent))) === '["Fonte fictícia de teste A","Fonte fictícia de teste B"]');
    await p.evaluate(() => { DICAS_ARTIGOS.splice(DICAS_ARTIGOS.findIndex((a) => a.id === 'teste-sem-imagem'), 2); });
    const after = await snapshot(p);
    chk('ler artigos só muda "último lido"; nenhum outro dado muda', Object.keys(Object.assign({}, before, after)).filter((k) => before[k] !== after[k]).join() === 'dailymed_last_dica');
    await ctx.close();
    // v1
    const c1 = await fresh(); const q = await newPage(c1);
    await q.goto(BASE + '#home'); await q.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, v1Data()); await q.reload(); await ready(q);
    await go(q, '#dicas'); await q.click('[data-dica="paracetamol"]'); await q.waitForTimeout(300);
    chk('dados v1: biblioteca e artigos funcionam, sem migrar', (await q.textContent('#dica-title')).startsWith('Paracetamol') && await q.evaluate(() => DMStore.status().loadedStatus === 'v1'));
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
    const ctx = await clockCtx(D_NOW, Object.assign({}, opts, { timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }));
    const p = await v2Install(ctx); await p.evaluate(() => localStorage.setItem('dailymed_last_dica', 'lactose'));
    for (const theme of ['claro', 'escuro']) {
      if (theme === 'escuro') await p.evaluate(() => { setSettings({ theme: 'dark' }); document.getElementById('body-theme').classList.add('dark'); });
      const bad = [], low = [];
      for (const h of ['#dicas', '#dicas?q=leite', '#dicas-artigo?id=resfriado', '#dicas-artigo?id=paracetamol']) {
        await go(p, h); await p.waitForFunction(() => [...document.images].every((i) => i.complete));
        const r = await p.evaluate(() => {
          const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
          window.scrollTo(0, document.documentElement.scrollHeight);
          const nav = document.getElementById('bottom-nav').getBoundingClientRect();
          const all = [...document.querySelectorAll('#app main *')].filter((e) => e.getBoundingClientRect().height > 0);
          const last = all[all.length - 1]; const lastBottom = last ? last.getBoundingClientRect().bottom : 0;
          const wide = [...document.querySelectorAll('.ds-page *')].filter((e) => e.getBoundingClientRect().right > vw + 0.5).map((e) => e.className);
          const small = [...document.querySelectorAll('.ds-page a, .ds-page button, .ds-page input')].filter((e) => e.offsetParent).map((e) => ({ c: e.className || e.id, b: e.getBoundingClientRect() })).filter((x) => x.b.height < 43.5 || x.b.width < 43.5).map((x) => x.c);
          // imagens dos cartões na proporção real (sem deformar)
          const distorted = [...document.querySelectorAll('.ds-dica__img')].filter((i) => i.naturalWidth && !i.closest('.ds-dica--wide')).filter((i) => { const b = i.getBoundingClientRect(); return Math.abs(b.width / b.height - i.naturalWidth / i.naturalHeight) > 0.03; }).map((i) => i.src);
          return { overflow: sw > vw, wide, hidden: lastBottom > nav.top + 1, small, distorted };
        });
        if (r.overflow || r.wide.length || r.hidden || r.small.length || r.distorted.length) bad.push(h + ' ' + JSON.stringify(r));
        await p.evaluate(() => window.scrollTo(0, 0));
        const all = await p.evaluate((src) => eval(src)(), CONTRAST);
        if (all.length < 8) low.push(h + ': só ' + all.length + ' textos medidos');
        all.filter((x) => x.ratio < x.need).forEach((x) => low.push(h + ' "' + x.text + '" ' + x.ratio));
      }
      chk(label + ', ' + theme + ': sem scroll horizontal, nada tapado, alvos ≥ 44 × 44 px, imagens sem deformar', bad.length === 0, bad);
      chk(label + ', ' + theme + ': contraste WCAG AA em todo o texto', low.length === 0, low.slice(0, 10));
    }
    await ctx.close();
  }
  {
    const ctx = await clockCtx(D_NOW); const p = await v2Install(ctx);
    const outlineOf = (sel) => p.evaluate((s) => { const e = document.querySelector(s); e.focus({ focusVisible: true }); const cs = getComputedStyle(e); return cs.outlineStyle + ' ' + cs.outlineWidth; }, sel);
    await go(p, '#dicas');
    const o = [await outlineOf('#dicas-search'), await outlineOf('#dicas-cat-todas'), await outlineOf('[data-dica="halitose"]'), await outlineOf('#dicas-checklist')];
    await p.focus('[data-dica="halitose"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    o.push(await outlineOf('.ds-dica-page .back-btn'));
    chk('foco visível (3 px) na pesquisa, categorias, cartões, ferramenta e "Voltar"', o.every((x) => /solid 3px/.test(x)), o);
    chk('teclado: Enter num cartão abre o artigo', (await hash(p)) === '#dicas-artigo?id=halitose');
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
