// Sprint 5C, fase 5C-1: classificação de valores guardados e entregas de reciclagem (funções puras). Sem browser.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const C = require('../js/core.js');
const S = require('../js/storage-status.js');

describe('classifyStoredJson — o que está guardado numa chave', () => {
  it('nada guardado: null, undefined e texto vazio são "ausente" (como o getJson sempre tratou)', () => {
    for (const raw of [null, undefined, '']) expect(C.classifyStoredJson(raw, 'list').status).toBe('absent');
  });
  it('lista válida (incluindo vazia) é "ok" e devolve o valor', () => {
    expect(C.classifyStoredJson('[]', 'list')).toEqual({ status: 'ok', value: [] });
    expect(C.classifyStoredJson('[{"id":"a"}]', 'list')).toEqual({ status: 'ok', value: [{ id: 'a' }] });
  });
  it('JSON inválido é "ilegível" (corrupt), sem lançar erro', () => {
    for (const raw of ['[{', '{isto não é json', 'undefined', 'NaN', '[1,]', "{'a':1}"]) expect(C.classifyStoredJson(raw, 'list').status).toBe('corrupt');
  });
  it('JSON válido do tipo errado é "tipo errado" — nunca se confunde com lista vazia', () => {
    for (const raw of ['{"x":1}', '"texto"', '42', 'true', 'null']) expect(C.classifyStoredJson(raw, 'list')).toEqual({ status: 'wrong_type', value: null });
  });
  it('objetos (definições, lista de viagem): só um objeto simples é "ok"', () => {
    expect(C.classifyStoredJson('{"theme":"dark"}', 'object').status).toBe('ok');
    for (const raw of ['[]', '[1]', 'null', '"x"', '3']) expect(C.classifyStoredJson(raw, 'object').status).toBe('wrong_type');
    expect(C.classifyStoredJson('{', 'object').status).toBe('corrupt');
  });
  it('sem tipo esperado: qualquer JSON válido é "ok"', () => {
    expect(C.classifyStoredJson('"v2"').status).toBe('ok');
    expect(C.classifyStoredJson('{').status).toBe('corrupt');
  });
  it('valor que não é texto (nunca vem do localStorage) é tratado como ilegível', () => {
    expect(C.classifyStoredJson(42, 'list').status).toBe('corrupt');
  });
  it('não altera o texto recebido (função pura)', () => {
    const raw = '{"x":1}'; C.classifyStoredJson(raw, 'list'); expect(raw).toBe('{"x":1}');
  });
});

describe('recyclingEntries — entregas utilizáveis (P3-3)', () => {
  it('o valor guardado não é uma lista: listOk false, nada mostrado', () => {
    for (const v of [{ x: 1 }, 'texto', 42, null, undefined, true]) expect(C.recyclingEntries(v)).toEqual({ listOk: false, entries: [], ignored: 0 });
  });
  it('lista mista: só os objetos contam; os restantes são contados como ignorados', () => {
    const valid = { id: 'a', date: '2026-10-01', totalPackages: 3 };
    const legacy = { id: 'rc1', volume: 'pequeno', date: '2026-10-01' }; // registo antigo, incompleto mas válido
    const r = C.recyclingEntries([null, 5, 'x', [1], valid, legacy]);
    expect(r.listOk).toBe(true);
    expect(r.entries).toEqual([valid, legacy]);
    expect(r.ignored).toBe(4);
  });
  it('lista vazia e lista toda válida', () => {
    expect(C.recyclingEntries([])).toEqual({ listOk: true, entries: [], ignored: 0 });
    expect(C.recyclingEntries([{ a: 1 }]).ignored).toBe(0);
  });
  it('não altera a lista recebida', () => {
    const list = [null, { a: 1 }]; C.recyclingEntries(list); expect(list).toEqual([null, { a: 1 }]);
  });
});

describe('recyclingNumber — totais só com números válidos', () => {
  it('números finitos e não negativos contam', () => {
    expect(C.recyclingNumber(0)).toBe(0); expect(C.recyclingNumber(12)).toBe(12); expect(C.recyclingNumber(2.5)).toBe(2.5);
  });
  it('texto, NaN, infinito, negativos, null e objetos contam 0 (antes "5" fazia "05")', () => {
    for (const v of ['5', NaN, Infinity, -3, null, undefined, {}, [], true]) expect(C.recyclingNumber(v)).toBe(0);
  });
});

describe('mensagem de lista ilegível', () => {
  it('é classificada à parte e diz qual é a lista, com a concordância certa', () => {
    expect(S.classify({ available: true, damagedKey: 'dailymed_recycling_deliveries' })).toBe('damaged_key');
    expect(S.message('damaged_key', { damagedKey: 'dailymed_recycling_deliveries' })).toMatch(/a lista de entregas de reciclagem guardada neste browser está ilegível/);
    expect(S.message('damaged_key', { damagedKey: 'dailymed_medication_history' })).toMatch(/o histórico de tomas guardado neste browser está ilegível.*Para não o substituir/);
    expect(S.message('damaged_key', { damagedKey: 'dailymed_settings' })).toMatch(/as definições guardadas neste browser estão ilegíveis.*Para não as substituir/);
  });
  it('não promete reparação nem diz que algo foi apagado; manda descarregar uma cópia', () => {
    const m = S.message('damaged_key', { damagedKey: 'dailymed_medications' });
    expect(m).not.toMatch(/reparad|recuperad|automaticamente|apagad|perdid/i);
    expect(m).toMatch(/continua guardado como estava/);
    expect(m).toMatch(/Descarrega uma cópia dos dados em Definições/);
  });
  it('sem acesso ao armazenamento, "indisponível" continua a ter prioridade', () => {
    expect(S.classify({ available: false, damagedKey: 'dailymed_medications' })).toBe('unavailable');
  });
});
