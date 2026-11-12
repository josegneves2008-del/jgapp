#!/usr/bin/env node
/**
 * DailyMed — corre TODAS as suites de testes, mesmo que alguma falhe (Sprint 5B, fase 3: P3-2).
 *
 * Antes, `npm run test:all` encadeava as suites com "&&" e parava na primeira falha: as seguintes nem corriam.
 * Agora:
 *  - corre todas as suites, uma de cada vez, pela mesma ordem de sempre;
 *  - mostra o resultado de cada uma (aprovadas, falhadas, tempo) e o total de verificações;
 *  - indica as suites que falharam, com as verificações que falharam e o fim do registo quando a suite rebenta;
 *  - guarda o registo completo de cada suite em test-results/ (fica fora do git);
 *  - termina com código 1 se alguma suite falhar (ou se houver um ficheiro de suite que não esteja na lista).
 *
 * Uso:
 *   node scripts/run-all-tests.js            todas (unitários, browser e Etapa 1)   = npm run test:all
 *   node scripts/run-all-tests.js --browser  só as suites de browser em Node        = npm run test:browser
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'test-results');
const NODE = process.execPath;
const BROWSER = [
  'sprint2', 'sprint3', 'sprint4', 'sprint4-lembretes', 'sprint4-calendario', 'sprint4-relatorio', 'sprint4-dicas',
  'sprint4-reciclagem', 'sprint4-definicoes', 'sprint4-medicamentos', 'sprint5b-seguranca', 'sprint5b-notificacoes',
  'sprint5b-armazenamento', 'sprint5c-dados',
];
const suites = [];
const onlyBrowser = process.argv.includes('--browser');
if (!onlyBrowser) suites.push({ name: 'Vitest (unitários)', kind: 'vitest', cmd: NODE, args: [path.join(ROOT, 'node_modules', 'vitest', 'vitest.mjs'), 'run'] });
BROWSER.forEach((b) => suites.push({ name: 'Browser: ' + b, kind: 'browser', cmd: NODE, args: [path.join(ROOT, 'tests', 'browser', b + '.e2e.js')] }));
if (!onlyBrowser) suites.push({ name: 'Etapa 1 (Python)', kind: 'etapa1', cmd: NODE, args: [path.join(ROOT, 'tests', 'browser', 'run-etapa1.js')] });

// nenhuma suite de browser pode ficar esquecida fora da lista (cobertura)
const onDisk = fs.readdirSync(path.join(ROOT, 'tests', 'browser')).filter((f) => /\.e2e\.js$/.test(f)).map((f) => f.replace(/\.e2e\.js$/, ''));
const missing = onDisk.filter((f) => !BROWSER.includes(f));

/** Lê o resumo de cada tipo de suite. Devolve { passed, failed, failures: [linhas] } ou null se não houver resumo. */
function parse(kind, out) {
  if (kind === 'vitest') {
    const m = out.match(/Tests\s+(?:(\d+)\s+failed\s*\|\s*)?(\d+)\s+passed\s*\((\d+)\)/) || out.match(/Tests\s+(\d+)\s+failed\s*\((\d+)\)/);
    if (!m) return null;
    let failed, passed;
    if (m.length === 4) { failed = +(m[1] || 0); passed = +m[2]; } else { failed = +m[1]; passed = 0; }
    const failures = out.split('\n').filter((l) => /^\s*(FAIL|×|✗)\s/.test(l)).map((l) => l.trim()).slice(0, 20);
    return { passed, failed, failures };
  }
  if (kind === 'browser') {
    const m = out.match(/(\d+) de (\d+) verificações passaram\./);
    if (!m) return null;
    const passed = +m[1], total = +m[2];
    const i = out.indexOf('FALHAS:');
    const failures = i === -1 ? [] : out.slice(i + 7).split('\n').map((l) => l.trim()).filter((l) => l.startsWith('- ')).slice(0, 20);
    return { passed, failed: total - passed, failures };
  }
  if (kind === 'etapa1') {
    if (!/FALHAS \(\d+\):/.test(out)) return null;
    const lines = out.split('\n');
    const passed = lines.filter((l) => /^OK\s/.test(l)).length;
    const fails = lines.filter((l) => /^FAIL\s/.test(l)).map((l) => '- ' + l.replace(/^FAIL\s+/, ''));
    return { passed, failed: fails.length, failures: fails.slice(0, 20) };
  }
  return null;
}

fs.mkdirSync(OUT, { recursive: true });
const rows = [];
const t0 = Date.now();
for (const s of suites) {
  process.stdout.write('▶ ' + s.name + ' … ');
  const start = Date.now();
  const r = spawnSync(s.cmd, s.args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: process.env });
  const out = (r.stdout || '') + (r.stderr ? '\n' + r.stderr : '');
  const log = path.join(OUT, s.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() + '.log');
  fs.writeFileSync(log, out);
  const res = parse(s.kind, out);
  const secs = ((Date.now() - start) / 1000).toFixed(0);
  let status;
  if (r.error) status = 'ERRO ao arrancar: ' + r.error.message;
  else if (!res) status = 'ERRO: terminou sem resumo (código ' + r.status + ')';
  else if (res.failed > 0 || r.status !== 0) status = 'FALHOU';
  else status = 'OK';
  rows.push({ name: s.name, res, status, code: r.status, secs, log, tail: out.trim().split('\n').slice(-12) });
  console.log(status + (res ? ' (' + res.passed + ' aprovadas, ' + res.failed + ' falhadas)' : '') + ' — ' + secs + ' s');
}

const pad = (v, n) => String(v).padEnd(n);
const lpad = (v, n) => String(v).padStart(n);
console.log('\n' + pad('Suite', 34) + lpad('Aprovadas', 10) + lpad('Falhadas', 10) + '  Estado');
console.log('-'.repeat(70));
let P = 0, F = 0;
rows.forEach((r) => {
  P += r.res ? r.res.passed : 0; F += r.res ? r.res.failed : 0;
  console.log(pad(r.name, 34) + lpad(r.res ? r.res.passed : '—', 10) + lpad(r.res ? r.res.failed : '—', 10) + '  ' + (r.status === 'OK' ? 'OK' : r.status));
});
console.log('-'.repeat(70));
console.log(pad('TOTAL (' + rows.length + ' suites)', 34) + lpad(P, 10) + lpad(F, 10) + '  ' + Math.round((Date.now() - t0) / 1000) + ' s');

const bad = rows.filter((r) => r.status !== 'OK');
if (missing.length) console.log('\nSuites de browser que existem mas NÃO estão na lista (cobertura em falta): ' + missing.join(', '));
if (bad.length) {
  console.log('\nSuites com problemas:');
  bad.forEach((r) => {
    console.log('\n✖ ' + r.name + ' — ' + r.status + ' (registo completo: ' + path.relative(ROOT, r.log) + ')');
    if (r.res && r.res.failures.length) r.res.failures.forEach((f) => console.log('   ' + f));
    else r.tail.forEach((l) => console.log('   | ' + l));
  });
}
const ok = bad.length === 0 && missing.length === 0;
console.log('\n' + (ok ? 'Todas as suites passaram.' : 'Há falhas: código de saída 1.'));
process.exit(ok ? 0 : 1);
