/**
 * Testes do Sprint 5B, fase 1 da DailyMed: segurança e dependências locais (P0-1 da auditoria de 11/11/2026).
 *
 * Verifica que:
 *  - o Tailwind, o Leaflet, a letra Manrope e os Material Icons são servidos pela própria app (sem CDN);
 *  - o css/tailwind.css gerado está atualizado em relação ao código (index.html e js/);
 *  - a Content Security Policy existe, é restritiva e não bloqueia nada do uso normal;
 *  - a CSP bloqueia scripts inline, handlers inline, eval e ligações a servidores não autorizados;
 *  - o carregamento normal (v1 e v2, claro e escuro) não faz NENHUM pedido externo;
 *  - sem internet, letras, ícones e estilos continuam corretos;
 *  - o mapa da reciclagem continua a funcionar: só pede os mosaicos do OpenStreetMap ao abrir o mapa e só
 *    contacta o Nominatim depois de "Mostrar pontos no mapa".
 *
 * Dados fictícios ("DEMO"). Nenhum pedido sai realmente para a internet: tudo o que é externo é bloqueado,
 * exceto os mosaicos do mapa e o Nominatim, que são simulados localmente.
 *
 * Uso: node tests/browser/sprint5b-seguranca.e2e.js   (arranca um servidor local próprio)
 */
'use strict';
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
let BASE = process.argv[2] || null;
const results = [];
let current = '';
function chk(name, cond, extra) {
  const ok = !!cond;
  results.push({ group: current, name, ok });
  console.log((ok ? 'OK   ' : 'FAIL ') + '[' + current + '] ' + name + (ok || extra === undefined ? '' : '  → ' + JSON.stringify(extra).slice(0, 600)));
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
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TILE = fs.readFileSync(path.join(__dirname, 'fixtures-tile.png'));
const PNG_1x1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

function data(theme) {
  return {
    dailymed_onboarding_done: 'true',
    dailymed_settings: JSON.stringify({ notifications: false, theme }),
    dailymed_medications: JSON.stringify([
      { id: 'm1', name: 'DEMO Alfa', dosage: '500 mg', substance: 'Substância Teste Alfa', quantity: 18, isActive: true, category: 'Febre', expiryDate: '2027-08-31', imageUri: PNG_1x1 },
      { id: 'm2', name: 'DEMO Beta', dosage: '5 ml', quantity: 4, isActive: true, category: 'Tosse', expiryDate: '2026-11-25' },
    ]),
    dailymed_reminders: JSON.stringify([{ id: 'r1', medicationId: 'm1', times: ['08:00', '20:00'], time: '08:00', startDate: '2026-10-01', isActive: true }]),
  };
}
/** Regista violações da CSP (evento do browser) e erros da consola. */
const CSP_SPY = `(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => { window.__csp.push(e.violatedDirective + ' ' + (e.blockedURI || '')); }); })();`;

const ROUTES_V2 = ['home', 'medicacao', 'medicacao-armario', 'medicacao-detalhes?id=m1', 'medicacao-adicionar', 'medicacao-editar?id=m1', 'medicacao-pesquisar', 'medicacao-interacoes', 'medicacao-folheto?id=m1', 'medicacao-historico', 'checklist-viagem', 'lembretes', 'lembretes-novo', 'lembretes-editar?id=r1', 'calendario', 'relatorio', 'reciclagem', 'reciclagem-guia', 'reciclagem-registar', 'reciclagem-historico', 'dicas', 'dicas-artigo?id=paracetamol', 'definicoes', 'medicacao-stock?id=m1'];
const ROUTES_V1 = ['home', 'lembretes', 'medicacao-historico', 'definicoes', 'atualizar-dados', 'medicacao-adicionar'];

async function main() {
  // ------------------------------------------------------------------
  current = 'ficheiros';
  const html = read('index.html');
  const head = html.slice(0, html.indexOf('</head>'));
  chk('index.html: nenhum script, folha de estilo ou letra carregado de outro servidor', !/<(script|link)[^>]+(src|href)=["']https?:/i.test(html) && !/https?:\/\/(cdn\.tailwindcss|unpkg|fonts\.(googleapis|gstatic))/i.test(html));
  chk('index.html: nenhum <script> inline (todos com src)', (html.match(/<script(?![^>]*\bsrc=)[^>]*>/gi) || []).length === 0);
  chk('index.html: nenhum atributo on…= (handlers inline)', !/\son[a-z]+\s*=/i.test(html.replace(/<!--[\s\S]*?-->/g, '')));
  const cspMatch = head.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/);
  chk('CSP presente no <head>, antes de qualquer folha de estilo ou script', !!cspMatch && head.indexOf('Content-Security-Policy') < head.search(/<link|<script/));
  const csp = {}; (cspMatch ? cspMatch[1] : '').split(';').map((d) => d.trim()).filter(Boolean).forEach((d) => { const [k, ...v] = d.split(/\s+/); csp[k] = v; });
  chk('CSP: default-src e script-src só \'self\' (sem unsafe-inline nem unsafe-eval)', JSON.stringify(csp['default-src']) === '["\'self\'"]' && JSON.stringify(csp['script-src']) === '["\'self\'"]', csp);
  chk('CSP: object-src, frame-src, worker-src e media-src a \'none\'', ['object-src', 'frame-src', 'worker-src', 'media-src'].every((k) => JSON.stringify(csp[k]) === '["\'none\'"]'));
  chk('CSP: base-uri e form-action restritos a \'self\'', JSON.stringify(csp['base-uri']) === '["\'self\'"]' && JSON.stringify(csp['form-action']) === '["\'self\'"]');
  chk('CSP: letras só da própria app', JSON.stringify(csp['font-src']) === '["\'self\'"]');
  chk('CSP: ligações só à própria app e ao Nominatim (moradas das farmácias)', JSON.stringify(csp['connect-src']) === '["\'self\'","https://nominatim.openstreetmap.org"]', csp['connect-src']);
  chk('CSP: imagens só da app, data:/blob: (fotografias guardadas) e mosaicos do OpenStreetMap', JSON.stringify(csp['img-src']) === '["\'self\'","data:","blob:","https://*.tile.openstreetmap.org"]', csp['img-src']);
  chk('CSP: estilos da app (+ \'unsafe-inline\' só para style="…" calculados; ver docs/SPRINT-5B.md)', JSON.stringify(csp['style-src']) === '["\'self\'","\'unsafe-inline\'"]', csp['style-src']);
  const jsAll = fs.readdirSync(path.join(ROOT, 'js')).map((f) => read('js/' + f)).join('\n');
  chk('js/: nenhuma referência a CDN (Tailwind, unpkg, Google Fonts)', !/cdn\.tailwindcss|unpkg\.com|fonts\.(googleapis|gstatic)/.test(jsAll));
  chk('js/: sem eval nem new Function', !/\beval\(|new Function\(/.test(jsAll));
  const docs = read('docs/design-system.html');
  chk('docs/design-system.html: letras e ícones locais', !/fonts\.(googleapis|gstatic)/.test(docs) && /vendor\/fonts\/manrope\.css/.test(docs) && /vendor\/fonts\/material-icons\.css/.test(docs));

  const pkg = JSON.parse(read('package.json'));
  const vers = JSON.parse(read('vendor/VERSIONS.json'));
  const nmv = (n) => JSON.parse(read('node_modules/' + n + '/package.json')).version;
  chk('versões fixas: package.json = vendor/VERSIONS.json = node_modules', ['leaflet', '@fontsource/manrope', 'material-icons'].every((n) => pkg.devDependencies[n] === vers[n] && vers[n] === nmv(n)) && pkg.devDependencies.tailwindcss === nmv('tailwindcss') && /^\d+\.\d+\.\d+$/.test(pkg.devDependencies.tailwindcss), { pkg: pkg.devDependencies, vers });
  chk('Leaflet servido é exatamente o 1.9.4 do pacote (JS e CSS)', fs.readFileSync(path.join(ROOT, 'vendor/leaflet/leaflet.js')).equals(fs.readFileSync(path.join(ROOT, 'node_modules/leaflet/dist/leaflet.js'))) && fs.readFileSync(path.join(ROOT, 'vendor/leaflet/leaflet.css')).equals(fs.readFileSync(path.join(ROOT, 'node_modules/leaflet/dist/leaflet.css'))));
  chk('licenças incluídas (Leaflet, Manrope, Material Icons)', ['vendor/leaflet/LICENSE', 'vendor/fonts/manrope/LICENSE', 'vendor/fonts/material-icons/LICENSE'].every((f) => fs.existsSync(path.join(ROOT, f))));
  // o CSS gerado tem de corresponder ao código atual (senão faltariam classes em produção)
  const tmp = path.join(os.tmpdir(), 'dm-tw-' + process.pid + '.css');
  let fresh = '';
  try { execFileSync(path.join(ROOT, 'node_modules/.bin/tailwindcss'), ['-c', 'tailwind.config.js', '-i', 'css/tailwind.input.css', '-o', tmp, '--minify'], { cwd: ROOT, stdio: 'pipe' }); fresh = fs.readFileSync(tmp, 'utf8'); } catch (e) { fresh = 'ERRO ' + e.message; } finally { try { fs.unlinkSync(tmp); } catch (e) {} }
  chk('css/tailwind.css atualizado (igual a "npm run build:css" agora)', fresh === read('css/tailwind.css'), fresh.slice(0, 80));

  if (!BASE) { var srv = await serve(); BASE = 'http://127.0.0.1:' + srv.address().port + '/index.html'; }
  const ORIGIN = BASE.replace(/\/index\.html.*$/, '');
  const browser = await chromium.launch();
  const errors = [];
  async function newCtx(opts = {}) {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }, opts));
    await ctx.clock.setFixedTime(new Date('2026-11-10T11:30:00Z'));
    ctx.__ext = [];
    ctx.on('request', (r) => { const u = r.url(); if (!u.startsWith(ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:')) ctx.__ext.push(u); });
    // ctx.__net = pedidos que chegaram mesmo à rede (a CSP corta antes disto). No Playwright a última rota registada
    // tem prioridade: primeiro "sem internet" para tudo, depois as duas simulações do mapa.
    ctx.__net = [];
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => { ctx.__net.push(r.request().url()); return r.abort('internetdisconnected'); }); // sem internet
    await ctx.route(/tile\.openstreetmap\.org/, (r) => { ctx.__net.push(r.request().url()); return r.fulfill({ contentType: 'image/png', body: TILE }); });
    await ctx.route(/nominatim\.openstreetmap\.org/, (r) => { ctx.__net.push(r.request().url()); return r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify([{ lat: '41.155', lon: '-8.62' }]) }); });
    await ctx.addInitScript(CSP_SPY);
    return ctx;
  }
  async function newPage(ctx, seed) {
    const p = await ctx.newPage();
    p.__console = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error') p.__console.push(m.text()); });
    p.on('dialog', (d) => d.accept());
    await p.goto(BASE + '#home');
    if (seed) { await p.evaluate((d) => { localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, seed); await p.reload(); }
    await p.waitForFunction(() => window.DMStore && document.getElementById('app').innerHTML.length > 0);
    await p.waitForTimeout(250);
    return p;
  }
  async function go(p, h) { await p.evaluate((x) => { location.hash = '#' + x; }, h); await p.waitForTimeout(300); }
  async function toV2(p) { await p.waitForFunction(() => DMStore.status().isWriter); await p.evaluate(() => DMStore.migrate()); await p.reload(); await p.waitForFunction(() => DMStore.status().isWriter); await p.waitForTimeout(250); }

  // ------------------------------------------------------------------
  for (const theme of ['light', 'dark']) {
    for (const mode of ['v1', 'v2']) {
      current = 'sem internet ' + mode + ' ' + (theme === 'dark' ? 'escuro' : 'claro');
      const ctx = await newCtx(); const p = await newPage(ctx, data(theme));
      if (mode === 'v2') await toV2(p);
      const routes = mode === 'v2' ? ROUTES_V2 : ROUTES_V1;
      const iconNames = new Set();
      const unstyled = [];
      for (const r of routes) {
        await go(p, r);
        (await p.$$eval('.material-icons', (els) => els.map((e) => e.textContent.trim()).filter(Boolean))).forEach((n) => iconNames.add(n));
        if (!(await p.evaluate(() => getComputedStyle(document.getElementById('bottom-nav')).position === 'fixed'))) unstyled.push(r);
      }
      chk('todas as páginas (' + routes.length + ') abrem sem NENHUM pedido externo', ctx.__ext.length === 0, ctx.__ext);
      chk('nenhuma violação da CSP no uso normal', (await p.evaluate(() => window.__csp)).length === 0, await p.evaluate(() => window.__csp));
      chk('nenhum erro na consola (CSS, JavaScript, recursos em falta)', p.__console.length === 0, p.__console);
      chk('Tailwind local aplicado em todas as páginas (barra de navegação fixa)', unstyled.length === 0, unstyled);
      chk('Tailwind: classes utilitárias funcionam (.hidden, .max-w-lg)', await p.evaluate(() => { const d = document.createElement('div'); d.className = 'hidden'; document.body.appendChild(d); const h = getComputedStyle(d).display === 'none'; d.remove(); return h && getComputedStyle(document.getElementById('app')).maxWidth === '512px'; }));
      chk('não existe objeto global "tailwind" (CDN removido)', await p.evaluate(() => typeof window.tailwind === 'undefined'));
      await p.evaluate(() => document.fonts.ready);
      chk('letra Manrope local carregada e usada', await p.evaluate(() => document.fonts.check('700 16px Manrope') && [...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Manrope' && f.status === 'loaded') && /Manrope/.test(getComputedStyle(document.body).fontFamily)));
      chk('Material Icons local carregado', await p.evaluate(() => [...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Material Icons' && f.status === 'loaded')));
      // cada nome de ícone usado tem de virar um símbolo (quadrado de 1em) e não texto
      const notGlyph = await p.evaluate((names) => {
        const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:-9999px;top:0'; document.body.appendChild(box);
        const bad = names.filter((n) => { const s = document.createElement('span'); s.className = 'material-icons'; s.style.fontSize = '24px'; s.textContent = n; box.appendChild(s); return s.getBoundingClientRect().width > 26; });
        box.remove(); return bad;
      }, [...iconNames]);
      chk('todos os ' + iconNames.size + ' ícones usados aparecem como símbolo, não como palavra', notGlyph.length === 0, notGlyph);
      chk('tema ' + (theme === 'dark' ? 'escuro' : 'claro') + ' aplicado pelo js/theme-boot.js', await p.evaluate((t) => document.body.classList.contains('dark') === (t === 'dark'), theme));
      await ctx.close();
    }
  }

  // ------------------------------------------------------------------
  current = 'tema antes do primeiro desenho';
  {
    const ctx = await newCtx(); const p = await newPage(ctx, data('dark'));
    await ctx.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { window.__darkAtDcl = document.body.classList.contains('dark'); window.__appEmptyAtBoot = true; }); });
    await p.reload(); await p.waitForTimeout(300);
    chk('modo escuro já aplicado no carregamento do documento (sem "flash" claro)', await p.evaluate(() => window.__darkAtDcl === true));
    chk('theme-boot só lê definições: dados iguais depois de recarregar', await p.evaluate(() => JSON.parse(localStorage.getItem('dailymed_settings')).theme === 'dark'));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'CSP bloqueia código injetado';
  {
    const ctx = await newCtx(); const p = await newPage(ctx, data('light'));
    await p.evaluate(() => { window.__csp = []; });
    const r = await p.evaluate(async () => {
      const out = {};
      const s = document.createElement('script'); s.textContent = 'window.__inline = 1'; document.body.appendChild(s);
      out.inline = window.__inline === 1;
      const d = document.createElement('div'); d.innerHTML = '<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" onload="window.__handler=1" onerror="window.__handler=1">'; document.body.appendChild(d);
      await new Promise((res) => setTimeout(res, 200));
      out.handler = window.__handler === 1;
      try { eval('window.__eval = 1'); } catch (e) { out.evalErr = e.name; }
      out.eval = window.__eval === 1;
      try { await fetch('https://example.org/recolha'); out.fetch = 'feito'; } catch (e) { out.fetch = 'bloqueado'; }
      const ext = document.createElement('script'); ext.src = 'https://example.org/x.js'; document.body.appendChild(ext);
      await new Promise((res) => setTimeout(res, 200));
      return out;
    });
    const viol = await p.evaluate(() => window.__csp);
    chk('script inline injetado não corre', r.inline === false && viol.some((v) => /script-src/.test(v)), [r, viol]);
    chk('handler inline (onerror/onload) injetado não corre', r.handler === false, r);
    chk('eval bloqueado', r.eval === false && r.evalErr === 'EvalError', r);
    chk('fetch para servidor não autorizado bloqueado pela CSP (nem chega a sair)', r.fetch === 'bloqueado' && viol.some((v) => /connect-src.*example\.org/.test(v)) && !ctx.__net.some((u) => /example\.org/.test(u)), [r, viol, ctx.__net]);
    chk('script de outro servidor bloqueado pela CSP (nem chega a sair)', viol.some((v) => /script-src.*example\.org/.test(v)) && !ctx.__net.some((u) => /example\.org/.test(u)) && (await p.evaluate(() => typeof window.__x === 'undefined')), [viol, ctx.__net]);
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'mapa da reciclagem';
  {
    const ctx = await newCtx(); const p = await newPage(ctx, data('light'));
    await go(p, 'reciclagem');
    chk('página da reciclagem: nenhum pedido externo', ctx.__ext.length === 0, ctx.__ext);
    await go(p, 'reciclagem-pontos'); await p.waitForTimeout(800);
    const lf = await p.evaluate(() => ({ v: typeof L !== 'undefined' && L.version, src: [...document.scripts].map((x) => x.src).filter((x) => /leaflet/.test(x)) }));
    chk('Leaflet local, versão 1.9.4, servido pela app', lf.v === '1.9.4' && lf.src.length === 1 && lf.src[0].startsWith(ORIGIN + '/vendor/leaflet/leaflet.js'), lf);
    chk('mapa criado e mosaicos mostrados (CSP permite as imagens do OpenStreetMap)', await p.evaluate(() => { const t = [...document.querySelectorAll('#recycling-map img.leaflet-tile')]; return t.length > 0 && t.some((i) => i.complete && i.naturalWidth > 0); }));
    chk('ao abrir o mapa: só pedidos aos mosaicos do OpenStreetMap', ctx.__ext.length > 0 && ctx.__ext.every((u) => /^https:\/\/[abc]\.tile\.openstreetmap\.org\//.test(u)), ctx.__ext);
    chk('Nominatim NÃO é contactado antes de uma ação explícita', !ctx.__ext.some((u) => /nominatim/.test(u)));
    await p.click('#btn-show-points');
    await p.waitForFunction(() => document.querySelectorAll('.ds-rc-marker').length > 0, null, { timeout: 20000 }).catch(() => {});
    chk('"Mostrar pontos no mapa": moradas pedidas ao Nominatim (CSP permite) e marcadores no mapa', ctx.__ext.some((u) => /^https:\/\/nominatim\.openstreetmap\.org\/search/.test(u)) && (await p.$$('.ds-rc-marker')).length > 0, ctx.__ext.filter((u) => /nominatim/.test(u)).length);
    chk('nenhuma violação da CSP no mapa', (await p.evaluate(() => window.__csp)).length === 0, await p.evaluate(() => window.__csp));
    chk('nenhum pedido a outros servidores além dos dois previstos', ctx.__ext.every((u) => /^https:\/\/([abc]\.tile|nominatim)\.openstreetmap\.org\//.test(u)), ctx.__ext);
    chk('sem erros na consola', p.__console.length === 0, p.__console);
    await ctx.close();
  }
  {
    // sem internet nenhuma (nem mosaicos): a lista continua utilizável
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT' });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort('internetdisconnected'));
    const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(BASE + '#home'); await p.evaluate((d) => { localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, data('light')); await p.reload(); await p.waitForTimeout(300);
    await go(p, 'reciclagem-pontos'); await p.waitForTimeout(800);
    chk('sem internet: Leaflet carrega na mesma (local) e a lista de pontos aparece', await p.evaluate(() => typeof L !== 'undefined') && (await p.$$('.ds-rc-point')).length > 0);
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'botão Voltar dos ecrãs antigos';
  {
    // Com o Tailwind carregado, a regra button:active anulava o centramento (-translate-y-1/2) e o clique perdia-se.
    const ctx = await newCtx({ viewport: { width: 1280, height: 800 } }); const p = await newPage(ctx, data('light'));
    await toV2(p);
    const ok = [];
    for (const [from, to] of [['medicacao-detalhes?id=m1', 'medicacao-editar?id=m1'], ['medicacao', 'medicacao-adicionar'], ['medicacao', 'checklist-viagem']]) {
      await go(p, from); await go(p, to);
      const b = await p.locator('#app .back-btn').first().boundingBox();
      await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await p.waitForTimeout(300);
      ok.push((await p.evaluate(() => location.hash)) === '#' + from);
    }
    chk('clique do rato no centro do botão Voltar volta ao ecrã anterior (Editar, Adicionar, Checklist)', ok.every(Boolean), ok);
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
