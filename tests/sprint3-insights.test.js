// Lógica pura do painel do dia, calendário e relatório (js/insights.js). Dados fictícios.
process.env.TZ = 'Europe/Lisbon';
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const V2 = require('../js/v2-core.js');
globalThis.DailyMedV2 = V2; // reportData usa DailyMedV2 se existir (como no browser)
const I = require('../js/insights.js');

const CTX = { now: '2026-11-06T10:00:00.000Z', today: '2026-11-06', timeZone: 'Europe/Lisbon' };
let n = 0;
function must(st, op, ctx = CTX) { const o = V2.applyOperation(st, Object.assign({ operationId: 'op' + (++n) }, op), ctx); expect(o.result.status, JSON.stringify(o.result)).toBe('applied'); return o.state; }
function base() {
  let st = V2.emptyState();
  st = must(st, { type: 'medication_upsert', medication: { id: 'a', name: 'DEMO A', dosage: '1 mg', isActive: true } });
  st = must(st, { type: 'medication_upsert', medication: { id: 'b', name: 'DEMO B', dosage: '2 mg', isActive: true } });
  st = must(st, { type: 'reminder_upsert', reminder: { id: 'ra', medicationId: 'a', times: ['08:00', '20:00'], isActive: true } });
  st = must(st, { type: 'reminder_upsert', reminder: { id: 'rb', medicationId: 'b', times: ['01:30', '12:00'], isActive: true } });
  return st;
}

describe('painel do dia', () => {
  it('conta por estado; horários inexistentes (mudança de hora) não entram no total', () => {
    let st = base();
    const ctx = { now: '2026-03-29T13:00:00.000Z', today: '2026-03-29' };
    st = must(st, { type: 'record_dose', reminderId: 'ra', date: '2026-03-29', time: '08:00', status: 'taken' }, ctx);
    const slots = V2.slotsForDay(st, '2026-03-29', Date.parse('2026-03-29T13:00:00.000Z'));
    const c = I.daySummary(slots);
    expect(c.nonexistent).toBe(1); // 01:30 não existe nesse dia
    expect(c.total).toBe(3);
    expect(c.taken).toBe(1);
    expect(c.due).toBe(1); // 12:00 já passou e não tem registo
    expect(c.upcoming).toBe(1); // 20:00 ainda não chegou: prevista, não "em falta"
    expect(c.registered).toBe(1);
  });

  it('tomas futuras nunca contam como por registar', () => {
    const st = base();
    const slots = V2.slotsForDay(st, '2026-11-06', Date.parse('2026-11-06T00:10:00.000Z'));
    const c = I.daySummary(slots);
    expect(c.due).toBe(0);
    expect(c.upcoming).toBe(4);
  });

  it('próxima toma: o primeiro horário futuro sem registo; adiamento conta pela hora do adiamento', () => {
    let st = base();
    const now = Date.parse('2026-11-06T09:00:00.000Z');
    let next = I.nextDose(V2.slotsForDay(st, '2026-11-06', now), now);
    expect(next.slot.time).toBe('12:00');
    st = must(st, { type: 'snooze', slotKey: 'ra|2026-11-06|08:00', minutes: 15 }, { now: '2026-11-06T09:00:00.000Z', today: '2026-11-06' });
    next = I.nextDose(V2.slotsForDay(st, '2026-11-06', now), now);
    expect(next.slot.time).toBe('08:00');
    expect(next.slot.status).toBe('adiada');
    expect(I.nextDose([], now)).toBe(null);
  });
});

describe('calendário', () => {
  it('grelha de novembro de 2026: começa à segunda, semanas completas', () => {
    const w = I.monthGrid(2026, 11);
    expect(w[0][0]).toEqual({ date: '2026-10-26', day: 26, inMonth: false });
    expect(w[0][6]).toEqual({ date: '2026-11-01', day: 1, inMonth: true });
    expect(w.every((r) => r.length === 7)).toBe(true);
    expect(w.flat().filter((c) => c.inMonth)).toHaveLength(30);
  });
  it('fevereiro de 2028 (bissexto) e mudança de ano', () => {
    expect(I.monthGrid(2028, 2).flat().filter((c) => c.inMonth)).toHaveLength(29);
    const dec = I.monthGrid(2026, 12).flat();
    expect(dec[dec.length - 1].date.startsWith('2027-01')).toBe(true);
  });
  it('registos por dia: só os que existem; anulados e outro medicamento ficam de fora', () => {
    let st = base();
    st = must(st, { type: 'record_dose', reminderId: 'ra', date: '2026-11-05', time: '08:00', status: 'taken' });
    st = must(st, { type: 'record_dose', reminderId: 'ra', date: '2026-11-05', time: '20:00', status: 'not_taken', reason: 'esqueci' });
    const o = V2.applyOperation(st, { operationId: 'x1', type: 'record_dose', reminderId: 'rb', date: '2026-11-04', time: '12:00', status: 'taken' }, CTX);
    st = must(o.state, { type: 'void_record', doseRecordId: o.result.doseRecordId });
    const by = I.recordsByDate(st);
    expect(Object.keys(by)).toEqual(['2026-11-05']);
    expect(by['2026-11-05'].map((r) => r.scheduledTime)).toEqual(['08:00', '20:00']);
    expect(I.recordsByDate(st, { medicationId: 'b' })).toEqual({});
    expect(I.countRecords(by['2026-11-05'])).toEqual({ taken: 1, notTaken: 1, legacy: 0, total: 2 });
  });
  it('registos importados usam a data antiga e contam à parte', () => {
    const built = V2.buildV2FromV1({ medications: '[]', reminders: '[]', history: JSON.stringify([{ medicationName: 'DEMO', dateTime: '03/11/2026, 08:05:00' }]) }, { validateImage: () => ({ ok: true }) });
    const by = I.recordsByDate(built.state);
    expect(Object.keys(by)).toEqual(['2026-11-03']);
    expect(I.countRecords(by['2026-11-03']).legacy).toBe(1);
  });
  it('resumo semanal: segunda a domingo, só registos existentes, sem percentagens', () => {
    let st = base();
    st = must(st, { type: 'record_dose', reminderId: 'ra', date: '2026-11-02', time: '08:00', status: 'taken' });
    st = must(st, { type: 'record_dose', reminderId: 'ra', date: '2026-11-05', time: '08:00', status: 'not_taken' });
    const w = I.weekSummary(I.recordsByDate(st), '2026-11-06');
    expect(w).toMatchObject({ from: '2026-11-02', to: '2026-11-08', total: 2, taken: 1, notTaken: 1, daysWithRecords: 2 });
    expect(Object.keys(w)).not.toContain('percent');
    expect(I.weekSummary({}, '2026-11-06').total).toBe(0);
  });
});

describe('relatório de medicação', () => {
  it('reúne só o que o utilizador escreveu; horários, stock e validade quando existem', () => {
    let st = base();
    st = must(st, { type: 'stock_config', medicationId: 'a', unit: 'comprimido', amountPerDose: 1, initialQuantity: 12 });
    const meds = [
      { id: 'a', name: 'DEMO A', dosage: '1 mg', substance: 'Subst. A', posology: '1 de manhã', isActive: true, expiryDate: '2027-01-31' },
      { id: 'b', name: 'DEMO B', dosage: '2 mg', posology: '---', isActive: false },
    ];
    const rems = [{ id: 'ra', medicationId: 'a', times: ['20:00', '08:00'], isActive: true }, { id: 'x', medicationId: 'b', times: ['09:00'], isActive: false }];
    const r = I.reportData(meds, rems, st, new Date('2026-11-06T10:00:00Z'));
    expect(r.generatedAt).toBe('2026-11-06T10:00:00.000Z');
    expect(r.activeCount).toBe(1);
    expect(r.rows[0]).toMatchObject({ id: 'a', substance: 'Subst. A', posology: '1 de manhã', times: ['08:00', '20:00'], active: true, expiryDate: '2027-01-31', stock: { quantity: 12, unit: 'comprimido', toConfirm: false } });
    expect(r.rows[1]).toMatchObject({ id: 'b', posology: null, times: [], active: false, stock: null, substance: null });
  });
  it('modo v1 (sem estado v2): usa a quantidade guardada', () => {
    const r = I.reportData([{ id: 'a', name: 'X', quantity: 30, isActive: true }], [], null);
    expect(r.rows[0].stock).toEqual({ quantity: 30, unit: 'unidades', toConfirm: false });
  });
});
