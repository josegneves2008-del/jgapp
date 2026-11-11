/**
 * DailyMed — guarda das notificações de toma (Sprint 5B, fase 2).
 *
 * Problemas que resolve (auditoria de 11/11/2026):
 *  - P1-2: em v1 o mesmo aviso aparecia várias vezes em poucos minutos (incluindo em separadores só de leitura,
 *    que não conseguem gravar lastNotifiedTimes e voltavam a avisar a cada minuto);
 *  - P1-3: em v2 a memória dos avisos era só uma variável: recarregar a página ou abrir outro separador avisava
 *    outra vez a mesma toma;
 *  - P2-1: em v1 um lembrete das 08:00 aparecia pela primeira vez às 11:30 como se fosse atual.
 *
 * Regras:
 *  1. Só o separador com permissão de escrita (o "escritor" eleito pelo DMStore com Web Locks) avisa. Sem Web Locks
 *     não há forma de coordenar separadores e o próprio separador avisa (como antes).
 *  2. Uma notificação por horário de toma: a chave do horário fica registada ANTES de avisar
 *     - em memória e em sessionStorage (este separador; sobrevive a recarregar a página);
 *     - e é anunciada por BroadcastChannel aos outros separadores abertos, que a registam também.
 *     Nada é escrito no localStorage: não há chaves persistentes novas nem mudanças no formato dos dados.
 *  3. Só se avisa entre a hora prevista e 30 minutos depois (o mesmo limite que o v2 já usava). Depois disso a toma
 *     continua visível e pode ser registada na app, mas não aparece um aviso tardio como se fosse atual.
 *
 * Este ficheiro não lê nem escreve medicamentos, lembretes, tomas ou histórico.
 */
(function (global) {
  'use strict';
  var SESSION_KEY = 'dailymed_notify_session';
  var CHANNEL_NAME = 'dailymed-notify';
  var LATE_LIMIT_MS = 30 * 60 * 1000;
  var KEEP_MS = 26 * 60 * 60 * 1000; // chega para cobrir a mudança de dia; o resto é limpo

  function v1Key(reminderId, dateStr, time) { return 'v1|' + reminderId + '|' + dateStr + '|' + time; }
  /** Em v2 a chave é a do horário; um adiamento ("lembrar às …") é um aviso próprio, uma vez por adiamento. */
  function v2Key(slotKey, snoozedUntil) { return 'v2|' + slotKey + (snoozedUntil ? '|adiada|' + snoozedUntil : ''); }

  /**
   * Decisão pura: o que fazer com um aviso.
   * o = { enabled, isNotifier, alreadyNotified, dueMs, nowMs }
   * → 'avisar' | 'desligado' | 'so_leitura' | 'repetido' | 'cedo' | 'atrasado' | 'invalido'
   */
  function decide(o) {
    if (!o.enabled) return 'desligado';
    if (typeof o.dueMs !== 'number' || !isFinite(o.dueMs) || typeof o.nowMs !== 'number') return 'invalido';
    if (!o.isNotifier) return 'so_leitura';
    if (o.alreadyNotified) return 'repetido';
    if (o.nowMs < o.dueMs) return 'cedo';
    if (o.nowMs - o.dueMs > LATE_LIMIT_MS) return 'atrasado';
    return 'avisar';
  }

  /** Mantém só entradas válidas e recentes ({ chave: instante em ms }). */
  function prune(entries, nowMs) {
    var out = {};
    if (!entries || typeof entries !== 'object') return out;
    Object.keys(entries).forEach(function (k) {
      var at = entries[k];
      if (typeof k === 'string' && k.length < 300 && typeof at === 'number' && isFinite(at) && nowMs - at <= KEEP_MS && at <= nowMs + 60000) out[k] = at;
    });
    return out;
  }

  var api = { SESSION_KEY: SESSION_KEY, CHANNEL_NAME: CHANNEL_NAME, LATE_LIMIT_MS: LATE_LIMIT_MS, v1Key: v1Key, v2Key: v2Key, decide: decide, prune: prune };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  // ---------- parte do browser ----------
  var S = { entries: {}, channel: null, log: [] };
  function now() { return Date.now(); }
  function load() {
    try { S.entries = prune(JSON.parse(global.sessionStorage.getItem(SESSION_KEY) || '{}'), now()); } catch (e) { S.entries = {}; }
  }
  function save() {
    S.entries = prune(S.entries, now());
    try { global.sessionStorage.setItem(SESSION_KEY, JSON.stringify(S.entries)); } catch (e) { /* sem sessionStorage: fica só em memória */ }
  }
  function record(key, at) { S.entries[key] = at; save(); }
  function isNotifier() {
    if (typeof global.DMStore === 'undefined') return true;
    var st = global.DMStore.status();
    return st.hasLocks ? !!st.isWriter : true;
  }
  function wasNotified(key) { return Object.prototype.hasOwnProperty.call(S.entries, key); }

  /**
   * Tenta avisar. fire() só é chamado quando a decisão é 'avisar'; a chave é registada e anunciada antes.
   * opts = { key, dueMs, enabled, alreadyNotified (ex.: lastNotifiedTimes do v1) }
   */
  function attempt(opts, fire) {
    var t = now();
    var d = decide({ enabled: !!opts.enabled, isNotifier: isNotifier(), alreadyNotified: wasNotified(opts.key) || !!opts.alreadyNotified, dueMs: opts.dueMs, nowMs: t });
    S.log.push({ key: opts.key, decision: d, at: new Date(t).toISOString() });
    if (S.log.length > 100) S.log.shift();
    if (d !== 'avisar') return d;
    record(opts.key, t);
    if (S.channel) { try { S.channel.postMessage({ type: 'notified', key: opts.key, at: t }); } catch (e) {} }
    try { fire(); } catch (e) { if (global.console) console.error(e); }
    return d;
  }

  load();
  try {
    if (typeof global.BroadcastChannel === 'function') {
      S.channel = new global.BroadcastChannel(CHANNEL_NAME);
      S.channel.onmessage = function (ev) {
        var m = ev && ev.data;
        if (m && m.type === 'notified' && typeof m.key === 'string' && typeof m.at === 'number') { load(); record(m.key, m.at); }
      };
    }
  } catch (e) { S.channel = null; }

  api.attempt = attempt;
  api.wasNotified = wasNotified;
  api.isNotifier = isNotifier;
  /** Diagnóstico (só leitura): últimas decisões deste separador. */
  api.log = function () { return S.log.slice(); };
  global.DMNotify = api;
})(typeof window !== 'undefined' ? window : globalThis);
