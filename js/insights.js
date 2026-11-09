/**
 * DailyMed — lógica pura das vistas do Sprint 3 (painel do dia, calendário, relatório).
 * Só lê dados; nunca escreve. Sem DOM, para poder ser testada em Node.
 *
 * Regras (não negociáveis):
 * - Nada é inventado: dias sem registos ficam sem registos; não há pontuações nem juízos clínicos.
 * - Horários inexistentes (mudança de hora) não contam como tomas em falta.
 * - Tomas futuras não são "em falta": são "previstas".
 */
(function (global) {
  'use strict';

  /** Contagens do dia a partir dos horários (DailyMedV2.slotsForDay). */
  function daySummary(slots) {
    var c = { total: 0, taken: 0, notTaken: 0, due: 0, upcoming: 0, snoozed: 0, nonexistent: 0, registered: 0 };
    (slots || []).forEach(function (s) {
      if (s.status === 'inexistente') { c.nonexistent++; return; } // não conta para o total
      c.total++;
      if (s.status === 'taken') c.taken++;
      else if (s.status === 'not_taken') c.notTaken++;
      else if (s.status === 'por_registar') c.due++;
      else if (s.status === 'adiada') c.snoozed++;
      else c.upcoming++; // 'pendente' = ainda não chegou a hora
    });
    c.registered = c.taken + c.notTaken;
    return c;
  }

  /** Próxima toma prevista: o primeiro horário futuro ainda sem registo (ou adiado, pela hora do adiamento). */
  function nextDose(slots, nowMs) {
    var best = null;
    (slots || []).forEach(function (s) {
      var at = null;
      if (s.status === 'pendente') at = s.instant;
      else if (s.status === 'adiada' && s.snoozedUntil) at = Date.parse(s.snoozedUntil);
      if (at === null || at < nowMs) return;
      if (!best || at < best.at) best = { slot: s, at: at };
    });
    return best;
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }

  /** Grelha do mês (semanas de segunda a domingo). month: 1–12. Dias fora do mês têm inMonth=false. */
  function monthGrid(year, month) {
    var first = new Date(year, month - 1, 1);
    var startOffset = (first.getDay() + 6) % 7; // 0 = segunda
    var daysInMonth = new Date(year, month, 0).getDate();
    var cells = [];
    for (var i = 0; i < startOffset; i++) {
      var d0 = new Date(year, month - 1, 1 - (startOffset - i));
      cells.push({ date: ymd(d0.getFullYear(), d0.getMonth() + 1, d0.getDate()), day: d0.getDate(), inMonth: false });
    }
    for (var d = 1; d <= daysInMonth; d++) cells.push({ date: ymd(year, month, d), day: d, inMonth: true });
    while (cells.length % 7 !== 0) {
      var last = cells[cells.length - 1].date.split('-').map(Number);
      var nd = new Date(last[0], last[1] - 1, last[2] + 1);
      cells.push({ date: ymd(nd.getFullYear(), nd.getMonth() + 1, nd.getDate()), day: nd.getDate(), inMonth: false });
    }
    var weeks = [];
    for (var w = 0; w < cells.length; w += 7) weeks.push(cells.slice(w, w + 7));
    return weeks;
  }

  /** Data (AAAA-MM-DD) a que um registo pertence: horário previsto; registos importados usam a data/hora antiga. */
  function recordDate(r) {
    if (r.scheduledDate) return r.scheduledDate;
    if (r.legacyLocalDateTime) return String(r.legacyLocalDateTime).slice(0, 10);
    return null;
  }

  /** Registos ativos (não anulados), agrupados por dia. opts.medicationId filtra (os importados sem medicamento ficam de fora). */
  function recordsByDate(st, opts) {
    opts = opts || {};
    var out = {};
    (st.doseRecords || []).forEach(function (r) {
      if (r.voidedAt) return;
      if (opts.medicationId && r.medicationId !== opts.medicationId) return;
      var d = recordDate(r); if (!d) return;
      (out[d] = out[d] || []).push(r);
    });
    Object.keys(out).forEach(function (d) {
      out[d].sort(function (a, b) { var ta = a.scheduledTime || String(a.legacyLocalDateTime || '').slice(11, 16); var tb = b.scheduledTime || String(b.legacyLocalDateTime || '').slice(11, 16); return ta < tb ? -1 : ta > tb ? 1 : 0; });
    });
    return out;
  }

  function countRecords(list) {
    var c = { taken: 0, notTaken: 0, legacy: 0, total: 0 };
    (list || []).forEach(function (r) {
      c.total++;
      if (r.status === 'taken') c.taken++;
      else if (r.status === 'not_taken') c.notTaken++;
      else if (r.status === 'legacy_unverified') c.legacy++;
    });
    return c;
  }

  /** Segunda-feira da semana de uma data AAAA-MM-DD e os 7 dias. */
  function weekOf(dateStr) {
    var p = dateStr.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    var off = (d.getDay() + 6) % 7;
    var days = [];
    for (var i = 0; i < 7; i++) { var x = new Date(p[0], p[1] - 1, p[2] - off + i); days.push(ymd(x.getFullYear(), x.getMonth() + 1, x.getDate())); }
    return days;
  }

  /** Resumo semanal só com registos existentes (sem percentagens nem pontuações). */
  function weekSummary(byDate, dateStr) {
    var days = weekOf(dateStr), all = [];
    days.forEach(function (d) { all = all.concat(byDate[d] || []); });
    var c = countRecords(all);
    c.from = days[0]; c.to = days[6];
    c.daysWithRecords = days.filter(function (d) { return (byDate[d] || []).length > 0; }).length;
    return c;
  }

  /**
   * Dados do Relatório de Medicação. Só informação introduzida pelo utilizador; nada é deduzido.
   * meds: lista no formato da app (getMedications), reminders: getReminders(), st: estado v2 ou null.
   */
  function reportData(meds, reminders, st, now) {
    var rows = (meds || []).map(function (m) {
      var times = [], schedules = [];
      (reminders || []).forEach(function (r) {
        if (!r.isActive || r.medicationId !== m.id) return;
        var rt = (r.times && r.times.length ? r.times : (r.time ? [r.time] : [])).slice().sort();
        rt.forEach(function (t) { if (times.indexOf(t) === -1) times.push(t); });
        // Sprint 4: horários de cada lembrete ativo com as datas, tal como foram configurados (nada é deduzido)
        if (rt.length) schedules.push({ times: rt, startDate: r.startDate || null, endDate: r.endDate || null });
      });
      times.sort();
      var stock = null, amountPerDose = null;
      if (st && st.stockConfig && st.stockConfig[m.id] && st.stockConfig[m.id].amountPerDose != null) amountPerDose = st.stockConfig[m.id].amountPerDose;
      if (st && st.stockConfig && st.stockConfig[m.id] && global.DailyMedV2) {
        var bal = global.DailyMedV2.stockBalance(st, m.id);
        if (bal !== null) stock = { quantity: bal, unit: st.stockConfig[m.id].unit, toConfirm: global.DailyMedV2.openIssues(st, m.id).length > 0 };
      } else if (!st && m.quantity != null && m.quantity !== '') {
        stock = { quantity: Number(m.quantity), unit: 'unidades', toConfirm: false };
      }
      var clean = function (v) { var t = v == null ? '' : String(v).trim(); return t === '' || t === '---' || t === '-' ? null : t; };
      return {
        id: m.id, name: clean(m.name) || 'Medicamento', dosage: clean(m.dosage), substance: clean(m.substance),
        posology: clean(m.posology), notes: clean(m.notes), times: times, active: !!m.isActive, stock: stock, expiryDate: clean(m.expiryDate),
        manufacturer: clean(m.manufacturer), category: clean(m.category), indication: clean(m.indication),
        schedules: schedules, amountPerDose: amountPerDose,
      };
    });
    rows.sort(function (a, b) { return (b.active ? 1 : 0) - (a.active ? 1 : 0) || a.name.localeCompare(b.name, 'pt'); });
    return { generatedAt: (now || new Date()).toISOString(), rows: rows, activeCount: rows.filter(function (r) { return r.active; }).length };
  }

  var api = { daySummary: daySummary, nextDose: nextDose, monthGrid: monthGrid, recordDate: recordDate, recordsByDate: recordsByDate,
    countRecords: countRecords, weekOf: weekOf, weekSummary: weekSummary, reportData: reportData };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.DMInsights = api;
})(typeof window !== 'undefined' ? window : globalThis);
