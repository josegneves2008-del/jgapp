// Relatório de Medicação (Sprint 4, fase 4): campos acrescentados a DMInsights.reportData. Dados fictícios.
process.env.TZ = 'Europe/Lisbon';
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const V2 = require('../js/v2-core.js');
globalThis.DailyMedV2 = V2;
const I = require('../js/insights.js');

const CTX = { now: '2026-11-06T10:00:00.000Z', today: '2026-11-06', timeZone: 'Europe/Lisbon' };
let n = 0;
function must(st, op) { const o = V2.applyOperation(st, Object.assign({ operationId: 'rp' + (++n) }, op), CTX); expect(o.result.status, JSON.stringify(o.result)).toBe('applied'); return o.state; }

describe('relatório: campos do Sprint 4', () => {
  it('fabricante, categoria, indicação, horários com datas e quantidade por toma (só o que existe)', () => {
    let st = V2.emptyState();
    st = must(st, { type: 'medication_upsert', medication: { id: 'a', name: 'DEMO A', isActive: true } });
    st = must(st, { type: 'stock_config', medicationId: 'a', unit: 'ml', amountPerDose: 2.5, initialQuantity: 100 });
    const meds = [{ id: 'a', name: 'DEMO A', manufacturer: 'Lab. Fictício', category: 'Tosse', indication: 'Indicação fictícia', isActive: true },
      { id: 'b', name: 'DEMO B', manufacturer: ' ', category: '---', indication: '---', isActive: true }];
    const rems = [
      { id: 'r1', medicationId: 'a', times: ['20:00', '08:00'], startDate: '2026-01-01', endDate: null, isActive: true },
      { id: 'r2', medicationId: 'a', times: ['13:00'], startDate: '2026-11-01', endDate: '2026-12-31', isActive: true },
      { id: 'r3', medicationId: 'a', times: ['22:00'], startDate: '2026-01-01', isActive: false },
    ];
    const r = I.reportData(meds, rems, st, new Date(CTX.now));
    const a = r.rows.find((x) => x.id === 'a'), b = r.rows.find((x) => x.id === 'b');
    expect(a).toMatchObject({ manufacturer: 'Lab. Fictício', category: 'Tosse', indication: 'Indicação fictícia', amountPerDose: 2.5, times: ['08:00', '13:00', '20:00'] });
    expect(a.schedules).toEqual([{ times: ['08:00', '20:00'], startDate: '2026-01-01', endDate: null }, { times: ['13:00'], startDate: '2026-11-01', endDate: '2026-12-31' }]);
    expect(b).toMatchObject({ manufacturer: null, category: null, indication: null, amountPerDose: null, schedules: [], stock: null });
  });
  it('v1: sem quantidade por toma (não existe nos dados v1); a quantidade guardada continua igual', () => {
    const r = I.reportData([{ id: 'a', name: 'X', quantity: 30, isActive: true }], [], null);
    expect(r.rows[0].amountPerDose).toBeNull();
    expect(r.rows[0].stock).toEqual({ quantity: 30, unit: 'unidades', toConfirm: false });
  });
  it('não altera os objetos recebidos', () => {
    const meds = [{ id: 'a', name: 'X', isActive: true }]; const rems = [{ id: 'r', medicationId: 'a', times: ['20:00', '08:00'], isActive: true }];
    const before = JSON.stringify([meds, rems]);
    I.reportData(meds, rems, null);
    expect(JSON.stringify([meds, rems])).toBe(before);
  });
});
