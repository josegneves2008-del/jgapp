// Classificação das falhas de gravação e mensagens (js/storage-status.js). Sem browser. Sprint 5B, fase 3.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const S = require('../js/storage-status.js');

describe('classificação da falha', () => {
  it('P2-4: localStorage bloqueado → "indisponível" (mesmo que o DMStore diga "danificado")', () => {
    expect(S.classify({ available: false })).toBe('unavailable');
    expect(S.classify({ available: false, blockReason: 'damaged' })).toBe('unavailable');
  });
  it('dados danificados (com acesso ao armazenamento) → "danificado"', () => {
    expect(S.classify({ available: true, blockReason: 'damaged' })).toBe('damaged');
  });
  it('separador só de leitura, em todas as variantes do DMStore', () => {
    for (const r of ['other_tab', 'migrating', 'outdated', 'no_locks', 'read_only_tab']) expect(S.classify({ available: true, blockReason: r })).toBe('read_only');
  });
  it('P2-3: armazenamento cheio → "cheio" (e não "só de leitura")', () => {
    expect(S.classify({ available: true, errorName: 'QuotaExceededError' })).toBe('quota');
    expect(S.classify({ available: true, errorName: 'NS_ERROR_DOM_QUOTA_REACHED' })).toBe('quota'); // Firefox antigo
  });
  it('gravação recusada por segurança → "indisponível"', () => {
    expect(S.classify({ available: true, errorName: 'SecurityError' })).toBe('unavailable');
  });
  it('o bloqueio do separador explica a recusa antes do erro do browser', () => {
    expect(S.classify({ available: true, blockReason: 'other_tab', errorName: 'QuotaExceededError' })).toBe('read_only');
  });
  it('sem causa conhecida → falha genérica', () => {
    expect(S.classify({ available: true })).toBe('write_failed');
    expect(S.classify({ available: true, errorName: 'erro' })).toBe('write_failed');
    expect(S.classify()).toBe('write_failed');
  });
});

describe('mensagens', () => {
  const kinds = ['unavailable', 'damaged', 'read_only', 'quota', 'write_failed'];
  it('todas começam por "Não foi possível guardar" e dizem o que fazer a seguir', () => {
    for (const k of kinds) {
      const m = S.message(k, { what: 'a entrega' });
      expect(m.startsWith('Não foi possível guardar a entrega: ')).toBe(true);
      expect(m).toMatch(/Recarrega|recarrega|Fecha|Espera|descarregar|Vê o aviso|Permite|Podes consultar|Tenta/);
    }
  });
  it('cada situação tem uma mensagem diferente', () => {
    expect(new Set(kinds.map((k) => S.message(k))).size).toBe(kinds.length);
  });
  it('armazenamento cheio: diz que está cheio, não fala em "só de leitura" nem em perda de dados', () => {
    const m = S.message('quota');
    expect(m).toMatch(/está cheio/);
    expect(m).not.toMatch(/só de leitura|perd|apagad|danificad/i);
  });
  it('armazenamento bloqueado: não fala em dados danificados nem promete recuperação', () => {
    for (const m of [S.message('unavailable'), S.UNAVAILABLE_BANNER]) {
      expect(m).not.toMatch(/danificad|marcador|corromp|recuper/i);
      expect(m).toMatch(/dados de sites/);
    }
  });
  it('só de leitura: motivo certo para cada caso', () => {
    expect(S.message('read_only', { blockReason: 'other_tab' })).toMatch(/noutro separador/);
    expect(S.message('read_only', { blockReason: 'outdated' })).toMatch(/Recarrega a página/);
    expect(S.message('read_only', { blockReason: 'migrating' })).toMatch(/atualização dos dados decorre/);
    expect(S.message('read_only', { blockReason: 'no_locks' })).toMatch(/exportar/);
    for (const r of ['other_tab', 'outdated', 'migrating', 'no_locks', undefined]) expect(S.message('read_only', { blockReason: r })).toMatch(/só de leitura/);
  });
  it('dados danificados: nunca promete recuperação automática', () => {
    expect(S.message('damaged')).not.toMatch(/automaticamente|será recuperad|vamos recuperar/i);
  });
  it('falha genérica mantém a frase de sempre ("o armazenamento do browser recusou a gravação")', () => {
    expect(S.message('write_failed')).toMatch(/o armazenamento do browser recusou a gravação\. Nada foi alterado\./);
  });
});
