/**
 * Testes no browser (Chromium real, via Playwright) do Sprint 4, fase 5D da DailyMed:
 * página "Medicamentos" (categorias, #medicacao) e ficha do medicamento (#medicacao-detalhes).
 * Contagens reais (removidos e inativos), filtros, acessos rápidos, estado vazio; ficha com campos só quando existem,
 * fotografia válida/ausente/adulterada, validade (válido, expira em breve, expirado, sem data), stock v1/v2,
 * lembretes (vários, datas, editar, sem lembretes), ações, regresso, v1/v2, dados preservados, responsividade
 * (320 px, iPhone SE, Pixel 7, desktop) e temas. Só dados fictícios.
 *
 * Uso: node tests/browser/sprint4-medicamentos.e2e.js   (arranca um servidor local próprio)
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
let BASE = process.argv[2] || null;
const results = [];
let current = '';
function chk(name, cond, extra) {
  const ok = !!cond;
  results.push({ group: current, name, ok });
  console.log((ok ? 'OK   ' : 'FAIL ') + '[' + current + '] ' + name + (ok || extra === undefined ? '' : '  → ' + JSON.stringify(extra)));
}
function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };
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
// PNG 4×2 (proporção 2:1) gerado só para os testes: serve para confirmar que a fotografia não é esticada.
const PNG_4x2 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAIAAADwyuo0AAAAEElEQVR4nGM4se8ZHDEgcwD7ChNhgp0cBQAAAABJRU5ErkJggg==';
function v1Data(extraMeds) {
  return {
    dailymed_onboarding_done: 'true',
    dailymed_settings: JSON.stringify({ notifications: false, theme: 'light' }),
    dailymed_medications: JSON.stringify([
      { id: 'm1', name: 'DEMO Alfa', dosage: '500 mg', substance: 'Substância Teste Alfa', manufacturer: 'Laboratório Fictício', posology: '1 comprimido (texto fictício)', indication: 'Indicação fictícia', notes: 'Nota de teste', quantity: 18, isActive: true, category: 'Febre', expiryDate: '2027-08-31', imageUri: PNG_4x2 },
      { id: 'm2', name: 'DEMO Beta', dosage: '5 ml', substance: 'Substância Teste Beta', quantity: 4, isActive: true, category: 'Tosse', expiryDate: '2026-11-25' },
      { id: 'm3', name: 'DEMO Gama', dosage: '10 mg', quantity: 0, isActive: false, category: 'Febre', expiryDate: '2026-10-01', manufacturer: '---', posology: '---', indication: '' },
      { id: 'm4', name: 'DEMO Delta', dosage: '1 saqueta', quantity: 40, isActive: true, category: 'Categoria Teste Extra' },
      { id: 'm5', name: 'DEMO Épsilon <b>x</b>', dosage: '2 mg', quantity: 12, isActive: true },
    ].concat(extraMeds || [])),
    dailymed_reminders: JSON.stringify([
      { id: 'r1', medicationId: 'm1', times: ['20:00', '08:00'], time: '08:00', startDate: '2026-10-01', endDate: '2026-12-31', isActive: true },
      { id: 'r2', medicationId: 'm1', times: ['14:00'], time: '14:00', startDate: '2026-11-01', isActive: true },
      { id: 'r3', medicationId: 'm1', times: ['23:00'], time: '23:00', startDate: '2026-01-01', isActive: false },
    ]),
    dailymed_medication_history: '[]',
  };
}

async function main() {
  let srv = null;
  if (!BASE) { srv = await serve(); BASE = 'http://127.0.0.1:' + srv.address().port + '/index.html'; }
  const ORIGIN = BASE.replace(/\/index\.html.*$/, '');
  const browser = await chromium.launch();
  const errors = [];
  async function newCtx(opts = {}) {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }, opts));
    await ctx.clock.setFixedTime(new Date('2026-11-10T11:30:00Z'));
    ctx.__requests = [];
    ctx.on('request', (r) => { const u = r.url(); if (!u.startsWith(ORIGIN) && !u.startsWith('data:')) ctx.__requests.push(u); });
    return ctx;
  }
  async function ready(p) { await p.waitForFunction(() => window.DMStore && document.getElementById('app') && document.getElementById('app').innerHTML.length > 0); await p.waitForTimeout(200); }
  async function newPage(ctx, data) {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { if (!/tailwind/i.test(e.message)) errors.push(e.message); });
    p.on('dialog', (d) => d.accept());
    await p.goto(BASE + '#home');
    await p.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, data || v1Data());
    await p.reload(); await ready(p);
    return p;
  }
  async function v2Page(ctx, data) {
    const p = await newPage(ctx, data);
    await p.waitForFunction(() => DMStore.status().isWriter); await p.evaluate(() => DMStore.migrate()); await p.reload(); await ready(p);
    await p.waitForFunction(() => DMStore.status().isWriter);
    await p.evaluate(() => {
      DMStore.applyV2({ operationId: 'cfg1', type: 'stock_config', medicationId: 'm1', unit: 'comprimido', amountPerDose: 1, initialQuantity: 18 });
      DMStore.applyV2({ operationId: 'cfg2', type: 'stock_config', medicationId: 'm2', unit: 'ml', amountPerDose: 5, initialQuantity: 10 });
    });
    return p;
  }
  async function hash(p) { return p.evaluate(() => location.hash); }
  async function go(p, h) { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(300); }
  async function snapshot(p) { return p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; }); }
  const text = (p, sel) => p.textContent(sel).then((t) => (t || '').replace(/\s+/g, ' ').trim()).catch(() => '');
  const cards = (p) => p.$$eval('.med-card-detail', (e) => e.map((x) => x.dataset.id).sort());
  const external = (ctx) => ctx.__requests.filter((u) => !/fonts\.(googleapis|gstatic)|tailwindcss|unpkg\.com\/leaflet/.test(u));

  // ------------------------------------------------------------------
  current = 'categorias';
  {
    const ctx = await newCtx(); const p = await newPage(ctx);
    const before = await snapshot(p);
    await go(p, '#medicacao');
    chk('página redesenhada: título "Medicamentos" e descrição', await p.evaluate(() => document.body.classList.contains('ds-screen')) && (await text(p, 'h1')) === 'Medicamentos' && (await text(p, '.ds-subtitle')).includes('categorias'));
    chk('contagens reais: 5 medicamentos, 4 ativos', (await text(p, '#md-all-count')) === '5 medicamentos' && (await text(p, '#md-active-count')) === '4 ativos');
    const cats = await p.$$eval('.ds-md-cat', (e) => e.map((x) => x.dataset.cat + ': ' + x.querySelector('.ds-md-cat__count').textContent));
    chk('só categorias com medicamentos, com contagem real (inclui inativos, indicados à parte) e categorias existentes nos dados', JSON.stringify(cats) === JSON.stringify(['Febre: 2 medicamentos, 1 inativo', 'Tosse: 1 medicamento', 'Categoria Teste Extra: 1 medicamento']), cats);
    chk('categorias vazias numa lista recolhida, sem contagens', (await text(p, '#md-empty-toggle')).startsWith('Sem medicamentos (11)') && !(await p.isVisible('#md-empty-cats .ds-chip')));
    chk('medicamentos sem categoria indicados (sem inventar categoria)', (await text(p, '#md-nocat')).includes('1 medicamento não tem categoria'));
    chk('cada categoria com ícone', (await p.$$eval('.ds-md-cat__icon', (e) => e.every((x) => x.textContent.trim().length > 0))) && (await p.textContent('#md-cat-0 .ds-md-cat__icon')) === 'thermostat');
    await p.click('.ds-md-cat[data-cat="Febre"]'); await p.waitForTimeout(300);
    chk('categoria abre o Armário filtrado (m1 e m3)', (await hash(p)) === '#medicacao-armario?cat=Febre' && JSON.stringify(await cards(p)) === '["m1","m3"]');
    await p.click('.back-btn'); await p.waitForTimeout(300);
    chk('"Voltar" do Armário regressa às categorias', (await hash(p)) === '#medicacao');
    await p.click('#md-all'); await p.waitForTimeout(300);
    chk('"Ver todos" abre o Armário com os 5', (await hash(p)) === '#medicacao-armario' && (await cards(p)).length === 5);
    await go(p, '#medicacao'); await p.click('#md-active'); await p.waitForTimeout(300);
    chk('"Em uso" abre o Armário com os ativos', (await hash(p)) === '#medicacao-armario?filter=ativos' && JSON.stringify(await cards(p)) === '["m1","m2","m4","m5"]');
    await go(p, '#medicacao'); await p.click('#md-search'); await p.waitForTimeout(300);
    chk('"Pesquisar" abre a pesquisa de medicamentos', (await hash(p)) === '#medicacao-pesquisar' && await p.locator('#pesquisa-infomed').count() === 1);
    await go(p, '#medicacao'); await p.click('#btn-adicionar-medicamento'); await p.waitForTimeout(200);
    chk('"Adicionar" abre a escolha manual / pesquisa', await p.isVisible('#modal-add-med') && await p.isVisible('#modal-add-manual'));
    await p.$eval('#modal-add-cancelar', (b) => b.click()); await p.waitForTimeout(150); // sem o CDN do Tailwind a janela não fica por cima da barra inferior
    await p.click('#md-empty-toggle'); await p.waitForTimeout(150);
    chk('categorias vazias: abrir mostra ligações para o Armário (aria-expanded)', await p.isVisible('#md-empty-cats a[href="#medicacao-armario?cat=Pele"]') && (await p.getAttribute('#md-empty-toggle', 'aria-expanded')) === 'true');
    chk('ver categorias não altera dados', JSON.stringify(await snapshot(p)) === JSON.stringify(before));
    chk('sem pedidos externos', external(ctx).length === 0, external(ctx));
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await v2Page(ctx);
    await p.evaluate(() => DMStore.applyV2({ operationId: 'rm1', type: 'medication_remove', medicationId: 'm2' }));
    await go(p, '#home'); await go(p, '#medicacao');
    chk('v2: medicamento removido não conta (4 medicamentos, Tosse desaparece)', (await text(p, '#md-all-count')) === '4 medicamentos' && await p.locator('.ds-md-cat[data-cat="Tosse"]').count() === 0 && (await text(p, '#md-empty-toggle')).startsWith('Sem medicamentos (12)'));
    chk('v2: inativo conta mas fica indicado', (await text(p, '.ds-md-cat[data-cat="Febre"] .ds-md-cat__count')) === '2 medicamentos, 1 inativo' && (await text(p, '#md-active-count')) === '3 ativos');
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await newPage(ctx, Object.assign(v1Data(), { dailymed_medications: '[]', dailymed_reminders: '[]' }));
    await go(p, '#medicacao');
    chk('sem medicamentos: estado vazio com "Adicionar medicamento" e sem categorias', await p.isVisible('#md-empty') && (await text(p, '#md-empty .ds-empty__title')) === 'O teu armário está vazio.' && await p.locator('.ds-md-cat').count() === 0 && !(await p.$('#md-empty img')));
    await p.click('#btn-adicionar-medicamento'); await p.waitForTimeout(200);
    chk('estado vazio: botão abre a adição', await p.isVisible('#modal-add-med'));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'ficha';
  {
    const ctx = await newCtx(); const p = await v2Page(ctx);
    const before = await snapshot(p);
    await go(p, '#medicacao-armario'); await p.click('.med-card-detail[data-id="m1"]'); await p.waitForTimeout(300);
    chk('cartão do Armário abre a ficha', (await hash(p)) === '#medicacao-detalhes?id=m1' && await p.evaluate(() => !!document.querySelector('.ds-page.ds-md-detail')));
    chk('cabeçalho: nome (h1), dosagem e estados em texto', (await text(p, '#md-name')) === 'DEMO Alfa' && (await text(p, '#md-dose')) === '500 mg' && JSON.stringify(await p.$$eval('#md-badges .ds-badge', (e) => e.map((x) => x.textContent))) === JSON.stringify(['Ativo', 'Válido', 'Stock OK']));
    const img = await p.$eval('img.ds-md-photo', (i) => ({ fit: getComputedStyle(i).objectFit, alt: i.alt, w: i.naturalWidth, h: i.naturalHeight, src: i.src.slice(0, 22) }));
    chk('fotografia guardada: imagem local, com texto alternativo, sem esticar (object-fit: contain)', img.fit === 'contain' && img.alt === 'Fotografia de DEMO Alfa' && img.w === 4 && img.h === 2 && /^data:image\//.test(img.src), img);
    chk('ações rápidas: Editar, Stock, Histórico, Calendário (texto visível)', JSON.stringify(await p.$$eval('.med-quick-actions a', (e) => e.map((x) => x.textContent.replace(/^\S+\s*/, '').trim() || x.textContent))) !== '[]' && JSON.stringify(await p.$$eval('.med-quick-actions a', (e) => e.map((x) => x.getAttribute('href')))) === JSON.stringify(['#medicacao-editar?id=m1', '#medicacao-stock?id=m1', '#medicacao-historico?med=m1', '#calendario?med=m1']));
    chk('ações com nome em texto (não só ícone)', JSON.stringify(await p.$$eval('.med-quick-actions a', (e) => e.map((x) => [...x.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('')))) === JSON.stringify(['Editar', 'Stock', 'Histórico', 'Calendário']));
    const sched = await text(p, '#med-schedule');
    chk('horários: dois lembretes ativos (o inativo não aparece), horas ordenadas e datas', (await p.$$('.ds-md-rem')).length === 2 && JSON.stringify(await p.$$eval('#med-schedule .ds-md-time', (e) => e.map((x) => x.textContent))) === JSON.stringify(['08:00', '20:00', '14:00']) && sched.includes('De 1 out 2026 a 31 dez 2026') && sched.includes('Desde 1 nov 2026, sem data de fim') && !sched.includes('23:00'), sched);
    chk('cada lembrete com "Editar lembrete" para o lembrete certo', JSON.stringify(await p.$$eval('#med-schedule .ds-md-rem a', (e) => e.map((x) => x.getAttribute('href')))) === JSON.stringify(['#lembretes-editar?id=r1', '#lembretes-editar?id=r2']));
    chk('stock (v2, mesmo resumo): saldo, por toma e tomas restantes, gestão', (await text(p, '#stock-balance')) === '18' && (await text(p, '#stock-card')).includes('cerca de 18 tomas restantes') && (await p.getAttribute('#stock-card a', 'href')) === '#medicacao-stock?id=m1');
    chk('validade: data e "Válido"', (await text(p, '#md-expiry')) === '31 ago 2027' && (await text(p, '#md-validity')).includes('Data de validade') && (await text(p, '#md-validity-state')) === 'Válido');
    const ident = await text(p, '#md-ident'), usage = await text(p, '#md-usage');
    chk('identificação e utilização com os campos guardados', ident.includes('Substância Teste Alfa') && ident.includes('Laboratório Fictício') && ident.includes('Febre') && usage.includes('1 comprimido (texto fictício)') && usage.includes('Indicação fictícia') && usage.includes('Nota de teste'));
    chk('posologia marcada como informação do utilizador, não prescrição', (await text(p, '#md-usage-note')).includes('Não é uma prescrição validada'));
    chk('"Ver a minha ficha" e "Ver interações" mantidos', (await p.getAttribute('#md-sheet', 'href')) === '#medicacao-folheto?id=m1' && (await text(p, '#md-sheet')).includes('Ver a minha ficha') && (await p.getAttribute('#md-interactions', 'href')) === '#medicacao-interacoes');
    chk('sem afirmações de ausência de interações nem conselhos clínicos novos', !/sem interações|seguro tomar|pode tomar/i.test(await text(p, '.ds-md-detail')));
    await p.click('#med-schedule a[href="#lembretes-editar?id=r1"]'); await p.waitForTimeout(300);
    chk('"Editar lembrete" abre o formulário do lembrete', (await hash(p)) === '#lembretes-editar?id=r1');
    await p.click('.back-btn'); await p.waitForTimeout(300);
    chk('"Voltar" do lembrete regressa à ficha', (await hash(p)) === '#medicacao-detalhes?id=m1');
    await p.click('.ds-md-detail .back-btn'); await p.waitForTimeout(300);
    chk('"Voltar" da ficha regressa ao Armário', (await hash(p)) === '#medicacao-armario');
    // outros medicamentos
    await go(p, '#medicacao-detalhes?id=m2');
    chk('expira em breve: estado em texto', (await text(p, '#md-validity-state')) === 'Expira em breve');
    chk('stock baixo (v2): aviso e etiqueta', (await text(p, '#md-stock-state')) === 'Stock baixo' && (await text(p, '#stock-card')).includes('Stock baixo: restam cerca de 2 tomas'));
    chk('sem fotografia: marcador neutro (sem imagem inventada)', (await p.getAttribute('.ds-md-photo--empty', 'data-image-placeholder')) === 'none' && await p.locator('.ds-md-hero img').count() === 0);
    await go(p, '#medicacao-detalhes?id=m3');
    chk('expirado: estado e nota factual com ligação ao guia de reciclagem', (await text(p, '#md-validity-state')) === 'Expirado' && (await text(p, '#md-expired-note')).includes('A data de validade já passou') && (await p.getAttribute('#md-recycle', 'href')) === '#reciclagem-guia');
    chk('inativo: estado "Inativo"', (await text(p, '#md-state')) === 'Inativo');
    chk('campos vazios ou "---" não aparecem (sem Utilização, sem Fabricante, sem "-")', await p.locator('#md-usage').count() === 0 && !(await text(p, '#md-ident')).includes('Fabricante') && !/(^|\s)(-|---)(\s|$)/.test(await text(p, '#md-ident')));
    chk('sem lembretes: mensagem e "Criar lembrete"', (await text(p, '#med-schedule')).includes('Sem lembretes ativos') && (await p.getAttribute('#md-new-rem', 'href')) === '#lembretes-novo');
    chk('stock não configurado (v2): "Configurar stock"', (await text(p, '#md-stock-state')) === 'Stock não configurado' && (await text(p, '#stock-card')).includes('Configurar stock'));
    await go(p, '#medicacao-detalhes?id=m4');
    chk('sem data de validade: diz que não há data (não afirma "Válido")', (await text(p, '#md-expiry')).includes('Sem data de validade') && (await text(p, '#md-badges')).includes('Sem data de validade') && !(await text(p, '#md-badges')).includes('Válido'));
    await go(p, '#medicacao-detalhes?id=m5');
    chk('nome com HTML é escapado', (await text(p, '#md-name')) === 'DEMO Épsilon <b>x</b>' && await p.locator('#md-name b').count() === 0);
    await go(p, '#medicacao-detalhes?id=nao-existe');
    chk('medicamento inexistente: mostra as categorias (como antes)', (await text(p, 'h1')) === 'Medicamentos');
    chk('v2: ficha e categorias não alteram dados', JSON.stringify(await snapshot(p)) === JSON.stringify(before));
    // fotografia adulterada
    await p.evaluate(() => { const st = DMStore.getV2(); const m = st.medications.find((x) => x.id === 'm1'); const map = JSON.parse(localStorage.getItem('dailymed_v2_images')); map[m.imageId] = 'data:image/jpeg;base64,' + btoa('<html><script>window.__xss=1</script></html>'); localStorage.setItem('dailymed_v2_images', JSON.stringify(map)); });
    await go(p, '#home'); await go(p, '#medicacao-detalhes?id=m1');
    chk('fotografia adulterada: marcador neutro, nada executado', (await p.getAttribute('.ds-md-photo--empty', 'data-image-placeholder')) === 'invalid' && await p.locator('.ds-md-hero img').count() === 0 && await p.evaluate(() => window.__xss === undefined));
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await newPage(ctx);
    const before = await snapshot(p);
    await go(p, '#medicacao-detalhes?id=m1');
    chk('v1: ações Editar e Histórico (sem Stock nem Calendário, como antes)', JSON.stringify(await p.$$eval('.med-quick-actions a', (e) => e.map((x) => x.getAttribute('href')))) === JSON.stringify(['#medicacao-editar?id=m1', '#medicacao-historico']));
    chk('v1: stock = quantidade guardada', (await text(p, '#stock-balance')) === '18' && (await text(p, '#stock-card')).includes('unidades') && (await text(p, '#md-stock-state')) === 'Stock médio');
    chk('v1: fotografia válida', await p.locator('img.ds-md-photo').count() === 1);
    await go(p, '#medicacao-detalhes?id=m2');
    chk('v1: stock baixo (≤ 10 unidades, regra de sempre) com aviso', (await text(p, '#md-stock-state')) === 'Stock baixo' && (await text(p, '#stock-card')).includes('10 unidades ou menos'));
    chk('v1: ficha não altera dados nem migra', JSON.stringify(await snapshot(p)) === JSON.stringify(before) && await p.evaluate(() => DMStore.mode() === 'v1'));
    await go(p, '#medicacao-detalhes?id=m1'); await p.click('a[href="#medicacao-editar?id=m1"]'); await p.waitForTimeout(300);
    chk('v1: "Editar" abre o formulário', (await hash(p)) === '#medicacao-editar?id=m1' && await p.locator('#form-edit-med').count() === 1);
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
  const PAGES = ['#medicacao', '#medicacao-detalhes?id=m1', '#medicacao-detalhes?id=m2', '#medicacao-detalhes?id=m3'];
  for (const [label, opts] of [['320 px', { viewport: { width: 320, height: 640 } }], ['iPhone SE', devices['iPhone SE']], ['Pixel 7', devices['Pixel 7']], ['desktop', { viewport: { width: 1280, height: 800 } }]]) {
    const ctx = await newCtx(Object.assign({}, opts, { timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }));
    const p = await v2Page(ctx);
    for (const theme of ['claro', 'escuro']) {
      if (theme === 'escuro') await p.evaluate(() => { setSettings({ theme: 'dark' }); document.getElementById('body-theme').classList.add('dark'); });
      const bad = [], low = [];
      for (const h of PAGES) {
        await go(p, '#home'); await go(p, h);
        if (h === '#medicacao') { await p.click('#md-empty-toggle'); await p.waitForTimeout(100); }
        const r = await p.evaluate(() => {
          const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
          window.scrollTo(0, document.documentElement.scrollHeight);
          const nav = document.getElementById('bottom-nav').getBoundingClientRect();
          const all = [...document.querySelectorAll('#app main *')].filter((e) => e.getBoundingClientRect().height > 0);
          const last = all[all.length - 1]; const lastBottom = last ? last.getBoundingClientRect().bottom : 0;
          const wide = [...document.querySelectorAll('.ds-page *')].filter((e) => e.getBoundingClientRect().right > vw + 0.5).map((e) => e.className);
          const small = [...document.querySelectorAll('.ds-page a, .ds-page button, .ds-page summary')].filter((e) => e.offsetParent).map((e) => ({ c: e.className || e.id || e.tagName, b: e.getBoundingClientRect() })).filter((x) => x.b.height < 43.5 || x.b.width < 43.5).map((x) => String(x.c));
          const img = document.querySelector('img.ds-md-photo'); const stretched = img && getComputedStyle(img).objectFit !== 'contain';
          return { overflow: sw > vw, wide, hidden: lastBottom > nav.top + 1, small, stretched };
        });
        if (r.overflow || r.wide.length || r.hidden || r.small.length || r.stretched) bad.push(h + ' ' + JSON.stringify(r));
        await p.evaluate(() => window.scrollTo(0, 0));
        const all = await p.evaluate((src) => eval(src)(), CONTRAST);
        if (all.length < 10) low.push(h + ': só ' + all.length + ' textos medidos');
        all.filter((x) => x.ratio < x.need).forEach((x) => low.push(h + ' "' + x.text + '" ' + x.ratio));
      }
      chk(label + ', ' + theme + ': sem scroll horizontal, nada tapado, alvos ≥ 44 × 44 px, fotografia sem esticar', bad.length === 0, bad);
      chk(label + ', ' + theme + ': contraste WCAG AA em todo o texto', low.length === 0, low.slice(0, 10));
    }
    if (label === '320 px') chk('320 px: categorias numa coluna (sem grelha apertada)', await (async () => { await go(p, '#medicacao'); return p.evaluate(() => getComputedStyle(document.querySelector('.ds-md-cats')).gridTemplateColumns.split(' ').length === 1); })());
    if (label === 'desktop') chk('desktop: categorias em várias colunas', await (async () => { await go(p, '#medicacao'); return p.evaluate(() => getComputedStyle(document.querySelector('.ds-md-cats')).gridTemplateColumns.split(' ').length >= 2); })());
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await v2Page(ctx);
    const outline = (sel) => p.evaluate((s) => { const e = document.querySelector(s); e.focus({ focusVisible: true }); const cs = getComputedStyle(e); return cs.outlineStyle + ' ' + cs.outlineWidth; }, sel);
    await go(p, '#medicacao');
    const o = [await outline('#md-all'), await outline('#btn-adicionar-medicamento'), await outline('.ds-md-cat'), await outline('#md-empty-toggle')];
    await p.focus('.ds-md-cat[data-cat="Tosse"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    chk('teclado: Enter numa categoria abre o Armário filtrado', (await hash(p)) === '#medicacao-armario?cat=Tosse');
    await go(p, '#medicacao-detalhes?id=m1');
    o.push(await outline('.ds-md-detail .back-btn'), await outline('.med-quick'), await outline('#med-schedule .ds-link'), await outline('#stock-card a'), await outline('#md-sheet'));
    chk('foco visível (3 px) em acessos, categorias, ações, lembretes, stock e ligações', o.every((x) => /solid 3px/.test(x)), o);
    await p.focus('.med-quick-actions a[href="#medicacao-stock?id=m1"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    chk('teclado: Enter em "Stock" abre o stock', (await hash(p)) === '#medicacao-stock?id=m1');
    await go(p, '#medicacao-detalhes?id=m1');
    chk('títulos das secções como cabeçalhos (h1 nome, h2 secções)', await p.evaluate(() => document.querySelectorAll('.ds-md-detail h1').length === 1 && [...document.querySelectorAll('.ds-md-detail h2')].map((h) => h.lastChild.textContent).join('|') === 'Horários|Stock|Validade|Identificação|Utilização|Mais'));
    chk('ligações de editar lembrete com nome acessível', (await p.getAttribute('#med-schedule .ds-md-rem a', 'aria-label')) === 'Editar lembrete 1 de DEMO Alfa');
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
