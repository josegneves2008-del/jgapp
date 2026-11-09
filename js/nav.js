/**
 * DailyMed — navegação interna (botão "Voltar").
 *
 * Problema que resolve: o botão "Voltar" usava `history.length > 1`, que conta também as páginas de fora da app
 * (quem chega de outro site seria mandado para fora da DailyMed) e nunca usava o destino `data-back` quando o URL
 * era aberto diretamente.
 *
 * Como funciona:
 * - Cada entrada do histórico do browser criada dentro da app recebe um índice interno (history.state.dmNav).
 *   O índice 0 é a primeira página aberta nesta sessão do separador; o browser guarda-o, por isso sobrevive a
 *   recarregar a página e ao botão "voltar/avançar" do browser.
 * - A pilha (hashes por índice) fica em sessionStorage (só este separador; nada vai para localStorage).
 * - "Voltar" faz history.back() só quando há uma entrada interna anterior (índice > 0). Caso contrário usa o
 *   destino `data-back`, SUBSTITUINDO a entrada atual — nunca sai da app e não cria ciclos.
 * - Pesquisas e filtros usam `replace` (não criam entradas). Depois de guardar um formulário, `afterSave` volta à
 *   página anterior se ela for o destino (o formulário sai do histórico) ou substitui o formulário pelo destino.
 *
 * A lógica de decisão é pura (reduce / backAction / afterSaveAction) para poder ser testada em Node.
 */
(function (global) {
  'use strict';

  var SESSION_KEY = 'dailymed_nav_session';

  /** Estado: { stack: [hash, ...], idx: número }. Entrada: { hash, histIdx (do browser ou null), replace }. */
  function reduce(state, entry) {
    var stack = (state && Array.isArray(state.stack)) ? state.stack.slice() : [];
    var idx = state && typeof state.idx === 'number' ? state.idx : -1;
    if (entry.replace && idx >= 0) {
      stack[idx] = entry.hash;
      return { stack: stack, idx: idx };
    }
    if (typeof entry.histIdx === 'number' && entry.histIdx >= 0) {
      // Entrada já conhecida (voltar/avançar do browser, recarregar): mantém o resto da pilha para o "avançar".
      while (stack.length <= entry.histIdx) stack.push(null);
      stack[entry.histIdx] = entry.hash;
      return { stack: stack, idx: entry.histIdx };
    }
    // Entrada nova: corta o "avançar" e acrescenta.
    idx = idx + 1;
    stack = stack.slice(0, idx);
    stack.push(entry.hash);
    return { stack: stack, idx: idx };
  }

  /** O que fazer no "Voltar": 'history' (há página interna anterior) ou 'fallback' (usar data-back). */
  function backAction(state, fallback) {
    if (state && state.idx > 0 && state.stack[state.idx - 1]) return { type: 'history', to: state.stack[state.idx - 1] };
    return { type: 'fallback', to: normalize(fallback || '#home') };
  }

  /** Depois de guardar: se a página anterior é o destino, volta (o formulário sai do histórico); senão substitui. */
  function afterSaveAction(state, target) {
    var t = normalize(target);
    if (state && state.idx > 0 && state.stack[state.idx - 1] === t) return { type: 'history', to: t };
    return { type: 'replace', to: t };
  }

  function normalize(hash) {
    var h = String(hash || '');
    if (h.charAt(0) !== '#') h = '#' + h;
    return h === '#' ? '#home' : h;
  }

  // ---------- ligação ao browser ----------
  var S = { state: { stack: [], idx: -1 }, pendingReplace: false };

  function load() { try { var j = JSON.parse(global.sessionStorage.getItem(SESSION_KEY) || 'null'); if (j && Array.isArray(j.stack)) return j; } catch (e) { /* sem sessão */ } return null; }
  function save() { try { global.sessionStorage.setItem(SESSION_KEY, JSON.stringify(S.state)); } catch (e) { /* sem sessionStorage: funciona só em memória */ } }
  function currentHash() { return normalize(global.location.hash || '#home'); }
  function histIdx() { var st = global.history.state; return st && typeof st.dmNav === 'number' ? st.dmNav : null; }
  function stamp(idx) {
    try { var st = Object.assign({}, global.history.state || {}, { dmNav: idx }); global.history.replaceState(st, '', global.location.href); } catch (e) { /* nada */ }
  }

  function record() {
    var replace = S.pendingReplace; S.pendingReplace = false;
    S.state = reduce(S.state, { hash: currentHash(), histIdx: replace ? null : histIdx(), replace: replace });
    stamp(S.state.idx);
    save();
  }

  function init() {
    var saved = load();
    var hi = histIdx();
    if (saved && hi !== null && hi < saved.stack.length) {
      // Recarregar, ou voltar/avançar do browser para uma entrada que a app já conhece: retoma a posição.
      S.state = reduce(saved, { hash: currentHash(), histIdx: hi });
    } else {
      // Documento carregado sem índice da app (separador novo, URL escrito, ligação externa, regresso depois de outro
      // site no mesmo separador): a entrada anterior do browser pode ser de fora da app, por isso a pilha recomeça.
      // "Voltar" usa então o destino data-back em vez de history.back().
      S.state = reduce({ stack: [], idx: -1 }, { hash: currentHash(), histIdx: null });
    }
    stamp(S.state.idx);
    save();
    global.addEventListener('hashchange', record); // registado antes do router da app (este ficheiro carrega primeiro)
  }

  /** Navega substituindo a entrada atual (pesquisas, filtros, destino de "Voltar" sem histórico). */
  function replace(hash) {
    var h = normalize(hash);
    if (h === currentHash()) return false;
    S.pendingReplace = true;
    global.location.replace(global.location.href.split('#')[0] + h);
    return true;
  }

  function back(fallback) {
    var a = backAction(S.state, fallback);
    if (a.type === 'history') global.history.back();
    else replace(a.to);
    return a;
  }

  function afterSave(target) {
    var a = afterSaveAction(S.state, target);
    if (a.type === 'history') global.history.back();
    else if (!replace(a.to)) { /* já está no destino */ }
    return a;
  }

  var api = { reduce: reduce, backAction: backAction, afterSaveAction: afterSaveAction, normalize: normalize, SESSION_KEY: SESSION_KEY };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  api.init = init; api.back = back; api.replace = replace; api.afterSave = afterSave;
  api.state = function () { return JSON.parse(JSON.stringify(S.state)); };
  global.DMNav = api;
  init();
})(typeof window !== 'undefined' ? window : globalThis);
