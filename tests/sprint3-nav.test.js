// Lógica pura da navegação interna (js/nav.js). Sem browser.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const N = require('../js/nav.js');

const start = (hash) => N.reduce({ stack: [], idx: -1 }, { hash, histIdx: null });
const push = (st, hash) => N.reduce(st, { hash, histIdx: null });
const visit = (st, hash, idx) => N.reduce(st, { hash, histIdx: idx });
const repl = (st, hash) => N.reduce(st, { hash, replace: true });

describe('navegação interna', () => {
  it('abertura direta: índice 0 e "Voltar" usa o destino data-back', () => {
    const st = start('#medicacao-detalhes?id=m1');
    expect(st).toEqual({ stack: ['#medicacao-detalhes?id=m1'], idx: 0 });
    expect(N.backAction(st, '#medicacao-armario')).toEqual({ type: 'fallback', to: '#medicacao-armario' });
  });

  it('percurso interno: "Voltar" regressa à página anterior, com os parâmetros', () => {
    let st = start('#home');
    st = push(st, '#medicacao');
    st = push(st, '#medicacao-armario?cat=Analg%C3%A9sicos');
    st = push(st, '#medicacao-detalhes?id=m_1');
    expect(N.backAction(st, '#medicacao-armario')).toEqual({ type: 'history', to: '#medicacao-armario?cat=Analg%C3%A9sicos' });
  });

  it('voltar/avançar do browser: o índice vem do histórico e o "avançar" mantém-se', () => {
    let st = start('#home');
    st = push(st, '#lembretes');
    st = push(st, '#lembretes-novo');
    st = visit(st, '#lembretes', 1); // botão voltar do browser
    expect(st.idx).toBe(1);
    expect(st.stack).toEqual(['#home', '#lembretes', '#lembretes-novo']);
    st = visit(st, '#lembretes-novo', 2); // avançar
    expect(st.idx).toBe(2);
  });

  it('nova página depois de voltar corta o "avançar"', () => {
    let st = start('#home');
    st = push(st, '#a'); st = push(st, '#b');
    st = visit(st, '#a', 1);
    st = push(st, '#c');
    expect(st).toEqual({ stack: ['#home', '#a', '#c'], idx: 2 });
  });

  it('pesquisa/filtros (replace) não criam entradas', () => {
    let st = start('#home');
    st = push(st, '#medicacao-armario');
    for (const q of ['p', 'pa', 'par']) st = repl(st, '#medicacao-armario?q=' + q);
    expect(st).toEqual({ stack: ['#home', '#medicacao-armario?q=par'], idx: 1 });
    expect(N.backAction(st).to).toBe('#home');
  });

  it('recarregar a página mantém a posição (mesmo índice)', () => {
    let st = start('#home'); st = push(st, '#medicacao-stock?id=m1');
    const reloaded = visit(st, '#medicacao-stock?id=m1', 1);
    expect(reloaded).toEqual(st);
    expect(N.backAction(reloaded).type).toBe('history');
  });

  it('depois de guardar: volta se a anterior é o destino, senão substitui', () => {
    let st = start('#home'); st = push(st, '#lembretes'); st = push(st, '#lembretes-novo');
    expect(N.afterSaveAction(st, '#lembretes')).toEqual({ type: 'history', to: '#lembretes' });
    let st2 = start('#lembretes-novo');
    expect(N.afterSaveAction(st2, 'lembretes')).toEqual({ type: 'replace', to: '#lembretes' });
  });

  it('sem destino: volta à Home; hashes normalizados', () => {
    expect(N.backAction(start('#x'), '').to).toBe('#home');
    expect(N.normalize('lembretes')).toBe('#lembretes');
    expect(N.normalize('#')).toBe('#home');
  });

  it('estado corrompido ou vazio não rebenta', () => {
    expect(N.reduce(null, { hash: '#home', histIdx: null })).toEqual({ stack: ['#home'], idx: 0 });
    expect(N.backAction(null, '#home').type).toBe('fallback');
    expect(N.reduce({ stack: ['#a'], idx: 0 }, { hash: '#z', histIdx: 4 })).toEqual({ stack: ['#a', null, null, null, '#z'], idx: 4 });
    expect(N.backAction({ stack: ['#a', null, '#z'], idx: 2 }, '#home').type).toBe('fallback');
  });
});
