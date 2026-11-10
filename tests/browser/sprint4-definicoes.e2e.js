/**
 * Testes no browser (Chromium real, via Playwright) do Sprint 4, fase 5C da DailyMed: Definições.
 * Tema (mudança, persistência, todas as páginas, teclado), notificações (estado real da permissão: por pedir,
 * concedida, recusada, sem suporte; pedido só depois de um clique; nenhum pedido automático ao abrir), exportação
 * (ficheiro, mensagem, falha), separador só de leitura, armazenamento recusado, Web Locks indisponíveis,
 * recuperação e migração interrompida, compatibilidade v1/v2, dados preservados, pedidos externos,
 * responsividade (320 px, iPhone SE, Pixel 7, desktop) e temas. Só dados fictícios.
 *
 * Uso: node tests/browser/sprint4-definicoes.e2e.js   (arranca um servidor local próprio)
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
function isoDay(offset) { const d = new Date('2026-11-10T12:00:00Z'); d.setUTCDate(d.getUTCDate() + offset); return d.toISOString().slice(0, 10); }
function v1Data(settings) {
  return {
    dailymed_onboarding_done: 'true',
    dailymed_medications: JSON.stringify([
      { id: 'm1', name: 'DEMO Alfa', dosage: '500 mg', quantity: 3, isActive: true, category: 'Febre', expiryDate: isoDay(10) }, // stock baixo e validade próxima: dispara a verificação de alertas
      { id: 'm2', name: 'DEMO Beta', dosage: '5 ml', quantity: 40, isActive: true },
    ]),
    dailymed_reminders: JSON.stringify([{ id: 'r1', medicationId: 'm1', times: ['08:00', '20:00'], time: '08:00', startDate: '2026-01-01', isActive: true }]),
    dailymed_medication_history: JSON.stringify([{ medicationName: 'DEMO Alfa', dosage: '500 mg', dateTime: '02/11/2026, 08:05:00' }]),
    dailymed_settings: JSON.stringify(Object.assign({ notifications: true, theme: 'light' }, settings || {})),
    dailymed_recycling_deliveries: JSON.stringify([{ id: 'rc1', volume: 'pequeno', date: '2026-10-01' }]),
  };
}
/** Simulação da API Notification: modo e resposta ao pedido vêm de sessionStorage; conta os pedidos de permissão. */
const NOTIF_MOCK = `(() => {
  const mode = sessionStorage.getItem('__nmode') || 'default', answer = sessionStorage.getItem('__nanswer') || 'granted';
  window.__permCalls = 0; window.__shown = [];
  if (mode === 'unsupported') { try { delete window.Notification; } catch (e) {} window.Notification = undefined; return; }
  let perm = mode;
  function N(title) { window.__shown.push(title); }
  Object.defineProperty(N, 'permission', { get: () => perm });
  N.requestPermission = function (cb) { window.__permCalls++; return new Promise((r) => setTimeout(() => { perm = answer; if (cb) cb(perm); r(perm); }, 20)); };
  window.Notification = N;
})();`;

async function main() {
  let srv = null;
  if (!BASE) { srv = await serve(); BASE = 'http://127.0.0.1:' + srv.address().port + '/index.html'; }
  const ORIGIN = BASE.replace(/\/index\.html.*$/, '');
  const browser = await chromium.launch();
  const errors = [];
  async function newCtx(opts = {}, init) {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT', acceptDownloads: true }, opts));
    await ctx.clock.setFixedTime(new Date('2026-11-10T11:30:00Z'));
    ctx.__requests = [];
    ctx.on('request', (r) => { const u = r.url(); if (!u.startsWith(ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:')) ctx.__requests.push(u); });
    await ctx.addInitScript(NOTIF_MOCK);
    if (init) await ctx.addInitScript(init);
    return ctx;
  }
  async function ready(p) { await p.waitForFunction(() => window.DMStore && document.getElementById('app') && document.getElementById('app').innerHTML.length > 0); await p.waitForTimeout(200); }
  async function newPage(ctx, data, notif) {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { if (!/tailwind/i.test(e.message)) errors.push(e.message); });
    p.on('dialog', (d) => d.accept());
    await p.goto(BASE + '#home');
    await p.evaluate(({ d, n }) => { localStorage.clear(); sessionStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); if (n) { sessionStorage.setItem('__nmode', n.mode); if (n.answer) sessionStorage.setItem('__nanswer', n.answer); } }, { d: data || v1Data(), n: notif || null });
    await p.reload(); await ready(p);
    return p;
  }
  async function waitWriter(p) { await p.waitForFunction(() => DMStore.status().isWriter, null, { timeout: 5000 }); }
  async function v2Page(ctx, notif) {
    const p = await newPage(ctx, v1Data(), notif);
    await waitWriter(p); await p.evaluate(() => DMStore.migrate()); await p.reload(); await ready(p); await waitWriter(p);
    return p;
  }
  async function hash(p) { return p.evaluate(() => location.hash); }
  async function go(p, h) { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(300); }
  async function snapshot(p) { return p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; }); }
  const settings = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('dailymed_settings')));
  const text = (p, sel) => p.textContent(sel).then((t) => (t || '').replace(/\s+/g, ' ').trim()).catch(() => '');
  const msg = (p, sel) => text(p, sel + ' span:last-child');
  const external = (ctx) => ctx.__requests.filter((u) => !/fonts\.(googleapis|gstatic)|tailwindcss|unpkg\.com\/leaflet/.test(u));

  // ------------------------------------------------------------------
  current = 'organização';
  {
    const ctx = await newCtx(); const p = await newPage(ctx);
    const before = await snapshot(p);
    await go(p, '#home'); await go(p, '#definicoes');
    chk('página redesenhada (design system)', await p.evaluate(() => document.body.classList.contains('ds-screen') && !!document.querySelector('.ds-set-page')));
    const heads = await p.$$eval('.ds-set-page h2.ds-h2', (e) => e.map((x) => x.textContent));
    chk('secções: Aparência, Notificações, Os meus dados, Consultar, Privacidade, Sobre', heads.join('|') === 'Aparência|Notificações e lembretes|Os meus dados|Consultar|Privacidade e segurança|Sobre a DailyMed', heads);
    chk('v1: dados em "Versão 1", pode gravar, ligação para atualizar', (await text(p, '#data-mode')) === 'Versão 1' && (await text(p, '#data-writer')) === 'Pode gravar' && await p.locator('#data-section #link-migrate').count() === 1);
    chk('v1: Relatório em "Consultar"; sem Calendário (só v2)', (await p.getAttribute('#link-report', 'href')) === '#relatorio' && await p.locator('#link-calendar').count() === 0);
    chk('onde estão os dados e risco de perda explicados', (await text(p, '#data-where')).includes('Neste browser') && (await text(p, '#data-risk')).includes('perdes o que não tiveres exportado'));
    const exp = await text(p, '#data-export-info');
    chk('exportação: o que leva, que cria um ficheiro, que é pessoal, que não se importa', exp.includes('medicamentos') && exp.includes('ficheiro (.json)') && exp.includes('dados pessoais de saúde') && exp.includes('não é possível importar') && exp.includes('não uma garantia de recuperação'));
    chk('sem botão de importar nem de apagar dados', !(await p.$$eval('.ds-set-page button, .ds-set-page a', (e) => e.some((x) => /importar|apagar|eliminar/i.test(x.textContent)))));
    const priv = await text(p, '#set-privacy');
    chk('privacidade: local, sem envio, localização a pedido, ficheiro à guarda, separadores', ['localmente', 'não envia os teus dados de saúde', 'localização só é pedida', 'à tua guarda', 'só um grava'].every((x) => priv.includes(x)), priv);
    chk('privacidade sem promessas absolutas nem certificações', !/100%|totalmente segur|certificad|RGPD|GDPR|encript/i.test(priv));
    chk('sobre: nome, versão da app (constante usada nas cópias) e aviso de que não substitui profissionais', (await text(p, '#set-version')) === 'Versão 2.0.0' && (await msg(p, '#set-disclaimer')).includes('Não substitui o médico, o farmacêutico nem o SNS 24'));
    chk('sem contactos inventados', !/@|mailto:|tel:|\+351/.test(await text(p, '#set-about')));
    chk('abrir as Definições não altera dados', JSON.stringify(await snapshot(p)) === JSON.stringify(before));
    chk('Definições: nenhum pedido externo além de letra e estilos', external(ctx).length === 0, external(ctx));
    await p.click('#link-report'); await p.waitForTimeout(300);
    chk('"Relatório de Medicação" abre o relatório', (await hash(p)) === '#relatorio');
    await go(p, '#definicoes'); await p.click('.back-btn'); await p.waitForTimeout(300);
    chk('"Voltar" regressa à página anterior', (await hash(p)) === '#relatorio' || (await hash(p)) === '#home', await hash(p));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'tema';
  {
    const ctx = await newCtx(); const p = await newPage(ctx, v1Data({ extraFicticio: 'manter' }));
    await go(p, '#definicoes');
    chk('tema atual marcado: Claro "Em uso" (texto, não só cor)', await p.isChecked('#setting-theme-light') && await p.isVisible('.ds-set-theme--light .ds-set-theme__on') && await p.isHidden('.ds-set-theme--dark .ds-set-theme__on'));
    await p.check('#setting-theme-dark'); await p.waitForTimeout(200);
    chk('escolher Escuro: muda logo (body.dark)', await p.evaluate(() => document.getElementById('body-theme').classList.contains('dark')));
    chk('confirmação real: "Tema escuro em uso." e "Tema guardado"', (await msg(p, '#set-theme-status')) === 'Tema escuro em uso.' && (await text(p, '#toast-reminder')).includes('Tema guardado'));
    const s1 = await settings(p);
    chk('grava só "theme" no formato de sempre (resto das preferências intacto)', s1.theme === 'dark' && s1.notifications === true && s1.extraFicticio === 'manter' && Object.keys(s1).length === 3, s1);
    chk('cartão Escuro mostra "Em uso"', await p.isVisible('.ds-set-theme--dark .ds-set-theme__on') && await p.isHidden('.ds-set-theme--light .ds-set-theme__on'));
    await p.reload(); await ready(p);
    chk('persistência: depois de atualizar continua escuro e marcado', await p.evaluate(() => document.getElementById('body-theme').classList.contains('dark')) && await p.isChecked('#setting-theme-dark'));
    const bg = [];
    for (const h of ['#home', '#medicacao-armario', '#lembretes', '#reciclagem', '#dicas', '#relatorio', '#medicacao-detalhes?id=m1']) { await go(p, h); bg.push(await p.evaluate(() => document.getElementById('body-theme').classList.contains('dark'))); }
    chk('todas as páginas (redesenhadas e antigas) seguem o tema', bg.every(Boolean), bg);
    await go(p, '#definicoes');
    await p.focus('#setting-theme-dark'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(200);
    chk('teclado: setas mudam o tema e gravam', await p.isChecked('#setting-theme-light') && (await settings(p)).theme === 'light' && !(await p.evaluate(() => document.getElementById('body-theme').classList.contains('dark'))));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'notificações';
  {
    // nenhum pedido automático: avisos ligados, permissão por pedir, stock baixo e lembretes (verificações correm ao abrir)
    const ctx = await newCtx(); const p = await newPage(ctx, v1Data(), { mode: 'default', answer: 'granted' });
    await p.waitForTimeout(600);
    for (const h of ['#home', '#lembretes', '#medicacao-armario', '#definicoes']) await go(p, h);
    chk('ao abrir e navegar: a permissão nunca é pedida sozinha', (await p.evaluate(() => window.__permCalls)) === 0);
    chk('estado real: "por autorizar" com "Pedir permissão"', (await p.getAttribute('#set-notif-perm', 'data-perm')) === 'default' && await p.isVisible('#set-notif-ask'));
    chk('interruptor com role="switch", ligado e com estado em texto', (await p.getAttribute('#setting-notifications', 'role')) === 'switch' && await p.isChecked('#setting-notifications') && (await text(p, '#set-notif-state')) === 'Ligados');
    chk('explica que só funciona com a app aberta (sem prometer segundo plano)', (await text(p, '#set-notif-how')).includes('Com a app fechada não recebes avisos') && !/segundo plano|sempre receber|mesmo fechada/i.test(await text(p, '.ds-set-page')));
    await p.click('#set-notif-ask'); await p.waitForTimeout(250);
    chk('"Pedir permissão": um pedido, só depois do clique', (await p.evaluate(() => window.__permCalls)) === 1);
    chk('permissão concedida: estado atualizado e mensagem certa', (await p.getAttribute('#set-notif-perm', 'data-perm')) === 'granted' && (await msg(p, '#set-notif-status')).includes('estão permitidas') && await p.locator('#set-notif-ask').count() === 0);
    const before = await settings(p);
    await p.click('label[for="setting-notifications"]'); await p.waitForTimeout(250);
    chk('desligar: grava notifications=false e diz "Avisos desligados"', (await settings(p)).notifications === false && (await msg(p, '#set-notif-status')).startsWith('Avisos desligados') && (await text(p, '#set-notif-state')) === 'Desligados');
    chk('desligar: só muda "notifications"', JSON.stringify(Object.assign({}, before, { notifications: false })) === JSON.stringify(await settings(p)));
    await p.click('label[for="setting-notifications"]'); await p.waitForTimeout(250);
    chk('voltar a ligar (permissão já dada): sem novo pedido, mensagem "permitidas"', (await p.evaluate(() => window.__permCalls)) === 1 && (await settings(p)).notifications === true && (await msg(p, '#set-notif-status')).includes('permitidas'));
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await newPage(ctx, v1Data({ notifications: false }), { mode: 'default', answer: 'denied' });
    await go(p, '#definicoes');
    chk('avisos desligados: "Pedir permissão" indisponível e explica porquê', await p.isDisabled('#set-notif-ask') && (await text(p, '#set-notif-ask-help')).includes('Liga primeiro'));
    await p.click('label[for="setting-notifications"]'); await p.waitForTimeout(300);
    chk('ligar com permissão por pedir: pede uma vez (clique explícito)', (await p.evaluate(() => window.__permCalls)) === 1);
    chk('recusada no pedido: não finge sucesso ("bloqueou") e mostra como mudar', (await msg(p, '#set-notif-status')).includes('bloqueou') && (await p.getAttribute('#set-notif-perm', 'data-perm')) === 'denied' && (await text(p, '#set-notif-perm')).includes('Permitir'));
    chk('avisos dentro da app continuam ligados (notifications=true)', (await settings(p)).notifications === true);
    await ctx.close();
  }
  for (const [mode, expect, words] of [['granted', 'granted', 'permitidas'], ['denied', 'denied', 'bloqueadas'], ['unsupported', 'unsupported', 'não mostra notificações']]) {
    const ctx = await newCtx(); const p = await newPage(ctx, v1Data({ notifications: false }), { mode });
    await go(p, '#definicoes');
    chk('permissão "' + mode + '": estado mostrado corretamente, sem botão de pedir', (await p.getAttribute('#set-notif-perm', 'data-perm')) === expect && (await text(p, '#set-notif-perm-title')).includes(words) && await p.locator('#set-notif-ask').count() === 0);
    await p.click('label[for="setting-notifications"]'); await p.waitForTimeout(250);
    const m = await msg(p, '#set-notif-status');
    chk('permissão "' + mode + '": ao ligar, a mensagem reflete o resultado real', mode === 'granted' ? m.includes('permitidas') : (m.includes('só dentro da app') && /warn/.test(await p.getAttribute('#set-notif-status', 'class'))), m);
    chk('permissão "' + mode + '": nenhum pedido de permissão', (await p.evaluate(() => window.__permCalls)) === 0);
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'exportação';
  {
    const ctx = await newCtx(); const p = await v2Page(ctx);
    await go(p, '#definicoes');
    const before = await snapshot(p);
    const dl = p.waitForEvent('download', { timeout: 5000 });
    await p.click('#btn-export');
    const d = await dl; await p.waitForTimeout(200);
    const file = JSON.parse(fs.readFileSync(await d.path(), 'utf8'));
    chk('exportação só por clique: ficheiro dailymed-copia-*.json com o formato de sempre', /^dailymed-copia-.*\.json$/.test(d.suggestedFilename()) && file.format === 'dailymed-export' && file.keys.dailymed_v2 === before.dailymed_v2);
    const m = await msg(p, '#set-export-status');
    chk('mensagem na página: cópia gerada, transferência iniciada, com o nome do ficheiro (sem prometer que ficou guardada)', m.includes('Cópia gerada e transferência iniciada') && m.includes(d.suggestedFilename()) && m.includes('Confirma no teu dispositivo'));
    chk('exportar não altera dados', JSON.stringify(await snapshot(p)) === JSON.stringify(before));
    chk('exportar: nenhum pedido externo', external(ctx).length === 0, external(ctx));
    await p.evaluate(() => { DMStore.downloadExport = () => Promise.reject(new Error('teste')); });
    await p.click('#btn-export'); await p.waitForTimeout(200);
    chk('falha na exportação: mensagem de erro, sem sucesso', (await msg(p, '#set-export-status')).includes('Não foi possível gerar a cópia') && /error/.test(await p.getAttribute('#set-export-status', 'class')) && await p.isEnabled('#btn-export'));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'só de leitura e erros de gravação';
  {
    const ctx = await newCtx(); const a = await v2Page(ctx);
    const b = await ctx.newPage(); b.on('pageerror', (e) => { if (!/tailwind/i.test(e.message)) errors.push(e.message); });
    await b.goto(BASE + '#definicoes'); await ready(b); await b.waitForTimeout(300);
    chk('separador só de leitura: aviso na página e "Só de leitura" nos dados', await b.isVisible('#set-readonly') && (await text(b, '#data-writer')) === 'Só de leitura');
    const before = await snapshot(a);
    await b.click('#setting-theme-dark'); await b.waitForTimeout(200);
    chk('tema num separador só de leitura: volta atrás e explica (não finge que gravou)', await b.isChecked('#setting-theme-light') && (await msg(b, '#set-theme-status')).includes('só de leitura') && !(await b.evaluate(() => document.getElementById('body-theme').classList.contains('dark'))));
    await b.click('label[for="setting-notifications"]'); await b.waitForTimeout(200);
    chk('avisos num separador só de leitura: volta atrás e explica', await b.isChecked('#setting-notifications') && (await msg(b, '#set-notif-status')).includes('só de leitura'));
    chk('nada foi gravado pelo separador só de leitura', JSON.stringify(await snapshot(a)) === JSON.stringify(before));
    const dl = b.waitForEvent('download', { timeout: 5000 }).catch(() => null);
    await b.click('#btn-export');
    chk('separador só de leitura: a exportação continua disponível', !!(await dl));
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await newPage(ctx);
    await go(p, '#definicoes');
    await p.evaluate(() => { DMStore.writeRaw = () => false; }); // armazenamento do browser recusa a gravação
    await p.click('#setting-theme-dark'); await p.waitForTimeout(200);
    chk('armazenamento indisponível: tema não muda e a mensagem diz porquê', await p.isChecked('#setting-theme-light') && (await msg(p, '#set-theme-status')).includes('armazenamento do browser recusou'));
    await ctx.close();
  }
  {
    // sem Web Locks: v1 grava como antes; v2 fica só de leitura (regras do v2-store, que não mudam)
    const noLocks = () => { try { Object.defineProperty(Navigator.prototype, 'locks', { get: () => undefined, configurable: true }); } catch (e) { /* */ } };
    const c0 = await newCtx(); const v = await v2Page(c0); const V2DATA = await snapshot(v); await c0.close();
    const c1 = await newCtx({}, noLocks); const p1 = await newPage(c1); await p1.waitForTimeout(300);
    await go(p1, '#definicoes'); await p1.check('#setting-theme-dark'); await p1.waitForTimeout(200);
    chk('sem Web Locks, v1: pode gravar como antes (tema guardado)', (await text(p1, '#data-writer')) === 'Pode gravar' && (await settings(p1)).theme === 'dark' && (await msg(p1, '#set-theme-status')) === 'Tema escuro em uso.');
    await c1.close();
    const ctx = await newCtx({}, noLocks); const p = await newPage(ctx, V2DATA); await p.waitForTimeout(300);
    await go(p, '#definicoes');
    chk('sem Web Locks, v2: "Só de leitura" e aviso na página', (await text(p, '#data-writer')) === 'Só de leitura' && await p.isVisible('#set-readonly'));
    await p.click('#setting-theme-dark'); await p.waitForTimeout(200);
    chk('sem Web Locks, v2: alterações recusadas com mensagem', await p.isChecked('#setting-theme-light') && (await msg(p, '#set-theme-status')).includes('só de leitura'));
    const dl = p.waitForEvent('download', { timeout: 5000 }).catch(() => null);
    await p.click('#btn-export');
    chk('sem Web Locks, v2: exportação disponível', !!(await dl));
    await ctx.close();
  }

  // ------------------------------------------------------------------
  current = 'v1, v2, recuperação';
  {
    const ctx = await newCtx(); const p = await newPage(ctx);
    await go(p, '#definicoes'); await p.check('#setting-theme-dark'); await p.waitForTimeout(200);
    chk('v1: nada migra sozinho (continua v1)', await p.evaluate(() => DMStore.mode() === 'v1' && !localStorage.getItem('dailymed_v2')));
    await ctx.close();
  }
  {
    const ctx = await newCtx(); const p = await v2Page(ctx);
    const v2Before = await p.evaluate(() => localStorage.getItem('dailymed_v2'));
    await go(p, '#definicoes');
    chk('v2: "Versão 2", Calendário e referência dos dados partilhados', (await text(p, '#data-mode')).startsWith('Versão 2') && await p.locator('#link-calendar').count() === 1 && await p.locator('#data-shared-ref').count() === 1 && await p.locator('#link-migrate').count() === 0);
    await p.check('#setting-theme-dark'); await p.waitForTimeout(150); await p.check('#setting-theme-light'); await p.waitForTimeout(150);
    await p.click('label[for="setting-notifications"]'); await p.waitForTimeout(150); await p.click('label[for="setting-notifications"]'); await p.waitForTimeout(150);
    chk('v2: mudar preferências não altera dailymed_v2', (await p.evaluate(() => localStorage.getItem('dailymed_v2'))) === v2Before);
    const V2DATA = await snapshot(p);
    await ctx.close();
    for (const [name, mutate, reason] of [
      ['marcador danificado', (d) => { d.dailymed_schema = '{isto não é json'; }, 'schema_corrupt_with_v2'],
      ['migração interrompida (dados de outra migração)', (d) => { d.dailymed_schema = JSON.stringify({ status: 'migrating', migrationId: 'mig_outra' }); }, 'migrating_with_foreign_v2'],
    ]) {
      const c2 = await newCtx(); const data = Object.assign({}, V2DATA); mutate(data);
      const q = await newPage(c2, data); await q.waitForTimeout(400);
      await go(q, '#definicoes');
      const st = await q.evaluate(() => DMStore.status());
      chk(name + ': estado de recuperação (' + reason + ')', st.loadedStatus === 'damaged' && st.notices.damaged === reason, st.notices);
      chk(name + ': "Em recuperação (só leitura)" e ligação "Recuperação dos dados"', (await text(q, '#data-mode')) === 'Em recuperação (só leitura)' && await q.locator('#link-recovery-settings').count() === 1 && await q.locator('#link-migrate').count() === 0);
      const snapBefore = await snapshot(q);
      await q.click('#setting-theme-dark'); await q.waitForTimeout(200);
      chk(name + ': preferências recusadas com mensagem, nada gravado', await q.isChecked('#setting-theme-light') && (await msg(q, '#set-theme-status')).startsWith('Não foi possível guardar') && JSON.stringify(await snapshot(q)) === JSON.stringify(snapBefore));
      const dl = q.waitForEvent('download', { timeout: 5000 }).catch(() => null);
      await q.click('#btn-export');
      chk(name + ': exportação disponível', !!(await dl));
      await c2.close();
    }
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
    for (const [mode, kind] of [['default', 'v1'], ['denied', 'v2']]) {
      const ctx = await newCtx(Object.assign({}, opts, { timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }));
      const p = kind === 'v2' ? await v2Page(ctx, { mode }) : await newPage(ctx, v1Data(), { mode });
      for (const theme of ['claro', 'escuro']) {
        if (theme === 'escuro') await p.evaluate(() => { setSettings({ theme: 'dark' }); document.getElementById('body-theme').classList.add('dark'); });
        await go(p, '#home'); await go(p, '#definicoes');
        await p.click('#setting-theme-' + (theme === 'escuro' ? 'dark' : 'light')).catch(() => {}); // com mensagem de estado visível
        await p.waitForTimeout(150);
        const r = await p.evaluate(() => {
          const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
          window.scrollTo(0, document.documentElement.scrollHeight);
          const nav = document.getElementById('bottom-nav'); const navTop = nav && nav.offsetParent ? nav.getBoundingClientRect().top : Infinity;
          const all = [...document.querySelectorAll('#app main *')].filter((e) => e.getBoundingClientRect().height > 0);
          const last = all[all.length - 1]; const lastBottom = last ? last.getBoundingClientRect().bottom : 0;
          const wide = [...document.querySelectorAll('.ds-page *')].filter((e) => e.getBoundingClientRect().right > vw + 0.5 && !e.classList.contains('ds-set-switch__input')).map((e) => e.className);
          const small = [...document.querySelectorAll('.ds-page a, .ds-page button, .ds-page .ds-set-theme, .ds-page .ds-set-switch')]
            .filter((e) => e.offsetParent).map((e) => ({ c: e.className || e.id, b: e.getBoundingClientRect() })).filter((x) => x.b.height < 43.5 || x.b.width < 43.5).map((x) => String(x.c));
          return { overflow: sw > vw, wide, hidden: lastBottom > navTop + 1, small };
        });
        chk(label + ' ' + kind + ', ' + theme + ': sem scroll horizontal, nada tapado, alvos ≥ 44 × 44 px', !r.overflow && !r.wide.length && !r.hidden && !r.small.length, r);
        await p.evaluate(() => window.scrollTo(0, 0));
        const all = await p.evaluate((src) => eval(src)(), CONTRAST);
        const low = all.filter((x) => x.ratio < x.need);
        chk(label + ' ' + kind + ', ' + theme + ': contraste WCAG AA em todo o texto (' + all.length + ' textos)', all.length > 30 && low.length === 0, low.slice(0, 8));
      }
      await ctx.close();
    }
  }
  {
    const ctx = await newCtx(); const p = await newPage(ctx, v1Data(), { mode: 'default' });
    await go(p, '#definicoes');
    const outline = (sel) => p.evaluate((s) => { const e = document.querySelector(s); e.focus({ focusVisible: true }); const cs = getComputedStyle(e); return cs.outlineStyle + ' ' + cs.outlineWidth; }, sel);
    const o = [await outline('.back-btn'), await outline('#set-notif-ask'), await outline('#btn-export'), await outline('#link-report'), await outline('#link-migrate')];
    chk('foco visível (3 px) em voltar, pedir permissão, exportar e ligações', o.every((x) => /solid 3px/.test(x)), o);
    await p.focus('#setting-theme-light');
    const tf = await p.$eval('.ds-set-theme--light', (e) => getComputedStyle(e).outlineStyle + ' ' + getComputedStyle(e).outlineWidth);
    await p.focus('#setting-notifications');
    const sf = await p.$eval('.ds-set-switch__track', (e) => getComputedStyle(e).outlineStyle + ' ' + getComputedStyle(e).outlineWidth);
    chk('foco visível nas opções de tema e no interruptor', /solid 3px/.test(tf) && /solid 3px/.test(sf), [tf, sf]);
    await p.keyboard.press('Space'); await p.waitForTimeout(250);
    chk('teclado: espaço no interruptor desliga os avisos', (await settings(p)).notifications === false);
    chk('labels: interruptor e opções de tema com nome acessível', await p.evaluate(() => { const sw = document.getElementById('setting-notifications'); return sw.labels.length === 1 && /Avisos de lembretes/.test(sw.labels[0].textContent) && document.getElementById('setting-theme-dark').labels[0].textContent.includes('Escuro'); }));
    chk('mensagens de estado anunciadas (role="status")', await p.evaluate(() => ['set-theme-status', 'set-notif-status', 'set-export-status'].every((id) => document.getElementById(id).getAttribute('role') === 'status')));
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
