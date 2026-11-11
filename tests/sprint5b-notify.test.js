// Lógica pura da guarda das notificações (js/notify-guard.js). Sem browser. Sprint 5B, fase 2.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const G = require('../js/notify-guard.js');

const T0 = Date.parse('2026-11-10T08:00:00Z');
const MIN = 60 * 1000;
const base = { enabled: true, isNotifier: true, alreadyNotified: false, dueMs: T0 };

describe('decisão de avisar', () => {
  it('avisa à hora prevista e até 30 minutos depois (inclusive)', () => {
    expect(G.decide({ ...base, nowMs: T0 })).toBe('avisar');
    expect(G.decide({ ...base, nowMs: T0 + 10 * MIN })).toBe('avisar');
    expect(G.decide({ ...base, nowMs: T0 + 30 * MIN })).toBe('avisar');
  });
  it('P2-1: depois de 30 minutos não avisa (a toma continua na app, sem aviso tardio)', () => {
    expect(G.decide({ ...base, nowMs: T0 + 30 * MIN + 1 })).toBe('atrasado');
    expect(G.decide({ ...base, nowMs: T0 + 210 * MIN })).toBe('atrasado'); // 08:00 aberto às 11:30
  });
  it('antes da hora não avisa', () => {
    expect(G.decide({ ...base, nowMs: T0 - 1 })).toBe('cedo');
  });
  it('P1-2/P1-3: o mesmo horário não é avisado duas vezes', () => {
    expect(G.decide({ ...base, alreadyNotified: true, nowMs: T0 + MIN })).toBe('repetido');
  });
  it('separador só de leitura nunca avisa, mesmo dentro do limite', () => {
    expect(G.decide({ ...base, isNotifier: false, nowMs: T0 + MIN })).toBe('so_leitura');
  });
  it('avisos desligados nas Definições: nada', () => {
    expect(G.decide({ ...base, enabled: false, nowMs: T0 + MIN })).toBe('desligado');
  });
  it('hora inválida: nada', () => {
    expect(G.decide({ ...base, dueMs: NaN, nowMs: T0 })).toBe('invalido');
    expect(G.decide({ ...base, dueMs: undefined, nowMs: T0 })).toBe('invalido');
  });
  it('limite igual ao que o v2 já usava (30 minutos)', () => {
    expect(G.LATE_LIMIT_MS).toBe(30 * MIN);
  });
});

describe('chaves e memória da sessão', () => {
  it('uma chave por horário; v1 e v2 nunca colidem', () => {
    expect(G.v1Key('r1', '2026-11-10', '08:00')).toBe('v1|r1|2026-11-10|08:00');
    expect(G.v1Key('r1', '2026-11-10', '08:00')).not.toBe(G.v1Key('r1', '2026-11-10', '20:00'));
    expect(G.v1Key('r1', '2026-11-10', '08:00')).not.toBe(G.v1Key('r1', '2026-11-11', '08:00'));
    expect(G.v2Key('r1|2026-11-10|08:00')).toBe('v2|r1|2026-11-10|08:00');
  });
  it('um adiamento é um aviso próprio (uma vez por adiamento)', () => {
    const k = G.v2Key('r1|2026-11-10|08:00', '2026-11-10T08:20:00.000Z');
    expect(k).not.toBe(G.v2Key('r1|2026-11-10|08:00'));
    expect(k).toBe(G.v2Key('r1|2026-11-10|08:00', '2026-11-10T08:20:00.000Z'));
  });
  it('prune: guarda o recente, descarta o antigo, o futuro e o inválido', () => {
    const now = T0;
    const out = G.prune({ a: now - MIN, b: now - 27 * 60 * MIN, c: now + 10 * MIN, d: 'x', e: NaN }, now);
    expect(out).toEqual({ a: now - MIN });
    expect(G.prune(null, now)).toEqual({});
    expect(G.prune('lixo', now)).toEqual({});
  });
  it('só usa sessionStorage (chave de sessão, não persistente) e BroadcastChannel', () => {
    expect(G.SESSION_KEY).toBe('dailymed_notify_session');
    expect(G.CHANNEL_NAME).toBe('dailymed-notify');
  });
});
