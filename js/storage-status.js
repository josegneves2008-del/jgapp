/**
 * DailyMed — porque é que uma gravação falhou, e que mensagem mostrar (Sprint 5B, fase 3: P2-3 e P2-4).
 *
 * Antes, quase todas as falhas de gravação diziam "este separador está só de leitura" (mesmo com o armazenamento
 * cheio) e, com o localStorage bloqueado pelo browser, a app dizia que o marcador de versão estava danificado.
 *
 * Situações distinguidas:
 *  - 'unavailable': o browser não deixa aceder ao armazenamento (dados de sites bloqueados, algumas janelas privadas);
 *  - 'damaged':     os dados estão mesmo num estado incoerente (diagnóstico do DMStore; a app fica só de leitura);
 *  - 'read_only':   este separador não pode gravar agora (outro separador tem a escrita, atualização a decorrer,
 *                   página desatualizada ou browser sem Web Locks em v2);
 *  - 'quota':       o armazenamento do browser para a DailyMed está cheio;
 *  - 'damaged_key': uma lista guardada está ilegível ou com formato inesperado; a app não grava por cima dela
 *                   (Sprint 5C: P1-1 e P3-3);
 *  - 'write_failed': o browser recusou a gravação por outro motivo (ou um motivo desconhecido).
 *
 * Só LÊ: a verificação de disponibilidade faz uma leitura (getItem) e nunca grava. Não cria chaves novas.
 * As mensagens explicam o que aconteceu e o que fazer, sem prometer recuperação nem afirmar perdas sem prova.
 */
(function (global) {
  'use strict';
  var QUOTA_NAMES = ['QuotaExceededError', 'NS_ERROR_DOM_QUOTA_REACHED'];
  var UNAVAILABLE_NAMES = ['SecurityError', 'InvalidAccessError'];
  var READ_ONLY_REASONS = ['other_tab', 'migrating', 'outdated', 'no_locks', 'read_only_tab'];

  /**
   * Decisão pura. f = { available: bool, blockReason: string|null, errorName: string|null }
   * A ordem importa: sem acesso ao armazenamento nada mais se pode afirmar; o estado "danificado" e o
   * "só de leitura" vêm do DMStore e explicam a recusa antes de se tentar gravar; só depois o erro do browser.
   */
  function classify(f) {
    f = f || {};
    if (f.available === false) return 'unavailable';
    if (f.blockReason === 'damaged') return 'damaged';
    if (f.damagedKey) return 'damaged_key';
    if (f.blockReason && READ_ONLY_REASONS.indexOf(f.blockReason) !== -1) return 'read_only';
    if (f.errorName && QUOTA_NAMES.indexOf(f.errorName) !== -1) return 'quota';
    if (f.errorName && UNAVAILABLE_NAMES.indexOf(f.errorName) !== -1) return 'unavailable';
    return 'write_failed';
  }

  var READ_ONLY_TEXT = {
    other_tab: 'este separador está só de leitura porque a DailyMed está aberta noutro separador. Fecha os outros separadores (ou usa "Usar este separador" no aviso do topo) e tenta de novo.',
    migrating: 'este separador está só de leitura enquanto a atualização dos dados decorre noutro separador. Espera que termine e tenta de novo.',
    outdated: 'este separador está só de leitura porque a DailyMed foi atualizada noutro separador. Recarrega a página e tenta de novo.',
    no_locks: 'este browser não permite gravar com segurança na versão 2 (está só de leitura). Podes consultar e exportar os teus dados.',
  };

  /** Nome de cada lista, tal como a pessoa a conhece (para dizer qual é a lista afetada), com a concordância certa. */
  var KEY_LABEL = {
    dailymed_medications: { label: 'lista de medicamentos', phrase: 'a lista de medicamentos guardada', plural: false },
    dailymed_reminders: { label: 'lista de lembretes', phrase: 'a lista de lembretes guardada', plural: false },
    dailymed_medication_history: { label: 'histórico de tomas', phrase: 'o histórico de tomas guardado', plural: false },
    dailymed_recycling_deliveries: { label: 'lista de entregas de reciclagem', phrase: 'a lista de entregas de reciclagem guardada', plural: false },
    dailymed_settings: { label: 'definições', phrase: 'as definições guardadas', plural: true },
    dailymed_travel_checklist: { label: 'lista de viagem', phrase: 'a lista de viagem guardada', plural: false },
  };
  var KEY_UNKNOWN = { label: 'lista de dados', phrase: 'uma lista de dados guardada', plural: false };
  function keyLabel(key) { return (KEY_LABEL[key] || KEY_UNKNOWN).label; }

  /**
   * Texto para uma falha de gravação. what = o que se tentava guardar ("a entrega", "a definição", …).
   * Começa sempre por "Não foi possível guardar" e diz o que fazer a seguir.
   */
  function message(kind, opts) {
    opts = opts || {};
    var what = opts.what ? ' ' + opts.what : '';
    var head = 'Não foi possível guardar' + what + ': ';
    if (kind === 'unavailable') return head + 'o browser não está a deixar a DailyMed usar o armazenamento deste dispositivo (por exemplo, por estarem bloqueados os dados de sites nas definições de privacidade). Permite os dados de sites para esta página e recarrega-a.';
    if (kind === 'damaged') return head + 'os dados guardados estão num estado incoerente e, para os proteger, a app está só de leitura. Vê o aviso no topo; podes descarregar uma cópia dos dados em Definições.';
    if (kind === 'read_only') return head + (READ_ONLY_TEXT[opts.blockReason] || 'este separador está só de leitura. Vê o aviso no topo.');
    if (kind === 'damaged_key') {
      var k = KEY_LABEL[opts.damagedKey] || KEY_UNKNOWN;
      return head + k.phrase + (k.plural ? ' neste browser estão ilegíveis ou têm' : ' neste browser está ilegível ou tem') + ' um formato que a app não reconhece. Para não ' + (k.plural ? 'as' : (/^o /.test(k.phrase) ? 'o' : 'a')) + ' substituir, a app não grava por cima; o conteúdo continua guardado como estava. Descarrega uma cópia dos dados em Definições (a cópia inclui esse conteúdo tal como está) antes de decidir o que fazer.';
    }
    if (kind === 'quota') return head + 'o armazenamento do browser para a DailyMed está cheio. O que já estava guardado não foi alterado. Para libertar espaço, podes retirar fotografias de medicamentos que já não usas; convém também descarregar uma cópia dos dados em Definições.';
    return head + 'o armazenamento do browser recusou a gravação. Nada foi alterado. Tenta de novo; se voltar a acontecer, descarrega uma cópia dos dados em Definições.';
  }

  /** Aviso permanente (topo da página) quando o armazenamento não está acessível. */
  var UNAVAILABLE_BANNER = 'O browser não está a deixar a DailyMed aceder ao armazenamento deste dispositivo, por isso a app não consegue mostrar nem guardar os teus dados agora. Isto costuma acontecer quando os dados de sites estão bloqueados nas definições de privacidade ou numa janela privada. Permite os dados de sites para esta página e recarrega-a.';

  var api = { classify: classify, message: message, keyLabel: keyLabel, KEY_LABEL: KEY_LABEL, UNAVAILABLE_BANNER: UNAVAILABLE_BANNER, QUOTA_NAMES: QUOTA_NAMES };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  // ---------- parte do browser ----------
  var last = null; // último erro do browser ao gravar: { name, at }
  /** Só leitura: o browser deixa ler o localStorage? (Com dados de sites bloqueados, até o acesso falha.) */
  function available() {
    try { var ls = global.localStorage; if (!ls) return false; ls.getItem('dailymed_schema'); return true; } catch (e) { return false; }
  }
  function noteError(name) { last = { name: name || 'erro', at: Date.now() }; }
  /** Classifica a falha que acabou de acontecer. errorName explícito (ex.: res.reason do applyV2) tem prioridade. */
  function current(errorName) {
    var st = (typeof global.DMStore !== 'undefined') ? global.DMStore.status() : { blockReason: null };
    var recent = last && Date.now() - last.at < 5000 ? last.name : null;
    return { kind: classify({ available: available(), blockReason: st.blockReason, errorName: errorName || recent }), blockReason: st.blockReason };
  }
  /** Mensagem pronta para a falha que acabou de acontecer. */
  function failureMessage(what, errorName) {
    var c = current(errorName);
    return message(c.kind, { what: what, blockReason: c.blockReason });
  }
  if (typeof global.DMStore !== 'undefined' && typeof global.DMStore.onChange === 'function') {
    global.DMStore.onChange(function (kind, detail) { if (kind === 'storage_error') noteError(detail); });
  }
  api.available = available;
  api.current = current;
  api.failureMessage = failureMessage;
  api.noteError = noteError;
  global.DMStorageStatus = api;
})(typeof window !== 'undefined' ? window : globalThis);
