/**
 * DailyMed — interface da versão 2 (tomas por horário, stock por movimentos, histórico, atualização dos dados)
 * e avisos de compatibilidade entre separadores. Usa as funções de apresentação do app.js (escapeHtml, pageHeader, …).
 * Carregado antes do app.js; as funções só são chamadas depois de o app.js estar carregado.
 */
var V2UI = (function () {
  'use strict';

  var REASONS = {
    esqueci: 'Esqueci-me',
    sem_medicamento: 'Não tinha o medicamento disponível',
    decidi_nao_tomar: 'Decidi não tomar',
    outro_ou_nao_indicar: 'Outro / prefiro não indicar',
  };
  var MOV_LABEL = {
    initial: 'Stock inicial', consumption: 'Toma', entry: 'Entrada', exit: 'Saída', adjustment: 'Ajuste manual',
    count: 'Contagem física', confirmation: 'Confirmação do saldo', reversal: 'Reversão', issue: 'Inconsistência',
  };
  var MOV_REASON = {
    nova_embalagem: 'nova embalagem', saida: 'saída', ajuste_manual: 'ajuste manual', contagem_fisica: 'contagem física',
    confirmacao: 'saldo confirmado', stock_inicial: 'stock inicial', toma: 'toma registada', correcao_toma: 'correção de toma',
    anulacao_movimento: 'anulação de movimento', sem_efeito_apos_contagem: 'sem efeito: houve contagem depois',
    insufficient_stock: 'stock insuficiente para a dose',
  };
  var RESULT_MSG = {
    already_recorded: 'Esta toma já estava registada (talvez noutro separador).',
    stale_record: 'Este registo mudou entretanto. Mostramos o estado atual.',
    correction_window_closed: 'Só é possível registar ou corrigir tomas dos últimos 7 dias.',
    legacy_read_only: 'Os registos importados da versão anterior não se podem corrigir.',
    record_voided: 'Este registo foi anulado.',
    would_be_negative: 'Operação recusada: o stock não pode ficar negativo.',
    invalid_amount: 'Quantidade inválida. Usa um número igual ou maior que 0, com até 2 casas decimais.',
    invalid_unit: 'Escolhe a unidade.',
    stock_not_configured: 'Configura primeiro o stock deste medicamento.',
    medication_removed: 'Este medicamento foi removido.',
    no_change: 'Não há nada para alterar.',
    already_reverted: 'Este movimento já foi revertido.',
    not_revertible: 'Este tipo de movimento não se reverte aqui.',
    reminder_inactive: 'Este lembrete está desativado.',
    unknown_time: 'Este horário já não existe no lembrete.',
    invalid_medication: 'Preenche pelo menos o nome do medicamento.',
    image_not_saved: 'Não foi possível guardar a fotografia.',
    unit_locked: 'A unidade não pode ser alterada depois de haver movimentos de stock (a app não converte unidades).',
    amount_change_needs_confirmation: 'Confirma a nova quantidade por toma (só vale para as tomas a partir de agora).',
    invalid_date: 'Data inválida.',
  };

  function isV2() { return DMStore.mode() === 'v2'; }
  function st() { return DMStore.getV2(); }
  function oid() { return DMStore.newOperationId(); }
  function num(n) { return n == null ? '—' : (Math.round(n * 100) / 100).toLocaleString('pt-PT'); }
  function esc(s) { return escapeHtml(s == null ? '' : String(s)); }
  function fmtDateTime(iso) { if (!iso) return ''; var d = new Date(iso); return d.toLocaleDateString('pt-PT') + ' ' + d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }); }
  function today() { return DailyMedV2.localDateStr(new Date()); }

  /** true se a operação foi aplicada; mostra a mensagem certa em qualquer caso. */
  function report(res, okMsg) {
    if (!res) { showToast('Não foi possível guardar.', 'error'); return false; }
    if (res === true || res.status === 'applied') { if (okMsg) showToast(okMsg, 'check_circle'); return true; }
    if (res.status === 'duplicate_ignored') { showToast('Esta operação já tinha sido registada.', 'info'); return false; }
    if (res.status === 'read_only_tab') { showToast(res.reason === 'damaged' ? DMStorageStatus.failureMessage() : 'Este separador está só de leitura. Vê o aviso no topo.', 'lock'); return false; }
    if (res.status === 'storage_error') { showToast(DMStorageStatus.failureMessage(null, res.reason), 'error'); return false; } // cheio, bloqueado ou outro (Sprint 5B, fase 3)
    if (res.status === 'invariant_violation') { showToast('Operação recusada para proteger os dados.', 'error'); return false; }
    showToast(RESULT_MSG[res.reason] || 'Operação recusada.', 'error');
    return false;
  }

  var DAMAGED_MSG = {
    schema_missing_with_v2: 'O marcador de versão desapareceu, mas existem dados da versão 2.',
    schema_corrupt_with_v2: 'O marcador de versão está danificado e existem dados da versão 2.',
    schema_corrupt: 'O marcador de versão está danificado.',
    v1_with_v2_data: 'O marcador indica a versão 1, mas existem dados da versão 2.',
    v2_without_data: 'O marcador indica a versão 2, mas os dados da versão 2 não existem.',
    v2_corrupt: 'Os dados da versão 2 estão danificados ou incompletos.',
    migrating_with_foreign_v2: 'Uma atualização interrompida encontrou dados da versão 2 que não foram criados por ela.',
    default: 'Os dados estão num estado incoerente.',
  };

  // ---------- avisos de compatibilidade ----------
  function banners() {
    var s = DMStore.status(), out = [];
    function b(cls, text, actions) { out.push('<div class="dm-banner dm-banner--' + cls + '" role="status">' + '<p>' + text + '</p>' + (actions || '') + '</div>'); }
    if (s.blockReason === 'outdated' || s.notices.outdated) {
      b('danger', 'A DailyMed foi atualizada ou alterada noutro separador. Este separador já não pode gravar. Recarrega a página para continuar.',
        '<button type="button" class="dm-banner-btn" data-action="reload">Recarregar</button>');
    } else if (s.blockReason === 'migrating' && s.notices.recoveryFailed) {
      var rf = s.notices.recoveryFailed, KEYLBL = { dailymed_v2_images: 'fotografias', dailymed_v2_shared: 'referência dos dados partilhados', dailymed_v2: 'dados da versão 2' };
      var detail = rf.keys && rf.keys.length ? ' Não foi possível repor: ' + rf.keys.map(function (k) { return (KEYLBL[k] || k) + ' (' + (rf.reasons && rf.reasons[k] ? rf.reasons[k] : 'motivo desconhecido') + ')'; }).join('; ') + '.' :
        (rf.crypto ? ' ' + rf.error : '');
      b('danger', 'Recuperação incompleta: a atualização interrompida ainda não foi revertida por completo.' + esc(detail) +
        ' Nada mais foi apagado ou substituído, e a app fica só de leitura até a recuperação terminar. Descarrega uma cópia dos dados em Definições e recarrega a página para tentar de novo.',
        '<button type="button" class="dm-banner-btn" data-action="reload" id="btn-recovery-retry">Tentar de novo</button>');
    } else if (s.blockReason === 'migrating') {
      b('warning', 'A atualização dos dados está a decorrer noutro separador. Este separador está só de leitura.');
    } else if (s.blockReason === 'other_tab') {
      b('info', 'A DailyMed está aberta noutro separador. Este separador está só de leitura para não haver gravações em conflito.',
        '<button type="button" class="dm-banner-btn" data-action="handover">Usar este separador</button>');
    } else if (s.blockReason === 'no_locks') {
      b('warning', 'Este browser não permite registar com segurança. Podes consultar e exportar os teus dados.');
    }
    if (!DMStorageStatus.available()) {
      // Sprint 5B, fase 3 (P2-4): sem acesso ao localStorage o DMStore não consegue ler o marcador e diagnostica
      // "danificado". O problema é o acesso, não os dados: mensagem própria, sem falar em dados danificados.
      b('danger', esc(DMStorageStatus.UNAVAILABLE_BANNER), '<button type="button" class="dm-banner-btn" data-action="reload" id="btn-storage-reload">Recarregar</button>');
    } else if (s.loadedStatus === 'damaged' || s.notices.damaged) {
      b('danger', esc(DAMAGED_MSG[s.notices.damaged] || DAMAGED_MSG.default) + ' Para proteger os teus dados, a app está só de leitura: nada vai ser atualizado, apagado ou substituído.',
        '<a href="#atualizar-dados" class="dm-banner-btn" id="link-recovery">Ver recuperação</a>');
    }
    if (s.notices.recovered) b('warning', 'A atualização anterior foi interrompida. Os teus dados antigos estão intactos e a app continua na versão anterior.',
      '<button type="button" class="dm-banner-btn" data-action="dismiss" data-notice="recovered">Fechar</button>');
    if (s.notices.external) b('warning', esc(s.notices.external), '<button type="button" class="dm-banner-btn" data-action="dismiss" data-notice="external">Fechar</button>');
    if (s.notices.sharedUnverified) b('warning', esc(s.notices.sharedUnverified), '<button type="button" class="dm-banner-btn" data-action="dismiss" data-notice="sharedUnverified">Fechar</button>');
    if (s.notices.sharedExternal) b('warning', esc(s.notices.sharedExternal), '<button type="button" class="dm-banner-btn" data-action="dismiss" data-notice="sharedExternal">Fechar</button>');
    return out.length ? '<div id="dm-banners" class="dm-banners">' + out.join('') + '</div>' : '<div id="dm-banners"></div>';
  }
  function refreshBanners() {
    var el = document.getElementById('dm-banners');
    if (el) el.outerHTML = banners();
  }

  // ---------- tomas ----------
  var STATUS_INFO = {
    pendente: { label: 'Prevista', icon: 'schedule', cls: 'neutral' },
    por_registar: { label: 'Por registar', icon: 'pending_actions', cls: 'amber' },
    adiada: { label: 'Adiada', icon: 'snooze', cls: 'neutral' },
    inexistente: { label: 'Este horário não existe hoje (mudança de hora)', icon: 'update', cls: 'neutral' },
    taken: { label: 'Tomada', icon: 'check_circle', cls: 'ok' },
    not_taken: { label: 'Não tomada', icon: 'cancel', cls: 'muted' },
  };

  function slotRow(slot) {
    var info = STATUS_INFO[slot.status] || STATUS_INFO.pendente;
    var rec = slot.record;
    var sub = esc(slot.dosage);
    if (rec && rec.status === 'taken') sub += ' · registada às ' + new Date(rec.recordedAt).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    if (rec && rec.status === 'not_taken' && rec.notTakenReason) sub += ' · ' + esc(REASONS[rec.notTakenReason]);
    if (slot.status === 'adiada') sub += ' · lembrar às ' + new Date(slot.snoozedUntil).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    if (slot.kind === 'repetido' && !rec) sub += ' · esta hora repete-se hoje; conta a primeira vez';
    var stockNote = '';
    if (rec && rec.stock) {
      if (rec.stock.reason === 'insufficient_stock') stockNote = '<p class="slot-note slot-note--warn">Stock insuficiente: não foi descontado. Confirma o stock.</p>';
      else if (rec.stock.reason === 'stock_not_configured' && rec.status === 'taken') stockNote = '<p class="slot-note">Stock não configurado: nada foi descontado.</p>';
      else if (rec.stock.reason === 'covered_by_reference') stockNote = '<p class="slot-note">O stock não mudou: já houve uma contagem depois desta toma.</p>';
    }
    var data = ' data-slot="' + esc(slot.slotKey) + '" data-reminder="' + esc(slot.reminderId) + '" data-date="' + esc(slot.date) + '" data-time="' + esc(slot.time) + '"';
    var actions = '';
    if (!rec) {
      // Sprint 4: os três botões primeiro; o motivo (opcional, usado em "Não tomei") fica a seguir.
      var ic = function (n) { return '<span class="material-icons slot-btn__icon" aria-hidden="true">' + n + '</span>'; };
      actions = '<button type="button" class="slot-btn slot-btn--primary" data-action="dose-taken" data-op="' + oid() + '"' + data + '>' + ic('check') + 'Tomei</button>' +
        '<button type="button" class="slot-btn" data-action="dose-not-taken" data-op="' + oid() + '"' + data + '>' + ic('close') + 'Não tomei</button>' +
        (slot.status !== 'inexistente' ? '<button type="button" class="slot-btn slot-btn--ghost" data-action="dose-snooze" data-op="' + oid() + '"' + data + '>' + ic('snooze') + 'Adiar 15 min</button>' : '') +
        '<label class="slot-reason-wrap"><span class="slot-reason-label">Se não tomaste, porquê? (opcional)</span><select class="slot-reason" data-reason-for="' + esc(slot.slotKey) + '"><option value="">Não indicar</option>' +
        Object.keys(REASONS).map(function (k) { return '<option value="' + k + '">' + esc(REASONS[k]) + '</option>'; }).join('') + '</select></label>';
    } else if (rec.status === 'taken' || rec.status === 'not_taken') {
      var other = rec.status === 'taken' ? 'not_taken' : 'taken';
      var rdata = ' data-record="' + esc(rec.id) + '" data-rev="' + rec.revisions.length + '"';
      actions = '<button type="button" class="slot-btn slot-btn--fix" data-action="dose-change" data-to="' + other + '" data-op="' + oid() + '"' + rdata + '><span class="material-icons slot-btn__icon" aria-hidden="true">swap_horiz</span>' + (other === 'taken' ? 'Corrigir: tomei' : 'Corrigir: não tomei') + '</button>' +
        '<button type="button" class="slot-btn slot-btn--ghost" data-action="dose-void" data-op="' + oid() + '"' + rdata + '><span class="material-icons slot-btn__icon" aria-hidden="true">undo</span>Anular registo</button>';
    }
    return '<li class="slot-row slot-row--' + info.cls + '" data-slot-row="' + esc(slot.slotKey) + '" data-status="' + slot.status + '">' +
      '<div class="slot-time">' + esc(slot.time) + '</div>' +
      '<div class="slot-main"><p class="slot-name">' + esc(slot.medicationName) + '</p><p class="slot-sub">' + sub + '</p>' +
      '<p class="slot-status"><span class="material-icons text-base align-middle" aria-hidden="true">' + info.icon + '</span> ' + esc(info.label) + '</p>' + stockNote +
      '<div class="slot-actions">' + actions + '</div></div></li>';
  }

  function todaySlots() { var s = st(); return s ? DailyMedV2.slotsForDay(s, today(), Date.now()) : []; }

  var WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  function longDate(dateStr) {
    var p = dateStr.split('-').map(Number);
    var t = new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function minutesUntil(ms) { var m = Math.round((ms - Date.now()) / 60000); return m < 60 ? 'daqui a ' + m + ' min' : 'daqui a ' + Math.floor(m / 60) + ' h ' + (m % 60 ? (m % 60) + ' min' : ''); }

  /** Saudação pela hora local (sem nome: a app não guarda o nome do utilizador). */
  function greeting(d) { var h = d.getHours(); return h >= 5 && h < 12 ? 'Bom dia' : (h >= 12 && h < 20 ? 'Boa tarde' : 'Boa noite'); }
  var LINE_STATE = { taken: ['ok', 'tomada'], not_taken: ['not', 'não tomada'], por_registar: ['due', 'por registar'], adiada: ['snoozed', 'adiada'], pendente: ['upcoming', 'prevista'] };
  /**
   * "Linha do dia": as tomas de hoje numa régua de 24 h, na posição da hora e com a cor do estado calculado
   * por DailyMedV2.slotsForDay (não recalcula nada). Os horários inexistentes (mudança de hora) ficam de fora.
   */
  function dayLine(slots) {
    var now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
    var shown = slots.filter(function (x) { return LINE_STATE[x.status]; });
    if (!shown.length) return '';
    var pos = function (t) { var p = String(t).split(':'); return Math.round(1000 * ((+p[0]) * 60 + (+p[1])) / 1440) / 10; };
    var label = 'Linha do dia: ' + shown.map(function (x) { return x.time + ' ' + LINE_STATE[x.status][1]; }).join(', ') + '. Agora são ' + now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) + '.';
    var nowPct = Math.round(1000 * nowMin / 1440) / 10;
    // Antes de "agora": linha cheia (o que já aconteceu). Depois: tracejada (o que ainda está previsto).
    return '<div class="ds-dayline" id="day-line" role="img" aria-label="' + esc(label) + '">' +
      '<div class="ds-dayline__top" aria-hidden="true"><span class="ds-dayline__nowlabel' + (nowPct < 8 ? ' is-start' : nowPct > 92 ? ' is-end' : '') + '" style="left:' + nowPct + '%">Agora</span></div>' +
      '<div class="ds-dayline__track">' +
      '<span class="ds-dayline__past" style="width:' + nowPct + '%"></span>' +
      '<span class="ds-dayline__future" style="left:' + nowPct + '%"></span>' +
      shown.map(function (x) { return '<span class="ds-dayline__dot ds-dayline__dot--' + LINE_STATE[x.status][0] + '" data-line-slot="' + esc(x.slotKey) + '" data-state="' + x.status + '" style="left:' + pos(x.time) + '%"></span>'; }).join('') +
      '<span class="ds-dayline__now" style="left:' + nowPct + '%"></span></div>' +
      '<div class="ds-dayline__ticks" aria-hidden="true"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>24h</span></div></div>';
  }

  /** Frase factual sobre o dia: separa o que já devia ter acontecido do que ainda está previsto (sem avaliar). */
  function dayStatus(c) {
    if (c.registered === c.total) return 'Todas as tomas de hoje estão registadas.';
    var later = c.snoozed + c.upcoming;
    var past = c.due ? c.due + (c.due === 1 ? ' toma por registar.' : ' tomas por registar.') : 'Nada por registar até agora.';
    var fut = later ? ' ' + later + (later === 1 ? ' toma prevista' : ' tomas previstas') + ' para mais logo' + (c.snoozed ? ' (' + c.snoozed + (c.snoozed === 1 ? ' adiada)' : ' adiadas)') : '') + '.' : '';
    return past + fut;
  }

  function viewHomeV2() {
    var s = st();
    var slots = todaySlots();
    var c = DMInsights.daySummary(slots);
    var meds = getMedications();
    var lowOnly = meds.filter(function (m) { return DailyMedV2.isLowStock(s, m.id) && !DailyMedV2.openIssues(s, m.id).length; }).length;
    var review = meds.filter(function (m) { return DailyMedV2.openIssues(s, m.id).length > 0; }).length;
    var low = meds.filter(function (m) { return DailyMedV2.isLowStock(s, m.id) || DailyMedV2.openIssues(s, m.id).length; }).length;
    var expiring = meds.filter(function (m) { return getValidityStatus(m.expiryDate).type === 'soon'; }).length;
    var activeRems = s.reminders.filter(function (r) { return r.isActive; }).length;
    var next = DMInsights.nextDose(slots, Date.now());
    var pct = function (n) { return c.total ? Math.round(1000 * n / c.total) / 10 : 0; };

    var emptyBox = function (kind, icon, title, text, href, cta, primary) {
      return '<div class="ds-empty" id="home-empty" data-empty="' + kind + '"><div class="ds-empty__art"><span class="material-icons" aria-hidden="true">' + icon + '</span></div>' +
        '<p class="ds-empty__title">' + title + '</p>' + (text ? '<p class="ds-empty__text">' + text + '</p>' : '') +
        '<a href="' + href + '" class="ds-btn ' + (primary ? 'ds-btn--primary' : 'ds-btn--secondary') + '">' + cta + '</a></div>';
    };
    var empty;
    if (!meds.length) empty = emptyBox('no-meds', 'medication', 'Ainda não tens medicamentos.', 'Adiciona o primeiro e depois cria um lembrete com os horários.', '#medicacao-adicionar', 'Adicionar medicamento', true);
    else if (!activeRems) empty = emptyBox('no-reminders', 'notifications_none', 'Ainda não há lembretes ativos.', 'Cria um lembrete para veres aqui as tomas de cada dia.', '#lembretes-novo', 'Criar lembrete', true);
    else empty = emptyBox('no-slots', 'event_available', 'Não há tomas previstas para hoje.', '', '#calendario', 'Ver calendário', false);
    var list = slots.length ? '<ul class="slot-list ds-slots" id="slots-today">' + slots.map(slotRow).join('') + '</ul>' : empty;

    // Contagens em dois grupos: o que já aconteceu (ou devia) e o que ainda está previsto. O ponto repete a cor da barra e da linha do dia.
    var chip = function (x) { return '<li class="day-chip day-chip--' + x[0] + '" data-count="' + x[0] + '"><span class="day-chip__n">' + x[2] + '</span><span class="day-chip__l"><span class="day-chip__dot" aria-hidden="true"></span>' + x[1] + '</span></li>'; };
    var chips = '<div class="ds-counts" role="group" aria-label="Resumo do dia">' +
      '<div class="ds-counts__group ds-counts__group--now"><p class="ds-counts__title" id="counts-now">Até agora</p><ul class="day-chips" aria-labelledby="counts-now">' +
      [['taken', 'Tomadas', c.taken], ['not_taken', 'Não tomadas', c.notTaken], ['due', 'Por registar', c.due]].map(chip).join('') + '</ul></div>' +
      '<div class="ds-counts__group ds-counts__group--later"><p class="ds-counts__title" id="counts-later">Mais logo</p><ul class="day-chips" aria-labelledby="counts-later">' +
      [['snoozed', 'Adiadas', c.snoozed], ['upcoming', 'Previstas', c.upcoming]].map(chip).join('') + '</ul></div></div>';

    var nextHtml = next
      ? '<a href="#lembretes" class="ds-next" id="next-dose"><span class="ds-next__icon material-icons" aria-hidden="true">alarm</span><span class="ds-next__body"><span class="ds-next__label">Próxima toma · ' + esc(minutesUntil(next.at)) + (next.slot.status === 'adiada' ? ' (adiada)' : '') + '</span>' +
        '<span class="ds-next__text"><strong>' + esc(next.slot.time) + '</strong> ' + esc(next.slot.medicationName) + (next.slot.dosage ? ' ' + esc(next.slot.dosage) : '') + '</span></span><span class="material-icons ds-next__chev" aria-hidden="true">chevron_right</span></a>'
      : (c.total ? '<p class="ds-next ds-next--none" id="next-dose">' + (c.due ? 'Há ' + c.due + (c.due === 1 ? ' toma' : ' tomas') + ' por registar.' : 'Não há mais tomas previstas para hoje.') + '</p>' : '');

    var alert = function (id, href, tone, icon, title, sub, n) {
      return '<a href="' + href + '" class="ds-alert ds-alert--' + tone + '" id="' + id + '"><span class="ds-alert__icon material-icons" aria-hidden="true">' + icon + '</span>' +
        '<span class="ds-alert__body"><span class="ds-alert__title">' + title + '</span><span class="ds-alert__sub">' + sub + '</span></span><span class="ds-alert__n">' + n + '</span></a>';
    };
    var alerts = [];
    if (lowOnly) alerts.push(alert('alert-low', '#medicacao-armario?filter=baixo', 'danger', 'inventory_2', 'Stock baixo', '5 tomas ou menos', lowOnly));
    if (review) alerts.push(alert('alert-review', '#medicacao-armario?filter=baixo', 'warn', 'rule', 'Stock por confirmar', 'Faltou stock numa toma: confirma a quantidade', review));
    if (expiring) alerts.push(alert('alert-expiring', '#medicacao-armario?filter=expirando', 'warn', 'event_busy', 'Validade próxima', 'Medicamentos a expirar', expiring));

    var shortcut = function (href, icon, label, id, primary) {
      return '<a href="' + href + '" class="home-action ds-shortcut' + (primary ? ' ds-shortcut--primary' : '') + '"' + (id ? ' id="' + id + '"' : '') + '><span class="ds-shortcut__icon material-icons" aria-hidden="true">' + icon + '</span><span class="ds-shortcut__label">' + label + '</span></a>';
    };

    var hero = '<section class="ds-card ds-card--hero ds-today" aria-label="Resumo de hoje">' +
      (c.total
        ? '<p class="ds-today__big" id="progress-today"><span class="ds-today__n">' + c.registered + '</span> de ' + c.total + ' tomas registadas</p>' +
          '<p class="ds-today__status" id="day-status">' + esc(dayStatus(c)) + '</p>' +
          '<div class="ds-progress" role="img" aria-label="' + c.taken + ' tomadas, ' + c.notTaken + ' não tomadas, ' + c.due + ' por registar, ' + (c.snoozed + c.upcoming) + ' previstas para mais logo">' +
          '<span class="ds-progress__ok progress-bar__taken" style="width:' + pct(c.taken) + '%"></span><span class="ds-progress__not progress-bar__not" style="width:' + pct(c.notTaken) + '%"></span>' +
          '<span class="ds-progress__due" style="width:' + pct(c.due) + '%"></span><span class="ds-progress__later" style="width:' + pct(c.snoozed + c.upcoming) + '%"></span></div>' +
          dayLine(slots) + chips
        : '<p class="ds-today__big ds-today__big--empty" id="progress-today" data-empty="true">Sem tomas previstas para hoje</p>') + // sem "0 de 0" nem contagens a zero
      (c.nonexistent ? '<p class="ds-today__note" id="day-nonexistent">' + c.nonexistent + ' horário(s) não existe(m) hoje por causa da mudança de hora e não conta(m) como em falta.</p>' : '') +
      nextHtml + '</section>';

    return '<div class="ds-page ds-home">' +
      '<header class="ds-topbar"><img src="logo.png" alt="DailyMed" class="ds-topbar__logo" />' +
      '<a href="#definicoes" class="ds-iconbtn" aria-label="Definições"><span class="material-icons" aria-hidden="true">settings</span></a></header>' +
      '<main class="ds-main">' +
      '<div class="ds-pagehead"><h1 class="ds-greeting">' + greeting(new Date()) + '</h1><p class="ds-subtitle" id="day-date">' + esc(longDate(today())) + '</p></div>' +
      hero +
      '<section class="ds-section" aria-labelledby="h-slots"><div class="ds-section__head"><h2 class="ds-h2 section-label" id="h-slots">Tomas de hoje</h2><a href="#lembretes" class="ds-link">Lembretes</a></div>' + list + '</section>' +
      (alerts.length ? '<section class="ds-section" aria-labelledby="h-alerts"><h2 class="ds-h2 section-label" id="h-alerts">Atenção</h2><div class="ds-alerts">' + alerts.join('') + '</div></section>' : '') +
      '<span class="sr-only" id="low-stock-count">' + low + '</span>' +
      '<section class="ds-section" aria-labelledby="h-shortcuts"><h2 class="ds-h2 section-label" id="h-shortcuts">Atalhos</h2>' +
      '<div class="ds-shortcuts ds-shortcuts--primary">' +
      shortcut('#medicacao-adicionar', 'add', 'Adicionar medicamento', 'shortcut-add-med', true) +
      shortcut('#lembretes-novo', 'alarm_add', 'Criar lembrete', 'shortcut-add-reminder', true) + '</div>' +
      '<div class="ds-shortcuts">' +
      shortcut('#medicacao-armario', 'medication', 'Armário', 'shortcut-cabinet') +
      shortcut('#medicacao-historico', 'history', 'Histórico', 'shortcut-history') +
      shortcut('#calendario', 'calendar_month', 'Calendário', 'shortcut-calendar') +
      shortcut('#relatorio', 'description', 'Relatório', 'shortcut-report') +
      '</div></section></main></div>';
  }

  // ---------- calendário ----------
  var MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var REC_LABEL = { taken: 'Tomada', not_taken: 'Não tomada', legacy_unverified: 'Importada (não confirmada)' };
  var REC_ICON = { taken: 'check_circle', not_taken: 'remove_circle_outline', legacy_unverified: 'help_outline' };
  var REC_BADGE = { taken: 'ds-badge--ok', not_taken: '', legacy_unverified: 'ds-badge--legacy' };
  function hhmm(iso) { return iso ? new Date(iso).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) : ''; }
  function shortDay(d) { return +d.slice(8, 10) + '/' + +d.slice(5, 7); }
  /** Quando foi registada (só a hora, ou o dia e a hora se foi registada noutro dia). */
  function recordedText(r) {
    if (!r.recordedAt) return '';
    var d = DailyMedV2.localDateStr(new Date(r.recordedAt));
    return 'registada ' + (d !== r.scheduledDate ? 'a ' + shortDay(d) + ' ' : '') + 'às ' + hhmm(r.recordedAt);
  }
  /** Cartão de um registo (calendário e histórico). Só lê o registo; não deduz nada. */
  function recordItem(r, cls) {
    var legacy = r.status === 'legacy_unverified';
    var t = r.scheduledTime || String(r.legacyLocalDateTime || '').slice(11, 16);
    var meta = legacy ? 'Registo importado da versão anterior — estado não confirmado'
      : [recordedText(r), r.status === 'not_taken' && r.notTakenReason ? REASONS[r.notTakenReason] : '', r.revisions && r.revisions.length > 1 ? 'corrigido ' + (r.revisions.length - 1) + (r.revisions.length === 2 ? ' vez' : ' vezes') : ''].filter(Boolean).join(' · ');
    return '<li class="' + cls + ' ds-rec ds-rec--' + esc(r.status) + '" data-record="' + esc(r.id) + '" data-status="' + esc(r.status) + '">' +
      '<span class="ds-rec__time">' + esc(t || '—') + (legacy ? '' : '<span class="ds-rec__timel">previsto</span>') + '</span>' +
      '<span class="ds-rec__mark ds-mark ds-mark--' + esc(r.status) + '" aria-hidden="true"></span>' +
      '<span class="ds-rec__main cal-rec__main"><strong class="ds-rec__name">' + esc(r.medicationSnapshot.name) + '</strong>' + (r.medicationSnapshot.dosage ? ' <span class="ds-rec__dose">' + esc(r.medicationSnapshot.dosage) + '</span>' : '') +
      '<span class="ds-rec__status cal-rec__status"><span class="ds-badge ' + REC_BADGE[r.status] + '"><span class="material-icons" aria-hidden="true">' + REC_ICON[r.status] + '</span>' + esc(legacy ? 'Importada' : REC_LABEL[r.status]) + '</span>' +
      (meta ? '<span class="ds-rec__meta">' + esc(meta) + '</span>' : '') + '</span></span></li>';
  }

  function viewCalendar(params) {
    var s = st();
    var top = '<header class="ds-topbar"><button type="button" class="back-btn ds-iconbtn" data-back="#home" aria-label="Voltar"><span class="material-icons" aria-hidden="true">arrow_back</span></button>' +
      '<img src="logo.png" alt="DailyMed" class="ds-topbar__logo" /><span class="ds-topbar__spacer" aria-hidden="true"></span></header>';
    var head = '<div class="ds-pagehead"><h1 class="ds-greeting">Calendário</h1><p class="ds-subtitle">As tomas que registaste, dia a dia.</p></div>';
    if (!s) {
      var ls = DMStore.status().loadedStatus;
      // Em recuperação ou com uma atualização por concluir não se sugere "atualizar": mostra-se o estado real.
      var body = (ls === 'damaged' || ls === 'migrating')
        ? '<div class="ds-empty" id="cal-unavailable" data-reason="recovery"><div class="ds-empty__art"><span class="material-icons" aria-hidden="true">lock_clock</span></div><p class="ds-empty__title">O calendário está indisponível por agora.</p><p class="ds-empty__text">Os dados estão em recuperação. Nada foi alterado nem apagado.</p><a href="#atualizar-dados" class="ds-btn ds-btn--secondary">Ver recuperação</a></div>'
        : '<div class="ds-empty" id="cal-unavailable" data-reason="v1"><div class="ds-empty__art"><span class="material-icons" aria-hidden="true">calendar_month</span></div><p class="ds-empty__title">O calendário precisa da versão 2 dos dados.</p><p class="ds-empty__text">Usa os registos de cada horário, que só existem na versão 2. Os teus dados estão na versão 1 e não são alterados sem o teu pedido.</p><a href="#atualizar-dados" class="ds-btn ds-btn--secondary">Saber mais</a></div>';
      return '<div class="ds-page ds-calendario">' + top + '<main class="ds-main" id="calendar">' + head + body + '</main></div>';
    }
    var td = today();
    var sel = DailyMedV2.isValidDateStr(params.d) ? params.d : td;
    var ym = /^\d{4}-\d{2}$/.test(params.m || '') ? params.m : sel.slice(0, 7);
    var Y = +ym.slice(0, 4), M = +ym.slice(5, 7);
    if (M < 1 || M > 12) { Y = +td.slice(0, 4); M = +td.slice(5, 7); }
    var medId = params.med || '';
    var byDate = DMInsights.recordsByDate(s, { medicationId: medId || null });
    var meds = s.medications.filter(function (m) { return !m.removedAt || s.doseRecords.some(function (r) { return r.medicationId === m.id; }); });
    var qs = function (o) { var p = { m: o.m || ym, d: o.d || sel }; if (medId) p.med = medId; return '#calendario?' + Object.keys(p).map(function (k) { return k + '=' + encodeURIComponent(p[k]); }).join('&'); };
    var prev = M === 1 ? (Y - 1) + '-12' : Y + '-' + (M - 1 < 10 ? '0' : '') + (M - 1);
    var nextM = M === 12 ? (Y + 1) + '-01' : Y + '-' + (M + 1 < 10 ? '0' : '') + (M + 1);
    var todayOpen = DailyMedV2.slotsForDay(s, td, Date.now()).filter(function (x) { return (!medId || x.medicationId === medId) && !x.record && x.status !== 'inexistente'; });
    var todaySlotsList = sel === td ? todayOpen : [];
    var weeks = DMInsights.monthGrid(Y, M);
    // Só um dia entra na ordem do Tab (o escolhido, ou o dia 1 se o escolhido não está nesta grelha); as setas movem entre dias.
    var gridDates = [].concat.apply([], weeks.map(function (w) { return w.map(function (c) { return c.date; }); }));
    var focusDate = gridDates.indexOf(sel) !== -1 ? sel : ym + '-01';
    var monthName = MONTHS[M - 1].charAt(0).toUpperCase() + MONTHS[M - 1].slice(1) + ' ' + Y;
    var grid = '<table class="cal-grid ds-calgrid" id="cal-grid" role="grid" aria-label="' + esc(monthName) + '"><thead><tr>' + WEEKDAYS.map(function (w) { return '<th scope="col">' + w + '</th>'; }).join('') + '</tr></thead><tbody>' +
      weeks.map(function (w) {
        return '<tr>' + w.map(function (cell) {
          var c = DMInsights.countRecords(byDate[cell.date]);
          var pend = cell.date === td ? todayOpen.length : 0;
          // Cada estado tem forma própria (não só cor) e o nome completo está no aria-label e na legenda.
          var marks = (c.taken ? '<span class="cal-dot ds-mark ds-mark--taken"></span>' : '') + (c.notTaken ? '<span class="cal-dot ds-mark ds-mark--not_taken"></span>' : '') +
            (c.legacy ? '<span class="cal-dot ds-mark ds-mark--legacy_unverified"></span>' : '') + (pend ? '<span class="cal-dot ds-mark ds-mark--pending"></span>' : '');
          var label = cell.day + ' de ' + MONTHS[+cell.date.slice(5, 7) - 1] + ': ' + (c.total ? c.taken + ' tomada(s), ' + c.notTaken + ' não tomada(s)' + (c.legacy ? ', ' + c.legacy + ' importada(s)' : '') : 'sem registos') + (pend ? ', ' + pend + ' sem registo hoje' : '') + (cell.date === td ? ' (hoje)' : '');
          return '<td class="cal-cell' + (cell.inMonth ? '' : ' cal-cell--out') + (cell.date === sel ? ' cal-cell--sel' : '') + (cell.date === td ? ' cal-cell--today' : '') + '">' +
            '<a href="' + qs({ d: cell.date, m: cell.date.slice(0, 7) }) + '" class="cal-day" id="cal-d-' + cell.date + '" data-date="' + cell.date + '" data-taken="' + c.taken + '" data-not="' + c.notTaken + '" data-legacy="' + c.legacy + '" data-pending="' + pend + '" aria-label="' + esc(label) + '"' + (cell.date === sel ? ' aria-current="date"' : '') + (cell.date === focusDate ? '' : ' tabindex="-1"') + '>' +
            '<span class="cal-day__n">' + cell.day + '</span><span class="cal-day__marks" aria-hidden="true">' + marks + '</span></a></td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
    var legend = '<ul class="ds-legend cal-legend" aria-label="Legenda"><li><span class="ds-mark ds-mark--taken" aria-hidden="true"></span>Tomada</li><li><span class="ds-mark ds-mark--not_taken" aria-hidden="true"></span>Não tomada</li>' +
      '<li><span class="ds-mark ds-mark--legacy_unverified" aria-hidden="true"></span>Importada (não confirmada)</li><li><span class="ds-mark ds-mark--pending" aria-hidden="true"></span>Sem registo (só hoje)</li></ul>';
    var dayRecs = byDate[sel] || [];
    var dayList = dayRecs.length ? '<ul class="cal-day-list ds-recs" id="cal-day-records">' + dayRecs.map(function (r) { return recordItem(r, 'cal-rec'); }).join('') + '</ul>'
      : '<p class="ds-note" id="cal-day-records" data-empty="true">Sem registos neste dia.' + (sel < td ? ' Não ter registo não quer dizer que não tomaste: só mostra o que foi registado na app.' : '') + '</p>';
    var pendHtml = todaySlotsList.length ? '<p class="ds-rem__label ds-day__sub">Ainda sem registo hoje</p><ul class="cal-day-list ds-recs" id="cal-day-pending">' + todaySlotsList.map(function (x) {
      var lab = x.status === 'por_registar' ? 'Por registar' : x.status === 'adiada' ? 'Adiada' : 'Prevista';
      return '<li class="cal-rec ds-rec ds-rec--pending"><span class="ds-rec__time">' + esc(x.time) + '<span class="ds-rec__timel">previsto</span></span><span class="ds-rec__mark ds-mark ds-mark--pending" aria-hidden="true"></span><span class="ds-rec__main cal-rec__main"><strong class="ds-rec__name">' + esc(x.medicationName) + '</strong>' + (x.dosage ? ' <span class="ds-rec__dose">' + esc(x.dosage) + '</span>' : '') +
        '<span class="ds-rec__status cal-rec__status"><span class="ds-badge ' + (x.status === 'por_registar' ? 'ds-badge--warn' : 'ds-badge--brand') + '">' + lab + '</span></span></span></li>';
    }).join('') + '</ul><a href="#home" class="ds-btn ds-btn--secondary ds-btn--block">Registar na Home</a>' : '';
    var w = DMInsights.weekSummary(byDate, sel);
    var stat = function (n, l, k) { return '<li class="ds-weekstat ds-weekstat--' + k + '"><span class="ds-mark ds-mark--' + k + '" aria-hidden="true"></span><span class="ds-weekstat__n">' + n + '</span><span class="ds-weekstat__l">' + l + '</span></li>'; };
    var week = '<section class="ds-card ds-week" id="cal-week" aria-labelledby="cal-week-title"><h2 class="ds-h3 med-detail-title" id="cal-week-title">Semana de ' + shortDay(w.from) + ' a ' + shortDay(w.to) + '</h2>' +
      (w.total ? '<ul class="ds-weekstats">' + stat(w.taken, 'Tomadas', 'taken') + stat(w.notTaken, 'Não tomadas', 'not_taken') + (w.legacy ? stat(w.legacy, 'Importadas', 'legacy_unverified') : '') + '</ul>' : '') +
      (w.total ? '<p class="ds-note" id="cal-week-text">' + w.total + (w.total === 1 ? ' registo' : ' registos') + ' em ' + w.daysWithRecords + (w.daysWithRecords === 1 ? ' dia' : ' dias') + ': ' + w.taken + ' tomada(s), ' + w.notTaken + ' não tomada(s)' + (w.legacy ? ', ' + w.legacy + ' importada(s)' : '') + '.</p>'
        : '<p class="ds-note" id="cal-week-text">Sem registos nesta semana.</p>') +
      '<p class="ds-help">Contagem dos registos que existem. Não é uma avaliação.</p></section>';
    var medSel = '<div class="ds-filterrow"><label for="cal-med" class="ds-filterrow__label">Medicamento</label><select id="cal-med" class="ds-select"><option value="">Todos</option>' +
      meds.map(function (m) { return '<option value="' + esc(m.id) + '"' + (m.id === medId ? ' selected' : '') + '>' + esc(m.name) + (m.removedAt ? ' (removido)' : '') + '</option>'; }).join('') + '</select></div>' +
      (medId ? '<p class="ds-help">Os registos importados da versão anterior só aparecem em "Todos".</p>' : '');
    return '<div class="ds-page ds-calendario">' + top + '<main class="ds-main" id="calendar">' + head +
      '<div class="ds-section">' + medSel + '</div>' +
      '<section class="ds-card ds-month" aria-labelledby="cal-title">' +
      '<div class="cal-head ds-month__head"><a href="' + qs({ m: prev, d: prev + '-01' }) + '" class="cal-nav ds-iconbtn" id="cal-prev" aria-label="Mês anterior" data-replace="1"><span class="material-icons" aria-hidden="true">chevron_left</span></a>' +
      '<h2 class="cal-title ds-month__title" id="cal-title" aria-live="polite">' + esc(monthName) + '</h2>' +
      '<a href="' + qs({ m: nextM, d: nextM + '-01' }) + '" class="cal-nav ds-iconbtn" id="cal-next" aria-label="Mês seguinte" data-replace="1"><span class="material-icons" aria-hidden="true">chevron_right</span></a></div>' +
      grid + legend +
      '<p class="ds-help ds-month__note" id="cal-note">Dias sem marcas não têm registos na app. Isso não quer dizer que não tomaste.</p>' +
      (sel !== td || ym !== td.slice(0, 7) ? '<a href="' + qs({ d: td, m: td.slice(0, 7) }) + '" class="ds-link ds-month__today cal-nav" id="cal-today">Voltar a hoje</a>' : '') +
      '</section>' +
      '<section class="ds-section ds-day" aria-live="polite" aria-labelledby="cal-day-title"><h2 class="ds-h2" id="cal-day-title">' + esc(longDate(sel)) + (sel === td ? ' <span class="ds-badge ds-badge--brand">Hoje</span>' : '') + '</h2>' + dayList + pendHtml + '</section>' +
      week +
      '<a href="#medicacao-historico' + (medId ? '?med=' + encodeURIComponent(medId) : '') + '" class="ds-btn ds-btn--secondary ds-btn--block" id="cal-full-history"><span class="material-icons" aria-hidden="true">history</span>Ver histórico completo</a>' +
      '</main></div>';
  }

  // ---------- relatório de medicação ----------
  /**
   * Relatório de Medicação (v1 e v2). Os dados vêm só de DMInsights.reportData (a mesma fonte do Sprint 3);
   * nada é gravado, enviado ou deduzido. Campos sem informação não aparecem.
   */
  function viewReport(params) {
    params = params || {};
    var s = isV2() ? st() : null;
    var data = DMInsights.reportData(getMedications(), getReminders(), s, new Date());
    var onlyActive = params.incluir === 'ativos';
    var rowsAll = data.rows, rowsShown = onlyActive ? rowsAll.filter(function (r) { return r.active; }) : rowsAll;
    var nActive = data.activeCount, nInactive = rowsAll.length - nActive;
    var nStock = rowsShown.filter(function (r) { return r.stock; }).length;
    var gen = new Date(data.generatedAt);
    var genTxt = gen.toLocaleDateString('pt-PT', { day: '2-digit', month: 'long', year: 'numeric' }) + ', ' + gen.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    var line = function (label, value, cls) { return value ? '<span class="report-line' + (cls ? ' ' + cls : '') + '"><span class="report-k">' + label + ':</span> ' + esc(value) + '</span>' : ''; };
    var none = '<span class="report-na">Sem informação registada</span>';
    var period = function (sc) {
      if (sc.startDate && sc.endDate) return fmtDayPt(sc.startDate) + ' a ' + fmtDayPt(sc.endDate);
      if (sc.startDate) return 'desde ' + fmtDayPt(sc.startDate);
      if (sc.endDate) return 'até ' + fmtDayPt(sc.endDate);
      return '';
    };
    var rows = rowsShown.map(function (r) {
      var exp = r.expiryDate ? formatDateYMD(r.expiryDate) : null;
      var v = r.expiryDate ? getValidityStatus(r.expiryDate).type : null;
      var use = line('Posologia', r.posology) + line('Indicação', r.indication) + (r.notes ? line('Notas', cleanNotesFromLegacy(r.notes), 'report-notes') : '');
      var sched = r.times.length ? '<span class="report-times">' + esc(r.times.join(' · ')) + '</span>' + r.schedules.map(function (sc) {
        var pd = period(sc); if (!pd) return '';
        return '<span class="report-line">' + (r.schedules.length > 1 ? esc(sc.times.join(' · ')) + ': ' : '') + esc(pd) + '</span>';
      }).join('') : '<span class="report-na">Sem lembretes ativos</span>';
      var stockTxt = r.stock ? '<span class="report-strong">' + esc(num(r.stock.quantity) + ' ' + (r.stock.unit === 'unidades' ? 'unidades' : unitLabel(r.stock.unit, r.stock.quantity))) + '</span>' + (r.stock.toConfirm ? '<span class="report-line report-warn">Stock por confirmar</span>' : '') +
        (r.amountPerDose != null && r.stock.unit !== 'unidades' ? '<span class="report-line">' + esc(num(r.amountPerDose) + ' ' + unitLabel(r.stock.unit, r.amountPerDose)) + ' por toma</span>' : '')
        : '<span class="report-na">Não configurado</span>';
      return '<tr class="report-row' + (r.active ? '' : ' report-row--inactive') + '" data-med="' + esc(r.id) + '">' +
        '<th scope="row" data-label="Medicamento"><span class="report-name">' + esc(r.name) + '</span>' + (r.dosage ? '<span class="report-dose">' + esc(r.dosage) + '</span>' : '') +
        '<span class="report-state report-state--' + (r.active ? 'on' : 'off') + '">' + (r.active ? 'Ativo' : 'Inativo') + '</span>' +
        (r.substance ? '<span class="report-sub">' + esc(r.substance) + '</span>' : '') + line('Fabricante', r.manufacturer) + line('Categoria', r.category) + '</th>' +
        '<td data-label="Utilização">' + (use || none) + '</td>' +
        '<td data-label="Horários">' + sched + '</td>' +
        '<td data-label="Stock">' + stockTxt + '</td>' +
        '<td data-label="Validade">' + (exp ? '<span class="report-strong">' + esc(exp) + '</span>' + (v === 'expired' ? '<span class="report-line report-alert">Expirado</span>' : v === 'soon' ? '<span class="report-line report-warn">Expira em breve</span>' : '') : '<span class="report-na">Sem data</span>') + '</td></tr>';
    }).join('');
    var chip = function (key, label, n) {
      var on = (key === 'ativos') === onlyActive;
      return '<a href="#relatorio' + (key === 'ativos' ? '?incluir=ativos' : '') + '" class="ds-chip" id="report-include-' + key + '" data-replace="1"' + (on ? ' aria-current="true"' : '') + '>' + label + ' (' + n + ')</a>';
    };
    var emptyDoc = !rowsAll.length ? '<p class="report-empty" id="report-empty">Ainda não há medicamentos registados.</p>'
      : '<p class="report-empty" id="report-empty">Não há medicamentos ativos. Escolhe "Todos" para incluir os inativos.</p>';
    var intro = '<section class="ds-card report-intro no-print" aria-labelledby="report-intro-title">' +
      '<h2 class="ds-h3" id="report-intro-title">' + rowsShown.length + (rowsShown.length === 1 ? ' medicamento incluído' : ' medicamentos incluídos') + '</h2>' +
      '<p class="ds-note" id="report-intro-meta">' + nActive + (nActive === 1 ? ' ativo' : ' ativos') + ' · ' + nInactive + (nInactive === 1 ? ' inativo' : ' inativos') + '. Gerado agora, ' + esc(genTxt) + ', neste dispositivo: nada é enviado para a internet.</p>' +
      (rowsAll.length ? '<div class="report-include"><p class="ds-label" id="report-include-label">Incluir</p><nav class="ds-chips" aria-labelledby="report-include-label">' + chip('todos', 'Todos', rowsAll.length) + chip('ativos', 'Só ativos', nActive) + '</nav>' +
        '<p class="ds-help">' + (onlyActive ? 'Os medicamentos inativos ficam de fora deste documento. Os dados da app não mudam.' : 'Inclui os inativos, marcados como "Inativo". Os medicamentos removidos não aparecem.') + '</p></div>' : '') +
      (rowsShown.length ? '<div class="report-toolbar"><button type="button" class="ds-btn ds-btn--primary ds-btn--block ds-btn--lg" id="btn-print-report" data-action="print-report"><span class="material-icons" aria-hidden="true">print</span>Imprimir / Guardar como PDF</button>' +
        '<p class="ds-help">No ecrã de impressão, escolhe "Guardar como PDF" no destino para ficares com um ficheiro.</p></div>'
        : '<a href="#medicacao-adicionar" class="ds-btn ds-btn--secondary ds-btn--block">Adicionar medicamento</a>') +
      '</section>';
    var doc = '<article class="report" id="report" aria-labelledby="report-title">' +
      '<header class="report-head"><div class="report-brandrow"><img src="logo.png" alt="DailyMed" class="report-logo" /></div>' +
      '<div class="report-headmain"><h2 class="report-title" id="report-title">Relatório Pessoal de Medicação</h2>' +
      '<p class="report-meta">Gerado em <time id="report-generated" datetime="' + esc(data.generatedAt) + '">' + esc(genTxt) + '</time> · Versão do relatório: 2 · Dados da app: versão ' + (s ? '2' : '1') + '</p></div></header>' +
      '<p class="report-purpose">Compilação informativa dos medicamentos, horários e notas que a pessoa registou na app DailyMed.</p>' +
      '<p class="report-person">Nome: <span class="report-blank" aria-label="espaço para escrever o nome à mão"></span></p>' +
      '<p class="report-disclaimer" id="report-disclaimer"><strong>Informação introduzida pelo utilizador. Deve ser confirmada com um profissional de saúde.</strong> Este documento não é uma receita, prescrição ou recomendação médica.</p>' +
      (rowsShown.length ? (function () { var a1 = rowsShown.filter(function (r) { return r.active; }).length, i1 = rowsShown.length - a1;
        return '<ul class="report-summary" id="report-summary" aria-label="Resumo"><li><strong>' + a1 + '</strong> ' + (a1 === 1 ? 'ativo' : 'ativos') + '</li><li><strong>' + i1 + '</strong> ' + (i1 === 1 ? 'inativo' : 'inativos') + '</li><li><strong>' + nStock + '</strong> com ' + (s ? 'stock configurado' : 'quantidade registada') + '</li></ul>'; })() : '') +
      (rowsShown.length ? '<table class="report-table" id="report-table"><thead><tr><th scope="col">Medicamento</th><th scope="col">Utilização</th><th scope="col">Horários</th><th scope="col">Stock</th><th scope="col">Validade</th></tr></thead><tbody>' + rows + '</tbody></table>' : emptyDoc) +
      '<footer class="report-foot" id="report-foot"><p class="report-foot__note">Informação introduzida pelo utilizador. Este documento não constitui uma prescrição médica nem substitui a orientação de um profissional de saúde. Confirma sempre a medicação, posologia e horários com um profissional de saúde.</p>' +
      '<p class="report-foot__legend">Posologia, indicação, horários e notas tal como foram escritos na app. Os campos sem informação não são mostrados.</p></footer>' +
      '</article>';
    return '<div class="ds-page ds-relatorio">' +
      '<header class="ds-topbar subpage-header"><button type="button" class="back-btn ds-iconbtn" data-back="#home" aria-label="Voltar"><span class="material-icons" aria-hidden="true">arrow_back</span></button>' +
      '<img src="logo.png" alt="DailyMed" class="ds-topbar__logo" /><span class="ds-topbar__spacer" aria-hidden="true"></span></header>' +
      '<main class="ds-main">' +
      '<div class="ds-pagehead no-print"><h1 class="ds-greeting">Relatório de Medicação</h1><p class="ds-subtitle">Uma compilação dos dados que registaste, para consultares, imprimires ou mostrares a um profissional de saúde.</p></div>' +
      intro +
      '<section class="report-preview" aria-labelledby="report-preview-title"><h2 class="ds-h3 no-print" id="report-preview-title">Pré-visualização</h2>' +
      '<p class="ds-help no-print">Assim fica o documento. No papel, os medicamentos ficam numa tabela A4 com o cabeçalho repetido em cada página.</p>' + doc + '</section>' +
      '</main></div>';
  }

  /** Estado de um lembrete para mostrar (não altera nada): desativado, agendado, terminado ou ativo. */
  function reminderState(r, day) {
    if (!r.isActive) return { key: 'off', label: 'Desativado', badge: '' };
    if (r.startDate && r.startDate > day) return { key: 'scheduled', label: 'Agendado', badge: 'ds-badge--brand' };
    if (r.endDate && r.endDate < day) return { key: 'ended', label: 'Terminado', badge: '' };
    return { key: 'on', label: 'Ativo', badge: 'ds-badge--ok' };
  }
  function reminderPeriod(r, day) {
    var st0 = reminderState(r, day);
    if (st0.key === 'scheduled') return 'Começa a ' + fmtDayPt(r.startDate) + (r.endDate ? ' e termina a ' + fmtDayPt(r.endDate) : '');
    if (st0.key === 'ended') return 'Terminou a ' + fmtDayPt(r.endDate);
    if (r.endDate) return 'Todos os dias até ' + fmtDayPt(r.endDate);
    return 'Todos os dias' + (r.startDate ? ', desde ' + fmtDayPt(r.startDate) : '') + ' · sem data de fim';
  }
  function sortedTimes(r) { return (r.times || []).slice().sort(); }

  function reminderCard(s, r, slots, day, flashId) {
    var med = DailyMedV2.findMed(s, r.medicationId);
    var name = med ? med.name : 'Medicamento';
    var view = med ? getMedicationById(med.id) : null; // mesma origem da fotografia que o Armário usa
    var img = view ? DailyMedImages.safeImageSrc(view.imageUri) : null;
    var thumb = img ? '<img src="' + esc(img) + '" alt="" class="ds-rem__thumb" />' : '<span class="ds-rem__thumb ds-rem__thumb--empty" aria-hidden="true"><span class="material-icons">medication</span></span>';
    var state = reminderState(r, day);
    var mySlots = r.isActive ? slots.filter(function (x) { return x.reminderId === r.id; }) : [];
    var times = sortedTimes(r);
    return '<article class="ds-rem ds-rem--' + state.key + (flashId === r.id ? ' is-confirmed' : '') + '" data-reminder-card="' + esc(r.id) + '" aria-labelledby="rem-name-' + esc(r.id) + '">' +
      '<div class="ds-rem__head">' + thumb +
      '<div class="ds-rem__title"><h3 class="ds-rem__name" id="rem-name-' + esc(r.id) + '">' + esc(name) + '</h3>' + (med && med.dosage ? '<p class="ds-rem__dose">' + esc(med.dosage) + '</p>' : '') + '</div>' +
      '<span class="ds-badge ' + state.badge + ' ds-rem__state">' + state.label + '</span></div>' +
      '<div class="ds-rem__when"><p class="ds-rem__label">' + (times.length === 1 ? 'Horário' : 'Horários') + '</p><ul class="ds-rem__times">' + times.map(function (t) { return '<li class="ds-time">' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '<p class="ds-rem__period"><span class="material-icons" aria-hidden="true">event</span>' + esc(reminderPeriod(r, day)) + '</p></div>' +
      (r.isActive ? (mySlots.length
        ? '<div class="ds-rem__today"><p class="ds-rem__label">Tomas de hoje</p><ul class="slot-list ds-slots ds-slots--compact">' + mySlots.map(slotRow).join('') + '</ul></div>'
        : '<p class="ds-rem__none">Sem tomas previstas para hoje.</p>') : '') +
      (flashId === r.id ? '<p class="ds-message ds-message--ok ds-rem__saved" role="status"><span class="material-icons" aria-hidden="true">check_circle</span>Lembrete guardado.</p>' : '') +
      '<div class="ds-rem__actions">' +
      '<a href="#lembretes-editar?id=' + encodeURIComponent(r.id) + '" class="ds-rem__act" aria-label="Editar lembrete de ' + esc(name) + '"><span class="material-icons" aria-hidden="true">edit</span>Editar</a>' +
      (r.isActive
        ? '<button type="button" class="ds-rem__act ds-rem__act--quiet deactivate-reminder-btn" data-id="' + esc(r.id) + '" aria-label="Desativar lembrete de ' + esc(name) + '"><span class="material-icons" aria-hidden="true">notifications_off</span>Desativar</button>'
        : '<button type="button" class="ds-rem__act reactivate-reminder-btn" data-id="' + esc(r.id) + '" aria-label="Reativar lembrete de ' + esc(name) + '"><span class="material-icons" aria-hidden="true">notifications_active</span>Reativar</button>') +
      '</div></article>';
  }

  function viewLembretesV2() {
    var s = st();
    var day = today();
    var slots = todaySlots();
    var flashId = typeof takeUiFlash === 'function' ? takeUiFlash('reminder') : null;
    var byTime = function (a, b) { var ta = sortedTimes(a)[0] || '99', tb = sortedTimes(b)[0] || '99'; return ta < tb ? -1 : ta > tb ? 1 : 0; };
    var active = s.reminders.filter(function (r) { return r.isActive; }).sort(byTime);
    var inactive = s.reminders.filter(function (r) { return !r.isActive; }).sort(byTime);
    var hasMeds = getMedications().some(function (m) { return m.isActive; });
    var body;
    if (!active.length) {
      body = '<div class="ds-empty" id="reminders-empty"><div class="ds-empty__art"><span class="material-icons" aria-hidden="true">notifications_none</span></div>' +
        '<p class="ds-empty__title">' + (inactive.length ? 'Não há lembretes ativos.' : 'Ainda não tens lembretes.') + '</p>' +
        '<p class="ds-empty__text">Um lembrete guarda as horas a que tomas um medicamento. Depois, as tomas de cada dia aparecem na Home para as registares.</p>' +
        (hasMeds ? '<a href="#lembretes-novo" class="ds-btn ds-btn--primary">Criar lembrete</a>' : '<a href="#medicacao-adicionar" class="ds-btn ds-btn--primary">Adicionar medicamento primeiro</a>') + '</div>';
    } else {
      body = '<section class="ds-section" aria-labelledby="h-rem-active"><div class="ds-section__head"><h2 class="ds-h2" id="h-rem-active">Ativos</h2><span class="ds-section__meta">Por hora da primeira toma</span></div>' +
        '<div class="ds-rems" id="reminders-active">' + active.map(function (r) { return reminderCard(s, r, slots, day, flashId); }).join('') + '</div></section>';
    }
    if (inactive.length) {
      body += '<details class="ds-disclosure" id="reminders-inactive"' + (flashId && inactive.some(function (r) { return r.id === flashId; }) ? ' open' : '') + '><summary><span>Desativados (' + inactive.length + ')</span><span class="material-icons" aria-hidden="true">expand_more</span></summary>' +
        '<p class="ds-help">Não geram tomas nem avisos. Podes reativá-los quando quiseres; os registos antigos ficam guardados.</p>' +
        '<div class="ds-rems">' + inactive.map(function (r) { return reminderCard(s, r, slots, day, flashId); }).join('') + '</div></details>';
    }
    var count = active.length + (active.length === 1 ? ' lembrete ativo' : ' lembretes ativos') + (inactive.length ? ' · ' + inactive.length + (inactive.length === 1 ? ' desativado' : ' desativados') : '');
    return '<div class="ds-page ds-lembretes">' +
      '<header class="ds-topbar"><img src="logo.png" alt="DailyMed" class="ds-topbar__logo" />' +
      '<a href="#definicoes" class="ds-iconbtn" aria-label="Definições"><span class="material-icons" aria-hidden="true">settings</span></a></header>' +
      '<main class="ds-main">' +
      '<div class="ds-pagehead"><h1 class="ds-greeting">Lembretes</h1><p class="ds-subtitle" id="reminders-count">' + count + '</p></div>' +
      (active.length ? '<a href="#lembretes-novo" class="ds-btn ds-btn--primary ds-btn--block" id="reminders-new"><span class="material-icons" aria-hidden="true">add</span>Criar lembrete</a>' : '') +
      body + '</main></div>';
  }

  // ---------- stock ----------
  /** Resumo do stock na ficha (Sprint 4, fase 5D: só a apresentação mudou; mesmos cálculos e ids). */
  function stockSummary(medId) {
    var s = st(); var cfg = s.stockConfig[medId];
    var head = '<section class="ds-card ds-md-card" id="stock-card" aria-labelledby="h-stock-card"><h2 class="med-detail-title ds-md-title" id="h-stock-card"><span class="material-icons" aria-hidden="true">inventory_2</span>Stock</h2>';
    if (!DailyMedV2.isConfigured(s, medId)) {
      return head + '<p class="ds-md-none">O stock ainda não está configurado: as tomas são registadas, mas nada é descontado.</p>' +
        '<a href="#medicacao-stock?id=' + encodeURIComponent(medId) + '" class="ds-btn ds-btn--primary ds-btn--block">Configurar stock</a></section>';
    }
    var bal = DailyMedV2.stockBalance(s, medId), doses = DailyMedV2.dosesRemaining(s, medId), issues = DailyMedV2.openIssues(s, medId);
    var low = DailyMedV2.isLowStock(s, medId);
    return head +
      '<p class="ds-md-big"><span id="stock-balance">' + num(bal) + '</span> ' + esc(cfg.unit) + (bal === 1 ? '' : '(s)') + '</p>' +
      '<p class="ds-md-sub">' + num(cfg.amountPerDose) + ' ' + esc(cfg.unit) + ' por toma · cerca de ' + doses + ' tomas restantes</p>' +
      (issues.length ? '<p class="ds-message ds-message--warn"><span class="material-icons" aria-hidden="true">warning</span><span>Stock por confirmar: faz uma contagem ou confirma o saldo.</span></p>'
        : (low ? '<p class="ds-message ds-message--error"><span class="material-icons" aria-hidden="true">warning</span><span>Stock baixo: restam cerca de ' + doses + ' tomas.</span></p>' : '')) +
      '<a href="#medicacao-stock?id=' + encodeURIComponent(medId) + '" class="ds-btn ds-btn--secondary ds-btn--block">Gerir stock e ver movimentos</a></section>';
  }

  function viewStock(params) {
    var s = st(); var med = s && DailyMedV2.findMed(s, params.id);
    if (!med || med.removedAt) return pageHeader('Stock', '#medicacao') + '<main class="app-main"><p>Medicamento não encontrado.</p></main>';
    var medId = med.id, configured = DailyMedV2.isConfigured(s, medId), cfg = s.stockConfig[medId];
    var body = '';
    if (!configured) {
      var unitOpts = DailyMedV2.UNITS.map(function (u) { return '<option value="' + u + '">' + u + '</option>'; }).join('');
      body = '<form class="stock-form med-detail-card" id="form-stock-config" data-med="' + esc(medId) + '" data-op="' + oid() + '">' +
        '<h4 class="med-detail-title">Configurar stock</h4>' +
        '<p class="text-sm mb-2">Indica a unidade e quanto gastas em cada toma. A DailyMed só desconta o que configurares aqui; não deduz nada da posologia.</p>' +
        '<label class="med-form-label">Unidade</label><select name="unit" required class="w-full px-4 py-2.5 input-outline"><option value="">Escolher…</option>' + unitOpts + '</select>' +
        '<label class="med-form-label mt-2">Quantidade por toma</label><input name="amountPerDose" type="number" step="0.01" min="0.01" required class="w-full px-4 py-2.5 input-outline" />' +
        '<label class="med-form-label mt-2">Quantidade que tens agora (contagem inicial)</label><input name="initialQuantity" type="number" step="0.01" min="0" required class="w-full px-4 py-2.5 input-outline" value="' + (med.legacyQuantity != null ? esc(med.legacyQuantity) : '') + '" />' +
        '<button type="submit" class="btn-primary w-full mt-3">Guardar configuração</button></form>';
    } else {
      var bal = DailyMedV2.stockBalance(s, medId), doses = DailyMedV2.dosesRemaining(s, medId), issues = DailyMedV2.openIssues(s, medId);
      var form = function (kind, title, field, label, extra) {
        return '<details class="stock-op"><summary>' + title + '</summary><form class="stock-form" data-kind="' + kind + '" data-med="' + esc(medId) + '" data-op="' + oid() + '">' +
          (field ? '<label class="med-form-label">' + label + '</label><input name="' + field + '" type="number" step="0.01" min="0" required class="w-full px-4 py-2.5 input-outline" />' : '') +
          (extra || '') + '<button type="submit" class="btn-primary w-full mt-2">Guardar</button></form></details>';
      };
      body = '<section class="med-detail-card"><h4 class="med-detail-title">Saldo</h4>' +
        '<p class="stock-balance"><span id="stock-balance">' + num(bal) + '</span> ' + esc(cfg.unit) + '(s)</p>' +
        '<p class="text-sm">' + num(cfg.amountPerDose) + ' por toma · cerca de <span id="stock-doses">' + doses + '</span> tomas restantes</p>' +
        (issues.length ? '<div class="stock-flag stock-flag--warn" id="stock-review"><p><strong>Stock por confirmar.</strong></p>' + issues.map(function (i) {
          var rec = DailyMedV2.findRecord(s, i.doseRecordId);
          return '<p class="text-sm">Em ' + fmtDateTime(i.createdAt) + ' registaste uma toma (' + (rec && rec.dose ? num(rec.dose.amount) : '?') + ') quando o stock indicava ' + num(rec && rec.stock ? rec.stock.availableAtRecord : null) + '.</p>';
        }).join('') + '<p class="text-sm">Só uma contagem física ou a confirmação do saldo resolvem isto.</p></div>' : '') +
        (DailyMedV2.isLowStock(s, medId) ? '<p class="stock-flag stock-flag--low">Stock baixo: restam cerca de ' + doses + ' tomas.</p>' : '') +
        '</section>' +
        '<section class="space-y-2" id="stock-ops">' +
        form('entry', 'Nova embalagem (entrada)', 'quantity', 'Quantidade que entrou') +
        form('exit', 'Saída (deitei fora, perdi, dei)', 'quantity', 'Quantidade que saiu') +
        form('adjustment', 'Corrigir o valor (sem contar)', 'newQuantity', 'Novo valor do stock') +
        form('count', 'Contagem física', 'countedQuantity', 'Quantidade que contaste agora', '<label class="flex items-center gap-2 mt-2 text-sm"><input type="checkbox" name="confirmed" required /> Confirmo que contei agora todas as unidades.</label>') +
        '<button type="button" class="btn-outline w-full" data-action="stock-confirm" data-med="' + esc(medId) + '" data-op="' + oid() + '">O saldo está certo (confirmar)</button>' +
        '<details class="stock-op"><summary>Unidade e quantidade por toma</summary><form class="stock-form" data-kind="settings" data-med="' + esc(medId) + '" data-op="' + oid() + '">' +
        '<label class="med-form-label">Unidade</label><input type="hidden" name="unit" value="' + esc(cfg.unit) + '" />' +
        '<p class="text-sm" id="stock-unit-locked"><strong>' + esc(cfg.unit) + '</strong> — a unidade não pode ser alterada: o saldo e todos os movimentos já registados estão em ' + esc(cfg.unit) + ' e a app não converte unidades. Se passares a contar noutra unidade, regista uma contagem física na unidade atual.</p>' +
        '<label class="med-form-label mt-2">Quantidade por toma (' + esc(cfg.unit) + ')</label><input name="amountPerDose" type="number" step="0.01" min="0.01" required value="' + esc(cfg.amountPerDose) + '" class="w-full px-4 py-2.5 input-outline" />' +
        '<p class="text-sm mt-1">Mudar a quantidade por toma só vale para as tomas registadas a partir de agora. As tomas já registadas e os movimentos antigos ficam com os valores originais, e a alteração fica registada.</p>' +
        '<label class="flex items-center gap-2 mt-2 text-sm"><input type="checkbox" name="confirmAmountChange" /> Confirmo a nova quantidade por toma.</label>' +
        (cfg.changes && cfg.changes.length ? '<ul class="text-sm mt-2" id="stock-config-changes">' + cfg.changes.map(function (ch) { return '<li>' + esc(fmtDateTime(ch.at)) + ': quantidade por toma ' + num(ch.from) + ' → ' + num(ch.to) + '</li>'; }).join('') + '</ul>' : '') +
        '<button type="submit" class="btn-primary w-full mt-2">Guardar</button></form></details>' +
        '</section>';
    }
    var movs = DailyMedV2.movementsFor(s, medId).slice().reverse();
    var movHtml = movs.length ? '<ul class="mov-list" id="movements">' + movs.map(function (m) {
      var reverted = DailyMedV2.reversalOf(s, m.id);
      var canRevert = (m.type === 'entry' || m.type === 'exit' || m.type === 'adjustment') && !reverted;
      var deltaTxt = m.type === 'issue' || m.type === 'confirmation' ? '' : (m.delta > 0 ? '+' : '') + num(m.delta);
      return '<li class="mov-row" data-mov="' + esc(m.id) + '" data-type="' + m.type + '"><div><p class="mov-title">' + esc(MOV_LABEL[m.type] || m.type) + (deltaTxt ? ' <span class="mov-delta">' + deltaTxt + '</span>' : '') + '</p>' +
        '<p class="mov-sub">' + fmtDateTime(m.createdAt) + ' · ' + esc(MOV_REASON[m.reason] || m.reason || '') + (m.reversesMovementId ? ' · reverte ' + esc(m.reversesMovementId) : '') + (reverted ? ' · revertido' : '') + '</p></div>' +
        '<div class="mov-right"><p class="mov-balance">' + (m.balanceAfter != null ? num(m.balanceAfter) : '') + '</p>' +
        (canRevert ? '<button type="button" class="slot-btn slot-btn--ghost" data-action="stock-revert" data-mov="' + esc(m.id) + '" data-op="' + oid() + '">Reverter</button>' : '') + '</div></li>';
    }).join('') + '</ul>' : '<p class="text-sm text-on-surface-variant">Ainda não há movimentos.</p>';
    return pageHeader('Stock · ' + (med.name || ''), '#medicacao-detalhes?id=' + encodeURIComponent(medId)) +
      '<main class="app-main space-y-4 bg-white">' + body + '<section class="space-y-2"><h4 class="med-detail-title">Movimentos</h4>' + movHtml + '</section></main>';
  }

  // ---------- histórico ----------
  var HIST_FILTERS = [['', 'Todos'], ['tomadas', 'Tomadas'], ['nao', 'Não tomadas'], ['importados', 'Importados']];
  var HIST_STATUS = { tomadas: 'taken', nao: 'not_taken', importados: 'legacy_unverified' };
  var HIST_PAGE = 30; // dias mostrados de cada vez
  function histHash(o) {
    var p = []; ['med', 'estado', 'dias'].forEach(function (k) { if (o[k]) p.push(k + '=' + encodeURIComponent(o[k])); });
    return '#medicacao-historico' + (p.length ? '?' + p.join('&') : '');
  }
  function viewHistoryV2(params) {
    var s = st();
    params = params || {};
    var medId = params.med || '';
    var estado = HIST_STATUS[params.estado] ? params.estado : '';
    var shown = Math.max(HIST_PAGE, Math.min(100000, parseInt(params.dias, 10) || HIST_PAGE));
    var all = DailyMedV2.historyEntries(s, medId ? { medicationId: medId } : {}); // só leitura: os filtros escondem, não apagam
    var entries = estado ? all.filter(function (r) { return r.status === HIST_STATUS[estado]; }) : all;
    var td = today(), tp = td.split('-').map(Number), yd = DailyMedV2.localDateStr(new Date(tp[0], tp[1] - 1, tp[2] - 1));
    var groups = {};
    entries.forEach(function (r) {
      var day = r.scheduledDate || (r.legacyLocalDateTime ? String(r.legacyLocalDateTime).slice(0, 10) : '');
      if (!DailyMedV2.isValidDateStr(day)) day = 'sem-data';
      (groups[day] = groups[day] || []).push(r);
    });
    var days = Object.keys(groups).sort(function (x, y) { if (x === 'sem-data') return 1; if (y === 'sem-data') return -1; return x < y ? 1 : x > y ? -1 : 0; });
    var timeOf = function (r) { return r.scheduledTime || String(r.legacyLocalDateTime || '').slice(11, 16); };
    var title = function (d) {
      if (d === 'sem-data') return 'Sem data';
      if (d === td) return 'Hoje';
      if (d === yd) return 'Ontem';
      var t = longDate(d);
      return d.slice(0, 4) !== td.slice(0, 4) ? t + ' de ' + d.slice(0, 4) : t;
    };
    var html = days.slice(0, shown).map(function (d) {
      var list = groups[d].slice().sort(function (x, y) { var a1 = timeOf(x), b1 = timeOf(y); return a1 < b1 ? -1 : a1 > b1 ? 1 : 0; });
      return '<section class="ds-histday" data-day="' + esc(d) + '" aria-labelledby="hd-' + esc(d) + '"><div class="ds-section__head"><h2 class="ds-h3" id="hd-' + esc(d) + '" tabindex="-1">' + esc(title(d)) + '</h2><span class="ds-section__meta">' + list.length + (list.length === 1 ? ' registo' : ' registos') + '</span></div>' +
        '<ul class="ds-timeline">' + list.map(function (r) { return recordItem(r, 'history-row'); }).join('') + '</ul></section>';
    }).join('');
    // Depois de mostrar mais, o foco vai para o primeiro dia novo (quem usa teclado continua a leitura daí).
    if (days.length > shown) html += '<a href="' + esc(histHash({ med: medId, estado: estado, dias: String(shown + HIST_PAGE) })) + '" class="ds-btn ds-btn--secondary ds-btn--block" id="history-more" data-replace="1" data-focus="hd-' + esc(days[shown]) + '">Mostrar dias anteriores</a>';
    var meds = s.medications;
    var medSel = '<div class="ds-filterrow"><label for="history-filter" class="ds-filterrow__label">Medicamento</label><select id="history-filter" class="ds-select"><option value="">Todos</option>' +
      meds.map(function (m) { return '<option value="' + esc(m.id) + '"' + (m.id === medId ? ' selected' : '') + '>' + esc(m.name) + (m.removedAt ? ' (removido)' : '') + '</option>'; }).join('') + '</select></div>';
    var chips = '<nav class="ds-chips" id="history-chips" aria-label="Filtrar por estado">' + HIST_FILTERS.map(function (f) {
      return '<a href="' + esc(histHash({ med: medId, estado: f[0] })) + '" class="ds-chip" id="history-chip-' + (f[0] || 'todos') + '" data-replace="1" data-estado="' + (f[0] || 'todos') + '"' + (estado === f[0] ? ' aria-current="true"' : '') + '>' + f[1] + '</a>';
    }).join('') + '</nav>';
    var count = '<p class="ds-subtitle" id="history-count" aria-live="polite">' + entries.length + (entries.length === 1 ? ' registo' : ' registos') + (estado || medId ? ' com este filtro' : '') + '</p>';
    if (!all.length && !medId) {
      var hasRem = s.reminders.some(function (r) { return r.isActive; });
      html = '<div class="ds-empty" id="history-empty" data-empty="none"><div class="ds-empty__art"><span class="material-icons" aria-hidden="true">history</span></div><p class="ds-empty__title">Ainda não há tomas registadas.</p>' +
        '<p class="ds-empty__text">Quando registares uma toma na Home ou nos Lembretes ("Tomei" ou "Não tomei"), ela aparece aqui, organizada por dia.</p>' +
        (hasRem ? '<a href="#home" class="ds-btn ds-btn--primary">Ir para a Home</a>' : '<a href="#lembretes-novo" class="ds-btn ds-btn--primary">Criar lembrete</a>') + '</div>';
    } else if (!entries.length) {
      html = '<div class="ds-empty" id="history-empty" data-empty="filtered"><div class="ds-empty__art"><span class="material-icons" aria-hidden="true">filter_alt_off</span></div><p class="ds-empty__title">Nenhum registo com este filtro.</p><a href="#medicacao-historico" class="ds-btn ds-btn--secondary" id="history-clear" data-replace="1">Ver todos os registos</a></div>';
    }
    return '<div class="ds-page ds-historico">' +
      '<header class="ds-topbar"><button type="button" class="back-btn ds-iconbtn" data-back="#home" aria-label="Voltar"><span class="material-icons" aria-hidden="true">arrow_back</span></button>' +
      '<img src="logo.png" alt="DailyMed" class="ds-topbar__logo" /><span class="ds-topbar__spacer" aria-hidden="true"></span></header>' +
      '<main class="ds-main">' +
      '<div class="ds-pagehead"><h1 class="ds-greeting">Histórico</h1>' + count + '</div>' +
      ((all.length || medId) ? '<div class="ds-section">' + medSel + chips + '</div>' : '') +
      '<div class="ds-history" id="history-list">' + html + '</div>' +
      ((all.length || medId) ? '<a href="#calendario' + (medId ? '?med=' + encodeURIComponent(medId) : '') + '" class="ds-btn ds-btn--quiet ds-btn--block"><span class="material-icons" aria-hidden="true">calendar_month</span>Ver no calendário</a>' : '') +
      '</main></div>';
  }

  // ---------- atualização dos dados (migração explícita) ----------
  var migrationUi = { running: false, log: [], result: null, error: null };
  function viewRecovery(s) {
    if (!DMStorageStatus.available()) {
      return pageHeader('Armazenamento indisponível', '#definicoes') + '<main class="app-main space-y-4 bg-white" id="recovery">' +
        '<section class="med-detail-card"><h4 class="med-detail-title">O que se passa</h4>' +
        '<p class="text-sm" id="recovery-reason" data-reason="storage_unavailable">' + esc(DMStorageStatus.UNAVAILABLE_BANNER) + '</p></section>' +
        '<button type="button" class="btn-primary w-full" data-action="reload">Recarregar</button></main>';
    }
    var a = DMStore.assessInstallation();
    var c = a.counts;
    var canAct = s.hasLocks && s.isWriter;
    var reason = s.notices.damaged || a.reason;
    return pageHeader('Recuperação dos dados', '#definicoes') + '<main class="app-main space-y-4 bg-white" id="recovery">' +
      '<section class="med-detail-card"><h4 class="med-detail-title">O que se passa</h4>' +
      '<p class="text-sm" id="recovery-reason" data-reason="' + esc(reason) + '">' + esc(DAMAGED_MSG[reason] || DAMAGED_MSG.default) + '</p>' +
      '<p class="text-sm mt-2">A app não vai fazer a atualização nem gravar nada enquanto isto não for resolvido. Os dados antigos e os dados da versão 2 continuam guardados.</p></section>' +
      '<section class="med-detail-card"><h4 class="med-detail-title">Dados da versão 2 encontrados</h4>' +
      (a.hasV2 ? (a.v2Valid ? '<p class="text-sm" id="recovery-v2">' + c.medications + ' medicamentos · ' + c.reminders + ' lembretes · ' + c.doseRecords + ' registos de toma · ' + c.stockMovements + ' movimentos de stock' + (a.lastActivity ? ' · última alteração em ' + esc(fmtDateTime(a.lastActivity)) : '') + '. Passam todas as verificações.</p>'
        : '<p class="text-sm" id="recovery-v2">Existem, mas não passam as verificações (' + esc(a.v2Errors.join('; ')) + '). Não podem ser reativados automaticamente.</p>')
        : '<p class="text-sm" id="recovery-v2">Nenhum.</p>') + '</section>' +
      '<button type="button" class="btn-outline w-full" data-action="export">1. Descarregar cópia de tudo (recomendado)</button>' +
      (!canAct ? '<p class="dm-banner dm-banner--warning">' + (s.hasLocks ? 'Fecha os outros separadores da DailyMed (ou toca em "Usar este separador") para poderes reparar.' : 'Este browser não permite reparar com segurança. Exporta a cópia e abre a DailyMed num browser atualizado.') + '</p>' : '') +
      (a.v2Valid ? '<button type="button" class="btn-primary w-full" id="btn-repair-v2" data-action="repair" data-repair="reactivate_v2"' + (canAct ? '' : ' disabled') + '>2. Continuar com estes dados da versão 2</button>' +
        '<p class="text-sm">Só regrava o marcador de versão. Não apaga nem altera nenhum dado. Se usaste uma versão antiga da app depois desta data, essas alterações não estão nestes dados.</p>' : '') +
      (!a.hasV2 ? '<button type="button" class="btn-primary w-full" id="btn-repair-v1" data-action="repair" data-repair="mark_v1"' + (canAct ? '' : ' disabled') + '>2. Continuar com os dados da versão 1</button>' +
        '<p class="text-sm">Não existem dados da versão 2 para proteger. Só regrava o marcador de versão; os dados antigos ficam como estão.</p>' : '') +
      (a.hasV2 && !a.v2Valid ? '<p class="text-sm">Guarda a cópia e pede ajuda. Não tentes atualizar outra vez: a app não vai substituir estes dados.</p>' : '') +
      (recoveryUi.error ? '<p class="dm-banner dm-banner--danger" id="repair-error">' + esc(recoveryUi.error) + '</p>' : '') +
      '</main>';
  }
  var recoveryUi = { error: null };
  function runRepairFromUi(action) {
    var txt = action === 'reactivate_v2' ? 'Vamos continuar com os dados da versão 2 que estão neste browser. Nada é apagado. Continuar?'
      : 'Vamos continuar com os dados da versão 1. Nada é apagado. Continuar?';
    if (!confirm(txt)) return;
    DMStore.repairMarker(action).then(function () { location.reload(); })
      .catch(function (e) { recoveryUi.error = e.message; runRoute(); });
  }

  function viewMigration() {
    var s = DMStore.status();
    if (s.loadedStatus === 'damaged') return viewRecovery(s);
    if (s.mode === 'v2' && migrationUi.result) {
      var cc = migrationUi.result.report.counts;
      return pageHeader('Atualizar os dados', '#home') + '<main class="app-main space-y-4 bg-white"><div class="dm-banner dm-banner--ok" id="migration-ok"><p>Atualização concluída: ' + cc.medications + ' medicamentos, ' + cc.reminders + ' lembretes e ' + cc.legacy + ' registos antigos (não confirmados). ' + (cc.imagesRejected ? cc.imagesRejected + ' fotografia(s) inválida(s) não foram copiadas. ' : '') + 'Os dados antigos ficaram guardados.</p><button type="button" class="dm-banner-btn" data-action="reload">Abrir a nova versão</button></div></main>';
    }
    if (s.mode === 'v2') return pageHeader('Dados', '#definicoes') + '<main class="app-main"><p>Os teus dados já estão na versão 2.</p></main>';
    var pre = DMStore.preflight();
    var c = pre.report.counts;
    var warn = pre.report.warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('');
    var err = pre.report.errors.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('');
    var can = pre.ok && pre.locks && pre.sha256 && s.isWriter && !s.blockReason;
    var blockedMsg = !pre.sha256 ? 'Este browser não permite verificar a integridade dos dados (SHA-256). Para proteger os teus dados, a atualização não pode ser feita aqui. Abre a DailyMed num browser atualizado.'
      : !pre.locks ? 'Este browser não suporta Web Locks: a atualização não pode ser feita com segurança aqui. Atualiza o browser.'
      : (!s.isWriter ? 'A DailyMed está aberta noutro separador. Fecha os outros separadores (ou toca em "Usar este separador") antes de atualizar.' : '');
    var progress = migrationUi.log.length ? '<ol class="migration-log" id="migration-log">' + migrationUi.log.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>' : '';
    var outcome = '';
    if (migrationUi.result) outcome = '<div class="dm-banner dm-banner--ok" id="migration-ok"><p>Atualização concluída. ' + migrationUi.result.report.counts.medications + ' medicamentos, ' + migrationUi.result.report.counts.reminders + ' lembretes e ' + migrationUi.result.report.counts.legacy + ' registos antigos (não confirmados).</p><button type="button" class="dm-banner-btn" data-action="reload">Abrir a nova versão</button></div>';
    if (migrationUi.error) outcome = '<div class="dm-banner dm-banner--danger" id="migration-error"><p>A atualização não foi feita: ' + esc(migrationUi.error) + ' Os teus dados antigos estão intactos.</p></div>';
    return pageHeader('Atualizar os dados', '#definicoes') +
      '<main class="app-main space-y-4 bg-white">' +
      '<section class="med-detail-card"><h4 class="med-detail-title">O que muda</h4><ul class="text-sm list-disc pl-5 space-y-1">' +
      '<li>Cada horário de cada lembrete passa a ter o seu registo: "Tomei" às 08:00 não marca as 14:00.</li>' +
      '<li>O stock passa a ser um registo de movimentos (entradas, saídas, contagens, tomas). Só é descontado nos medicamentos em que configurares a quantidade por toma.</li>' +
      '<li>O histórico antigo fica guardado como "não confirmado", porque a versão anterior não apagava as tomas desfeitas.</li>' +
      '<li>Os dados antigos não são apagados nem alterados. É feita uma cópia de segurança antes de começar.</li></ul></section>' +
      '<section class="med-detail-card"><h4 class="med-detail-title">Verificação dos teus dados</h4>' +
      '<p class="text-sm" id="preflight-counts">' + c.medications + ' medicamentos · ' + c.reminders + ' lembretes · ' + c.legacy + ' registos de histórico · ' + c.images + ' fotografias válidas</p>' +
      (err ? '<p class="text-sm font-semibold mt-2">Problemas que impedem a atualização:</p><ul class="text-sm list-disc pl-5" id="preflight-errors">' + err + '</ul>' : '') +
      (warn ? '<p class="text-sm font-semibold mt-2">Avisos:</p><ul class="text-sm list-disc pl-5" id="preflight-warnings">' + warn + '</ul>' : '') + '</section>' +
      (blockedMsg ? '<p class="dm-banner dm-banner--warning">' + esc(blockedMsg) + '</p>' : '') +
      '<button type="button" class="btn-outline w-full" data-action="export">Descarregar cópia dos meus dados (recomendado)</button>' +
      (migrationUi.result ? '' : '<button type="button" class="btn-primary w-full" id="btn-migrate" data-action="migrate"' + (can && !migrationUi.running ? '' : ' disabled') + '>Começar a atualização</button>' +
      '<a href="#definicoes" class="btn-ghost w-full" id="btn-migrate-cancel">Cancelar</a>') +
      progress + outcome + '</main>';
  }

  function runMigrationFromUi() {
    if (migrationUi.running) return;
    if (!confirm('Vamos criar uma cópia de segurança e atualizar os dados para a versão 2. Os dados antigos ficam guardados. Continuar?')) return;
    migrationUi = { running: true, log: [], result: null, error: null };
    runRoute();
    DMStore.migrate(function (text) { migrationUi.log.push(text); var el = document.getElementById('migration-log'); if (el) el.insertAdjacentHTML('beforeend', '<li>' + esc(text) + '</li>'); else runRoute(); })
      .then(function (res) { migrationUi.running = false; migrationUi.result = res; runRoute(); })
      .catch(function (e) { migrationUi.running = false; migrationUi.error = e.message; runRoute(); });
  }

  /** Definições → "Os meus dados" (Sprint 4, fase 5C): mesmos dados e ações; ids mantidos. */
  function dataSection() {
    var s = DMStore.status();
    var damaged = s.loadedStatus === 'damaged';
    var modeTxt = damaged ? 'Em recuperação (só leitura)' : (s.mode === 'v2' ? 'Versão 2 (tomas por horário e stock por movimentos)' : 'Versão 1');
    var writer = s.blockReason ? 'Só de leitura' : 'Pode gravar';
    var row = function (icon, k, v, id, extra) { return '<div class="ds-set-row"' + (id ? ' id="' + id + '-row"' : '') + '><span class="material-icons" aria-hidden="true">' + icon + '</span><div><dt>' + k + '</dt><dd' + (id ? ' id="' + id + '"' : '') + (extra || '') + '>' + v + '</dd></div></div>'; };
    var shared = '';
    if (s.mode === 'v2') {
      var b0 = DMStore.sharedBaselineStatus();
      shared = '<p class="ds-note" id="data-shared-ref" data-verified="' + (b0.exists && b0.verified ? 'true' : 'false') + '"><span class="material-icons" aria-hidden="true">fact_check</span><span>Referência dos dados partilhados (definições, reciclagem, viagem): ' +
        (!b0.exists ? 'ainda não criada' : b0.corrupt ? 'ilegível' : b0.verified ? 'verificada' : 'não verificada (sem cópia de segurança válida)') + '</span></p>';
    }
    return '<div class="ds-set-data" id="data-section">' +
      '<div class="ds-card ds-set-card"><dl class="ds-set-rows">' +
      row('smartphone', 'Onde estão', 'Neste browser, neste dispositivo. Não há conta nem cópia na nuvem.', 'data-where') +
      row(damaged ? 'build' : 'storage', 'Formato dos dados', esc(modeTxt), 'data-mode', damaged ? ' class="ds-set-warn"' : '') +
      row(s.blockReason ? 'lock' : 'edit', 'Este separador', esc(writer), 'data-writer', s.blockReason ? ' class="ds-set-warn"' : '') +
      '</dl>' + shared +
      '<p class="ds-message ds-message--warn" id="data-risk"><span class="material-icons" aria-hidden="true">warning</span><span>Se limpares os dados do site, apagares o browser ou perderes o dispositivo, perdes o que não tiveres exportado.</span></p>' +
      (damaged ? '<a href="#atualizar-dados" class="ds-btn ds-btn--primary ds-btn--block" id="link-recovery-settings"><span class="material-icons" aria-hidden="true">healing</span>Recuperação dos dados</a>'
        : (s.mode === 'v1' ? '<a href="#atualizar-dados" class="ds-btn ds-btn--primary ds-btn--block" id="link-migrate"><span class="material-icons" aria-hidden="true">upgrade</span>Atualizar para a versão 2</a>' : '')) +
      '</div>' +
      '<div class="ds-card ds-set-card" id="data-export"><h3 class="ds-h3">Descarregar uma cópia</h3>' +
      '<ul class="ds-set-list ds-set-list--compact" id="data-export-info">' +
      '<li><span class="material-icons" aria-hidden="true">inventory_2</span><span>Leva todos os dados da DailyMed guardados neste browser: medicamentos, fotografias, lembretes, tomas, stock, definições, reciclagem e lista de viagem.</span></li>' +
      '<li><span class="material-icons" aria-hidden="true">description</span><span>Cria um ficheiro (.json) que o browser guarda nas transferências. Nada é enviado para a internet.</span></li>' +
      '<li><span class="material-icons" aria-hidden="true">shield</span><span>Tem dados pessoais de saúde: guarda-o num sítio seguro e não o partilhes.</span></li>' +
      '<li><span class="material-icons" aria-hidden="true">info</span><span>Ainda não é possível importar esta cópia na DailyMed. É um registo dos teus dados, não uma garantia de recuperação.</span></li></ul>' +
      '<button type="button" class="ds-btn ds-btn--primary ds-btn--block" data-action="export" id="btn-export"><span class="material-icons" aria-hidden="true">download</span>Descarregar cópia dos dados</button>' +
      '<p class="ds-message" id="set-export-status" role="status" hidden></p></div></div>';
  }

  // ---------- ações ----------
  function slotOp(el, extra) {
    var op = { operationId: el.dataset.op, reminderId: el.dataset.reminder, date: el.dataset.date, time: el.dataset.time };
    for (var k in extra) op[k] = extra[k];
    return op;
  }
  function afterDose(res) {
    if (res && res.status === 'applied' && res.stock && res.stock.reason === 'insufficient_stock') {
      showToast('Toma registada. O stock (' + num(res.stock.availableAtRecord) + ') é menor do que a dose: nada foi descontado. Confirma o stock.', 'warning');
      return true;
    }
    return false;
  }

  function handleAction(el, ev) {
    var a = el.dataset.action;
    if (a === 'reload') { location.reload(); return; }
    if (a === 'print-report') { window.print(); return; }
    if (a === 'handover') { DMStore.requestHandover(); showToast('A pedir ao outro separador para libertar a escrita…', 'sync'); return; }
    if (a === 'dismiss') { DMStore.dismissNotice(el.dataset.notice); refreshBanners(); return; }
    if (a === 'export') {
      var exSt = el.id === 'btn-export' ? document.getElementById('set-export-status') : null; // Definições: resultado também na página
      var exMsg = function (kind, icon, text) { if (!exSt) return; exSt.className = 'ds-message' + (kind ? ' ds-message--' + kind : ''); exSt.innerHTML = '<span class="material-icons" aria-hidden="true">' + icon + '</span><span>' + esc(text) + '</span>'; exSt.hidden = false; };
      el.disabled = true; el.setAttribute('aria-busy', 'true');
      exMsg('', 'hourglass_top', 'A preparar a cópia…');
      DMStore.downloadExport().then(function (r) {
        el.disabled = false; el.removeAttribute('aria-busy');
        exMsg('ok', 'check_circle', 'Cópia gerada e transferência iniciada: ' + r.fileName + '. Confirma no teu dispositivo que o ficheiro ficou guardado.');
        showToast('Cópia gerada e transferência iniciada (' + r.fileName + '). Confirma no teu dispositivo que o ficheiro ficou guardado.', 'download');
      }).catch(function () {
        el.disabled = false; el.removeAttribute('aria-busy');
        exMsg('error', 'error', 'Não foi possível gerar a cópia. Nada foi alterado. Tenta de novo.');
        showToast('Não foi possível gerar a cópia.', 'error');
      });
      return;
    }
    if (a === 'migrate') { runMigrationFromUi(); return; }
    if (a === 'repair') { runRepairFromUi(el.dataset.repair); return; }
    if (!isV2()) return;
    var rowEl = el.closest('[data-slot-row]');
    var slotKey = rowEl ? rowEl.dataset.slotRow : null;
    el.disabled = true;
    var res;
    if (a === 'dose-taken') {
      res = DMStore.applyV2(slotOp(el, { type: 'record_dose', status: 'taken' }));
      if (!afterDose(res)) report(res, 'Toma registada.'); else { /* já mostrou */ }
      if (res && res.status === 'applied') playSuccessChime();
    } else if (a === 'dose-not-taken') {
      var sel = document.querySelector('[data-reason-for="' + CSS.escape(el.dataset.slot) + '"]');
      res = DMStore.applyV2(slotOp(el, { type: 'record_dose', status: 'not_taken', reason: sel && sel.value ? sel.value : null }));
      report(res, 'Registado: não tomada.');
    } else if (a === 'dose-snooze') {
      res = DMStore.applyV2({ operationId: el.dataset.op, type: 'snooze', slotKey: el.dataset.slot, minutes: 15 });
      report(res, 'Adiado 15 minutos.');
    } else if (a === 'dose-change') {
      res = DMStore.applyV2({ operationId: el.dataset.op, type: 'change_status', doseRecordId: el.dataset.record, to: el.dataset.to, expectedRevision: +el.dataset.rev });
      if (!afterDose(res)) report(res, 'Registo corrigido.');
    } else if (a === 'dose-void') {
      if (!confirm('Anular este registo? Se tinha descontado stock, o stock é reposto (exceto se já fizeste uma contagem depois).')) { el.disabled = false; return; }
      res = DMStore.applyV2({ operationId: el.dataset.op, type: 'void_record', doseRecordId: el.dataset.record, expectedRevision: +el.dataset.rev });
      report(res, 'Registo anulado.');
    } else if (a === 'stock-confirm') {
      if (!confirm('Confirmas que o saldo indicado é o que tens agora?')) { el.disabled = false; return; }
      res = DMStore.applyV2({ operationId: el.dataset.op, type: 'stock_confirm', medicationId: el.dataset.med });
      report(res, 'Saldo confirmado.');
    } else if (a === 'stock-revert') {
      if (!confirm('Reverter este movimento? Fica registado um movimento de reversão.')) { el.disabled = false; return; }
      res = DMStore.applyV2({ operationId: el.dataset.op, type: 'stock_revert', movementId: el.dataset.mov });
      report(res, 'Movimento revertido.');
    } else { el.disabled = false; return; }
    checkMedicationAlerts();
    runRoute();
    if (a.indexOf('dose-') === 0) confirmSlot(slotKey, res);
  }

  /**
   * Depois de registar, corrigir, adiar ou anular: destaca o cartão da toma por instantes e põe o foco
   * no primeiro botão dele (quem usa teclado ou leitor de ecrã não perde o sítio). Não muda dados.
   */
  function confirmSlot(key, res) {
    if (!key || !res || !(res === true || res.status === 'applied')) return;
    var row = document.querySelector('[data-slot-row="' + CSS.escape(key) + '"]');
    if (!row) return;
    row.classList.add('is-confirmed');
    var btn = row.querySelector('.slot-actions button');
    if (btn) btn.focus({ preventScroll: true });
    setTimeout(function () { row.classList.remove('is-confirmed'); }, 2400);
  }

  function handleSubmit(form) {
    if (!isV2()) return false;
    var fd = new FormData(form);
    var med = form.dataset.med, opId = form.dataset.op, res, msg;
    if (form.id === 'form-stock-config') {
      res = DMStore.applyV2({ operationId: opId, type: 'stock_config', medicationId: med, unit: fd.get('unit'), amountPerDose: Number(fd.get('amountPerDose')), initialQuantity: Number(fd.get('initialQuantity')) });
      msg = 'Stock configurado.';
    } else {
      var kind = form.dataset.kind;
      if (kind === 'entry') { res = DMStore.applyV2({ operationId: opId, type: 'stock_entry', medicationId: med, quantity: Number(fd.get('quantity')) }); msg = 'Entrada registada.'; }
      else if (kind === 'exit') { res = DMStore.applyV2({ operationId: opId, type: 'stock_exit', medicationId: med, quantity: Number(fd.get('quantity')) }); msg = 'Saída registada.'; }
      else if (kind === 'adjustment') {
        if (!confirm('Corrigir o valor sem contar não resolve um "stock por confirmar". Continuar?')) return true;
        res = DMStore.applyV2({ operationId: opId, type: 'stock_adjustment', medicationId: med, newQuantity: Number(fd.get('newQuantity')) }); msg = 'Stock ajustado.';
      }
      else if (kind === 'count') { res = DMStore.applyV2({ operationId: opId, type: 'stock_count', medicationId: med, countedQuantity: Number(fd.get('countedQuantity')) }); msg = 'Contagem registada.'; }
      else if (kind === 'settings') { res = DMStore.applyV2({ operationId: opId, type: 'stock_config', medicationId: med, unit: fd.get('unit'), amountPerDose: Number(fd.get('amountPerDose')), confirmAmountChange: fd.get('confirmAmountChange') === 'on' }); msg = 'Quantidade por toma atualizada.'; }
      else return false;
    }
    report(res, msg);
    checkMedicationAlerts();
    runRoute();
    return true;
  }

  function onStoreEvent(kind, detail) {
    if (kind === 'writer' || kind === 'outdated' || kind === 'notice' || kind === 'external') refreshBanners();
    // O ecrã de atualização/recuperação depende de este separador poder gravar: redesenha quando isso muda.
    if (kind === 'writer' && /^#atualizar-dados/.test(location.hash)) runRoute();
    if (kind === 'recovered' || kind === 'damaged') runRoute();
    if (kind === 'blocked') { var now = Date.now(); if (!onStoreEvent._t || now - onStoreEvent._t > 4000) { onStoreEvent._t = now; showToast('Este separador não pode gravar agora. Vê o aviso no topo.', 'lock'); } refreshBanners(); }
    if (kind === 'storage_error') showToast(DMStorageStatus.failureMessage(null, detail), 'error'); // cheio, bloqueado ou outro
    if (kind === 'data' && detail === 'external') {
      var path = (parseHash().path || 'home');
      if (['home', 'lembretes', 'medicacao-armario', 'medicacao-detalhes', 'medicacao-stock', 'medicacao-historico'].indexOf(path) !== -1 && !document.querySelector('.stock-form input:focus, details[open]')) runRoute();
    }
  }

  return {
    isV2: isV2, banners: banners, refreshBanners: refreshBanners, viewHomeV2: viewHomeV2, viewCalendar: viewCalendar, viewReport: viewReport, viewLembretesV2: viewLembretesV2,
    stockSummary: stockSummary, viewStock: viewStock, viewHistoryV2: viewHistoryV2, viewMigration: viewMigration, dataSection: dataSection,
    handleAction: handleAction, handleSubmit: handleSubmit, onStoreEvent: onStoreEvent, report: report, todaySlots: todaySlots,
  };
})();
