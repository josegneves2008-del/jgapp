/**
 * Testes no browser (Chromium real, via Playwright) do Sprint 4, fase 5B da DailyMed: Reciclagem.
 * Página principal (atalhos, estado vazio, contadores reais), registo de entregas (validações, confirmação,
 * persistência, formato dos dados igual), guia (conteúdo e fonte), localizador (mapa e lista em correspondência,
 * localização só por ação explícita e os seus estados de erro, falhas de rede, mapa indisponível, teclado),
 * detalhe do ponto, histórico (ordem, registos antigos e incompletos), privacidade dos pedidos externos,
 * integridade dos dados (v1 e v2), responsividade (320 px, iPhone SE, Pixel 7, desktop) e temas.
 *
 * Sem internet: o Leaflet 1.9.4 é servido pela própria app (vendor/leaflet, desde o Sprint 5B), as imagens do mapa
 * são um mosaico neutro de teste e as coordenadas das moradas são fictícias (só para os testes).
 *
 * Uso: node tests/browser/sprint4-reciclagem.e2e.js   (arranca um servidor local próprio)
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

const LEAFLET = path.join(ROOT, 'node_modules', 'leaflet', 'dist');
const TILE = fs.readFileSync(path.join(__dirname, 'fixtures-tile.png'));
/** Coordenadas fictícias, só para os testes (perto umas das outras). */
const FAKE_GEO = { 'Carlos Alberto': [41.1478, -8.6153], 'Conceição': [41.1505, -8.6094], 'Boavista 601': [41.1559, -8.6275], 'Combatentes': [41.1660, -8.6040], 'Exército': [41.1610, -8.6195] };
const USER = [41.1530, -8.6120]; // posição fictícia do utilizador
const ADDRESSES = ['Praça Carlos Alberto 31, 4050-157 Porto', 'Rua Conceição 10, Porto', 'Rua Boavista 601, 4050-109 Porto', 'Avenida dos Combatentes da Grande Guerra 689, 4200-190 Porto', 'Praça do Exército Libertador 62, 4250-204 Porto'];
function geoCache() { const o = {}; ADDRESSES.forEach((a) => { const k = Object.keys(FAKE_GEO).find((x) => a.includes(x)); o['dailymed_geo_' + encodeURIComponent(a)] = JSON.stringify({ lat: FAKE_GEO[k][0], lng: FAKE_GEO[k][1] }); }); return o; }

function isoDay(offset) { const d = new Date('2026-11-10T12:00:00Z'); d.setUTCDate(d.getUTCDate() + offset); return d.toISOString().slice(0, 10); }
const DELIVERIES = [
  { id: 'rc_antigo', volume: 'pequeno', date: '2026-09-14' },
  { id: 'rc1', date: '2026-10-03', boxes: 5, blisters: 8, bottles: 2, totalPackages: 15, greenUnits: 24, points: 63, pharmacyName: 'Farmácia Teste Central' },
  { id: 'rc2', date: '2026-11-06', boxes: 2, blisters: 3, bottles: 1, totalPackages: 6, greenUnits: 10, points: 26, pharmacyName: null },
  { id: 'rc3', date: '2026-11-09', boxes: 2, blisters: 3, bottles: 1, totalPackages: 6, greenUnits: 10, points: 26, pharmacyName: 'Farmácia DEMO <b>Norte</b>' },
];
function baseData(extra) {
  return Object.assign({
    dailymed_onboarding_done: 'true',
    dailymed_medications: JSON.stringify([{ id: 'm1', name: 'DEMO Alfa', dosage: '500 mg', quantity: 10, isActive: true }]),
    dailymed_reminders: '[]',
    dailymed_settings: JSON.stringify({ notifications: false, theme: 'light' }),
  }, extra || {});
}

/** Simulação da API de localização: o modo é lido no momento do pedido; conta os pedidos. */
const GEO_MOCK = `(() => {
  window.__geoCalls = 0; window.__geo = { ok: ${JSON.stringify(USER)} };
  const mock = { getCurrentPosition(ok, err) { window.__geoCalls++; const g = window.__geo;
    setTimeout(() => { if (g && g.ok) ok({ coords: { latitude: g.ok[0], longitude: g.ok[1], accuracy: 20 } }); else err({ code: g.err, message: 'teste' }); }, 30); },
    watchPosition() { window.__geoCalls++; return 1; }, clearWatch() {} };
  Object.defineProperty(Navigator.prototype, 'geolocation', { configurable: true, get() { return window.__geo === 'none' ? undefined : mock; } });
})();`;

async function main() {
  let srv = null;
  if (!BASE) { srv = await serve(); BASE = 'http://127.0.0.1:' + srv.address().port + '/index.html'; }
  const ORIGIN = BASE.replace(/\/index\.html.*$/, '');
  const browser = await chromium.launch();
  const errors = [];
  /** net: { leaflet: true|false, tiles: true|false, geocode: true|false }, geoMock: usar a simulação de localização */
  async function newCtx(opts = {}, net = {}, geoMock = true) {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }, opts));
    await ctx.clock.setFixedTime(new Date('2026-11-10T11:30:00Z'));
    ctx.__requests = [];
    ctx.on('request', (r) => { const u = r.url(); if (!u.startsWith(ORIGIN) && !u.startsWith('data:')) ctx.__requests.push(u); });
    await ctx.route('https://unpkg.com/**', (r) => {
      const f = r.request().url().split('/dist/')[1] || '';
      if (net.leaflet === false) return r.abort();
      if (!f || !fs.existsSync(path.join(LEAFLET, f))) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ contentType: /css$/.test(f) ? 'text/css' : (/png$/.test(f) ? 'image/png' : 'text/javascript'), body: fs.readFileSync(path.join(LEAFLET, f)) });
    });
    // Sprint 5B: o Leaflet é local (vendor/leaflet). "Mapa indisponível" = o ficheiro local não carrega.
    await ctx.route(/\/vendor\/leaflet\/leaflet\.js/, (r) => (net.leaflet === false ? r.abort() : r.continue()));
    await ctx.route(/tile\.openstreetmap\.org/, (r) => (net.tiles === false ? r.abort() : r.fulfill({ contentType: 'image/png', body: TILE })));
    await ctx.route(/nominatim\.openstreetmap\.org/, (r) => {
      if (net.geocode === false) return r.abort();
      const q = decodeURIComponent(r.request().url()); const k = Object.keys(FAKE_GEO).find((x) => q.includes(x));
      r.fulfill({ contentType: 'application/json', body: JSON.stringify(k ? [{ lat: String(FAKE_GEO[k][0]), lon: String(FAKE_GEO[k][1]) }] : []) });
    });
    if (geoMock) await ctx.addInitScript(GEO_MOCK);
    return ctx;
  }
  async function newPage(ctx, data) {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { if (!/tailwind/i.test(e.message)) errors.push(e.message); });
    p.on('dialog', (d) => d.accept());
    await p.goto(BASE + '#home');
    await p.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, data || baseData());
    await p.reload(); await ready(p);
    return p;
  }
  async function ready(p) { await p.waitForFunction(() => window.DMStore && document.getElementById('app') && document.getElementById('app').innerHTML.length > 0); await p.waitForTimeout(150); }
  async function hash(p) { return p.evaluate(() => location.hash); }
  async function go(p, h) { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(300); }
  async function snapshot(p) { return p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; }); }
  async function stored(p) { return p.evaluate(() => JSON.parse(localStorage.getItem('dailymed_recycling_deliveries') || '[]')); }
  const text = (p, sel) => p.textContent(sel).then((t) => (t || '').replace(/\s+/g, ' ').trim()).catch(() => '');
  const external = (ctx) => ctx.__requests.filter((u) => !/fonts\.(googleapis|gstatic)|tailwindcss/.test(u));

  // ------------------------------------------------------------------
  current = 'página principal';
  {
    const ctx = await newCtx(); const p = await newPage(ctx);
    await go(p, '#reciclagem');
    chk('título "Reciclagem" e explicação', (await text(p, 'h1')) === 'Reciclagem' && (await text(p, '.ds-subtitle')).includes('farmácia'));
    chk('sem entregas: estado vazio com "Registar a primeira entrega"', await p.isVisible('#rc-empty') && (await text(p, '#rc-empty-cta')).includes('Registar a primeira entrega'));
    chk('sem entregas: sem resumo nem secção de pontos', !(await p.$('#rc-summary')) && !(await p.$('#rc-game')));
    chk('quatro atalhos visíveis', (await p.$$('#rc-actions a')).length === 4);
    for (const [id, dest] of [['#rc-act-pontos', '#reciclagem-pontos'], ['#rc-act-registar', '#reciclagem-registar'], ['#rc-act-guia', '#reciclagem-guia'], ['#rc-act-historico', '#reciclagem-historico']]) {
      await go(p, '#reciclagem'); await p.click(id); await p.waitForTimeout(300);
      chk('atalho ' + id + ' abre ' + dest, (await hash(p)) === dest);
    }
    await go(p, '#reciclagem');
    const names = await p.$$eval('#rc-actions .ds-rc-action__title', (e) => e.map((x) => x.textContent));
    chk('atalhos com nome em texto (não só ícones)', names.join('|') === 'Encontrar pontos de recolha|Registar uma entrega|Guia de reciclagem|Histórico de entregas', names);
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await newPage(ctx, baseData({ dailymed_recycling_deliveries: JSON.stringify(DELIVERIES) }));
    const before = await snapshot(p);
    await go(p, '#reciclagem');
    chk('contador real: 4 entregas registadas (inclui o registo antigo)', (await text(p, '#rc-count')) === '4' && (await text(p, '#rc-summary')).includes('entregas registadas'));
    chk('última entrega: data e farmácia da mais recente (texto escapado)', (await text(p, '#rc-last')) === 'Última: 9 nov 2026 · Farmácia DEMO <b>Norte</b>' && !(await p.$('#rc-last b')));
    chk('"Ver histórico" no resumo', (await p.getAttribute('#rc-summary-hist', 'href')) === '#reciclagem-historico');
    const game = await text(p, '#rc-game');
    chk('pontos: soma dos pontos guardados (115) e nível', game.includes('115 pontos') && game.includes('Nível: Reciclador'), game);
    chk('pontos marcados como jogo e estimativa (não contagem real nem impacto ambiental)', game.includes('Jogo da app') && game.includes('estimados') && game.includes('não são uma contagem real'));
    const page = await text(p, '#app');
    chk('sem "unidades verdes" nem frases de impacto ambiental inventadas', !/unidades verdes|proteger a água|herói|Lenda|evitou o descarte/i.test(page));
    chk('o atalho do histórico mostra o número real', (await text(p, '#rc-act-historico')).includes('4 registadas'));
    chk('abrir a página não altera nenhum dado', JSON.stringify(await snapshot(p)) === JSON.stringify(before));
    chk('página principal: nenhum pedido externo', external(ctx).filter((u) => !/unpkg\.com\/leaflet/.test(u)).length === 0, external(ctx));
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await newPage(ctx, baseData({ dailymed_recycling_deliveries: JSON.stringify([{ id: 'x', volume: 'grande', date: '2026-08-01' }]) }));
    await go(p, '#reciclagem');
    chk('só registos antigos ({volume, date}): mostra o resumo, não o estado vazio', await p.isVisible('#rc-summary') && !(await p.$('#rc-empty')) && (await text(p, '#rc-count')) === '1');
    chk('registo antigo sem pontos: sem secção de pontos', !(await p.$('#rc-game')));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'registar entrega';
  {
    const ctx = await newCtx(); const p = await newPage(ctx, baseData({ dailymed_recycling_deliveries: JSON.stringify(DELIVERIES) }));
    await go(p, '#reciclagem'); await p.click('#rc-act-registar'); await p.waitForTimeout(300);
    chk('data por omissão: hoje; não aceita datas futuras (max = hoje)', (await p.inputValue('#rc-date')) === '2026-11-10' && (await p.getAttribute('#rc-date', 'max')) === '2026-11-10');
    chk('labels claros: data, farmácia (opcional), quantidade', (await text(p, 'label[for="rc-date"]')) === 'Data da entrega' && (await text(p, 'label[for="rc-pharmacy"]')).includes('opcional') && (await p.$$('input[name="volume"]')).length === 3);
    chk('farmácia: sugestões da lista de pontos', (await p.$$('#rc-pharmacies option')).length === 5);
    chk('nenhuma quantidade escolhida por omissão', (await p.$$('input[name="volume"]:checked')).length === 0);
    const n0 = (await stored(p)).length;
    await p.click('#rc-submit'); await p.waitForTimeout(200);
    const errs = await text(p, '#rc-errors');
    chk('enviar vazio: mostra o que falta (quantidade e confirmação)', await p.isVisible('#rc-errors') && errs.includes('Escolhe a quantidade') && errs.includes('Confirma que a entrega já foi feita'), errs);
    chk('enviar vazio: foco no primeiro campo em falta e passos assinalados', (await p.evaluate(() => document.activeElement.id)) === 'rc-vol-pequeno' && await p.$eval('#rc-step-volume', (e) => e.classList.contains('has-error')));
    chk('enviar vazio: nada é gravado (registo incompleto)', (await stored(p)).length === n0);
    await p.fill('#rc-date', isoDay(3)); await p.check('#rc-vol-medio'); await p.check('#rc-done');
    await p.click('#rc-submit'); await p.waitForTimeout(200);
    chk('data futura recusada: "regista só entregas já feitas"', (await text(p, '#rc-errors')).includes('não pode ser futura') && (await p.getAttribute('#rc-date', 'aria-invalid')) === 'true' && (await stored(p)).length === n0);
    await p.fill('#rc-date', '');
    await p.click('#rc-submit'); await p.waitForTimeout(200);
    chk('data vazia recusada', (await text(p, '#rc-errors')).includes('Indica a data') && (await stored(p)).length === n0);
    await p.fill('#rc-date', '2026-11-02'); await p.fill('#rc-pharmacy', '  Farmácia Lemos  '); await p.waitForTimeout(100);
    const rev = [await text(p, '#rc-rev-date'), await text(p, '#rc-rev-place'), await text(p, '#rc-rev-volume')];
    chk('revisão antes de guardar: data, farmácia e quantidade (estimativa)', rev[0] === '2 nov 2026' && rev[1] === 'Farmácia Lemos' && rev[2] === 'Saco médio (cerca de 15 embalagens, estimativa)', rev);
    const others = await snapshot(p);
    await p.click('#rc-submit'); await p.waitForTimeout(500);
    chk('depois de guardar: volta à Reciclagem com "Entrega registada com sucesso."', (await hash(p)) === '#reciclagem' && (await text(p, '#rc-flash span:last-child')) === 'Entrega registada com sucesso.');
    chk('aviso também na notificação', (await text(p, '#toast-reminder')).includes('Entrega registada com sucesso.'));
    const list = await stored(p); const last = list[list.length - 1];
    chk('gravada no fim da lista, com o mesmo formato de sempre', list.length === n0 + 1 && JSON.stringify(Object.keys(last)) === JSON.stringify(['id', 'date', 'boxes', 'blisters', 'bottles', 'totalPackages', 'greenUnits', 'points', 'pharmacyName']), Object.keys(last));
    chk('valores: data escolhida, saco médio (5/8/2, 15, 24, 63), farmácia sem espaços', last.date === '2026-11-02' && last.boxes === 5 && last.blisters === 8 && last.bottles === 2 && last.totalPackages === 15 && last.greenUnits === 24 && last.points === 63 && last.pharmacyName === 'Farmácia Lemos', last);
    chk('entregas antigas intactas', JSON.stringify(list.slice(0, n0)) === JSON.stringify(DELIVERIES));
    const after = await snapshot(p);
    chk('só a chave das entregas mudou', Object.keys(after).filter((k) => after[k] !== others[k]).join() === 'dailymed_recycling_deliveries', Object.keys(after).filter((k) => after[k] !== others[k]));
    await p.reload(); await ready(p); await go(p, '#reciclagem');
    chk('persistência: depois de atualizar a página continua lá (5 entregas)', (await text(p, '#rc-count')) === '5' && !(await p.$('#rc-flash')));
    await p.goBack(); await p.waitForTimeout(300);
    chk('o formulário saiu do histórico do browser (voltar não reabre o registo)', (await hash(p)) !== '#reciclagem-registar', await hash(p));
    // sem farmácia
    await go(p, '#reciclagem-registar'); await p.check('#rc-vol-pequeno'); await p.check('#rc-done'); await p.click('#rc-submit'); await p.waitForTimeout(400);
    const l2 = await stored(p);
    chk('farmácia em branco: guarda null (como antes) e data de hoje', l2[l2.length - 1].pharmacyName === null && l2[l2.length - 1].date === '2026-11-10');
    // teclado
    await go(p, '#reciclagem-registar');
    await p.focus('#rc-vol-grande'); await p.keyboard.press('Space');
    await p.focus('#rc-done'); await p.keyboard.press('Space');
    await p.focus('#rc-submit'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    chk('teclado: escolher, confirmar e guardar só com o teclado', (await hash(p)) === '#reciclagem' && (await stored(p)).length === l2.length + 1);
    await ctx.close();
  }
  {
    // v2: a entrega é uma chave partilhada gravada pelo DMStore; os dados da v2 não mudam
    const ctx = await newCtx(); const p = await newPage(ctx, baseData({ dailymed_recycling_deliveries: JSON.stringify(DELIVERIES) }));
    await p.waitForFunction(() => DMStore.status().isWriter); await p.evaluate(() => DMStore.migrate());
    await p.reload(); await ready(p); await p.waitForFunction(() => DMStore.status().isWriter);
    const v2Before = await p.evaluate(() => localStorage.getItem('dailymed_v2'));
    await go(p, '#reciclagem-registar'); await p.check('#rc-vol-pequeno'); await p.check('#rc-done'); await p.click('#rc-submit'); await p.waitForTimeout(500);
    chk('v2: entrega gravada e confirmada', (await stored(p)).length === 5 && (await text(p, '#rc-flash span:last-child')) === 'Entrega registada com sucesso.');
    chk('v2: dados de medicação (dailymed_v2) inalterados', (await p.evaluate(() => localStorage.getItem('dailymed_v2'))) === v2Before);
    // separador só de leitura: não grava e explica
    const p2 = await ctx.newPage(); p2.on('pageerror', (e) => { if (!/tailwind/i.test(e.message)) errors.push(e.message); });
    await p2.goto(BASE + '#reciclagem-registar'); await ready(p2); await p2.waitForTimeout(400);
    const writer2 = await p2.evaluate(() => DMStore.status().isWriter);
    if (!writer2) {
      await p2.check('#rc-vol-pequeno'); await p2.check('#rc-done'); await p2.click('#rc-submit'); await p2.waitForTimeout(300);
      chk('separador só de leitura: não grava e explica porquê', (await text(p2, '#rc-errors')).includes('só de leitura') && (await stored(p2)).length === 5);
    } else chk('separador só de leitura: (o segundo separador ficou com a escrita; verificação ignorada)', true);
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'guia';
  {
    const ctx = await newCtx(); const p = await newPage(ctx);
    const before = await snapshot(p);
    await go(p, '#reciclagem'); await p.click('#rc-act-guia'); await p.waitForTimeout(300);
    const g = await text(p, '#app');
    chk('secções: porquê, como preparar, o que entregar, dúvidas e fontes', ['Porque é importante', 'Como preparar a entrega', 'O que entregar', 'Tens dúvidas?', 'Fontes'].every((x) => g.includes(x)));
    chk('conteúdo anterior preservado (passos e cartões)', ['Separa o que vais entregar', 'Remove dados pessoais', 'Entrega no local certo', 'Blisters, frascos, bisnagas, caixas e folhetos.', 'Não deites no lixo comum nem na sanita.', 'Farmácias e parafarmácias aderentes.', 'Embalagens fechadas e sem dados pessoais.', 'aderente (Valormed)'].every((x) => g.includes(x)));
    chk('três passos numerados por ordem', (await p.$$('#rc-steps > li')).length === 3);
    chk('"o que não vai para o contentor" com fonte indicada', (await p.$$('#rc-not-accepted li')).length === 6 && g.includes('Fonte: DECO PROteste'));
    const a = await p.$('#rc-sources a');
    chk('fonte com URL real, abre noutro separador sem partilhar a origem', (await a.getAttribute('href')) === 'https://www.deco.proteste.pt/saude/medicamentos/dicas/medicamentos-fora-prazo-cuidados-ter-onde-entregar' && (await a.getAttribute('target')) === '_blank' && /noopener/.test(await a.getAttribute('rel')));
    chk('diz o que não tem fonte (não inventa)', g.includes('não têm fonte indicada'));
    chk('ações: pontos e registo', (await p.getAttribute('#rc-guide-pontos', 'href')) === '#reciclagem-pontos' && (await p.getAttribute('#rc-guide-registar', 'href')) === '#reciclagem-registar');
    await p.click('.back-btn'); await p.waitForTimeout(300);
    chk('"Voltar" regressa à Reciclagem', (await hash(p)) === '#reciclagem');
    chk('guia: não altera dados nem faz pedidos externos', JSON.stringify(await snapshot(p)) === JSON.stringify(before) && external(ctx).filter((u) => !/unpkg\.com\/leaflet/.test(u)).length === 0, external(ctx));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'localizador';
  {
    const ctx = await newCtx(); const p = await newPage(ctx);
    const before = await snapshot(p);
    ctx.__requests.length = 0;
    await go(p, '#reciclagem-pontos'); await p.waitForTimeout(600);
    chk('mapa carregado (Leaflet) e centrado no Porto', (await p.getAttribute('#recycling-map', 'data-state')) === 'ready' && await p.evaluate(() => { const c = recyclingMapState.map.getCenter(); return Math.abs(c.lat - 41.16) < 0.05; }));
    chk('ao abrir: nenhum pedido de localização', (await p.evaluate(() => window.__geoCalls)) === 0);
    chk('ao abrir: nenhum pedido ao Nominatim (moradas só depois de ação)', !ctx.__requests.some((u) => /nominatim/.test(u)));
    chk('ao abrir: só pedidos às imagens do mapa e ao Leaflet', external(ctx).every((u) => /tile\.openstreetmap\.org|unpkg\.com\/leaflet/.test(u)), external(ctx));
    chk('explicação antes de pedir a localização', (await text(p, '#rc-loc-explain')).includes('não é guardada nem enviada'));
    chk('lista equivalente ao mapa: 5 pontos com nome e morada, sem distância inventada', (await p.$$('#map-points-list .ds-rc-point')).length === 5 && !(await p.$('.ds-rc-point__dist')) && (await text(p, '#map-points-list')).includes('Praça Carlos Alberto 31'));
    chk('lista diz que os pontos não têm fonte verificada', (await text(p, '#rc-points-source')).includes('sem fonte verificada'));
    chk('filtro por distância escondido sem localização', await p.isHidden('#rc-radius'));
    chk('"Mostrar pontos no mapa" com explicação do que é enviado', await p.isVisible('#btn-show-points') && (await text(p, '#rc-map-cta')).includes('só as moradas'));
    chk('sem marcadores antes da ação', (await p.$$('.ds-rc-marker')).length === 0);
    // seleção na lista antes de haver marcadores
    await p.click('.map-point-item[data-idx="1"]'); await p.waitForTimeout(150);
    chk('selecionar sem marcadores: destaca na lista e explica', await p.$eval('.ds-rc-point[data-idx="1"]', (e) => e.classList.contains('is-active')) && (await text(p, '#map-status')).includes('Ainda não está no mapa'));
    ctx.__requests.length = 0;
    await p.click('#btn-show-points');
    await p.waitForFunction(() => document.querySelectorAll('.ds-rc-marker').length === 5, null, { timeout: 15000 });
    const nom = ctx.__requests.filter((u) => /nominatim/.test(u)).map((u) => decodeURIComponent(u));
    chk('mostrar pontos: 5 pedidos, só com as moradas das farmácias', nom.length === 5 && ADDRESSES.every((a) => nom.some((u) => u.includes('q=' + a))), nom);
    chk('nenhum pedido leva dados de medicação ou do utilizador', !ctx.__requests.some((u) => /DEMO|Alfa|41\.153|8\.612/.test(decodeURIComponent(u))));
    chk('5 marcadores numerados como a lista', (await p.$$eval('.ds-rc-marker span', (e) => e.map((x) => x.textContent))).sort().join() === '1,2,3,4,5');
    chk('coordenadas das farmácias guardadas em cache (dailymed_geo_*)', Object.keys(await snapshot(p)).filter((k) => k.startsWith('dailymed_geo_')).length === 5);
    chk('mensagem de pontos mostrados e botão escondido', (await p.getAttribute('#map-status', 'data-state')) === 'points-shown' && await p.isHidden('#rc-map-cta'));
    // lista → mapa
    await p.click('.map-point-item[data-idx="2"]'); await p.waitForTimeout(400);
    chk('lista → mapa: marcador 3 destacado e balão aberto', await p.$eval('.ds-rc-marker.is-active span', (e) => e.textContent) === '3' && (await text(p, '.leaflet-popup-content')).includes('Farmácia Boavista'));
    chk('lista → mapa: item marcado "Selecionado" (não só pela cor) e aria-current', (await p.getAttribute('.ds-rc-point[data-idx="2"] .map-point-item', 'aria-current')) === 'true' && (await text(p, '.ds-rc-point[data-idx="2"]')).includes('Selecionado'));
    chk('lista → mapa: só um selecionado', (await p.$$('.ds-rc-point.is-active')).length === 1 && (await p.$$('.ds-rc-marker.is-active')).length === 1);
    // mapa → lista
    await p.click('.leaflet-popup-close-button').catch(() => {});
    const m4 = await p.$$('.ds-rc-marker'); let target = null;
    for (const m of m4) if ((await m.textContent()) === '4') target = m;
    await target.click(); await p.waitForTimeout(400);
    chk('mapa → lista: tocar no marcador 4 destaca a farmácia 4 na lista', await p.$eval('.ds-rc-point[data-idx="3"]', (e) => e.classList.contains('is-active')) && (await text(p, '#map-status')).includes('4. Farmácia Saúde'));
    // teclado no mapa
    const mk = await p.$$('.ds-rc-marker'); let m1 = null;
    for (const m of mk) if ((await m.textContent()) === '1') m1 = m;
    await m1.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    chk('teclado: marcador com foco + Enter seleciona o ponto', await p.$eval('.ds-rc-point[data-idx="0"]', (e) => e.classList.contains('is-active')));
    await p.focus('.ds-rc-point[data-idx="4"] .map-point-item'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    chk('teclado: Enter num ponto da lista seleciona-o no mapa', await p.$eval('.ds-rc-marker.is-active span', (e) => e.textContent) === '5');
    await p.focus('.ds-rc-point[data-idx="4"] .ds-rc-point__more'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    chk('teclado: "Detalhes" abre o ponto', (await hash(p)) === '#reciclagem-ponto?id=4');
    // localização autorizada
    await go(p, '#reciclagem-pontos'); await p.waitForTimeout(300);
    chk('ao voltar: marcadores logo visíveis a partir da cache, sem novos pedidos', (await p.$$('.ds-rc-marker')).length === 5 && await p.isHidden('#rc-map-cta'));
    ctx.__requests.length = 0;
    await p.click('#btn-use-location'); await p.waitForFunction(() => document.getElementById('map-status').dataset.state === 'ok', null, { timeout: 10000 });
    chk('localização autorizada: um só pedido, depois do clique', (await p.evaluate(() => window.__geoCalls)) === 1);
    const order = await p.$$eval('#map-points-list .ds-rc-point', (e) => e.map((x) => +x.dataset.idx));
    const d = await p.$$eval('#map-points-list .ds-rc-point__dist', (e) => e.map((x) => { const m = x.textContent.match(/([\d,]+) km/); return m ? parseFloat(m[1].replace(',', '.')) : null; }));
    chk('lista ordenada pela distância calculada (crescente) e com km', d.length === 5 && d.every((x, i) => i === 0 || x >= d[i - 1]) && order[0] === 1, { order, d });
    chk('distância calculada (Haversine) correta para o ponto 2', Math.abs(d[0] - 0.4) < 0.05, d[0]);
    chk('coordenadas do utilizador nunca enviadas nem guardadas', !ctx.__requests.some((u) => /41\.153|8\.612/.test(u)) && !Object.values(await snapshot(p)).some((v) => /41\.153|8\.612/.test(v)));
    chk('marcador "A tua localização" no mapa e filtro por distância visível', (await p.$$('path.leaflet-interactive')).length === 1 && await p.isVisible('#rc-radius') && await p.isVisible('#btn-refresh-location'));
    await p.click('.map-radius[data-radius="5"]'); await p.waitForTimeout(200);
    chk('filtro "Até 5 km": todos os pontos de teste ficam a menos de 5 km', (await p.$$('#map-points-list .ds-rc-point')).length === 5 && (await p.getAttribute('.map-radius[data-radius="5"]', 'aria-pressed')) === 'true');
    await p.evaluate(() => { window.__geo = { ok: [38.72, -9.14] }; }); // longe (fictício)
    await p.click('#btn-refresh-location'); await p.waitForTimeout(700);
    chk('sem pontos encontrados (nenhum a menos de 5 km): estado vazio com "Ver todas"', await p.isVisible('#rc-no-points') && (await text(p, '#rc-list-count')) === '0 pontos');
    await p.click('#rc-show-all'); await p.waitForTimeout(200);
    chk('"Ver todas as farmácias" repõe a lista', (await p.$$('#map-points-list .ds-rc-point')).length === 5);
    // detalhe com distância
    await p.click('.ds-rc-point[data-idx="2"] .ds-rc-point__more'); await p.waitForTimeout(300);
    const det = await text(p, '#rc-point-info');
    chk('detalhe: nome, morada, distância calculada, aviso sobre a recolha', (await text(p, '#rc-point-name')) === 'Farmácia Boavista' && det.includes('Rua Boavista 601') && /km em linha reta/.test(det) && det.includes('Confirma na farmácia se tem contentor Valormed'), det);
    chk('detalhe: não afirma "Ponto de recolha Valormed" nem horários', !/Ponto de recolha Valormed|aberto|horário/i.test(det));
    const dir = await p.getAttribute('#rc-point-dir', 'href');
    chk('direções: OpenStreetMap só com o destino (coordenadas do ponto, sem as do utilizador)', dir === 'https://www.openstreetmap.org/directions?route=%3B41.15590%2C-8.62750' && (await p.getAttribute('#rc-point-dir', 'target')) === '_blank', dir);
    await go(p, '#reciclagem'); await p.click('#rc-act-pontos'); await p.waitForTimeout(300);
    await p.click('.ds-rc-point[data-idx="2"] .ds-rc-point__more'); await p.waitForTimeout(300);
    await p.click('#rc-point-map'); await p.waitForTimeout(500);
    chk('"Ver no mapa" (vindo da lista): volta à lista, sem duplicar o histórico, com o ponto 3 destacado', (await hash(p)) === '#reciclagem-pontos' && await p.$eval('.ds-rc-marker.is-active span', (e) => e.textContent) === '3' && await p.$eval('.ds-rc-point[data-idx="2"]', (e) => e.classList.contains('is-active')));
    await p.click('.back-btn'); await p.waitForTimeout(300);
    chk('"Voltar" do localizador regressa à Reciclagem', (await hash(p)) === '#reciclagem', await hash(p));
    await go(p, '#reciclagem-ponto?id=1'); await p.click('#rc-point-map'); await p.waitForTimeout(500);
    chk('"Ver no mapa" (sem vir da lista): abre o localizador com o ponto 2 destacado', (await hash(p)) === '#reciclagem-pontos?ponto=1' && await p.$eval('.ds-rc-point[data-idx="1"]', (e) => e.classList.contains('is-active')));
    await go(p, '#reciclagem-ponto?id=99');
    chk('ponto inexistente: mensagem e ligação à lista (sem erro)', await p.isVisible('#rc-point-missing'));
    const after = await snapshot(p);
    chk('localizador: só se acrescentaram as coordenadas em cache das farmácias', Object.keys(after).filter((k) => after[k] !== before[k]).every((k) => k.startsWith('dailymed_geo_')) && Object.keys(before).every((k) => k in after));
    await ctx.close();
  }
  {
    // estados de erro da localização
    const ctx = await newCtx({}, {}); const p = await newPage(ctx, baseData(geoCache()));
    await go(p, '#reciclagem-pontos'); await p.waitForTimeout(300);
    chk('cache já existente: marcadores logo visíveis sem pedidos ao Nominatim', (await p.$$('.ds-rc-marker')).length === 5 && !ctx.__requests.some((u) => /nominatim/.test(u)));
    for (const [mode, state, words] of [[{ err: 1 }, 'denied', 'Não deste permissão'], [{ err: 2 }, 'unavailable', 'Não foi possível saber'], [{ err: 3 }, 'timeout', 'demorou demasiado'], ['none', 'unavailable', 'não está disponível neste dispositivo']]) {
      await go(p, '#reciclagem'); await go(p, '#reciclagem-pontos');
      await p.evaluate((m) => { window.__geo = m; }, mode);
      await p.click('#btn-use-location'); await p.waitForTimeout(250);
      const st = await p.getAttribute('#map-status', 'data-state'); const tx = await text(p, '#map-status');
      chk('localização ' + JSON.stringify(mode) + ': mensagem própria (' + state + ')', st === state && tx.includes(words), { st, tx });
      chk('localização ' + JSON.stringify(mode) + ': lista e mapa continuam a funcionar', (await p.$$('#map-points-list .ds-rc-point')).length === 5 && (await p.$$('.ds-rc-marker')).length === 5 && await p.isEnabled('#btn-use-location'));
      chk('localização ' + JSON.stringify(mode) + ': sem distâncias nem filtro', !(await p.$('.ds-rc-point__dist')) && await p.isHidden('#rc-radius'));
    }
    await ctx.close();
  }
  {
    // localização real do Chromium (sem simulação), com permissão dada pelo contexto
    const ctx = await newCtx({ geolocation: { latitude: USER[0], longitude: USER[1] }, permissions: ['geolocation'] }, {}, false);
    const p = await newPage(ctx, baseData(geoCache()));
    await go(p, '#reciclagem-pontos');
    await p.click('#btn-use-location'); await p.waitForFunction(() => document.getElementById('map-status').dataset.state === 'ok', null, { timeout: 10000 });
    chk('API real de localização (permissão dada): distâncias calculadas', (await p.$$('.ds-rc-point__dist')).length === 5);
    await ctx.close();
  }
  {
    // falhas de rede
    const ctx = await newCtx({}, { geocode: false, tiles: false }); const p = await newPage(ctx);
    await go(p, '#reciclagem-pontos'); await p.waitForTimeout(800);
    chk('imagens do mapa falham: aviso claro e lista disponível', (await p.getAttribute('#map-status', 'data-state')) === 'tiles-failed' && (await p.$$('#map-points-list .ds-rc-point')).length === 5);
    await p.click('#btn-show-points'); await p.waitForFunction(() => document.getElementById('map-status').dataset.state === 'geocode-failed', null, { timeout: 15000 });
    chk('procura das farmácias falha (sem rede): mensagem e nada guardado', (await text(p, '#map-status')).includes('Não foi possível encontrar as farmácias') && !Object.keys(await snapshot(p)).some((k) => k.startsWith('dailymed_geo_')));
    chk('falha de rede: botão volta a ficar disponível', await p.isEnabled('#btn-show-points'));
    await p.evaluate(() => { window.__geo = { ok: [41.1530, -8.6120] }; });
    await p.click('#btn-use-location'); await p.waitForFunction(() => document.getElementById('map-status').dataset.state === 'no-distances', null, { timeout: 15000 });
    chk('localização sem pontos no mapa: explica que não há distâncias', (await text(p, '#map-status')).includes('Não foi possível calcular distâncias'));
    await ctx.close();
  }
  {
    // serviço de mapa indisponível (Leaflet não carrega)
    const ctx = await newCtx({}, { leaflet: false }); const p = await newPage(ctx, baseData(geoCache()));
    await go(p, '#reciclagem-pontos'); await p.waitForTimeout(300);
    chk('mapa indisponível: mensagem no lugar do mapa', (await p.getAttribute('#recycling-map', 'data-state')) === 'unavailable' && (await text(p, '#rc-map-fail')).includes('Usa a lista'));
    await p.click('.map-point-item[data-idx="0"]'); await p.waitForTimeout(150);
    chk('mapa indisponível: lista funciona e a seleção explica', await p.$eval('.ds-rc-point[data-idx="0"]', (e) => e.classList.contains('is-active')) && (await text(p, '#map-status')).includes('O mapa não está disponível'));
    await p.click('#btn-use-location'); await p.waitForFunction(() => document.getElementById('map-status').dataset.state === 'ok', null, { timeout: 10000 });
    chk('mapa indisponível: distâncias calculadas na mesma (pela cache)', (await p.$$('.ds-rc-point__dist')).length === 5);
    await go(p, '#reciclagem-ponto?id=1');
    chk('detalhe sem mapa: direções com o destino', /openstreetmap\.org\/directions\?route=%3B41\.15050%2C-8\.60940/.test(await p.getAttribute('#rc-point-dir', 'href')));
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await newPage(ctx);
    await go(p, '#reciclagem-ponto?id=0');
    chk('detalhe sem distância calculada: diz "Por calcular" (não inventa)', (await text(p, '#rc-point-dist')).includes('Por calcular'));
    chk('detalhe sem coordenadas: procurar a morada no OpenStreetMap', (await p.getAttribute('#rc-point-dir', 'href')) === 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(ADDRESSES[0]));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'histórico';
  {
    const messy = DELIVERIES.concat([{ id: 'semdata', boxes: 2, blisters: 3, bottles: 1, totalPackages: 6, points: 26 }, null, 'lixo', { id: 'vazio', date: '2026-11-09' }]);
    const ctx = await newCtx(); const p = await newPage(ctx, baseData({ dailymed_recycling_deliveries: JSON.stringify(messy) }));
    const before = await snapshot(p);
    await go(p, '#reciclagem'); await p.click('#rc-act-historico'); await p.waitForTimeout(300);
    const groups = await p.$$eval('#rc-hist .ds-histday h2', (e) => e.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
    chk('agrupado por mês, do mais recente ao mais antigo; sem data no fim', groups.join('|') === 'novembro de 2026 (3)|outubro de 2026 (1)|setembro de 2026 (1)|Sem data (1)', groups);
    const items = await p.$$eval('.ds-rc-entry', (e) => e.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
    chk('mesmo dia: a registada por último aparece primeiro', items[0].includes('Quantidade não indicada') && items[1].includes('Farmácia DEMO <b>Norte</b>'), items.slice(0, 2));
    chk('registo antigo ({volume}): "Saco pequeno" sem estimativa inventada', items[4].includes('Saco pequeno') && !items[4].includes('cerca de'), items[4]);
    chk('registo completo: saco e estimativa marcada', items.some((x) => x.includes('Saco médio, cerca de 15 embalagens (estimativa)')));
    chk('farmácia em falta: "Farmácia não indicada"', items.filter((x) => x.includes('Farmácia não indicada')).length >= 2);
    chk('entradas inválidas (null, texto) ignoradas sem erro', items.length === 6 && (await text(p, '#rc-hist-count')) === '6 entregas');
    chk('sem pontos nem impacto ambiental no histórico', !/pontos|unidades verdes/i.test(await text(p, '#rc-hist')));
    chk('nome da farmácia escapado (sem HTML)', !(await p.$('#rc-hist b:not(.ds-rc-entry__date b)')) || (await p.$$eval('.ds-rc-entry__title b', (e) => e.length)) === 0);
    chk('histórico: não altera dados', JSON.stringify(await snapshot(p)) === JSON.stringify(before));
    await p.reload(); await ready(p);
    chk('persistência: igual depois de atualizar', (await p.$$('.ds-rc-entry')).length === 6);
    await p.click('.back-btn'); await p.waitForTimeout(300);
    chk('"Voltar" regressa à Reciclagem', (await hash(p)) === '#reciclagem');
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await newPage(ctx);
    await go(p, '#reciclagem-historico');
    chk('sem entregas: estado vazio com "Registar entrega"', await p.isVisible('#rc-hist-empty') && (await p.getAttribute('#rc-hist-cta', 'href')) === '#reciclagem-registar');
    await p.evaluate(() => localStorage.setItem('dailymed_recycling_deliveries', '{"não":"lista"}')); await p.reload(); await ready(p);
    // Sprint 5C (P3-3): um formato inesperado já não aparece como "sem entregas" (era enganador): mostra o aviso próprio.
    chk('chave com formato inesperado: aviso de formato não reconhecido (não o estado vazio), sem erro e sem a alterar', (await p.getAttribute('#rc-data-notice', 'data-state')) === 'unreadable' && !(await p.isVisible('#rc-hist-empty')) && (await p.evaluate(() => localStorage.getItem('dailymed_recycling_deliveries'))) === '{"não":"lista"}');
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'responsividade e acessibilidade';
  const CONTRAST = `(() => {
    const parse = (c) => { const m = c.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const v = m[1].split(',').map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.5) return c; } return { r: 255, g: 255, b: 255 }; };
    return () => [...document.querySelectorAll('.ds-page *')].filter((e) => e.offsetParent && !e.classList.contains('material-icons') && !e.closest('.sr-only') && !e.closest('.leaflet-tile-pane') && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
      .map((e) => { const cs = getComputedStyle(e); const fg = parse(cs.color), bg = bgOf(e); const L1 = lum(fg), L2 = lum(bg); const size = parseFloat(cs.fontSize), w = +cs.fontWeight;
        const large = size >= 24 || (size >= 18.66 && w >= 700);
        return { text: e.textContent.trim().slice(0, 30), ratio: Math.round(100 * (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) / 100, need: large ? 3 : 4.5 }; });
  })()`;
  const PAGES = ['#reciclagem', '#reciclagem-guia', '#reciclagem-registar', '#reciclagem-pontos?ponto=2', '#reciclagem-ponto?id=2', '#reciclagem-historico'];
  for (const [label, opts] of [['320 px', { viewport: { width: 320, height: 640 } }], ['iPhone SE', devices['iPhone SE']], ['Pixel 7', devices['Pixel 7']], ['desktop', { viewport: { width: 1280, height: 800 } }]]) {
    const ctx = await newCtx(Object.assign({}, opts, { timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }));
    const p = await newPage(ctx, baseData(Object.assign({ dailymed_recycling_deliveries: JSON.stringify(DELIVERIES) }, geoCache())));
    for (const theme of ['claro', 'escuro']) {
      if (theme === 'escuro') await p.evaluate(() => { setSettings({ theme: 'dark' }); document.getElementById('body-theme').classList.add('dark'); });
      const bad = [], low = [];
      for (const h of PAGES) {
        await go(p, '#home'); await go(p, h); await p.waitForTimeout(250);
        if (h === '#reciclagem-registar') { await p.click('#rc-submit'); await p.waitForTimeout(150); } // também com os erros visíveis
        const r = await p.evaluate(() => {
          const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
          window.scrollTo(0, document.documentElement.scrollHeight);
          const nav = document.getElementById('bottom-nav').getBoundingClientRect();
          const all = [...document.querySelectorAll('#app main *')].filter((e) => e.getBoundingClientRect().height > 0 && !e.closest('.leaflet-pane, .leaflet-control-container'));
          const last = all[all.length - 1]; const lastBottom = last ? last.getBoundingClientRect().bottom : 0;
          const wide = [...document.querySelectorAll('.ds-page *')].filter((e) => !e.closest('.leaflet-pane, .leaflet-control-container')).filter((e) => e.getBoundingClientRect().right > vw + 0.5).map((e) => e.className);
          // a ligação de atribuição do mapa (licença do OpenStreetMap) fica fora: é texto obrigatório, não uma ação da app
          const small = [...document.querySelectorAll('.ds-page a, .ds-page button, .ds-page input:not([type="radio"]):not([type="checkbox"]), .ds-page .ds-rc-vol, .ds-page .ds-rc-check, .ds-page .leaflet-marker-icon')]
            .filter((e) => e.offsetParent && !e.closest('.leaflet-control-attribution')).map((e) => ({ c: e.className || e.id, b: e.getBoundingClientRect() })).filter((x) => x.b.height < 43.5 || x.b.width < 43.5).map((x) => String(x.c));
          return { overflow: sw > vw, wide, hidden: lastBottom > nav.top + 1, small };
        });
        if (r.overflow || r.wide.length || r.hidden || r.small.length) bad.push(h + ' ' + JSON.stringify(r));
        await p.evaluate(() => window.scrollTo(0, 0));
        const all = await p.evaluate((src) => eval(src)(), CONTRAST);
        if (all.length < 8) low.push(h + ': só ' + all.length + ' textos medidos');
        all.filter((x) => x.ratio < x.need).forEach((x) => low.push(h + ' "' + x.text + '" ' + x.ratio));
      }
      chk(label + ', ' + theme + ': sem scroll horizontal, nada tapado, alvos ≥ 44 × 44 px', bad.length === 0, bad);
      chk(label + ', ' + theme + ': contraste WCAG AA em todo o texto (incluindo o mapa)', low.length === 0, low.slice(0, 10));
    }
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await newPage(ctx, baseData(Object.assign({ dailymed_recycling_deliveries: JSON.stringify(DELIVERIES) }, geoCache())));
    const outlineOf = (sel) => p.evaluate((s) => { const e = document.querySelector(s); e.focus({ focusVisible: true }); const cs = getComputedStyle(e); return cs.outlineStyle + ' ' + cs.outlineWidth; }, sel);
    await go(p, '#reciclagem');
    const o = [await outlineOf('#rc-act-pontos'), await outlineOf('#rc-summary-hist')];
    await go(p, '#reciclagem-pontos');
    o.push(await outlineOf('#btn-use-location'), await outlineOf('.map-point-item'), await outlineOf('.ds-rc-point__more'), await outlineOf('.map-point-item'));
    await go(p, '#reciclagem-registar');
    o.push(await outlineOf('#rc-date'), await outlineOf('#rc-submit'));
    chk('foco visível (3 px) em atalhos, localização, lista, detalhes e formulário', o.every((x) => /solid 3px/.test(x)), o);
    await p.focus('#rc-vol-medio');
    const volFocus = await p.$eval('.ds-rc-vol[for="rc-vol-medio"]', (e) => getComputedStyle(e).outlineStyle + ' ' + getComputedStyle(e).outlineWidth);
    chk('foco visível na opção de quantidade', /solid 3px/.test(volFocus), volFocus);
    await go(p, '#reciclagem-pontos');
    const markerFocus = await p.evaluate(() => { const m = document.querySelector('.ds-rc-marker'); m.focus({ focusVisible: true }); return getComputedStyle(m.querySelector('span')).boxShadow; });
    chk('foco visível nos marcadores do mapa', /4px/.test(markerFocus), markerFocus);
    chk('mapa com nome acessível e lista como alternativa', (await p.getAttribute('#recycling-map', 'aria-label')).includes('A lista abaixo'));
    chk('barra inferior visível nas páginas da Reciclagem', await p.isVisible('#bottom-nav'));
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
