/**
 * DailyMed - SPA Router and Views
 */

const CATEGORIAS = [
  'Diarreia', 'Dores de Cabeça', 'Dores Musculares', 'Estômago', 'Febre', 'Garganta',
  'Gripes e Constipações', 'Insónias', 'Irritação Ocular', 'Pele', 'Tosse', 'Vitaminas', 'Vómitos',
];

const PERIODOS = [
  { id: 'pequeno_almoco', label: 'Pequeno-almoço', start: '06:00', end: '10:00', icon: 'free_breakfast' },
  { id: 'almoco', label: 'Almoço', start: '12:00', end: '14:00', icon: 'restaurant' },
  { id: 'lanche', label: 'Lanche', start: '16:00', end: '17:30', icon: 'coffee' },
  { id: 'jantar', label: 'Jantar', start: '19:00', end: '21:00', icon: 'dinner_dining' },
  { id: 'ceia', label: 'Ceia', start: '22:00', end: '23:30', icon: 'nightlight_round' },
];

const RECYCLING_LEVELS = [
  { min: 0, max: 49, name: 'Iniciante' },
  { min: 50, max: 149, name: 'Reciclador' },
  { min: 150, max: 299, name: 'Eco-Consciente' },
  { min: 300, max: 499, name: 'Guardião Verde' },
  { min: 500, max: 999, name: 'Mestre da Reciclagem' },
  { min: 1000, max: 999999, name: 'Lenda Ambiental' },
];

const RECYCLING_MILESTONES = {
  10: 'Com 10 embalagens recicladas já estás a contribuir para a proteção do ambiente.',
  25: 'Com 25 embalagens recicladas já estás a ajudar a proteger a água e o solo.',
  50: 'Com 50 embalagens recicladas estás a ter um impacto real no futuro do planeta.',
  100: 'Com 100 embalagens recicladas és um verdadeiro defensor do ambiente!',
  250: 'Com 250 embalagens recicladas estás a fazer a diferença para as gerações futuras.',
  500: 'Com 500 embalagens recicladas és um herói do ambiente!',
};

const RECYCLING_VOLUMES = {
  pequeno: { boxes: 2, blisters: 3, bottles: 1 },
  medio: { boxes: 5, blisters: 8, bottles: 2 },
  grande: { boxes: 10, blisters: 15, bottles: 5 },
};
const GREEN_UNITS = { box: 2, blister: 1, bottle: 3 };
const POINTS_UNIT = { box: 5, blister: 3, bottle: 7 };

const RECYCLING_POINTS = [
  { name: 'Farmácia Lemos', address: 'Praça Carlos Alberto 31, 4050-157 Porto', distance: '—' },
  { name: 'Farmácia Aliança', address: 'Rua Conceição 10, Porto', distance: '—' },
  { name: 'Farmácia Boavista', address: 'Rua Boavista 601, 4050-109 Porto', distance: '—' },
  { name: 'Farmácia Saúde', address: 'Avenida dos Combatentes da Grande Guerra 689, 4200-190 Porto', distance: '—' },
  { name: 'Farmácia Alves', address: 'Praça do Exército Libertador 62, 4250-204 Porto', distance: '—' },
];

const DICAS_ARTIGOS = [
  { id: 'paracetamol', title: 'Paracetamol: quando o excesso vira risco', category: 'Uso seguro de medicamentos', imageAlt: 'Comprimido de paracetamol de 500 mg numa embalagem blister', keywords: 'paracetamol, dor, febre, dose, fígado, álcool, crianças', publishedAt: '2024-01-15', readTime: 3, image: 'dicas/imagens/paracetamol.jpg', text: 'O paracetamol é um dos medicamentos mais utilizados em todo o mundo, e não é por acaso, pois é eficaz no alívio da dor e na redução da febre, sendo frequentemente a primeira escolha para tratar sintomas como gripe, dores de cabeça ou dores musculares. No entanto, mesmo os medicamentos mais comuns merecem cuidado e utilização responsável.\n\nPara um uso seguro, é essencial respeitar a dose recomendada, sendo que a dose máxima diária para um adulto é, normalmente, de 4 gramas (4000 mg), devendo sempre seguir as indicações do médico ou do farmacêutico. É também importante evitar a duplicação de medicamentos, uma vez que muitos fármacos para a gripe ou constipações já contêm paracetamol na sua composição, o que pode levar à ingestão excessiva sem que a pessoa se aperceba.\n\nOutro aspeto fundamental é o cuidado com o consumo de álcool, pois a sua associação com o paracetamol pode aumentar significativamente o risco de danos no fígado. No caso das crianças, deve ser utilizada sempre a dose correta de acordo com o peso e a idade, preferencialmente com orientação médica.\n\nO paracetamol é seguro quando usado corretamente, mas o seu uso excessivo pode ser perigoso, podendo causar lesões hepáticas graves. Por isso, sempre que existam dúvidas ou os sintomas persistam, é fundamental procurar um profissional de saúde. Pequenas escolhas conscientes fazem toda a diferença, inclusive na forma como cuidamos da nossa saúde.' },
  { id: 'resfriado', title: 'Constipação comum: especialistas alertam para cuidados essenciais durante a recuperação', category: 'Saúde do dia a dia', imageAlt: 'Pessoa enrolada numa manta a assoar o nariz, com uma caneca na mão', keywords: 'constipação, resfriado, gripe, mãos, hidratação, repouso, contágio', publishedAt: '2024-01-14', readTime: 5, image: 'dicas/imagens/resfriado.jpg', text: 'Com a mudança de temperatura, o aumento de casos de constipação comum acende um alerta para a importância de cuidados simples que aceleram a recuperação e evitam a transmissão. Diferente da gripe, a constipação costuma apresentar sintomas mais leves, como corrimento nasal, espirros e leve dor de garganta, mas ainda assim exige atenção.\n\nO pilar fundamental para o tratamento é o repouso aliado a uma hidratação constante, pois a ingestão de líquidos ajuda a manter as mucosas hidratadas e facilita a eliminação de secreções. Especialistas recomendam manter uma alimentação equilibrada, rica em vitaminas, para fortalecer o sistema imunitário enquanto o corpo combate o vírus.\n\nNo campo da prevenção, a higiene das mãos continua a ser a regra de ouro: lavar as mãos com frequência ou usar álcool-gel reduz drasticamente as hipóteses de contágio. Além disso, evitar locais fechados e sem ventilação ajuda a conter a propagação do vírus para outras pessoas.\n\nÉ importante lembrar que o uso de medicamentos deve ser feito apenas sob orientação médica, focando no alívio dos sintomas, já que o corpo precisa de tempo para recuperar naturalmente. Caso surjam sintomas mais graves, como febre persistente ou dificuldade em respirar, a recomendação é procurar uma unidade de saúde imediatamente. Cuidar de si durante uma constipação não é apenas uma questão de conforto, mas um gesto de responsabilidade para com a saúde pública.' },
  { id: 'halitose', title: 'O segredo do hálito fresco: pequenos gestos que transformam o teu bem-estar', category: 'Saúde do dia a dia', imageAlt: 'Ilustração de um rosto com bactérias a sair da boca', keywords: 'mau hálito, halitose, boca, dentes, língua, higiene oral', publishedAt: '2024-01-13', readTime: 4, image: 'dicas/imagens/halitose.png', text: 'O mau hálito, ou halitose, é um problema comum que afeta diretamente a autoestima e as relações sociais, mas a solução pode ser mais simples do que parece. O primeiro passo essencial é manter uma higiene rigorosa, escovando os dentes com pasta de flúor pelo menos duas vezes ao dia por dois minutos e nunca esquecendo o fio dentário para remover restos de comida entre os dentes.\n\nAlém disso, a língua merece atenção especial: a limpeza da parte de trás com um raspador ou escova suave ajuda a eliminar a acumulação de bactérias que causa o mau cheiro. Manter o corpo hidratado também é fundamental, pois a água estimula o fluxo salivar necessário para neutralizar odores desagradáveis.\n\nGestos simples como mastigar pastilhas sem açúcar, evitar o tabaco e o álcool, e manter as próteses limpas fazem toda a diferença. Novas abordagens sugerem ainda que o uso de probióticos pode ajudar a equilibrar a flora oral. Se o problema persistir mesmo com esses cuidados, é importante consultar um profissional, pois a causa pode ser fisiológica ou até emocional. Afinal, cuidar da boca é cuidar de ti e da tua confiança.' },
  { id: 'lactose', title: 'Intolerância à Lactose: o que precisa de saber', category: 'Saúde do dia a dia', imageAlt: 'Mão a recusar um copo de leite', keywords: 'lactose, intolerância, leite, alimentação, digestão, rótulos', publishedAt: '2024-01-12', readTime: 3, image: 'dicas/imagens/lactose.jpg', text: 'Sentir desconforto depois de beber leite pode ser um sinal de intolerância à lactose. Esta condição acontece quando o corpo tem dificuldade em digerir a lactose, o açúcar natural do leite. Quando a lactose não é devidamente digerida, chega intacta ao intestino grosso, onde é fermentada pelas bactérias, provocando sintomas como gases, inchaço, dor abdominal e, por vezes, diarreia. Curiosamente, cerca de 65% da população mundial apresenta algum grau de intolerância à lactose.\n\nApesar disso, é totalmente possível viver bem com esta condição. No dia a dia, pode optar por leite e derivados sem lactose, que já contêm a enzima lactase, experimentar leites vegetais como os de amêndoa, aveia, soja ou arroz, e ler atentamente os rótulos dos alimentos, uma vez que a lactose pode estar presente em produtos inesperados, como molhos ou artigos de padaria. É também importante falar com o médico ou farmacêutico antes de tomar suplementos de lactase ou fazer alterações significativas na dieta.\n\nCada pessoa tem um nível diferente de intolerância, pelo que o segredo está em conhecer o próprio corpo e encontrar o equilíbrio que melhor funciona. Com acompanhamento médico e escolhas informadas, é possível manter uma alimentação saudável, saborosa e sem desconfortos.' },
];

const TRAVEL_SECTIONS = [
  { id: 's1', title: 'Medicamentos essenciais (uso pessoal)', items: ['Medicamentos de uso contínuo (com receita, se necessário)', 'Quantidade extra (para atrasos/imprevistos)', 'Cópia da receita médica (importante para viagens internacionais)', 'Lista dos medicamentos e doses'], checkbox: true },
  { id: 's2', title: 'Dor, febre e inflamação', items: ['Paracetamol ou ibuprofeno', 'Termómetro (opcional, mas útil)'], checkbox: true },
  { id: 's3', title: 'Estômago e intestino', items: ['Antidiarreico', 'Probióticos', 'Medicamento para enjoos/náuseas', 'Antiácido / protetor gástrico', 'Sais de reidratação oral'], checkbox: true },
  { id: 's4', title: 'Gripes, alergias e respiração', items: ['Antialérgico (ex: loratadina, cetirizina)', 'Descongestionante nasal', 'Spray nasal com soro fisiológico', 'Pastilhas para dor de garganta'], checkbox: true },
  { id: 's5', title: 'Pele e primeiros socorros', items: ['Repelente de insetos', 'Protetor solar', 'Pomada para picadas/coceiras', 'Pomada cicatrizante/antisséptica', 'Curativos (pensos rápidos)', 'Gaze + fita adesiva', 'Álcool ou lenços antissépticos'], checkbox: true },
  { id: 's6', title: 'Outros úteis', items: ['Medicamento para dormir (se usas)', 'Colírio', 'Hidratante labial', 'Álcool-gel'], checkbox: true },
  { id: 's7', title: 'Documentação (muito importante)', items: ['Receita médica em inglês (ou idioma do destino)', 'Declaração médica para medicamentos controlados', 'Lista dos medicamentos (nome genérico + dosagem)', 'Cópia digital das receitas'], checkbox: true },
  { id: 's8', title: 'Antes de viajar', items: ['Ver site da embaixada do país de destino', 'Confirmar vacinas obrigatórias', 'Seguro de viagem com cobertura médica'], checkbox: true },
  { id: 's9', title: 'Atenção especial', items: ['Alguns países proíbem certos medicamentos (ex: codeína, tramadol, alguns ansiolíticos)', 'Leva sempre na bagagem de mão', 'Mantém os medicamentos na embalagem original', 'Líquidos acima de 100 ml só com declaração médica'], checkbox: false },
  { id: 's10', title: 'Dicas rápidas', items: ['Leva os medicamentos na bagagem de mão', 'Verifica se algum medicamento é proibido no país de destino', 'Mantém tudo na embalagem original', 'Se vais para um destino exótico, considera falar com um médico antes'], checkbox: false },
];

var Core = (typeof DailyMedCore !== 'undefined') ? DailyMedCore : null;
var todayStr = Core ? Core.todayStr : function () { return new Date().toISOString().slice(0, 10); };
var formatDateYMD = Core ? Core.formatDateYMD : function (dateStr) {
  if (!dateStr) return '';
  var d = dateStr.split('-');
  if (d.length !== 3) return dateStr;
  return d[2] + '/' + d[1] + '/' + d[0];
};
var escapeHtml = Core ? Core.escapeHtml : function (str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');
};
var cleanNotesFromLegacy = Core ? Core.cleanNotesFromLegacy : function (notes) {
  if (!notes || typeof notes !== 'string') return notes || '';
  return notes
    .replace(/\s*Posologia:\s*---\.?\s*Indicação:\s*---\.?\s*/gi, '')
    .replace(/\s*Indicação:\s*---\.?\s*/gi, '')
    .replace(/\s*Posologia:\s*---\.?\s*/gi, '')
    .trim();
};
var getValidityStatus = Core ? Core.getValidityStatus : function (expiryDate) {
  if (!expiryDate) return { label: 'Válido', type: 'ok' };
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  var exp = new Date(expiryDate);
  exp.setHours(0, 0, 0, 0);
  if (exp < today) return { label: 'Expirado', type: 'expired' };
  var days = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
  if (days <= 30) return { label: 'Expira em breve', type: 'soon' };
  return { label: 'Válido', type: 'ok' };
};
var parseHash = Core ? Core.parseHash : function () {
  var hash = (window.location.hash || '#home').slice(1);
  var parts = hash.split('?');
  var path = parts[0] || 'home';
  var params = {};
  if (parts[1]) {
    parts[1].split('&').forEach(function (p) {
      var kv = p.split('=');
      params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
    });
  }
  return { path: path, params: params };
};

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function debounce(fn, delay) {
  var t = null;
  return function () {
    var ctx = this;
    var args = arguments;
    clearTimeout(t);
    t = setTimeout(function () { fn.apply(ctx, args); }, delay);
  };
}

function compactParams(obj) {
  var out = {};
  Object.keys(obj || {}).forEach(function (k) {
    var v = obj[k];
    if (v !== undefined && v !== null && v !== '') out[k] = v;
  });
  return out;
}

function getStockStatus(quantity) {
  if (quantity <= 10) return { label: 'Baixo', type: 'low' };
  if (quantity <= 30) return { label: 'Médio', type: 'medium' };
  return { label: 'OK', type: 'ok' };
}


function getRemindersForToday() {
  const today = todayStr();
  return getReminders().filter(function (r) {
    return r.isActive && today >= (r.startDate || '') && today <= (r.endDate || '9999-12-31');
  });
}

function getNextPendingReminderForToday() {
  const today = todayStr();
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const reminders = getRemindersForToday().filter(function (r) { return r.lastTakenDate !== today; });
  let next = null;

  reminders.forEach(function (r) {
    const times = (r.times && r.times.length ? r.times : (r.time ? [r.time] : [])).filter(Boolean);
    if (!times.length) return;
    const minutes = times.map(function (t) {
      const parts = String(t).split(':');
      const hh = parseInt(parts[0], 10) || 0;
      const mm = parseInt(parts[1], 10) || 0;
      return { time: t, mins: hh * 60 + mm };
    }).sort(function (a, b) { return a.mins - b.mins; });

    let candidate = minutes.find(function (m) { return m.mins >= nowMinutes; });
    let overdue = false;
    if (!candidate) {
      candidate = minutes[0];
      overdue = true;
    }
    if (!candidate) return;
    if (!next || candidate.mins < next.mins) {
      next = {
        reminder: r,
        time: candidate.time,
        mins: candidate.mins,
        overdue: overdue,
      };
    }
  });

  return next;
}

function recyclingStats() {
  // Sprint 5C (P3-3): só entradas que são objetos e só números válidos (texto, NaN ou negativos contam 0)
  let totalPackages = 0, greenUnits = 0, points = 0;
  recyclingListState().entries.forEach(function (d) {
    totalPackages += DailyMedCore.recyclingNumber(d.totalPackages);
    greenUnits += DailyMedCore.recyclingNumber(d.greenUnits);
    points += DailyMedCore.recyclingNumber(d.points);
  });
  const level = RECYCLING_LEVELS.find(function (l) { return points >= l.min && points <= l.max; }) || RECYCLING_LEVELS[0];
  const nextLevel = RECYCLING_LEVELS[RECYCLING_LEVELS.indexOf(level) + 1];
  const progress = nextLevel ? ((points - level.min) / (nextLevel.min - level.min)) * 100 : 100;
  const milestoneKeys = [10, 25, 50, 100, 250, 500];
  const lastMilestone = milestoneKeys.filter(function (k) { return totalPackages >= k; }).pop();
  const milestoneText = lastMilestone ? RECYCLING_MILESTONES[lastMilestone] : null;
  return { totalPackages: totalPackages, greenUnits: greenUnits, points: points, level: level, nextLevel: nextLevel, progress: progress, milestoneText: milestoneText };
}

function haversineKm(lat1, lon1, lat2, lon2) {
  var toRad = function (v) { return (v * Math.PI) / 180; };
  var R = 6371;
  var dLat = toRad(lat2 - lat1);
  var dLon = toRad(lon2 - lon1);
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

let currentView = '';
let reminderTimers = [];
let medicationAlertTimer = null;
let dailyRescheduleTimer = null;
let reminderSweepTimer = null;
let recyclingMapState = { map: null, mapEl: null, abortController: null, active: false };

function teardownRecyclingMap() {
  if (!recyclingMapState.active) return;
  recyclingMapState.active = false;
  if (recyclingMapState.abortController) {
    try { recyclingMapState.abortController.abort(); } catch (e) {}
  }
  if (recyclingMapState.map) {
    try { recyclingMapState.map.remove(); } catch (e) {}
  }
  if (recyclingMapState.mapEl && recyclingMapState.mapEl._leaflet_id) {
    try { delete recyclingMapState.mapEl._leaflet_id; } catch (e) {}
  }
  recyclingMapState.map = null;
  recyclingMapState.mapEl = null;
  recyclingMapState.abortController = null;
}

function clearReminderTimers() {
  reminderTimers.forEach(function (t) { clearTimeout(t); });
  reminderTimers = [];
}

function showToast(message, icon) {
  if (!message) return;
  var existing = document.getElementById('toast-reminder');
  if (existing) existing.remove();
  var i = icon || 'notifications';
  var html = '<div id="toast-reminder" class="toast-reminder">' +
    '<span class="material-icons">' + i + '</span>' +
    '<div class="toast-reminder__text">' + escapeHtml(message) + '</div>' +
    '</div>';
  document.body.insertAdjacentHTML('beforeend', html);
  // Os temporizadores agem só sobre esta mensagem (antes, o temporizador de uma mensagem antiga apagava a nova).
  var el = document.body.lastElementChild;
  setTimeout(function () { if (el && el.isConnected) el.classList.add('toast-reminder--hide'); }, 3500);
  setTimeout(function () { if (el && el.isConnected) el.remove(); }, 5000);
}

function playSuccessChime() {
  try {
    var AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    var ctx = new AudioContext();
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(ctx.destination);
    var now = ctx.currentTime;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      ctx.resume();
    }
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.start(now);
    osc.stop(now + 0.3);
    osc.onended = function () {
      if (ctx && typeof ctx.close === 'function') ctx.close();
    };
  } catch (e) {}
}

function showSuccessFeedback(message) {
  var text = message || 'Feito! Medicamento registado.';
  var existing = document.getElementById('success-feedback');
  if (existing) existing.remove();
  var html = '<div id="success-feedback" class="success-feedback" role="status" aria-live="polite">' +
    '<div class="success-feedback__card">' +
    '<div class="success-feedback__icon"><span class="material-icons">check_circle</span></div>' +
    '<div class="success-feedback__text">' + escapeHtml(text) + '</div>' +
    '</div>' +
    '</div>';
  document.body.insertAdjacentHTML('beforeend', html);
  setTimeout(function () {
    var el = document.getElementById('success-feedback');
    if (el) el.classList.add('success-feedback--hide');
  }, 1200);
  setTimeout(function () {
    var el = document.getElementById('success-feedback');
    if (el) el.remove();
  }, 1600);
}

const ALERTS_KEY = 'dailymed_medication_alerts';

function alertsKey() { return (typeof DMStore !== 'undefined' && DMStore.mode() === 'v2') ? DMStore.KEYS.alerts : ALERTS_KEY; }

function getAlertState() {
  try {
    var raw = localStorage.getItem(alertsKey());
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

/**
 * Gravação automática (não pedida pelo utilizador): só se este separador pode gravar; caso contrário é ignorada
 * em silêncio (sem aviso "não pode gravar") e volta a acontecer quando o separador receber a escrita.
 */
function backgroundWrite(key, value) {
  if (typeof DMStore !== 'undefined' && !DMStore.canWrite()) return false;
  return DMStore.writeRaw(key, value);
}
function setAlertState(state) {
  backgroundWrite(alertsKey(), JSON.stringify(state));
}

function markAlertNotified(state, medId, type) {
  if (!state[medId]) state[medId] = {};
  state[medId][type] = { date: todayStr() };
}

function wasAlertNotifiedToday(state, medId, type) {
  return !!(state[medId] && state[medId][type] && state[medId][type].date === todayStr());
}

function notifyUser(title, message, icon) {
  showToast(message, icon);
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try { new Notification(title, { body: message }); } catch (e) {}
  }
}

function checkMedicationAlerts() {
  var settings = getSettings();
  if (!settings.notifications) return;
  // Só o separador que pode gravar avisa (o estado "já avisado" tem de ficar gravado; evita avisos repetidos noutros separadores).
  if (typeof DMStore !== 'undefined' && !DMStore.canWrite()) return;
  // A permissão do sistema só é pedida nas Definições, depois de um clique (Sprint 4, fase 5C).
  var meds = getMedications();
  if (!meds.length) return;

  var state = getAlertState();
  var pending = [];

  meds.forEach(function (m) {
    var name = m.name || 'Medicamento';

    var validity = getValidityStatus(m.expiryDate);
    if (validity.type === 'soon' || validity.type === 'expired') {
      var typeKey = validity.type === 'expired' ? 'expiry_expired' : 'expiry_soon';
      if (!wasAlertNotifiedToday(state, m.id, typeKey)) {
        var msg = validity.type === 'expired'
          ? 'O medicamento ' + name + ' está expirado.'
          : 'O medicamento ' + name + ' expira em breve.';
        pending.push({ medId: m.id, type: typeKey, title: 'Alerta DailyMed', message: msg, icon: 'warning' });
      }
    }

    var v2s = (typeof DMStore !== 'undefined' && DMStore.mode() === 'v2') ? DMStore.getV2() : null;
    var qty = parseInt(m.quantity || 0, 10) || 0;
    var lowNow = v2s ? DailyMedV2.isLowStock(v2s, m.id) : qty <= 10;
    if (lowNow) {
      if (!wasAlertNotifiedToday(state, m.id, 'stock_low')) {
        var msgStock = v2s ? 'Stock baixo de ' + name + ': restam cerca de ' + DailyMedV2.dosesRemaining(v2s, m.id) + ' tomas.' : 'Stock baixo de ' + name + ' (' + qty + ' un.).';
        pending.push({ medId: m.id, type: 'stock_low', title: 'Alerta DailyMed', message: msgStock, icon: 'notifications' });
      }
    }
  });

  if (!pending.length) return;

  if (pending.length <= 3) {
    pending.forEach(function (p) {
      notifyUser(p.title, p.message, p.icon);
      markAlertNotified(state, p.medId, p.type);
    });
  } else {
    var expSoon = pending.filter(function (p) { return p.type === 'expiry_soon'; }).length;
    var expExpired = pending.filter(function (p) { return p.type === 'expiry_expired'; }).length;
    var lowStock = pending.filter(function (p) { return p.type === 'stock_low'; }).length;
    var parts = [];
    if (expExpired) parts.push(expExpired + ' expirado(s)');
    if (expSoon) parts.push(expSoon + ' a expirar');
    if (lowStock) parts.push(lowStock + ' com stock baixo');
    notifyUser('Alertas DailyMed', 'Tens ' + parts.join(', ') + '.', 'warning');
    pending.forEach(function (p) { markAlertNotified(state, p.medId, p.type); });
  }

  setAlertState(state);
}

function scheduleMedicationAlertChecks() {
  if (medicationAlertTimer) clearInterval(medicationAlertTimer);
  medicationAlertTimer = setInterval(checkMedicationAlerts, 60 * 60 * 1000);
}

// Avisos de toma (Sprint 5B, fase 2): todas as decisões passam por DMNotify (js/notify-guard.js):
// só o separador escritor avisa, uma vez por horário (memória da sessão + aviso aos outros separadores),
// e só até 30 minutos depois da hora prevista. Os avisos não alteram tomas nem histórico.
function showDoseNotification(msg) {
  showToast(msg);
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try { new Notification('Lembrete DailyMed', { body: msg }); } catch (e) {}
  }
}

function currentSlotV2(slotKey) {
  var list = V2UI.todaySlots();
  for (var i = 0; i < list.length; i++) if (list[i].slotKey === slotKey) return list[i];
  return null;
}

function scheduleReminderNotificationsV2() {
  clearReminderTimers();
  var now = Date.now();
  V2UI.todaySlots().forEach(function (slot) {
    if (slot.record || slot.status === 'inexistente' || !slot.instant) return;
    var fireAt = slot.snoozedUntil ? Date.parse(slot.snoozedUntil) : slot.instant;
    if (fireAt <= now) return;
    reminderTimers.push(setTimeout(function () {
      var cur = currentSlotV2(slot.slotKey);
      if (!cur || cur.record) return; // já registada (ou removida) entretanto: não avisar
      notifySlotV2(slot);
    }, fireAt - now));
  });
  scheduleDailyReminderReschedule();
  checkDueRemindersNow();
}
function notifySlotV2(slot) {
  var due = slot.snoozedUntil ? Date.parse(slot.snoozedUntil) : slot.instant;
  var msg = 'Hora de tomar ' + (slot.medicationName || 'o teu medicamento') + ' (' + slot.time + ').';
  return DMNotify.attempt({ key: DMNotify.v2Key(slot.slotKey, slot.snoozedUntil), dueMs: due, enabled: getSettings().notifications }, function () {
    showDoseNotification(msg);
  });
}

function reminderDueMsV1(t) {
  var parts = String(t).split(':');
  var at = new Date();
  at.setHours(parseInt(parts[0] || '0', 10), parseInt(parts[1] || '0', 10), 0, 0);
  return at.getTime();
}
/** v1: um aviso por horário; regista lastNotifiedTimes (campo que já existia) só se este separador puder gravar. */
function notifyReminderV1(r, t, today) {
  var notifiedTimes = (r.lastNotifiedDate === today && Array.isArray(r.lastNotifiedTimes)) ? r.lastNotifiedTimes : [];
  var med = getMedicationById(r.medicationId);
  var msg = 'Hora de tomar ' + (med ? med.name : 'o teu medicamento') + '.';
  return DMNotify.attempt({ key: DMNotify.v1Key(r.id, today, t), dueMs: reminderDueMsV1(t), enabled: getSettings().notifications, alreadyNotified: notifiedTimes.indexOf(t) !== -1 }, function () {
    showDoseNotification(msg);
    if (!DMStore.canWrite()) return;
    var latest = getReminderById(r.id);
    if (!latest) return;
    if (latest.lastNotifiedDate !== today) latest.lastNotifiedTimes = [];
    latest.lastNotifiedDate = today;
    latest.lastNotifiedTimes = Array.isArray(latest.lastNotifiedTimes) ? latest.lastNotifiedTimes.slice() : [];
    if (latest.lastNotifiedTimes.indexOf(t) === -1) latest.lastNotifiedTimes.push(t);
    saveReminder(latest);
  });
}
function activeTimesV1(r, today) {
  var startOk = !r.startDate || today >= r.startDate;
  var endOk = !r.endDate || today <= r.endDate;
  if (!startOk || !endOk) return [];
  return Array.isArray(r.times) && r.times.length ? r.times : (r.time ? [r.time] : []);
}

function scheduleReminderNotifications() {
  if (typeof V2UI !== 'undefined' && V2UI.isV2()) return scheduleReminderNotificationsV2();
  clearReminderTimers();
  var today = todayStr();
  var now = Date.now();
  getReminders().filter(function (r) { return r.isActive; }).forEach(function (r) {
    activeTimesV1(r, today).forEach(function (t) {
      if (!t) return;
      var delay = reminderDueMsV1(t) - now;
      if (delay <= 0) return;
      reminderTimers.push(setTimeout(function () {
        var latest = getReminderById(r.id);
        if (latest && latest.isActive) notifyReminderV1(latest, t, today);
      }, delay));
    });
  });
  scheduleDailyReminderReschedule();
  checkDueRemindersNow();
}

function scheduleDailyReminderReschedule() {
  if (dailyRescheduleTimer) clearTimeout(dailyRescheduleTimer);
  var now = new Date();
  var next = new Date(now);
  next.setHours(24, 0, 5, 0);
  var delay = next.getTime() - now.getTime();
  dailyRescheduleTimer = setTimeout(function () {
    scheduleReminderNotifications();
  }, delay);
}

/** Verificação periódica (ao abrir, a cada minuto e quando o separador passa a escritor). */
function checkDueRemindersNow() {
  if (!getSettings().notifications) return;
  if (typeof V2UI !== 'undefined' && V2UI.isV2()) {
    var slots = V2UI.todaySlots();
    slots.forEach(function (slot) {
      if (slot.status === 'por_registar') notifySlotV2(slot); // o limite de 30 min está no DMNotify
    });
    // fim de um adiamento ("lembrar às …"): um aviso por adiamento, só lendo os adiamentos já gravados
    var st2 = DMStore.getV2();
    var nowMs = Date.now();
    ((st2 && st2.snoozes) || []).forEach(function (sn) {
      var until = Date.parse(sn.until);
      if (!(until <= nowMs)) return;
      for (var i = 0; i < slots.length; i++) {
        if (slots[i].slotKey === sn.slotKey && slots[i].status === 'por_registar') { notifySlotV2(Object.assign({}, slots[i], { snoozedUntil: sn.until })); break; }
      }
    });
    return;
  }
  var today = todayStr();
  var now = Date.now();
  getReminders().filter(function (r) { return r.isActive; }).forEach(function (r) {
    activeTimesV1(r, today).forEach(function (t) {
      if (t && reminderDueMsV1(t) <= now) notifyReminderV1(r, t, today);
    });
  });
}

function startReminderSweep() {
  if (reminderSweepTimer) clearInterval(reminderSweepTimer);
  reminderSweepTimer = setInterval(function () {
    checkDueRemindersNow();
  }, 60 * 1000);
}

function setNavActive(section) {
  document.querySelectorAll('#bottom-nav .nav-link').forEach(function (a) {
    var on = (a.getAttribute('data-route') || '') === section;
    a.classList.toggle('text-primary', on);
    a.classList.toggle('text-gray-500', !on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

function render(html, showNav) {
  if (showNav === undefined) showNav = true;
  const app = document.getElementById('app');
  app.innerHTML = (typeof V2UI !== 'undefined' ? V2UI.banners() : '') + html;
  // Sprint 4: as páginas redesenhadas (Home v2 e Armário) usam o design system; as restantes mantêm o aspeto anterior.
  document.body.classList.toggle('ds-screen', !!app.querySelector('.ds-page'));
  const section = (currentView.split('/')[0] || currentView).split('-')[0];
  // Sempre: em páginas fora dos cinco separadores (calendário, relatório…) nenhum fica marcado como ativo.
  setNavActive(showNav ? section : '');
}

function buildHash(path, params) {
  const qs = params && Object.keys(params).length ? '?' + Object.entries(params).map(function (kv) { return kv[0] + '=' + encodeURIComponent(kv[1]); }).join('&') : '';
  return '#' + path + qs;
}
/**
 * navigate(path, params, { replace }) — replace: true não cria entrada no histórico (pesquisas, filtros).
 * Ver js/nav.js para as regras do botão "Voltar".
 */
function navigate(path, params, opts) {
  const h = buildHash(path, params);
  if (opts && opts.replace && typeof DMNav !== 'undefined') { DMNav.replace(h); return; }
  window.location.hash = h.slice(1);
}
/** Depois de guardar: volta à página anterior se for o destino (o formulário sai do histórico), senão substitui. */
function navigateAfterSave(path, params) {
  const h = buildHash(path, params);
  if (typeof DMNav !== 'undefined') { DMNav.afterSave(h); return; }
  window.location.hash = h.slice(1);
}
var restoreFocus = null; // { id, caret } — repõe o foco num campo depois de redesenhar (pesquisa do Armário)

function viewHome() {
  if (V2UI.isV2()) return V2UI.viewHomeV2();
  const meds = getMedications();
  const activeCount = meds.filter(function (m) { return m.isActive; }).length;
  const remindersToday = getRemindersForToday().length;
  const expiringSoon = meds.filter(function (m) { return getValidityStatus(m.expiryDate).type === 'soon'; }).length;
  const stockLow = meds.filter(function (m) { return (parseInt(m.quantity || 0, 10) || 0) <= 10; }).length;
  const nextReminder = getNextPendingReminderForToday();
  const nextMed = nextReminder ? getMedicationById(nextReminder.reminder.medicationId) : null;
  const nextLabel = nextReminder
    ? ('Próximo passo: ' + escapeHtml(nextMed ? (nextMed.name || 'Medicamento') : 'Medicamento') + (nextReminder.overdue ? ' agora' : (' às ' + nextReminder.time)))
    : 'Próximo passo: Sem lembretes pendentes hoje';
  return '<header class="relative px-4 flex items-center justify-center gap-3 bg-white">' +
    '<img src="logo.png" alt="DailyMed" class="app-logo object-contain" />' +
    '<a href="#definicoes" class="header-action" aria-label="Definições"><span class="material-icons">settings</span></a>' +
    '</header>' +
    '<main class="app-main space-y-6 bg-white">' +
    '<section class="next-step-card" aria-live="polite">' +
    '<p class="next-step-label">Agora</p>' +
    '<p class="next-step-text">' + nextLabel + '</p>' +
    (nextReminder ? '<a href="#lembretes" class="next-step-cta">Ver lembretes</a>' : '') +
    '</section>' +
    (DMStore.status().loadedStatus === 'v1' && DMStore.effectiveStatus() === 'v1' ? '<a href="#atualizar-dados" class="summary-card" id="card-migrate"><div><p class="summary-title">Nova versão dos dados</p><p class="summary-sub">Tomas por horário e stock por movimentos. Saber mais e atualizar</p></div><span class="material-icons">upgrade</span></a>' : '') +
    '<section class="home-secondary-footer space-y-2">' +
    '<p class="section-label">Configurações</p>' +
    '<div class="grid grid-cols-1 gap-2">' +
    '<a href="#medicacao" class="home-shortcut home-shortcut--secondary home-shortcut--compact"><span class="material-icons text-2xl">medication</span><span>Armário</span></a>' +
    '<a href="#reciclagem" class="home-shortcut home-shortcut--secondary home-shortcut--compact"><span class="material-icons text-2xl">recycling</span><span>Reciclar</span></a>' +
    '<a href="#relatorio" class="home-shortcut home-shortcut--secondary home-shortcut--compact"><span class="material-icons text-2xl">description</span><span>Relatório de Medicação</span></a>' +
    '</div>' +
    '</section>' +
    '<section class="space-y-2">' +
    '<p class="section-label">Resumo</p>' +
    '<div class="space-y-3">' +
    '<div class="summary-card"><div><p class="summary-title">Lembretes do dia</p><p class="summary-sub">Total</p></div><div class="summary-value text-primary">' + remindersToday + '</div></div>' +
    '<div class="summary-card"><div><p class="summary-title">Medicamentos ativos</p><p class="summary-sub">Total</p></div><div class="summary-value text-primary">' + activeCount + '</div></div>' +
    '<div class="summary-card"><div><p class="summary-title">Medicamentos a expirar</p><p class="summary-sub">Total</p></div><div class="summary-value text-secondary">' + expiringSoon + '</div></div>' +
    '</div>' +
    '</section>' +
    '<section class="space-y-2">' +
    '<p class="section-label">Atenção</p>' +
    '<div class="space-y-3">' +
    '<div class="summary-card summary-card--warning"><div><p class="summary-title">Expira em breve</p><p class="summary-sub">Medicamentos</p></div><div class="summary-value text-yellow-600">' + expiringSoon + '</div></div>' +
    '<div class="summary-card summary-card--danger"><div><p class="summary-title">Stock baixo</p><p class="summary-sub">Medicamentos</p></div><div class="summary-value text-red-600">' + stockLow + '</div></div>' +
    '</div>' +
    '</section>' +
    '</main>';
}

/* ---------- Medicamentos: categorias (Sprint 4, fase 5D) ----------
   Contagens a partir de getMedications() (na v2 já sem os removidos). Mesmos destinos do Armário de sempre. */
const CATEGORIA_ICON = {
  'Diarreia': 'water_drop', 'Dores de Cabeça': 'psychology', 'Dores Musculares': 'fitness_center', 'Estômago': 'restaurant',
  'Febre': 'thermostat', 'Garganta': 'record_voice_over', 'Gripes e Constipações': 'sick', 'Insónias': 'bedtime',
  'Irritação Ocular': 'visibility', 'Pele': 'spa', 'Tosse': 'air', 'Vitaminas': 'eco', 'Vómitos': 'healing',
};
function medPlural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
function viewMedicacaoCategorias() {
  const meds = getMedications();
  const active = meds.filter(function (m) { return m.isActive; }).length;
  const byCat = {};
  meds.forEach(function (m) { const c = m.category && String(m.category).trim() && m.category !== '---' ? m.category : null; if (!c) return; byCat[c] = byCat[c] || { total: 0, inactive: 0 }; byCat[c].total += 1; if (!m.isActive) byCat[c].inactive += 1; });
  const extra = Object.keys(byCat).filter(function (c) { return CATEGORIAS.indexOf(c) === -1; }).sort(function (a, b) { return a.localeCompare(b, 'pt'); });
  const used = CATEGORIAS.filter(function (c) { return byCat[c]; }).concat(extra);
  const empty = CATEGORIAS.filter(function (c) { return !byCat[c]; });
  const noCat = meds.length - used.reduce(function (s, c) { return s + byCat[c].total; }, 0);
  const catCard = function (c, i) {
    const n = byCat[c];
    return '<a href="#medicacao-armario?cat=' + encodeURIComponent(c) + '" class="ds-md-cat" id="md-cat-' + i + '" data-cat="' + escapeHtml(c) + '">' +
      '<span class="ds-md-cat__icon material-icons" aria-hidden="true">' + (CATEGORIA_ICON[c] || 'medication') + '</span>' +
      '<span class="ds-md-cat__name">' + escapeHtml(c) + '</span>' +
      '<span class="ds-md-cat__count">' + medPlural(n.total, 'medicamento', 'medicamentos') + (n.inactive ? '<span class="ds-md-cat__inactive">, ' + medPlural(n.inactive, 'inativo', 'inativos') + '</span>' : '') + '</span></a>';
  };
  let body;
  if (!meds.length) {
    body = '<div class="ds-empty" id="md-empty"><div class="ds-empty__art"><span class="material-icons" aria-hidden="true">medication</span></div>' +
      '<p class="ds-empty__title">O teu armário está vazio.</p>' +
      '<p class="ds-empty__text">Adiciona os medicamentos que tens em casa para os organizares por categoria e acompanhares a validade e o stock.</p>' +
      '<button type="button" id="btn-adicionar-medicamento" class="ds-btn ds-btn--primary"><span class="material-icons" aria-hidden="true">add</span>Adicionar medicamento</button></div>';
  } else {
    body = '<section class="ds-section" aria-labelledby="h-md-quick"><h2 class="sr-only" id="h-md-quick">Acesso rápido</h2><div class="ds-md-quick" id="md-quick">' +
      '<a href="#medicacao-armario" class="ds-md-tile ds-md-tile--primary" id="md-all"><span class="ds-md-tile__icon material-icons" aria-hidden="true">inventory_2</span><span class="ds-md-tile__text"><span class="ds-md-tile__title">Ver todos</span><span class="ds-md-tile__sub" id="md-all-count">' + medPlural(meds.length, 'medicamento', 'medicamentos') + '</span></span></a>' +
      '<a href="#medicacao-armario?filter=ativos" class="ds-md-tile" id="md-active"><span class="ds-md-tile__icon material-icons" aria-hidden="true">event_available</span><span class="ds-md-tile__text"><span class="ds-md-tile__title">Em uso</span><span class="ds-md-tile__sub" id="md-active-count">' + medPlural(active, 'ativo', 'ativos') + '</span></span></a>' +
      '<button type="button" id="btn-adicionar-medicamento" class="ds-md-tile"><span class="ds-md-tile__icon material-icons" aria-hidden="true">add</span><span class="ds-md-tile__text"><span class="ds-md-tile__title">Adicionar</span><span class="ds-md-tile__sub">À mão ou pela lista</span></span></button>' +
      '<a href="#medicacao-pesquisar" class="ds-md-tile" id="md-search"><span class="ds-md-tile__icon material-icons" aria-hidden="true">search</span><span class="ds-md-tile__text"><span class="ds-md-tile__title">Pesquisar</span><span class="ds-md-tile__sub">Na lista Infomed, para adicionar</span></span></a>' +
      '</div></section>' +
      '<section class="ds-section" aria-labelledby="h-md-cats"><div class="ds-section__head"><h2 class="ds-h2" id="h-md-cats">Categorias</h2><span class="ds-section__meta" id="md-cats-count">' + used.length + ' com medicamentos' + '</span></div>' +
      (used.length ? '<div class="ds-md-cats" id="md-cats">' + used.map(catCard).join('') + '</div>' : '<p class="ds-note" id="md-cats-none">Nenhum medicamento tem categoria. Podes escolher uma ao editar o medicamento.</p>') +
      (noCat > 0 && used.length ? '<p class="ds-note" id="md-nocat"><span class="material-icons" aria-hidden="true">info</span>' + medPlural(noCat, 'medicamento não tem', 'medicamentos não têm') + ' categoria: vê-' + (noCat === 1 ? 'o' : 'os') + ' em "Ver todos".</p>' : '') +
      (empty.length ? '<div class="ds-disclosure ds-md-empty" id="md-empty-cats"><button type="button" class="ds-md-empty__toggle" id="md-empty-toggle" aria-expanded="false" aria-controls="md-empty-list">Sem medicamentos (' + empty.length + ')<span class="material-icons" aria-hidden="true">expand_more</span></button>' +
        '<nav class="ds-chips" id="md-empty-list" aria-label="Categorias sem medicamentos" hidden>' + empty.map(function (c) { return '<a href="#medicacao-armario?cat=' + encodeURIComponent(c) + '" class="ds-chip">' + escapeHtml(c) + '</a>'; }).join('') + '</nav></div>' : '') +
      '</section>';
  }
  return '<div class="ds-page ds-md-page">' +
    '<header class="ds-topbar"><button type="button" class="back-btn ds-iconbtn" data-back="#home" aria-label="Voltar"><span class="material-icons" aria-hidden="true">arrow_back</span></button>' +
    '<img src="logo.png" alt="DailyMed" class="ds-topbar__logo" /><a href="#definicoes" class="ds-iconbtn" aria-label="Definições"><span class="material-icons" aria-hidden="true">settings</span></a></header>' +
    '<main class="ds-main">' +
    '<div class="ds-pagehead"><h1 class="ds-greeting">Medicamentos</h1><p class="ds-subtitle">O teu armário, organizado por categorias. Toca numa para ver os medicamentos.</p></div>' +
    body + '</main></div>';
}

/** Texto do estado do stock para cartões e ficha (v2: saldo + unidade; v1: quantidade). */
function stockInfoFor(m, v2st) {
  if (v2st) {
    if (!m.stockConfigured) return { text: 'Stock não configurado', level: 'none' };
    var cfg = v2st.stockConfig[m.id] || {};
    var low = DailyMedV2.isLowStock(v2st, m.id), issues = DailyMedV2.openIssues(v2st, m.id).length > 0;
    return { text: (m.quantity != null ? String(m.quantity).replace('.', ',') : '–') + ' ' + unitLabel(cfg.unit, m.quantity) + (issues ? ' · por confirmar' : ''), level: issues ? 'review' : (low ? 'low' : 'ok') };
  }
  var q = parseInt(m.quantity || 0, 10) || 0;
  return { text: q + ' unidades', level: q <= 10 ? 'low' : 'ok' };
}
/** Unidade com plural (1 comprimido, 8 comprimidos; ml sem plural). */
function unitLabel(unit, qty) {
  var u = unit || '';
  if (!u || u === 'ml' || Number(qty) === 1) return u;
  return { 'aplicação': 'aplicações' }[u] || (u + 's');
}
function normText(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

function viewMedicacaoArmario(params) {
  const filter = params.filter || 'todos';
  const search = normText(params.q || '').trim();
  const category = params.cat || '';
  const all = getMedications();
  let list = all.slice();
  if (filter === 'semlembretes') {
    list = list.filter(function (m) {
      if (!m.isActive) return false;
      return !getReminders().some(function (r) { return r.isActive && r.medicationId === m.id; });
    });
  }
  if (category) list = list.filter(function (m) { return m.category === category; });
  // Pesquisa por nome, substância ativa ou fabricante (sem distinguir acentos nem maiúsculas)
  if (search) list = list.filter(function (m) { return [m.name, m.substance, m.manufacturer].some(function (f) { return normText(f).indexOf(search) !== -1; }); });
  if (filter === 'ativos') list = list.filter(function (m) { return m.isActive; });
  if (filter === 'inativos') list = list.filter(function (m) { return !m.isActive; });
  const v2st = V2UI.isV2() ? DMStore.getV2() : null;
  const lowFn = function (m) { return v2st ? (DailyMedV2.isLowStock(v2st, m.id) || DailyMedV2.openIssues(v2st, m.id).length > 0) : (m.quantity || 0) <= 10; };
  if (filter === 'stock') list = list.filter(function (m) { return (parseInt(m.quantity || 0, 10) || 0) > 0; });
  if (filter === 'expirando') list = list.filter(function (m) { return getValidityStatus(m.expiryDate).type === 'soon'; });
  if (filter === 'expirados') list = list.filter(function (m) { return getValidityStatus(m.expiryDate).type === 'expired'; });
  if (filter === 'baixo') list = list.filter(lowFn);
  list.sort(function (a, b) { return (b.isActive ? 1 : 0) - (a.isActive ? 1 : 0) || String(a.name || '').localeCompare(String(b.name || ''), 'pt'); });
  const detected = detectInteractions(list);

  let listHtml = '';
  list.forEach(function (m) {
    const idEsc = escapeHtml(m.id);
    const idUrl = encodeURIComponent(m.id);
    const nameEsc = escapeHtml(m.name || 'Medicamento');
    const dosageEsc = escapeHtml(m.dosage || '');
    const substEsc = escapeHtml(m.substance || '');
    const validadeStr = formatDateYMD(m.expiryDate) || 'sem data';
    const validity = getValidityStatus(m.expiryDate);
    const stock = stockInfoFor(m, v2st);
    const isLow = lowFn(m);
    const img = DailyMedImages.safeImageSrc(m.imageUri);
    const thumb = img ? '<img src="' + escapeHtml(img) + '" alt="" class="med-card__thumb" />'
      : '<span class="med-card__thumb med-card__thumb--empty" aria-hidden="true"><span class="material-icons">medication</span></span>'; // sem fotografia: marcador neutro (nunca uma imagem inventada)
    const flags = [
      validity.type === 'expired' ? '<span class="ds-badge ds-badge--danger">Expirado</span>' : '',
      validity.type === 'soon' ? '<span class="ds-badge ds-badge--warn">Expira em breve</span>' : '',
      isLow ? '<span class="ds-badge ds-badge--danger">' + (stock.level === 'review' ? 'Stock por confirmar' : 'Stock baixo') + '</span>' : '',
    ].filter(Boolean).join('');
    const state = m.isActive ? '<span class="ds-badge ds-badge--ok med-card__state">Ativo</span>' : '<span class="ds-badge med-card__state">Inativo</span>';
    listHtml += '<article class="med-card' + (m.isActive ? '' : ' med-card--inactive') + '" data-med-card="' + idEsc + '">' +
      '<div class="med-card-detail med-card__main" data-id="' + idEsc + '" role="link" tabindex="0" aria-label="Abrir ' + nameEsc + '">' +
      '<div class="med-card__art">' + thumb + state + '</div>' +
      '<div class="med-card__body"><p class="med-card__name">' + nameEsc + '</p>' +
      (dosageEsc ? '<p class="med-card__dose">' + dosageEsc + '</p>' : '') +
      (substEsc ? '<p class="med-card__meta med-card__subst">' + substEsc + '</p>' : '') +
      '<p class="med-card__meta med-card__stock med-card__stock--' + stock.level + '"><span class="ds-dot" aria-hidden="true"></span>' + escapeHtml(stock.text) + '</p>' +
      '<p class="med-card__meta med-card__validity' + (validity.type === 'expired' || validity.type === 'soon' ? ' med-card__validity--' + validity.type : '') + '">Validade: ' + escapeHtml(validadeStr) + '</p>' +
      (flags ? '<div class="med-card__badges">' + flags + '</div>' : '') + '</div></div>' +
      '<div class="med-card__actions">' +
      '<a href="#medicacao-editar?id=' + idUrl + '" class="btn-link med-card__act" aria-label="Editar ' + nameEsc + '" title="Editar"><span class="material-icons" aria-hidden="true">edit</span><span class="med-card__act-l">Editar</span></a>' +
      (v2st ? '<a href="#medicacao-stock?id=' + idUrl + '" class="btn-link med-card__act" aria-label="Stock de ' + nameEsc + '" title="Stock"><span class="material-icons" aria-hidden="true">inventory_2</span><span class="med-card__act-l">Stock</span></a>' : '') +
      '<button type="button" class="btn-link med-card__act med-card__act--danger delete-med" data-id="' + idEsc + '" aria-label="Remover ' + nameEsc + '" title="Remover"><span class="material-icons" aria-hidden="true">delete_outline</span><span class="med-card__act-l">Remover</span></button></div>' +
      '</article>';
  });

  const filterOptions = [
    { id: 'todos', label: 'Todos' },
    { id: 'ativos', label: 'Ativos' },
    { id: 'inativos', label: 'Inativos' },
    { id: 'baixo', label: v2st ? 'Stock baixo ou por confirmar' : 'Stock baixo' },
    { id: 'expirando', label: 'Validade próxima' },
    { id: 'expirados', label: 'Expirados' },
    { id: 'stock', label: 'Em stock' },
    { id: 'semlembretes', label: 'Ativos sem lembretes' },
  ];
  // Filtros rápidos (ligações reais que substituem a entrada do histórico) + seletor com todos os filtros.
  const chipHref = function (f) { return buildHash('medicacao-armario', compactParams({ cat: category, filter: f === 'todos' ? '' : f, q: params.q || '' })); };
  const quick = [['todos', 'Todos'], ['ativos', 'Ativos'], ['baixo', 'Stock baixo'], ['expirando', 'Validade próxima'], ['expirados', 'Expirados']];
  const chips = '<nav class="ds-chips" id="armario-chips" aria-label="Filtros rápidos">' + quick.map(function (q) {
    return '<a href="' + escapeHtml(chipHref(q[0])) + '" class="ds-chip" data-replace="1" data-filter="' + q[0] + '"' + (filter === q[0] ? ' aria-current="true"' : '') + '>' + q[1] + '</a>';
  }).join('') + '</nav>';
  const filterSelect = '<div class="ds-filterrow"><label for="armario-filter" class="ds-filterrow__label">Mostrar</label><select id="armario-filter" class="ds-select">' +
    filterOptions.map(function (opt) {
      return '<option value="' + opt.id + '"' + (filter === opt.id ? ' selected' : '') + '>' + opt.label + '</option>';
    }).join('') +
    '</select></div>';

  let banner = '';
  // Só se mostram interações encontradas na lista de dados da app; não encontrar nenhuma não é garantia de segurança.
  if (detected.length > 0) banner = '<a href="#medicacao-interacoes" class="ds-alert ds-alert--danger"><span class="ds-alert__icon material-icons" aria-hidden="true">warning</span><span class="ds-alert__body"><span class="ds-alert__title">' + detected.length + ' interação(ões) encontrada(s) na lista da app</span><span class="ds-alert__sub">Toca para ver e confirma com um profissional de saúde.</span></span></a>';
  const filtered = !!(search || category || filter !== 'todos');
  const count = '<p class="ds-subtitle" id="armario-count" aria-live="polite">' + list.length + (list.length === 1 ? ' medicamento' : ' medicamentos') + (filtered ? ' (de ' + all.length + ')' : '') + '</p>';
  const emptyBox = function (kind, icon, title, text, href, cta, id, primary) {
    return '<div class="ds-empty" id="armario-empty" data-empty="' + kind + '"><div class="ds-empty__art"><span class="material-icons" aria-hidden="true">' + icon + '</span></div>' +
      '<p class="ds-empty__title">' + title + '</p>' + (text ? '<p class="ds-empty__text">' + text + '</p>' : '') +
      '<a href="' + href + '" class="ds-btn ' + (primary ? 'ds-btn--primary' : 'ds-btn--secondary') + '"' + (id ? ' id="' + id + '"' : '') + '>' + cta + '</a></div>';
  };
  const empty = all.length === 0
    ? emptyBox('none', 'medication', 'O armário está vazio.', 'Começa por adicionar o primeiro medicamento: nome, dosagem e validade chegam.', '#medicacao-adicionar', 'Adicionar medicamento', '', true)
    : emptyBox('filtered', 'search_off', 'Nenhum medicamento corresponde à pesquisa ou ao filtro.', '', '#medicacao-armario' + (category ? '?cat=' + encodeURIComponent(category) : ''), 'Limpar pesquisa e filtro', 'armario-clear', false);
  const gridOrEmpty = list.length === 0 ? empty
    : '<div class="med-card-list ds-library">' + listHtml + '</div>'; // o botão "+" global (ações rápidas) já permite adicionar

  return '<div class="ds-page ds-armario">' +
    '<header class="ds-topbar"><button type="button" class="back-btn ds-iconbtn" data-back="#medicacao" aria-label="Voltar"><span class="material-icons" aria-hidden="true">arrow_back</span></button>' +
    '<img src="logo.png" alt="DailyMed" class="ds-topbar__logo" /><span class="ds-topbar__spacer" aria-hidden="true"></span></header>' +
    '<main class="ds-main">' +
    '<div class="ds-pagehead"><h1 class="ds-greeting">' + escapeHtml(category ? category : 'Armário') + '</h1>' + count + '</div>' +
    '<div class="ds-section ds-armario__tools">' +
    '<label for="armario-search" class="sr-only">Pesquisar medicamentos</label>' +
    '<div class="ds-field"><span class="material-icons ds-field__icon" aria-hidden="true">search</span>' +
    '<input type="search" placeholder="Pesquisar medicamentos" class="ds-input ds-input--icon" id="armario-search" aria-describedby="armario-help" value="' + escapeHtml(params.q || '') + '" /></div>' +
    '<p class="ds-help ds-help--field" id="armario-help">Pelo nome, substância ativa ou fabricante.</p>' +
    chips + filterSelect +
    (category ? '<p class="ds-help">Categoria: ' + escapeHtml(category) + '</p>' : '') +
    '</div>' +
    banner + gridOrEmpty +
    '</main></div>';
}

function viewMedicacaoAdicionar(params) {
  const prefilled = params.nome ? { name: params.nome, dosage: params.dosagem, substance: params.substancia } : {};
  const nameVal = escapeHtml(prefilled.name || '');
  const dosageVal = escapeHtml(prefilled.dosage || '');
  const substanceVal = escapeHtml(prefilled.substance || '');
  const manuVal = escapeHtml(params.titular || '---');
  return pageHeader('Adicionar Medicamento', '#medicacao') +
    '<main class="app-main spacious bg-gray-50 min-h-screen"><form id="form-add-med" class="max-w-lg mx-auto">' +
    '<section class="med-form-section">' +
    '<h3 class="med-form-section-title"><span class="material-icons text-lg">medication</span>Identificação</h3>' +
    '<div class="space-y-3">' +
    '<div class="relative"><label class="med-form-label">Nome *</label><input type="text" name="name" required placeholder="Pesquisar ou escrever..." class="w-full px-4 py-2.5 input-outline" id="med-name" value="' + nameVal + '" autocomplete="off" /><ul class="autocomplete-list absolute left-0 right-0 z-10 mt-1 bg-white border border-outline rounded-xl shadow-lg max-h-60 overflow-y-auto hidden" id="autocomplete-list"></ul></div>' +
    '<div><label class="med-form-label">Dosagem *</label><input type="text" name="dosage" required class="w-full px-4 py-2.5 input-outline" value="' + dosageVal + '" /></div>' +
    '<div><label class="med-form-label">Substância ativa</label><input type="text" name="substance" class="w-full px-4 py-2.5 input-outline bg-gray-50" id="med-substance" value="' + substanceVal + '" readonly /></div>' +
    '<div><label class="med-form-label">Fabricante (Titular de AIM)</label><input type="text" name="manufacturer" class="w-full px-4 py-2.5 input-outline" value="' + manuVal + '" placeholder="Preenchido ao pesquisar na lista INFOMED" /></div>' +
    '</div></section>' +
    '<section class="med-form-section">' +
    '<h3 class="med-form-section-title"><span class="material-icons text-lg">description</span>Posologia e indicação</h3>' +
    '<div class="space-y-3">' +
    '<div><label class="med-form-label">Posologia</label><input type="text" name="posology" class="w-full px-4 py-2.5 input-outline" value="---" /></div>' +
    '<div><label class="med-form-label">Indicação Terapêutica</label><input type="text" name="indication" class="w-full px-4 py-2.5 input-outline" value="---" /></div>' +
    '</div></section>' +
    '<section class="med-form-section">' +
    '<h3 class="med-form-section-title"><span class="material-icons text-lg">inventory_2</span>Stock e validade</h3>' +
    '<div class="space-y-3">' +
    (V2UI.isV2()
      ? '<p class="text-sm">Stock (opcional): preenche os três campos para a DailyMed descontar as tomas. Podes configurar mais tarde.</p>' +
        '<div><label class="med-form-label">Unidade</label><select name="stockUnit" class="w-full px-4 py-2.5 input-outline"><option value="">Sem stock por agora</option>' + DailyMedV2.UNITS.map(function (u) { return '<option value="' + u + '">' + u + '</option>'; }).join('') + '</select></div>' +
        '<div><label class="med-form-label">Quantidade por toma</label><input type="number" name="amountPerDose" step="0.01" min="0.01" class="w-full px-4 py-2.5 input-outline" /></div>' +
        '<div><label class="med-form-label">Quantidade que tens agora</label><input type="number" name="quantity" step="0.01" min="0" class="w-full px-4 py-2.5 input-outline" /></div>'
      : '<div><label class="med-form-label">Número de Unidades *</label><input type="number" name="quantity" required min="0" class="w-full px-4 py-2.5 input-outline" value="30" /></div>') +
    '<div><label class="med-form-label">Data de Validade *</label><input type="date" name="expiryDate" required class="w-full px-4 py-2.5 input-outline" /></div>' +
    '<div><label class="med-form-label">Categoria *</label><select name="category" required class="w-full px-4 py-2.5 input-outline"><option value="">Selecionar...</option>' + CATEGORIAS.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('') + '</select></div>' +
    '<div><label class="med-form-label">Estado</label><select name="isActive" class="w-full px-4 py-2.5 input-outline"><option value="true">Ativo</option><option value="false">Não Ativo</option></select></div>' +
    '</div></section>' +
    '<section class="med-form-section">' +
    '<h3 class="med-form-section-title"><span class="material-icons text-lg">note</span>Outros</h3>' +
    '<div class="space-y-3">' +
    '<div><label class="med-form-label">Notas</label><textarea name="notes" rows="2" class="w-full px-4 py-2.5 input-outline resize-none"></textarea></div>' +
    '<div><label class="med-form-label">Foto (opcional)</label><input type="file" name="image" accept="image/jpeg,image/png,image/gif,image/webp" class="w-full px-4 py-2.5 input-outline text-sm" /><p class="text-xs text-on-surface-variant mt-1">JPEG, PNG, GIF ou WebP. A fotografia é verificada e reduzida antes de ser guardada.</p></div>' +
    '</div></section>' +
    '<button type="submit" class="med-form-submit"><span class="material-icons">save</span>Guardar medicamento</button></form></main>';
}

/** Horários configurados nos lembretes ativos deste medicamento (só leitura). */
/* ---------- Ficha do medicamento (Sprint 4, fase 5D) ----------
   Mostra só os campos preenchidos. Stock: V2UI.stockSummary na v2 (cálculos de sempre); quantidade guardada na v1. */
function medScheduleSection(m) {
  var rems = getReminders().filter(function (r) { return r.isActive && r.medicationId === m.id; });
  var timesOf = function (r) { return (r.times && r.times.length ? r.times : (r.time ? [r.time] : [])).filter(Boolean).slice().sort(); };
  var period = function (r) {
    if (r.startDate && r.endDate) return 'De ' + fmtDayPt(r.startDate) + ' a ' + fmtDayPt(r.endDate);
    if (r.startDate) return 'Desde ' + fmtDayPt(r.startDate) + ', sem data de fim';
    if (r.endDate) return 'Até ' + fmtDayPt(r.endDate);
    return 'Sem datas definidas';
  };
  var body = rems.length
    ? '<ul class="ds-md-rems">' + rems.map(function (r, i) {
        var t = timesOf(r);
        return '<li class="ds-md-rem"><div class="ds-md-rem__head"><p class="ds-md-rem__label">' + (rems.length > 1 ? 'Lembrete ' + (i + 1) : 'Lembrete') + '</p>' +
          '<a href="#lembretes-editar?id=' + encodeURIComponent(r.id) + '" class="ds-link" aria-label="Editar lembrete ' + (rems.length > 1 ? (i + 1) + ' ' : '') + 'de ' + escapeHtml(m.name || 'medicamento') + '"><span class="material-icons" aria-hidden="true">edit</span>Editar lembrete</a></div>' +
          '<p class="med-times">' + (t.length ? t.map(function (x) { return '<span class="ds-md-time">' + escapeHtml(x) + '</span>'; }).join('') : '<span class="ds-note">Sem horas definidas</span>') + '</p>' +
          '<p class="ds-md-rem__dates">' + escapeHtml(period(r)) + '</p></li>';
      }).join('') + '</ul>' +
      '<a href="#lembretes" class="ds-btn ds-btn--quiet ds-btn--block">Ver todos os lembretes</a>'
    : '<p class="ds-md-none">Sem lembretes ativos para este medicamento.</p><a href="#lembretes-novo" class="ds-btn ds-btn--secondary ds-btn--block" id="md-new-rem"><span class="material-icons" aria-hidden="true">add_alarm</span>Criar lembrete</a>';
  return '<section class="ds-card ds-md-card" id="med-schedule" aria-labelledby="h-md-schedule"><h2 class="med-detail-title ds-md-title" id="h-md-schedule"><span class="material-icons" aria-hidden="true">schedule</span>Horários</h2>' + body + '</section>';
}

function viewMedicacaoDetalhes(params) {
  const m = getMedicationById(params.id);
  if (!m) return viewMedicacaoCategorias();
  const idUrl = encodeURIComponent(m.id);
  const name = m.name || 'Medicamento';
  const val = function (x) { const t = x == null ? '' : String(x).trim(); return t && t !== '-' && t !== '---' ? t : ''; };
  const notes = val(cleanNotesFromLegacy(m.notes));
  const hasExpiry = !!val(m.expiryDate);
  const validity = getValidityStatus(m.expiryDate);
  const vInfo = !hasExpiry ? { cls: '', label: 'Sem data de validade' }
    : validity.type === 'expired' ? { cls: 'ds-badge--danger', label: 'Expirado' }
    : validity.type === 'soon' ? { cls: 'ds-badge--warn', label: 'Expira em breve' } : { cls: 'ds-badge--ok', label: 'Válido' };
  const v2d = V2UI.isV2() ? DMStore.getV2() : null;
  const stockStatus = v2d ? { type: !m.stockConfigured ? 'none' : (DailyMedV2.openIssues(v2d, m.id).length ? 'review' : (DailyMedV2.isLowStock(v2d, m.id) ? 'low' : 'ok')) } : getStockStatus(parseInt(m.quantity || 0, 10) || 0);
  const sInfo = { none: { cls: '', label: 'Stock não configurado' }, review: { cls: 'ds-badge--warn', label: 'Stock por confirmar' }, low: { cls: 'ds-badge--danger', label: 'Stock baixo' }, medium: { cls: 'ds-badge--warn', label: 'Stock médio' }, ok: { cls: 'ds-badge--ok', label: 'Stock OK' } }[stockStatus.type];
  const safeImg = DailyMedImages.safeImageSrc(m.imageUri);
  const media = safeImg
    ? '<img src="' + escapeHtml(safeImg) + '" alt="Fotografia de ' + escapeHtml(name) + '" class="ds-md-photo" />'
    : '<div class="ds-md-photo ds-md-photo--empty" data-image-placeholder="' + (m.imageUri || m.imageInvalid ? 'invalid' : 'none') + '" aria-hidden="true"><span class="material-icons">medication</span></div>';
  const row = function (k, v) { return v ? '<div class="ds-md-row"><dt>' + k + '</dt><dd>' + escapeHtml(v) + '</dd></div>' : ''; };
  const ident = row('Substância ativa', val(m.substance)) + row('Fabricante', val(m.manufacturer)) + row('Categoria', val(m.category)) + row('Dosagem', val(m.dosage));
  const usage = row('Posologia', val(m.posology)) + row('Indicação terapêutica', val(m.indication)) + row('Notas', notes);
  const usageHtml = usage && !notes ? usage + '<div class="ds-md-row"><dt>Notas</dt><dd class="ds-md-sub">Sem notas. Podes acrescentá-las em "Editar".</dd></div>' : usage;
  const card = function (id, icon, title, inner) { return '<section class="ds-card ds-md-card" id="' + id + '" aria-labelledby="h-' + id + '"><h2 class="med-detail-title ds-md-title" id="h-' + id + '"><span class="material-icons" aria-hidden="true">' + icon + '</span>' + title + '</h2>' + inner + '</section>'; };
  let stockHtml;
  if (v2d) stockHtml = V2UI.stockSummary(m.id);
  else {
    const q = parseInt(m.quantity || 0, 10) || 0;
    stockHtml = card('stock-card', 'inventory_2', 'Stock', '<p class="ds-md-big"><span id="stock-balance">' + q + '</span> ' + (q === 1 ? 'unidade' : 'unidades') + '</p>' +
      '<p class="ds-md-sub">Quantidade guardada no medicamento. Altera-a em "Editar".</p>' +
      (stockStatus.type === 'low' ? '<p class="ds-message ds-message--error"><span class="material-icons" aria-hidden="true">warning</span><span>Stock baixo (10 unidades ou menos).</span></p>' : ''));
  }
  const expiryHtml = card('md-validity', 'event', 'Validade', hasExpiry
    ? '<dl class="ds-md-rows"><div class="ds-md-row"><dt>Data de validade</dt><dd class="ds-md-big" id="md-expiry">' + escapeHtml(fmtDayPt(m.expiryDate)) + '</dd></div></dl><p><span class="ds-badge ' + vInfo.cls + '" id="md-validity-state">' + vInfo.label + '</span></p>' +
      (validity.type === 'expired' ? '<p class="ds-md-sub" id="md-expired-note">A data de validade já passou. Medicamentos fora do prazo podem ser entregues numa farmácia.</p><a href="#reciclagem-guia" class="ds-link" id="md-recycle"><span class="material-icons" aria-hidden="true">recycling</span>Ver o guia de reciclagem</a>' : '')
    : '<p class="ds-md-none" id="md-expiry">Sem data de validade registada. Podes acrescentá-la em "Editar".</p>');
  return '<div class="ds-page ds-md-page ds-md-detail">' +
    '<header class="ds-topbar"><button type="button" class="back-btn ds-iconbtn" data-back="#medicacao-armario" aria-label="Voltar"><span class="material-icons" aria-hidden="true">arrow_back</span></button>' +
    '<img src="logo.png" alt="DailyMed" class="ds-topbar__logo" /><span class="ds-topbar__spacer" aria-hidden="true"></span></header>' +
    '<main class="ds-main">' +
    '<section class="ds-md-hero' + (m.isActive ? '' : ' is-inactive') + '" aria-labelledby="md-name">' +
    '<div class="ds-md-hero__media">' + media + '</div>' +
    '<div class="ds-md-hero__text"><h1 class="ds-md-name" id="md-name">' + escapeHtml(name) + '</h1>' +
    (val(m.dosage) ? '<p class="ds-md-dose" id="md-dose">' + escapeHtml(m.dosage) + '</p>' : '') +
    '<p class="ds-md-badges" id="md-badges"><span class="ds-badge ' + (m.isActive ? 'ds-badge--ok' : '') + '" id="md-state">' + (m.isActive ? 'Ativo' : 'Inativo') + '</span>' +
    '<span class="ds-badge ' + vInfo.cls + '">' + vInfo.label + '</span><span class="ds-badge ' + sInfo.cls + '" id="md-stock-state">' + sInfo.label + '</span></p></div></section>' +
    '<nav class="med-quick-actions ds-md-actions" aria-label="Ações do medicamento">' +
    '<a href="#medicacao-editar?id=' + idUrl + '" class="med-quick"><span class="material-icons" aria-hidden="true">edit</span>Editar</a>' +
    (v2d ? '<a href="#medicacao-stock?id=' + idUrl + '" class="med-quick"><span class="material-icons" aria-hidden="true">inventory_2</span>Stock</a>' : '') +
    '<a href="#medicacao-historico' + (v2d ? '?med=' + idUrl : '') + '" class="med-quick"><span class="material-icons" aria-hidden="true">history</span>Histórico</a>' +
    (v2d ? '<a href="#calendario?med=' + idUrl + '" class="med-quick"><span class="material-icons" aria-hidden="true">calendar_month</span>Calendário</a>' : '') +
    '</nav>' +
    medScheduleSection(m) + stockHtml + expiryHtml +
    (ident ? card('md-ident', 'badge', 'Identificação', '<dl class="ds-md-rows">' + ident + '</dl>') : '') +
    (usage ? card('md-usage', 'description', 'Utilização', '<dl class="ds-md-rows">' + usageHtml + '</dl>' +
      '<p class="ds-note" id="md-usage-note"><span class="material-icons" aria-hidden="true">info</span>Informação introduzida por ti. Não é uma prescrição validada: confirma sempre com o médico ou o farmacêutico.</p>') : '') +
    '<section class="ds-section" aria-labelledby="h-md-more"><h2 class="ds-h2" id="h-md-more">Mais</h2><div class="ds-alerts ds-md-more">' +
    '<a href="#medicacao-folheto?id=' + idUrl + '" class="ds-alert ds-tool" id="md-sheet"><span class="ds-alert__icon material-icons" aria-hidden="true">article</span><span class="ds-alert__body"><span class="ds-alert__title">Ver a minha ficha</span><span class="ds-alert__sub">Os dados que introduziste, numa página para consultar</span></span><span class="material-icons ds-next__chev" aria-hidden="true">chevron_right</span></a>' +
    '<a href="#medicacao-interacoes" class="ds-alert ds-tool" id="md-interactions"><span class="ds-alert__icon material-icons" aria-hidden="true">compare_arrows</span><span class="ds-alert__body"><span class="ds-alert__title">Ver interações</span><span class="ds-alert__sub">Combinações que a app verifica no teu armário (lista limitada)</span></span><span class="material-icons ds-next__chev" aria-hidden="true">chevron_right</span></a>' +
    '</div></section>' +
    '</main></div>';
}

function viewMedicacaoEditar(params) {
  const m = getMedicationById(params.id);
  if (!m) return viewMedicacaoCategorias();
  const catOpts = CATEGORIAS.map(function (c) { return '<option value="' + c + '"' + (m.category === c ? ' selected' : '') + '>' + c + '</option>'; }).join('');
  return pageHeader('Editar Medicamento', '#medicacao-detalhes?id=' + m.id) +
    '<main class="app-main spacious bg-gray-50 min-h-screen"><form id="form-edit-med" data-id="' + m.id + '" class="max-w-lg mx-auto">' +
    '<section class="med-form-section">' +
    '<h3 class="med-form-section-title"><span class="material-icons text-lg">medication</span>Identificação</h3>' +
    '<div class="space-y-3">' +
    '<div><label class="med-form-label">Nome *</label><input type="text" name="name" required class="w-full px-4 py-2.5 input-outline" value="' + escapeHtml(m.name || '') + '" /></div>' +
    '<div><label class="med-form-label">Dosagem *</label><input type="text" name="dosage" required class="w-full px-4 py-2.5 input-outline" value="' + escapeHtml(m.dosage || '') + '" /></div>' +
    '<div><label class="med-form-label">Substância ativa</label><input type="text" name="substance" class="w-full px-4 py-2.5 input-outline" value="' + escapeHtml(m.substance || '') + '" /></div>' +
    '<div><label class="med-form-label">Fabricante (Titular de AIM)</label><input type="text" name="manufacturer" class="w-full px-4 py-2.5 input-outline" value="' + escapeHtml(m.manufacturer || '') + '" /></div>' +
    '</div></section>' +
    '<section class="med-form-section">' +
    '<h3 class="med-form-section-title"><span class="material-icons text-lg">description</span>Posologia e indicação</h3>' +
    '<div class="space-y-3">' +
    '<div><label class="med-form-label">Posologia</label><input type="text" name="posology" class="w-full px-4 py-2.5 input-outline" value="' + escapeHtml(m.posology || '') + '" /></div>' +
    '<div><label class="med-form-label">Indicação Terapêutica</label><input type="text" name="indication" class="w-full px-4 py-2.5 input-outline" value="' + escapeHtml(m.indication || '') + '" /></div>' +
    '</div></section>' +
    '<section class="med-form-section">' +
    '<h3 class="med-form-section-title"><span class="material-icons text-lg">inventory_2</span>Stock e validade</h3>' +
    '<div class="space-y-3">' +
    (V2UI.isV2()
      ? '<p class="text-sm">O stock gere-se no ecrã "Gerir stock" do medicamento (entradas, saídas, contagens).</p>'
      : '<div><label class="med-form-label">Número de Unidades *</label><input type="number" name="quantity" required min="1" class="w-full px-4 py-2.5 input-outline" value="' + escapeHtml(m.quantity ?? 0) + '" /></div>') +
    '<div><label class="med-form-label">Data de Validade *</label><input type="date" name="expiryDate" required class="w-full px-4 py-2.5 input-outline" value="' + (m.expiryDate || '') + '" /></div>' +
    '<div><label class="med-form-label">Categoria *</label><select name="category" required class="w-full px-4 py-2.5 input-outline">' + catOpts + '</select></div>' +
    '<div><label class="med-form-label">Estado</label><select name="isActive" class="w-full px-4 py-2.5 input-outline"><option value="true"' + (m.isActive ? ' selected' : '') + '>Ativo</option><option value="false"' + (!m.isActive ? ' selected' : '') + '>Não Ativo</option></select></div>' +
    '</div></section>' +
    '<section class="med-form-section">' +
    '<h3 class="med-form-section-title"><span class="material-icons text-lg">note</span>Notas</h3>' +
    '<div><label class="med-form-label">Notas</label><textarea name="notes" rows="2" class="w-full px-4 py-2.5 input-outline resize-none">' + escapeHtml(cleanNotesFromLegacy(m.notes || '')) + '</textarea></div>' +
    '</section>' +
    '<button type="submit" class="med-form-submit"><span class="material-icons">save</span>Guardar alterações</button></form></main>';
}

function viewMedicacaoPesquisar() {
  return pageHeader('Pesquisar Medicamento', '#medicacao') +
    '<main class="app-main bg-white"><input type="search" placeholder="Nome ou substância (mín. 2 caracteres)..." class="w-full px-4 py-2 rounded-xl border border-gray-200 mb-4" id="pesquisa-infomed" autocomplete="off" /><ul class="space-y-2" id="pesquisa-resultados"></ul></main>';
}

function viewMedicacaoInteracoes() {
  const detected = detectInteractions();
  const known = getKnownInteractions();
  const texts = DailyMedCore.interactionCheckTexts(known.length);
  // As regras em revisão não aparecem como interações detetadas: ficam numa secção própria,
  // a cinzento, com "Gravidade por confirmar". Cores e escape tratados em DailyMedCore.renderInteractionItem.
  const groups = DailyMedCore.groupDetectedInteractions(detected);
  const item = function (i) { return DailyMedCore.renderInteractionItem(i); };
  let detHtml;
  if (detected.length === 0) {
    detHtml = '<p class="text-on-surface-variant" id="interactions-empty">' + escapeHtml(texts.emptyMessage) + '</p>';
  } else if (groups.described.length === 0) {
    detHtml = '<p class="text-on-surface-variant" id="interactions-none-described">Nenhuma combinação com descrição foi encontrada. Vê abaixo a combinação a confirmar.</p>';
  } else {
    detHtml = '<ul class="space-y-3" id="interactions-detected">' + groups.described.map(item).join('') + '</ul>';
  }
  const reviewHtml = groups.inReview.length === 0 ? '' :
    '<section id="interactions-review" aria-labelledby="interactions-review-title"><h2 class="font-bold text-lg mb-2" id="interactions-review-title">A confirmar com o farmacêutico</h2>' +
    '<p class="text-sm mb-3">' + escapeHtml(DailyMedCore.REVIEW_MATCH_TEXT) + '</p>' +
    '<ul class="space-y-3">' + groups.inReview.map(item).join('') + '</ul></section>';
  let knownHtml = '<ul class="space-y-3" id="interactions-known">' + known.map(item).join('') + '</ul>';
  const notice = '<section class="interaction-limit-notice p-4 rounded-xl border border-yellow-300 bg-yellow-50 text-black" role="note" id="interactions-limit-notice">' +
    '<p class="font-semibold flex items-center gap-2"><span class="material-icons" aria-hidden="true">info</span>Lista limitada</p>' +
    '<p class="text-sm mt-1">' + escapeHtml(texts.limitNotice) + '</p></section>';
  return pageHeader('Interações Medicamentosas', '#medicacao-armario') +
    '<main class="app-main space-y-6 bg-white">' + notice + '<section><h2 class="font-bold text-lg mb-2">Interações detetadas no teu armário</h2>' + detHtml + '</section>' + reviewHtml + '<section><h2 class="font-bold text-lg mb-2">Combinações que a app verifica</h2>' + knownHtml + '</section></main>';
}

function viewMedicacaoHistorico(params) {
  if (V2UI.isV2()) return V2UI.viewHistoryV2(params || {});
  const history = getMedicationHistory();
  const listHtml = history.length === 0 ? '<p class="text-on-surface-variant">Nenhuma toma registada.</p>' : '<ul class="space-y-3">' + history.map(function (h) { return '<li class="p-3 rounded-xl border border-outline flex items-center gap-3"><span class="material-icons text-primary">event</span><div><p class="font-medium">' + escapeHtml(h.medicationName || '') + '</p><p class="text-sm text-on-surface-variant">' + escapeHtml(h.dateTime || '') + ' · ' + escapeHtml(h.dosage || '') + '</p></div></li>'; }).join('') + '</ul>';
  return pageHeader('Histórico de Medicação', '#medicacao-armario') +
    '<main class="app-main bg-white">' + listHtml + '</main>';
}

function viewMedicacaoFolheto(params) {
  const m = getMedicationById(params.id);
  if (!m) return viewMedicacaoCategorias();
  const nameEsc = escapeHtml(m.name || '');
  const dosageEsc = escapeHtml(m.dosage || '-');
  const substanceEsc = escapeHtml(m.substance || '-');
  const manufacturerEsc = escapeHtml(m.manufacturer || '-');
  const posologyEsc = escapeHtml(m.posology || '-');
  const indicationEsc = escapeHtml(m.indication || '-');
  // A rota mantém o nome "medicacao-folheto" para não partir ligações, mas o conteúdo
  // são dados introduzidos pelo utilizador, não o folheto oficial do medicamento.
  return pageHeader('A minha ficha', '#medicacao-detalhes?id=' + params.id) +
    '<main class="app-main bg-white space-y-4">' +
    '<section class="leaflet-hero">' +
    '<div>' +
    '<p class="leaflet-kicker">Dados introduzidos por ti</p>' +
    '<h2 class="leaflet-title">' + nameEsc + '</h2>' +
    '<p class="leaflet-sub">' + dosageEsc + '</p>' +
    '</div>' +
    '<span class="material-icons leaflet-icon">description</span>' +
    '</section>' +
    '<section class="leaflet-card">' +
    '<h3>Composição</h3>' +
    '<p><strong>Substância ativa:</strong> ' + substanceEsc + '</p>' +
    '<p><strong>Dosagem:</strong> ' + dosageEsc + '</p>' +
    '</section>' +
    '<section class="leaflet-card">' +
    '<h3>Posologia e indicação</h3>' +
    '<p><strong>Posologia:</strong> ' + posologyEsc + '</p>' +
    '<p><strong>Indicação terapêutica:</strong> ' + indicationEsc + '</p>' +
    '</section>' +
    '<section class="leaflet-card">' +
    '<h3>Fabricante</h3>' +
    '<p>' + manufacturerEsc + '</p>' +
    '</section>' +
    '<section class="leaflet-note">' +
    '<span class="material-icons">info</span>' +
    '<p id="ficha-aviso">Esta ficha mostra apenas os dados que introduziste e não substitui o folheto oficial do medicamento. Consulta sempre o folheto da embalagem ou o teu médico/farmacêutico para informações completas.</p>' +
    '</section>' +
    '</main>';
}

function viewChecklistViagem() {
  let html = pageHeader('Lista de verificação de viagem', '#medicacao') + '<main class="app-main space-y-6 bg-white"><p class="text-sm text-on-surface-variant text-center -mt-2">Lista para não te esqueceres de nada antes de viajar.</p>';
  const state = getTravelChecklistState();
  TRAVEL_SECTIONS.forEach(function (sec) {
    html += '<section class="card-round border border-outline p-4"><h2 class="font-bold mb-3">' + sec.title + '</h2>';
    if (sec.checkbox) {
      sec.items.forEach(function (item, idx) {
        const itemId = sec.id + '-' + idx;
        const checked = state[itemId];
        html += '<label class="flex items-start gap-2 py-1 cursor-pointer checklist-item ' + (checked ? 'done' : '') + '"><input type="checkbox" class="travel-check mt-1" data-id="' + itemId + '"' + (checked ? ' checked' : '') + ' /><span>' + escapeHtml(item) + '</span></label>';
      });
    } else {
      html += '<ul class="list-disc pl-5 space-y-1">';
      sec.items.forEach(function (item) { html += '<li>' + escapeHtml(item) + '</li>'; });
      html += '</ul>';
    }
    html += '</section>';
  });
  html += '</main>';
  return html;
}

function viewLembretes() {
  if (V2UI.isV2()) return V2UI.viewLembretesV2();
  const list = getReminders().filter(function (r) { return r.isActive; });
  const meds = getMedications().filter(function (m) { return m.isActive; });
  const today = todayStr();
  let listHtml = list.length === 0 ? '<p class="text-on-surface-variant text-center py-8">Nenhum lembrete ativo.</p>' : '<ul class="space-y-3">' + list.map(function (r) {
    const med = getMedicationById(r.medicationId);
    const hours = (r.times && r.times.length ? r.times.join(' · ') : (r.time || ''));
    const isTakenToday = r.lastTakenDate === today;
    const takenLabel = isTakenToday ? 'Já tomei' : 'Não tomado';
    const takenIcon = isTakenToday ? 'check_circle' : 'close';
    const takenClasses = isTakenToday
      ? 'taken-btn flex items-center justify-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium btn-primary'
      : 'taken-btn flex items-center justify-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border border-red-500 text-red-500 bg-transparent';
    return '<li class="p-4 app-card card-round">' +
      '<div class="flex justify-between items-start gap-3">' +
      '<div>' +
      '<p class="font-medium">' + escapeHtml(med ? med.name : 'Medicamento') + '</p>' +
      '<p class="text-sm text-on-surface-variant">' + escapeHtml(med ? med.dosage : '') + '</p>' +
      (hours ? '<p class="text-xs text-on-surface-variant mt-1">Horários: ' + hours + '</p>' : '') +
      '</div>' +
      '<div class="flex flex-col items-stretch gap-2 min-w-[140px]">' +
      '<button type="button" class="' + takenClasses + '" data-id="' + r.id + '">' +
      '<span class="material-icons text-sm">' + takenIcon + '</span><span>' + takenLabel + '</span>' +
      '</button>' +
      '<button type="button" class="postpone-btn flex items-center justify-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border border-secondary text-secondary bg-transparent" data-id="' + r.id + '">' +
      '<span class="material-icons text-sm">schedule</span><span>Adiar 15 min</span>' +
      '</button>' +
      '<div class="flex justify-end gap-2 mt-1">' +
      '<a href="#lembretes-editar?id=' + r.id + '" class="btn-link btn-link--primary">Editar</a>' +
      '<button type="button" class="btn-link btn-link--danger deactivate-reminder-btn" data-id="' + r.id + '">Desativar</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</li>';
  }).join('') + '</ul>';
  if (list.length === 0) {
    listHtml = '<div class="empty-state"><div class="empty-icon"><span class="material-icons">notifications</span></div><p>Ainda não tens lembretes. Cria o primeiro para começares.</p><a href="#lembretes-novo" class="inline-flex items-center justify-center mt-3 px-4 py-2 btn-primary">Criar lembrete</a></div>';
  }
  return pageHeader('Lembretes', null) +
    '<main class="app-main space-y-4 bg-white"><a href="#lembretes-novo" class="flex items-center gap-3 w-full py-3 px-4 rounded-xl btn-primary font-medium"><span class="material-icons">add_circle_outline</span><span>Adicionar lembrete</span></a>' + listHtml + '</main>';
}

/** "2026-11-09" → "9 nov 2026" (só apresentação). */
const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function fmtDayPt(ymd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || '');
  return m ? (+m[3]) + ' ' + MESES_CURTOS[+m[2] - 1] + ' ' + m[1] : (ymd || '');
}
/** Mensagem de confirmação para mostrar uma vez na página seguinte (ex.: o cartão do lembrete guardado). */
let uiFlash = null;
function setUiFlash(kind, id) { uiFlash = { kind: kind, id: id }; }
function takeUiFlash(kind) { if (!uiFlash || uiFlash.kind !== kind) return null; const id = uiFlash.id; uiFlash = null; return id; }

/**
 * Formulário de lembrete (novo e editar), por secções: medicamento, datas, horários e resumo.
 * Usa as mesmas regras de antes: até 3 horários, grelha de 30 em 30 min dentro de cada período,
 * e grava com saveReminder (v1 ou v2). Não sugere horários nem doses.
 */
function reminderFormView(mode, r) {
  const isEdit = mode === 'edit';
  const meds = getMedications().filter(function (m) { return m.isActive; });
  if (isEdit && r.medicationId && !meds.some(function (m) { return m.id === r.medicationId; })) {
    const cur = getMedicationById(r.medicationId);
    if (cur) meds.unshift(Object.assign({}, cur, { _inactive: true }));
  }
  const medButtons = meds.length === 0
    ? '<div class="ds-message ds-message--error" id="rem-no-meds"><span class="material-icons" aria-hidden="true">info</span><span>Ainda não há medicamentos ativos. <a href="#medicacao-adicionar" class="ds-inline-link">Adiciona primeiro um medicamento</a>.</span></div>'
    : meds.map(function (m) {
        const sel = isEdit && m.id === r.medicationId;
        const img = DailyMedImages.safeImageSrc(m.imageUri);
        const thumb = img ? '<img src="' + escapeHtml(img) + '" alt="" class="ds-opt__thumb" />' : '<span class="ds-opt__thumb ds-opt__thumb--empty" aria-hidden="true"><span class="material-icons">medication</span></span>';
        return '<button type="button" class="med-option ds-opt' + (sel ? ' is-selected' : '') + '" aria-pressed="' + sel + '" data-id="' + escapeHtml(m.id) + '" data-name="' + escapeHtml(m.name || '') + '" data-dosage="' + escapeHtml(m.dosage || '') + '">' + thumb +
          '<span class="ds-opt__text"><span class="ds-opt__name">' + escapeHtml(m.name || '') + '</span>' + (m.dosage ? '<span class="ds-opt__sub">' + escapeHtml(m.dosage) + '</span>' : '') +
          (m._inactive ? '<span class="ds-opt__sub">Medicamento inativo (escolhido antes)</span>' : '') + '</span>' +
          '<span class="ds-opt__check material-icons med-check" aria-hidden="true">check_circle</span></button>';
      }).join('');
  const periodButtons = PERIODOS.map(function (p) {
    return '<button type="button" class="period-option ds-period" aria-pressed="false" data-id="' + p.id + '">' +
      '<span class="material-icons ds-period__icon" aria-hidden="true">' + (p.icon || 'schedule') + '</span>' +
      '<span class="ds-period__text"><span class="ds-period__name">' + p.label + '</span><span class="ds-period__range">' + p.start + '–' + p.end + '</span></span>' +
      '<span class="ds-period__count" data-period-count="' + p.id + '"></span></button>';
  }).join('');
  const fid = isEdit ? 'form-edit-reminder' : 'form-new-reminder';
  const step = function (n, id, title, help, body) {
    return '<section class="ds-step" aria-labelledby="' + id + '"><h2 class="ds-step__title" id="' + id + '"><span class="ds-step__n" aria-hidden="true">' + n + '</span>' + title + '</h2>' +
      (help ? '<p class="ds-step__help">' + help + '</p>' : '') + body + '</section>';
  };
  return '<div class="ds-page ds-remform">' +
    '<header class="ds-topbar"><button type="button" class="back-btn ds-iconbtn" data-back="#lembretes" aria-label="Voltar"><span class="material-icons" aria-hidden="true">arrow_back</span></button>' +
    '<img src="logo.png" alt="DailyMed" class="ds-topbar__logo" /><span class="ds-topbar__spacer" aria-hidden="true"></span></header>' +
    '<main class="ds-main">' +
    '<div class="ds-pagehead"><h1 class="ds-greeting">' + (isEdit ? 'Editar lembrete' : 'Novo lembrete') + '</h1><p class="ds-subtitle">' + (isEdit ? 'Muda o que precisares. O resto fica como está.' : 'Diz-nos que medicamento é e a que horas o tomas.') + '</p></div>' +
    '<form id="' + fid + '"' + (isEdit ? ' data-id="' + escapeHtml(r.id) + '"' : '') + ' class="ds-form" novalidate>' +
    '<div class="ds-message ds-message--error" id="rem-error" role="alert" tabindex="-1" hidden></div>' +
    step(1, 'step-med', 'Medicamento', meds.length > 1 ? 'Toca no medicamento deste lembrete.' : '',
      '<div id="rem-medication-list" class="ds-opts" role="group" aria-labelledby="step-med">' + medButtons + '</div>' +
      '<input type="hidden" name="medicationId" id="rem-medication-id" value="' + (isEdit ? escapeHtml(r.medicationId || '') : '') + '" />') +
    step(2, 'step-dates', 'Datas', '',
      '<div class="ds-dates"><div class="ds-formfield"><label for="rem-start" class="ds-label">Começa a</label><input type="date" id="rem-start" name="startDate" required value="' + escapeHtml(isEdit ? (r.startDate || '') : todayStr()) + '" class="ds-input" /></div>' +
      '<div class="ds-formfield"><label for="rem-end" class="ds-label">Termina a <span class="ds-label__opt">(opcional)</span></label><input type="date" id="rem-end" name="endDate" value="' + escapeHtml(isEdit ? (r.endDate || '') : '') + '" class="ds-input" aria-describedby="rem-end-help" /></div></div>' +
      '<p class="ds-help" id="rem-end-help">Deixa em branco se não tiver data para acabar.</p>') +
    step(3, 'step-times', 'Horários', 'Escolhe a parte do dia e depois a hora. Podes escolher até 3 horários, em partes do dia diferentes.',
      '<div id="rem-period-list" class="ds-periods" role="group" aria-label="Parte do dia">' + periodButtons + '</div>' +
      '<p class="ds-label ds-times__label" id="rem-time-label">Horas</p>' +
      '<div id="rem-time-grid" class="ds-times" role="group" aria-labelledby="rem-time-label" aria-describedby="rem-time-help"></div>' +
      '<p class="ds-help" id="rem-time-help">De 30 em 30 minutos. Toca outra vez numa hora para a tirar.</p>' +
      '<p class="ds-message ds-message--warn" id="rem-time-msg" role="status" hidden></p>' +
      '<div class="ds-chosen" aria-live="polite"><p class="ds-label">Horários escolhidos</p><ul id="rem-selected" class="ds-chosen__list"></ul></div>') +
    step(4, 'step-review', 'Confirma', '', '<div class="ds-review" id="rem-review" aria-live="polite"></div>') +
    '<button type="submit" class="ds-btn ds-btn--primary ds-btn--block ds-btn--lg">' + (isEdit ? 'Guardar alterações' : 'Criar lembrete') + '</button>' +
    (isEdit ? '<button type="button" class="back-btn ds-btn ds-btn--quiet ds-btn--block" data-back="#lembretes">Cancelar</button>' : '') +
    '</form></main></div>';
}

function viewLembretesNovo() { return reminderFormView('new', null); }

function viewLembretesEditar(params) {
  const r = getReminderById(params.id);
  if (!r) return viewLembretes();
  return reminderFormView('edit', r);
}

/* ---------- Reciclagem (Sprint 4, fase 5B) ----------
   Mostra só o que está guardado. Os pontos e o nível continuam calculados como antes, mas aparecem numa secção
   discreta marcada como jogo e estimativa: os números vêm do tamanho do saco escolhido, não de uma contagem real.
   O formato dos registos (dailymed_recycling_deliveries) não muda. */
const RECYCLING_VOLUME_LABEL = { pequeno: 'Saco pequeno', medio: 'Saco médio', grande: 'Saco grande' };
const RECYCLING_VOLUME_ORDER = ['pequeno', 'medio', 'grande'];
const RECYCLING_GUIDE_SOURCE = { title: 'DECO PROteste — Medicamentos fora de prazo: cuidados a ter e onde entregar', url: 'https://www.deco.proteste.pt/saude/medicamentos/dicas/medicamentos-fora-prazo-cuidados-ter-onde-entregar', checked: '2026-11-10' };
const MESES_LONGOS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
/** Distâncias calculadas nesta sessão (só em memória; a localização em si nunca é guardada). */
let recyclingSession = { dist: {}, select: null };

/** Sprint 5C (P3-3): estado da lista guardada (só leitura). Ver DailyMedCore.recyclingEntries. */
function recyclingListState() { return DailyMedCore.recyclingEntries(getRecyclingDeliveries()); }
function recyclingDeliveriesSafe() { return recyclingListState().entries; }
/** Aviso quando a lista guardada não é uma lista, ou tem entradas que não se conseguem ler. Nunca altera os dados. */
function recyclingListNotice(state) {
  if (!state.listOk) {
    return '<p class="ds-message ds-message--error" id="rc-data-notice" data-state="unreadable" role="status"><span class="material-icons" aria-hidden="true">error</span><span>' +
      'A lista de entregas de reciclagem guardada neste browser tem um formato que a app não reconhece, por isso não é mostrada aqui. Não foi alterada. ' +
      'Descarrega uma cópia dos dados em <a href="#definicoes">Definições</a> (inclui esse conteúdo tal como está) antes de decidir o que fazer.</span></p>';
  }
  if (state.ignored) {
    return '<p class="ds-message ds-message--warn" id="rc-data-notice" data-state="partial" role="status"><span class="material-icons" aria-hidden="true">warning</span><span>' +
      state.ignored + (state.ignored === 1 ? ' registo da lista de entregas não pôde ser lido e não é contado.' : ' registos da lista de entregas não puderam ser lidos e não são contados.') +
      ' Continuam guardados sem alterações.</span></p>';
  }
  return '';
}
function recyclingDate(d) { return /^\d{4}-\d{2}-\d{2}$/.test(d && d.date || '') ? d.date : null; }
/** Mais recente primeiro; no mesmo dia, a registada por último primeiro; sem data no fim. */
function recyclingSorted(list) {
  return list.map(function (d, i) { return { d: d, i: i }; }).sort(function (a, b) {
    const da = recyclingDate(a.d), db = recyclingDate(b.d);
    if (da !== db) { if (!da) return 1; if (!db) return -1; return da < db ? 1 : -1; }
    return b.i - a.i;
  }).map(function (x) { return x.d; });
}
/** Tamanho do saco: o campo antigo "volume" ou os números exatos que o formulário grava para cada tamanho. */
function recyclingVolumeOf(d) {
  if (RECYCLING_VOLUME_LABEL[d.volume]) return d.volume;
  return RECYCLING_VOLUME_ORDER.find(function (k) { const v = RECYCLING_VOLUMES[k]; return d.boxes === v.boxes && d.blisters === v.blisters && d.bottles === v.bottles; }) || null;
}
function recyclingKm(km) { return (km < 10 ? km.toFixed(1) : String(Math.round(km))).replace('.', ',') + ' km'; }
function recyclingTopbar(back, label) {
  return '<header class="ds-topbar">' + (back
    ? '<button type="button" class="back-btn ds-iconbtn" data-back="' + back + '" aria-label="' + label + '"><span class="material-icons" aria-hidden="true">arrow_back</span></button>'
    : '<span class="ds-topbar__spacer" aria-hidden="true"></span>') +
    '<img src="logo.png" alt="DailyMed" class="ds-topbar__logo" />' +
    (back ? '<span class="ds-topbar__spacer" aria-hidden="true"></span>' : '<a href="#definicoes" class="ds-iconbtn" aria-label="Definições"><span class="material-icons" aria-hidden="true">settings</span></a>') + '</header>';
}

function viewReciclagem() {
  const list = recyclingDeliveriesSafe();
  const sorted = recyclingSorted(list);
  const last = sorted[0] || null;
  const s = recyclingStats();
  const flash = takeUiFlash('recycling');
  const action = function (id, href, icon, title, sub, primary) {
    return '<a href="' + href + '" class="ds-rc-action' + (primary ? ' ds-rc-action--primary' : '') + '" id="' + id + '">' +
      '<span class="ds-rc-action__icon material-icons" aria-hidden="true">' + icon + '</span>' +
      '<span class="ds-rc-action__text"><span class="ds-rc-action__title">' + title + '</span><span class="ds-rc-action__sub">' + sub + '</span></span></a>';
  };
  const rcState = recyclingListState();
  let summary;
  if (!rcState.listOk) {
    summary = recyclingListNotice(rcState);
  } else if (!list.length) {
    summary = '<div class="ds-empty" id="rc-empty"><div class="ds-empty__art"><span class="material-icons" aria-hidden="true">recycling</span></div>' +
      '<p class="ds-empty__title">Ainda não registaste nenhuma entrega.</p>' +
      '<p class="ds-empty__text">Junta os medicamentos que já não usas e as embalagens, entrega-os numa farmácia e regista aqui a entrega.</p>' +
      '<a href="#reciclagem-registar" class="ds-btn ds-btn--primary" id="rc-empty-cta"><span class="material-icons" aria-hidden="true">add</span>Registar a primeira entrega</a></div>';
  } else {
    const lastDate = recyclingDate(last);
    summary = '<section class="ds-card ds-card--hero ds-rc-summary" id="rc-summary" aria-labelledby="h-rc-summary">' +
      '<h2 class="sr-only" id="h-rc-summary">Resumo</h2>' +
      '<p class="ds-rc-summary__n"><span id="rc-count">' + list.length + '</span> ' + (list.length === 1 ? 'entrega registada' : 'entregas registadas') + '</p>' +
      '<p class="ds-rc-summary__last" id="rc-last">Última: ' + (lastDate ? escapeHtml(fmtDayPt(lastDate)) : 'sem data') + (last.pharmacyName ? ' · ' + escapeHtml(last.pharmacyName) : '') + '</p>' +
      '<a href="#reciclagem-historico" class="ds-btn ds-btn--secondary" id="rc-summary-hist">Ver histórico</a></section>';
  }
  if (rcState.listOk && rcState.ignored) summary = recyclingListNotice(rcState) + summary;
  const game = s.points > 0 ? '<section class="ds-section" aria-labelledby="h-rc-game"><h2 class="ds-h2" id="h-rc-game">Pontos DailyMed</h2>' +
    '<div class="ds-card ds-rc-game" id="rc-game"><div class="ds-rc-game__row"><p class="ds-rc-game__pts"><strong>' + s.points + '</strong> pontos</p><span class="ds-badge ds-badge--brand">Nível: ' + escapeHtml(s.level.name) + '</span></div>' +
    (s.nextLevel ? '<div class="ds-rc-game__bar" role="progressbar" aria-label="Progresso até ao nível ' + escapeHtml(s.nextLevel.name) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(Math.min(100, s.progress)) + '"><span style="width:' + Math.min(100, s.progress) + '%"></span></div>' +
      '<p class="ds-note">Próximo nível: ' + escapeHtml(s.nextLevel.name) + ' (' + s.nextLevel.min + ' pontos)</p>' : '') +
    '<p class="ds-note" id="rc-game-note"><span class="material-icons" aria-hidden="true">info</span>Jogo da app. Os pontos e as cerca de ' + s.totalPackages + ' embalagens são estimados pelo tamanho do saco que escolheste: não são uma contagem real nem uma medida do impacto no ambiente.</p></div></section>' : '';
  return '<div class="ds-page ds-rc-page">' + recyclingTopbar(null) +
    '<main class="ds-main">' +
    '<div class="ds-pagehead"><h1 class="ds-greeting">Reciclagem</h1><p class="ds-subtitle">Leva os medicamentos e as embalagens que já não usas a uma farmácia com recolha. Aqui encontras pontos, o guia e o registo das tuas entregas.</p></div>' +
    (flash ? '<p class="ds-message ds-message--ok" id="rc-flash" role="status"><span class="material-icons" aria-hidden="true">check_circle</span><span>Entrega registada com sucesso.</span></p>' : '') +
    summary +
    '<section class="ds-section" aria-labelledby="h-rc-actions"><h2 class="ds-h2" id="h-rc-actions">O que queres fazer?</h2><div class="ds-rc-actions" id="rc-actions">' +
    action('rc-act-pontos', '#reciclagem-pontos', 'location_on', 'Encontrar pontos de recolha', 'Mapa e lista de farmácias', true) +
    action('rc-act-registar', '#reciclagem-registar', 'add_task', 'Registar uma entrega', 'Depois de entregares') +
    action('rc-act-guia', '#reciclagem-guia', 'menu_book', 'Guia de reciclagem', 'O que entregar e como preparar') +
    action('rc-act-historico', '#reciclagem-historico', 'history', 'Histórico de entregas', list.length ? list.length + (list.length === 1 ? ' registada' : ' registadas') : 'Ainda vazio') +
    '</div></section>' + game +
    '</main></div>';
}

function viewReciclagemGuia() {
  const card = function (tone, icon, title, body, extra) {
    return '<div class="ds-rc-gcard ds-rc-gcard--' + tone + '"><span class="ds-rc-gcard__icon material-icons" aria-hidden="true">' + icon + '</span>' +
      '<div class="ds-rc-gcard__body"><h3 class="ds-h3">' + title + '</h3>' + body + (extra || '') + '</div></div>';
  };
  const src = RECYCLING_GUIDE_SOURCE;
  return '<div class="ds-page ds-rc-page">' + recyclingTopbar('#reciclagem', 'Voltar à Reciclagem') +
    '<main class="ds-main">' +
    '<div class="ds-pagehead"><h1 class="ds-greeting">Guia de reciclagem</h1><p class="ds-subtitle">Como encaminhar medicamentos fora de uso com segurança.</p></div>' +
    '<section class="ds-card ds-card--hero ds-rc-why" aria-labelledby="h-rc-why"><span class="material-icons ds-rc-why__icon" aria-hidden="true">recycling</span>' +
    '<div><h2 class="ds-h2" id="h-rc-why">Porque é importante</h2><p>Medicamentos e embalagens não devem ir para o lixo comum nem para a sanita. Entregá-los numa farmácia aderente protege a tua saúde e o ambiente.</p></div></section>' +
    '<section class="ds-section" aria-labelledby="h-rc-steps"><h2 class="ds-h2" id="h-rc-steps">Como preparar a entrega</h2><ol class="ds-rc-steps" id="rc-steps">' +
    '<li class="ds-rc-step"><span class="ds-step__n" aria-hidden="true">1</span><div><h3 class="ds-h3">Separa o que vais entregar</h3><p>Medicamentos fora de prazo, sobras, embalagens vazias e medicamentos veterinários.</p></div></li>' +
    '<li class="ds-rc-step"><span class="ds-step__n" aria-hidden="true">2</span><div><h3 class="ds-h3">Remove dados pessoais</h3><p>Apaga etiquetas com o teu nome e mantém as embalagens fechadas.</p></div></li>' +
    '<li class="ds-rc-step"><span class="ds-step__n" aria-hidden="true">3</span><div><h3 class="ds-h3">Entrega no local certo</h3><p>Leva tudo a uma farmácia ou parafarmácia aderente (Valormed).</p></div></li>' +
    '</ol></section>' +
    '<section class="ds-section" aria-labelledby="h-rc-what"><h2 class="ds-h2" id="h-rc-what">O que entregar e o que não</h2><div class="ds-rc-gcards" id="rc-guide-cards">' +
    card('ok', 'check_circle', 'O que entregar', '<p>Blisters, frascos, bisnagas, caixas e folhetos.</p>') +
    card('warn', 'do_not_disturb_on', 'O que não vai para o contentor', '<ul id="rc-not-accepted"><li>Agulhas, seringas e outros objetos que cortam ou picam</li><li>Termómetros de mercúrio e aparelhos elétricos</li><li>Material de pensos: gaze, algodão, álcool, água oxigenada</li><li>Produtos químicos e detergentes</li><li>Fraldas</li><li>Radiografias (só em campanhas próprias)</li></ul>',
      '<p class="ds-rc-src">Fonte: DECO PROteste (ver Fontes).</p>') +
    card('warn', 'block', 'O que não fazer', '<p>Não deites no lixo comum nem na sanita.</p>') +
    card('brand', 'location_on', 'Onde entregar', '<p>Farmácias e parafarmácias aderentes.</p>') +
    card('brand', 'verified_user', 'Cuidados', '<p>Embalagens fechadas e sem dados pessoais.</p>') +
    '</div></section>' +
    '<section class="ds-section" aria-labelledby="h-rc-doubts"><h2 class="ds-h2" id="h-rc-doubts">Tens dúvidas?</h2>' +
    '<p class="ds-message ds-rc-status" id="rc-doubts"><span class="material-icons" aria-hidden="true">help</span><span>Pergunta na farmácia antes de entregar, sobretudo se não souberes se um produto pode ir para o contentor. Este guia é informação geral.</span></p></section>' +
    '<section class="ds-article__sources" id="rc-sources" aria-labelledby="h-rc-sources"><h2 class="ds-h3" id="h-rc-sources">Fontes</h2><ul>' +
    '<li><a class="ds-link" href="' + src.url + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(src.title) + '</a> (consultada a ' + fmtDayPt(src.checked) + '): o que pode e o que não pode ir para o contentor.</li></ul>' +
    '<p>Os restantes conselhos vêm da versão anterior deste guia e não têm fonte indicada.</p></section>' +
    '<div class="ds-rc-cta"><a href="#reciclagem-pontos" class="ds-btn ds-btn--primary ds-btn--block" id="rc-guide-pontos">Encontrar pontos de recolha</a>' +
    '<a href="#reciclagem-registar" class="ds-btn ds-btn--secondary ds-btn--block" id="rc-guide-registar">Registar entrega</a></div>' +
    '</main></div>';
}

function viewReciclagemRegistar() {
  const today = todayStr();
  const names = RECYCLING_POINTS.map(function (p) { return '<option value="' + escapeHtml(p.name) + '"></option>'; }).join('');
  const opt = function (k) {
    const v = RECYCLING_VOLUMES[k]; const n = v.boxes + v.blisters + v.bottles;
    return '<label class="ds-opt ds-rc-vol" for="rc-vol-' + k + '"><input type="radio" name="volume" value="' + k + '" id="rc-vol-' + k + '" class="ds-rc-radio" />' +
      '<span class="ds-opt__text"><span class="ds-opt__name">' + RECYCLING_VOLUME_LABEL[k] + '</span><span class="ds-opt__sub">Cerca de ' + n + ' embalagens</span></span></label>';
  };
  return '<div class="ds-page ds-rc-page">' + recyclingTopbar('#reciclagem', 'Voltar à Reciclagem') +
    '<main class="ds-main">' +
    '<div class="ds-pagehead"><h1 class="ds-greeting">Registar entrega</h1><p class="ds-subtitle">Regista uma entrega que já fizeste numa farmácia.</p></div>' +
    '<form id="form-recycling" class="ds-form" novalidate>' +
    '<div class="ds-message ds-message--error" id="rc-errors" role="alert" tabindex="-1" hidden></div>' +
    '<div class="ds-step" id="rc-step-date" role="group" aria-labelledby="h-rc-date"><h2 class="ds-step__title" id="h-rc-date"><span class="ds-step__n" aria-hidden="true">1</span>Quando entregaste?</h2>' +
    '<div class="ds-formfield"><label class="ds-label" for="rc-date">Data da entrega</label>' +
    '<input type="date" id="rc-date" name="date" class="ds-input" value="' + today + '" max="' + today + '" required aria-describedby="rc-date-help" /></div>' +
    '<p class="ds-help" id="rc-date-help">Só entregas já feitas: hoje ou um dia anterior.</p></div>' +
    '<div class="ds-step" id="rc-step-place" role="group" aria-labelledby="h-rc-place"><h2 class="ds-step__title" id="h-rc-place"><span class="ds-step__n" aria-hidden="true">2</span>Onde entregaste?</h2>' +
    '<div class="ds-formfield"><label class="ds-label" for="rc-pharmacy">Farmácia <span class="ds-label__opt">(opcional)</span></label>' +
    '<input type="text" id="rc-pharmacy" name="pharmacyName" class="ds-input" list="rc-pharmacies" maxlength="120" autocomplete="off" aria-describedby="rc-pharmacy-help" />' +
    '<datalist id="rc-pharmacies">' + names + '</datalist></div>' +
    '<p class="ds-help" id="rc-pharmacy-help">Escolhe uma da lista ou escreve o nome.</p></div>' +
    '<div class="ds-step" id="rc-step-volume" role="group" aria-labelledby="h-rc-volume"><h2 class="ds-step__title" id="h-rc-volume"><span class="ds-step__n" aria-hidden="true">3</span>Quanto entregaste?</h2>' +
    '<p class="ds-step__help" id="rc-volume-help">Escolhe o tamanho mais parecido. É uma estimativa: não precisas de contar.</p>' +
    '<div class="ds-opts" role="radiogroup" aria-describedby="rc-volume-help">' + RECYCLING_VOLUME_ORDER.map(opt).join('') + '</div></div>' +
    '<section class="ds-step ds-review" id="rc-step-review" aria-labelledby="h-rc-review"><h2 class="ds-step__title" id="h-rc-review"><span class="ds-step__n" aria-hidden="true">4</span>Confirmar</h2>' +
    '<dl id="recycling-summary">' +
    '<div class="ds-review__row"><dt>Data</dt><dd id="rc-rev-date">—</dd></div>' +
    '<div class="ds-review__row"><dt>Farmácia</dt><dd id="rc-rev-place">—</dd></div>' +
    '<div class="ds-review__row"><dt>Quantidade</dt><dd id="rc-rev-volume">—</dd></div></dl>' +
    '<label class="ds-rc-check" for="rc-done"><input type="checkbox" id="rc-done" name="done" required /><span>Confirmo que já entreguei estas embalagens.</span></label></section>' +
    '<button type="submit" class="ds-btn ds-btn--primary ds-btn--lg ds-btn--block" id="rc-submit"><span class="material-icons" aria-hidden="true">check</span>Guardar entrega</button>' +
    '</form></main></div>';
}

/** Um ponto da lista (o número é o mesmo do marcador no mapa). */
function recyclingPointItem(p, i, active) {
  const km = recyclingSession.dist[i];
  return '<li class="ds-rc-point' + (active ? ' is-active' : '') + '" data-idx="' + i + '">' +
    '<button type="button" class="map-point-item ds-rc-point__main" data-idx="' + i + '" aria-describedby="rc-map-help"' + (active ? ' aria-current="true"' : '') + '>' +
    '<span class="ds-rc-num" aria-hidden="true">' + (i + 1) + '</span>' +
    '<span class="ds-rc-point__text"><span class="ds-rc-point__name">' + escapeHtml(p.name) + '</span>' +
    (p.address ? '<span class="ds-rc-point__addr">' + escapeHtml(p.address) + '</span>' : '') +
    (typeof km === 'number' ? '<span class="ds-rc-point__dist"><span class="material-icons" aria-hidden="true">near_me</span>' + recyclingKm(km) + ' em linha reta</span>' : '') +
    (active ? '<span class="ds-badge ds-badge--brand ds-rc-point__sel">Selecionado</span>' : '') + '</span></button>' +
    '<a href="#reciclagem-ponto?id=' + i + '" class="ds-rc-point__more" aria-label="Ver detalhes: ' + escapeHtml(p.name) + '">Detalhes<span class="material-icons" aria-hidden="true">chevron_right</span></a></li>';
}

function viewReciclagemPontos(params) {
  params = params || {};
  const sel = RECYCLING_POINTS[parseInt(params.ponto, 10)] ? parseInt(params.ponto, 10) : -1;
  return '<div class="ds-page ds-rc-page">' + recyclingTopbar('#reciclagem', 'Voltar à Reciclagem') +
    '<main class="ds-main">' +
    '<div class="ds-pagehead"><h1 class="ds-greeting">Pontos de recolha</h1><p class="ds-subtitle">Farmácias onde podes entregar medicamentos fora de uso. Confirma sempre na farmácia se tem contentor Valormed.</p></div>' +
    '<section class="ds-card ds-rc-loc" id="rc-loc" aria-labelledby="h-rc-loc"><h2 class="ds-h3" id="h-rc-loc">Ordenar pela distância até ti</h2>' +
    '<p class="ds-note" id="rc-loc-explain">Se quiseres, a app usa a tua localização só neste ecrã para calcular a distância a cada farmácia. O cálculo é feito no teu dispositivo: a localização não é guardada nem enviada pela app. O mapa passa a mostrar a tua zona.</p>' +
    '<div class="ds-rc-loc__btns"><button type="button" id="btn-use-location" class="ds-btn ds-btn--primary"><span class="material-icons" aria-hidden="true">my_location</span>Usar a minha localização</button>' +
    '<button type="button" id="btn-refresh-location" class="ds-btn ds-btn--secondary" hidden><span class="material-icons" aria-hidden="true">refresh</span>Atualizar localização</button></div>' +
    '<p class="ds-message ds-rc-status" id="map-status" role="status" aria-live="polite" hidden></p></section>' +
    '<section class="ds-section" aria-labelledby="h-rc-map"><h2 class="ds-h2" id="h-rc-map">Mapa</h2>' +
    '<div class="ds-rc-mapwrap"><div id="recycling-map" class="ds-rc-map" role="region" aria-label="Mapa de pontos de recolha. A lista abaixo tem a mesma informação."></div>' +
    '<div class="ds-rc-mapcta" id="rc-map-cta" hidden><p>Para ver as farmácias no mapa, a app envia ao OpenStreetMap só as moradas delas. Nenhum dado teu é enviado.</p>' +
    '<button type="button" class="ds-btn ds-btn--primary" id="btn-show-points"><span class="material-icons" aria-hidden="true">pin_drop</span>Mostrar pontos no mapa</button></div></div>' +
    '<p class="ds-note" id="rc-map-help">Toca num número no mapa ou num ponto da lista: o mesmo local fica destacado nos dois.</p></section>' +
    '<section class="ds-section" aria-labelledby="h-rc-list"><div class="ds-section__head"><h2 class="ds-h2" id="h-rc-list">Lista de farmácias</h2><span class="ds-section__meta" id="rc-list-count" aria-live="polite">' + RECYCLING_POINTS.length + ' pontos</span></div>' +
    '<nav class="ds-chips" id="rc-radius" aria-label="Distância" hidden><button type="button" class="ds-chip map-radius" data-radius="all" aria-pressed="true">Todas</button><button type="button" class="ds-chip map-radius" data-radius="5" aria-pressed="false">Até 5 km</button></nav>' +
    '<ul class="ds-rc-points" id="map-points-list">' + RECYCLING_POINTS.map(function (p, i) { return recyclingPointItem(p, i, i === sel); }).join('') + '</ul>' +
    '<p class="ds-note" id="rc-points-source"><span class="material-icons" aria-hidden="true">info</span>Lista de exemplo da app (farmácias do Porto), sem fonte verificada. Horários e recolha: confirma na farmácia.</p></section>' +
    '</main></div>';
}

function viewReciclagemPonto(params) {
  const i = parseInt(params && params.id, 10);
  const p = RECYCLING_POINTS[i];
  if (!p) {
    return '<div class="ds-page ds-rc-page">' + recyclingTopbar('#reciclagem-pontos', 'Voltar à lista') + '<main class="ds-main">' +
      '<div class="ds-empty" id="rc-point-missing"><p class="ds-empty__title">Este ponto não existe.</p><a href="#reciclagem-pontos" class="ds-btn ds-btn--secondary" data-replace="1">Ver a lista de pontos</a></div></main></div>';
  }
  const km = recyclingSession.dist[i];
  const hasCoords = typeof p.lat === 'number' && typeof p.lng === 'number';
  const dir = hasCoords
    ? { href: 'https://www.openstreetmap.org/directions?route=%3B' + p.lat.toFixed(5) + '%2C' + p.lng.toFixed(5), label: 'Direções no OpenStreetMap' }
    : (p.address ? { href: 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(p.address), label: 'Procurar no OpenStreetMap' } : null);
  const row = function (icon, k, v, id) { return '<div class="ds-rc-drow" id="' + id + '"><span class="material-icons" aria-hidden="true">' + icon + '</span><div><dt>' + k + '</dt><dd>' + v + '</dd></div></div>'; };
  return '<div class="ds-page ds-rc-page">' + recyclingTopbar('#reciclagem-pontos', 'Voltar à lista') +
    '<main class="ds-main">' +
    '<div class="ds-pagehead"><p class="ds-rc-kicker"><span class="ds-rc-num" aria-hidden="true">' + (i + 1) + '</span>Ponto de recolha</p><h1 class="ds-greeting ds-rc-title" id="rc-point-name">' + escapeHtml(p.name) + '</h1></div>' +
    '<dl class="ds-card ds-rc-detail" id="rc-point-info">' +
    (p.address ? row('location_on', 'Morada', escapeHtml(p.address), 'rc-point-addr') : '') +
    row('near_me', 'Distância', typeof km === 'number' ? recyclingKm(km) + ' em linha reta, a partir da tua localização' : 'Por calcular. Usa "Usar a minha localização" na lista.', 'rc-point-dist') +
    row('recycling', 'Recolha', 'Confirma na farmácia se tem contentor Valormed.', 'rc-point-collect') + '</dl>' +
    '<div class="ds-rc-cta">' +
    '<a href="#reciclagem-pontos?ponto=' + i + '" class="ds-btn ds-btn--primary ds-btn--block" id="rc-point-map" data-replace="1" data-idx="' + i + '"><span class="material-icons" aria-hidden="true">map</span>Ver no mapa</a>' +
    (dir ? '<a href="' + dir.href + '" class="ds-btn ds-btn--secondary ds-btn--block" id="rc-point-dir" target="_blank" rel="noopener noreferrer"><span class="material-icons" aria-hidden="true">directions</span>' + dir.label + '<span class="sr-only"> (abre noutro separador)</span></a>' +
      '<p class="ds-note" id="rc-point-dir-note">Abre o site do OpenStreetMap só com o destino. A app não envia a tua localização.</p>' : '') +
    '<button type="button" class="back-btn ds-btn ds-btn--quiet ds-btn--block" data-back="#reciclagem-pontos">Voltar à lista</button></div>' +
    '<p class="ds-note" id="rc-point-source"><span class="material-icons" aria-hidden="true">info</span>Ponto da lista de exemplo da app, sem fonte verificada.</p>' +
    '</main></div>';
}

function viewReciclagemHistorico() {
  const rcState = recyclingListState();
  const list = recyclingSorted(rcState.entries);
  let body;
  if (!rcState.listOk) {
    body = recyclingListNotice(rcState);
  } else if (!list.length) {
    body = '<div class="ds-empty" id="rc-hist-empty"><div class="ds-empty__art"><span class="material-icons" aria-hidden="true">history</span></div>' +
      '<p class="ds-empty__title">Ainda não há entregas registadas.</p><p class="ds-empty__text">Depois de entregares medicamentos numa farmácia, regista a entrega para a veres aqui.</p>' +
      '<a href="#reciclagem-registar" class="ds-btn ds-btn--primary" id="rc-hist-cta">Registar entrega</a></div>';
  } else {
    const groups = [];
    list.forEach(function (d) {
      const date = recyclingDate(d);
      const key = date ? date.slice(0, 7) : 'sem-data';
      let g = groups.find(function (x) { return x.key === key; });
      if (!g) { g = { key: key, title: date ? MESES_LONGOS[+date.slice(5, 7) - 1] + ' de ' + date.slice(0, 4) : 'Sem data', items: [] }; groups.push(g); }
      g.items.push(d);
    });
    body = '<div class="ds-history ds-rc-hist" id="rc-hist">' + groups.map(function (g, gi) {
      return '<section class="ds-histday" aria-labelledby="h-rc-g' + gi + '"><h2 class="ds-h3" id="h-rc-g' + gi + '">' + g.title + ' <span class="ds-section__meta">(' + g.items.length + ')</span></h2><ul class="ds-rc-entries">' +
        g.items.map(function (d) {
          const date = recyclingDate(d);
          const vol = recyclingVolumeOf(d);
          const n = typeof d.totalPackages === 'number' && d.totalPackages > 0 ? d.totalPackages : null;
          const what = [vol ? RECYCLING_VOLUME_LABEL[vol] : null, n ? 'cerca de ' + n + ' embalagens (estimativa)' : null].filter(Boolean).join(', ');
          return '<li class="ds-rc-entry"><span class="ds-rc-entry__date" aria-hidden="true">' + (date ? '<b>' + (+date.slice(8, 10)) + '</b>' + MESES_CURTOS[+date.slice(5, 7) - 1] : '<b>—</b>') + '</span>' +
            '<div class="ds-rc-entry__body"><p class="ds-rc-entry__title">' + (d.pharmacyName ? escapeHtml(String(d.pharmacyName)) : 'Farmácia não indicada') + '</p>' +
            '<p class="ds-rc-entry__sub"><span class="sr-only">' + (date ? escapeHtml(fmtDayPt(date)) : 'Sem data') + '. </span>' + (what ? escapeHtml(what) : 'Quantidade não indicada') + '</p></div></li>';
        }).join('') + '</ul></section>';
    }).join('') + '</div>';
  }
  if (rcState.listOk && rcState.ignored) body = recyclingListNotice(rcState) + body;
  return '<div class="ds-page ds-rc-page">' + recyclingTopbar('#reciclagem', 'Voltar à Reciclagem') +
    '<main class="ds-main">' +
    '<div class="ds-pagehead"><div class="ds-pagehead__row"><h1 class="ds-greeting">Histórico de entregas</h1>' + (list.length ? '<span class="ds-section__meta" id="rc-hist-count">' + list.length + (list.length === 1 ? ' entrega' : ' entregas') + '</span>' : '') + '</div>' +
    '<p class="ds-subtitle">As entregas que registaste, da mais recente para a mais antiga.</p></div>' +
    body +
    (list.length ? '<a href="#reciclagem-registar" class="ds-btn ds-btn--secondary ds-btn--block" id="rc-hist-add"><span class="material-icons" aria-hidden="true">add</span>Registar outra entrega</a>' : '') +
    '</main></div>';
}

function getLastReadDicaId() {
  try { return localStorage.getItem('dailymed_last_dica') || ''; } catch (e) { return ''; }
}

function setLastReadDicaId(id) {
  try { if (id) backgroundWrite('dailymed_last_dica', id); } catch (e) {}
}

/* ---------- Dicas de Saúde (Sprint 4, fase 5A) ----------
   Os textos dos artigos não mudam. Tempo de leitura e resumo são calculados a partir do próprio texto. */
const DICAS_CAT_ICON = { 'Uso seguro de medicamentos': 'medication', 'Saúde do dia a dia': 'self_improvement' };
function dicaParagraphs(a) { return String(a.text || '').split(/\n\n+/).map(function (x) { return x.trim(); }).filter(Boolean); }
/** Minutos de leitura a 200 palavras por minuto (calculado, não inventado). */
function dicaReadMinutes(a) { var n = String(a.text || '').split(/\s+/).filter(Boolean).length; return Math.max(1, Math.ceil(n / 200)); }
/** Resumo: a primeira frase do texto (cortada numa palavra se for muito longa). */
function dicaExcerpt(a) {
  var para = dicaParagraphs(a)[0] || ''; var m = /^.*?[.!?](?=\s|$)/.exec(para); var first = m ? m[0] : para;
  if (first.length <= 150) return first;
  var cut = first.slice(0, 150); return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}
function dicaPublished(a) { return a.publishedAt && /^\d{4}-\d{2}-\d{2}$/.test(a.publishedAt) ? fmtDayPt(a.publishedAt) : ''; }
function dicaMatches(a, q) {
  if (!q) return true;
  var hay = normText([a.title, a.category, a.keywords, a.text].join(' '));
  return normText(q).split(/\s+/).filter(Boolean).every(function (w) { return hay.indexOf(w) !== -1; });
}
/** Imagem do artigo ou, sem imagem, uma ilustração DailyMed com o ícone da categoria. */
function dicaMedia(a, cls, decorative) {
  if (a.image) return '<img src="' + escapeHtml(a.image) + '" alt="' + (decorative ? '' : escapeHtml(a.imageAlt || '')) + '" class="' + cls + '" loading="lazy" />';
  return '<span class="' + cls + ' ds-dica-ph" aria-hidden="true"><span class="material-icons">' + (DICAS_CAT_ICON[a.category] || 'local_library') + '</span></span>';
}
function dicaCard(a, extraCls) {
  return '<a href="#dicas-artigo?id=' + encodeURIComponent(a.id) + '" class="ds-dica' + (extraCls || '') + '" data-dica="' + escapeHtml(a.id) + '">' +
    '<span class="ds-dica__media">' + dicaMedia(a, 'ds-dica__img', true) + '</span>' +
    '<span class="ds-dica__body"><span class="ds-dica__cat">' + escapeHtml(a.category) + '</span>' +
    '<span class="ds-dica__title">' + escapeHtml(a.title) + '</span>' +
    '<span class="ds-dica__excerpt">' + escapeHtml(dicaExcerpt(a)) + '</span>' +
    '<span class="ds-dica__meta"><span class="material-icons" aria-hidden="true">schedule</span>' + dicaReadMinutes(a) + ' min de leitura</span></span></a>';
}

function viewDicas(params) {
  params = params || {};
  const q = (params.q || '').trim();
  const cats = [];
  DICAS_ARTIGOS.forEach(function (a) { if (a.category && cats.indexOf(a.category) === -1) cats.push(a.category); });
  const cat = cats.indexOf(params.cat) !== -1 ? params.cat : '';
  const list = DICAS_ARTIGOS.filter(function (a) { return (!cat || a.category === cat) && dicaMatches(a, q); });
  const lastId = getLastReadDicaId();
  const last = DICAS_ARTIGOS.find(function (a) { return a.id === lastId; }); // "último lido" (chave dailymed_last_dica, como antes)
  const filtering = !!(q || cat);
  const chipHref = function (c) { return '#dicas' + (function () { var p = []; if (c) p.push('cat=' + encodeURIComponent(c)); if (q) p.push('q=' + encodeURIComponent(q)); return p.length ? '?' + p.join('&') : ''; })(); };
  const count = function (c) { return DICAS_ARTIGOS.filter(function (a) { return !c || a.category === c; }).length; };
  const chips = '<nav class="ds-chips" id="dicas-cats" aria-label="Categorias">' +
    '<a href="' + chipHref('') + '" class="ds-chip" id="dicas-cat-todas" data-replace="1"' + (!cat ? ' aria-current="true"' : '') + '>Todas (' + count('') + ')</a>' +
    cats.map(function (c, i) { return '<a href="' + chipHref(c) + '" class="ds-chip" id="dicas-cat-' + i + '" data-replace="1" data-cat="' + escapeHtml(c) + '"' + (cat === c ? ' aria-current="true"' : '') + '>' + escapeHtml(c) + ' (' + count(c) + ')</a>'; }).join('') + '</nav>';
  let results;
  if (!list.length) {
    results = '<div class="ds-empty" id="dicas-empty"><div class="ds-empty__art"><span class="material-icons" aria-hidden="true">search_off</span></div>' +
      '<p class="ds-empty__title">Nenhuma dica encontrada' + (q ? ' para "' + escapeHtml(q) + '"' : '') + (cat ? ' em "' + escapeHtml(cat) + '"' : '') + '.</p>' +
      '<p class="ds-empty__text">Experimenta outra palavra, como "febre" ou "leite".</p>' +
      '<a href="#dicas" class="ds-btn ds-btn--secondary" id="dicas-clear" data-replace="1">Ver todas as dicas</a></div>';
  } else {
    results = '<div class="ds-dicas" id="dicas-grid">' + list.map(function (a) { return dicaCard(a); }).join('') + '</div>';
  }
  return '<div class="ds-page ds-dicas-page">' +
    '<header class="ds-topbar"><img src="logo.png" alt="DailyMed" class="ds-topbar__logo" />' +
    '<a href="#definicoes" class="ds-iconbtn" aria-label="Definições"><span class="material-icons" aria-hidden="true">settings</span></a></header>' +
    '<main class="ds-main">' +
    '<div class="ds-pagehead"><h1 class="ds-greeting">Dicas de Saúde</h1><p class="ds-subtitle">Informação geral e prática para o dia a dia. Não substitui o conselho de um médico ou farmacêutico.</p></div>' +
    '<div class="ds-section ds-dicas-tools">' +
    '<label for="dicas-search" class="sr-only">Pesquisar dicas</label>' +
    '<div class="ds-field"><span class="material-icons ds-field__icon" aria-hidden="true">search</span>' +
    '<input type="search" id="dicas-search" class="ds-input ds-input--icon" placeholder="Pesquisar dicas" aria-describedby="dicas-help" value="' + escapeHtml(q) + '" /></div>' +
    '<p class="ds-help ds-help--field" id="dicas-help">Pelo título ou por palavras do texto.</p>' + chips + '</div>' +
    (last && !filtering ? '<section class="ds-section" aria-labelledby="h-dica-last"><h2 class="ds-h2" id="h-dica-last">Continuar a ler</h2>' + dicaCard(last, ' ds-dica--wide') + '</section>' : '') +
    '<section class="ds-section" aria-labelledby="h-dicas-list"><div class="ds-section__head"><h2 class="ds-h2" id="h-dicas-list">' + (filtering ? 'Resultados' : 'Todas as dicas') + '</h2><span class="ds-section__meta" id="dicas-count" aria-live="polite">' + list.length + (list.length === 1 ? ' dica' : ' dicas') + '</span></div>' + results + '</section>' +
    (!filtering ? '<section class="ds-section" aria-labelledby="h-dicas-tools"><h2 class="ds-h2" id="h-dicas-tools">Ferramentas</h2>' +
      '<a href="#checklist-viagem" class="ds-alert ds-tool" id="dicas-checklist"><span class="ds-alert__icon material-icons" aria-hidden="true">flight_takeoff</span><span class="ds-alert__body"><span class="ds-alert__title">Checklist de viagem</span><span class="ds-alert__sub">Lista para preparar a medicação antes de viajar</span></span><span class="material-icons ds-next__chev" aria-hidden="true">chevron_right</span></a></section>' : '') +
    '</main></div>';
}

function viewDicasArtigo(params) {
  const a = DICAS_ARTIGOS.find(function (x) { return x.id === params.id; });
  if (!a) return viewDicas({});
  setLastReadDicaId(a.id);
  const paragraphs = dicaParagraphs(a);
  const lead = paragraphs[0] || '';
  const body = paragraphs.slice(1).map(function (p) { return '<p>' + escapeHtml(p) + '</p>'; }).join('');
  const sources = Array.isArray(a.sources) && a.sources.length ? a.sources : null;
  const related = DICAS_ARTIGOS.filter(function (x) { return x.id !== a.id && x.category === a.category; }).slice(0, 3);
  const pub = dicaPublished(a);
  return '<div class="ds-page ds-dica-page">' +
    '<header class="ds-topbar"><button type="button" class="back-btn ds-iconbtn" data-back="#dicas" aria-label="Voltar às dicas"><span class="material-icons" aria-hidden="true">arrow_back</span></button>' +
    '<img src="logo.png" alt="DailyMed" class="ds-topbar__logo" /><span class="ds-topbar__spacer" aria-hidden="true"></span></header>' +
    '<main class="ds-main">' +
    '<article class="ds-article" id="dica-article" aria-labelledby="dica-title">' +
    '<div class="ds-article__media">' + dicaMedia(a, 'ds-article__img', false) + '</div>' +
    '<p class="ds-article__cat">' + escapeHtml(a.category) + '</p>' +
    '<h1 class="ds-article__title" id="dica-title">' + escapeHtml(a.title) + '</h1>' +
    '<p class="ds-article__meta" id="dica-meta">' + (pub ? 'Publicado a ' + escapeHtml(pub) + ' · ' : '') + dicaReadMinutes(a) + ' min de leitura</p>' +
    '<p class="ds-article__lead">' + escapeHtml(lead) + '</p>' +
    '<div class="ds-article__body dicas-body">' + body + '</div>' +
    '<section class="ds-article__sources" id="dica-sources" aria-label="Fontes">' +
    (sources ? '<h2 class="ds-h3">Fontes</h2><ul>' + sources.map(function (x) { return '<li>' + escapeHtml(x) + '</li>'; }).join('') + '</ul>'
      : '<p><span class="ds-article__k">Fontes:</span> não indicadas neste artigo.</p>') + '</section>' +
    '<p class="ds-message ds-article__note" id="dica-note"><span class="material-icons" aria-hidden="true">info</span><span>Conteúdo educativo e geral. Não substitui a consulta de um médico ou farmacêutico, nem é um conselho para o teu caso.</span></p>' +
    '</article>' +
    (related.length ? '<section class="ds-section" aria-labelledby="h-dica-related"><h2 class="ds-h2" id="h-dica-related">Mais em "' + escapeHtml(a.category) + '"</h2><div class="ds-dicas ds-dicas--related">' + related.map(function (x) { return dicaCard(x); }).join('') + '</div></section>' : '') +
    '<button type="button" class="back-btn ds-btn ds-btn--secondary ds-btn--block" data-back="#dicas">Voltar às dicas</button>' +
    '</main></div>';
}

/* ---------- Definições (Sprint 4, fase 5C) ----------
   As mesmas preferências de sempre (dailymed_settings: notifications, theme), sem valores nem chaves novas.
   Os estados mostrados são os reais: permissão do browser, separador que pode gravar, resultado da exportação. */
/** Estado da permissão de notificações do sistema: 'unsupported' | 'default' | 'granted' | 'denied'. */
function notifPermission() {
  if (typeof Notification === 'undefined' || typeof Notification.requestPermission !== 'function') return 'unsupported';
  var p = Notification.permission;
  return p === 'granted' || p === 'denied' ? p : 'default';
}
function settingsNotifPermHtml(on) {
  var perm = notifPermission();
  var info = {
    unsupported: { icon: 'notifications_off', title: 'Este browser não mostra notificações do sistema', text: 'Os avisos aparecem só dentro da DailyMed, enquanto a tens aberta.' },
    'default': { icon: 'notification_add', title: 'Notificações do sistema por autorizar', text: 'Para os avisos aparecerem também fora da página (no ecrã do dispositivo), o browser tem de te pedir autorização.' },
    granted: { icon: 'notifications_active', title: 'Notificações do sistema permitidas', text: 'O browser deixa a DailyMed mostrar avisos no ecrã do dispositivo.' },
    denied: { icon: 'notifications_off', title: 'Notificações do sistema bloqueadas no browser', text: 'Para as permitir, abre as definições do site no browser (normalmente no ícone ao lado do endereço), muda Notificações para "Permitir" e volta a esta página.' },
  }[perm];
  return '<div class="ds-set-perm ds-set-perm--' + perm + '" id="set-notif-perm" data-perm="' + perm + '">' +
    '<span class="ds-set-perm__icon material-icons" aria-hidden="true">' + info.icon + '</span>' +
    '<div class="ds-set-perm__body"><p class="ds-set-perm__title" id="set-notif-perm-title">' + info.title + '</p><p class="ds-set-perm__text">' + info.text + '</p>' +
    (perm === 'default' ? '<button type="button" class="ds-btn ds-btn--secondary" id="set-notif-ask"' + (on ? '' : ' disabled aria-describedby="set-notif-ask-help"') + '><span class="material-icons" aria-hidden="true">notification_add</span>Pedir permissão</button>' +
      (on ? '' : '<p class="ds-help" id="set-notif-ask-help">Liga primeiro os avisos.</p>') : '') +
    '</div></div>';
}
function viewDefinicoes() {
  const s = getSettings();
  const theme = s.theme === 'dark' ? 'dark' : 'light';
  const readOnly = typeof DMStore !== 'undefined' && !DMStore.canWrite();
  const themeOpt = function (v, label, sub) {
    return '<label class="ds-set-theme ds-set-theme--' + v + '" for="setting-theme-' + v + '"><input type="radio" name="theme" value="' + v + '" id="setting-theme-' + v + '" class="ds-set-radio"' + (theme === v ? ' checked' : '') + ' />' +
      '<span class="ds-set-theme__swatch" aria-hidden="true"><span></span><span></span></span>' +
      '<span class="ds-set-theme__text"><span class="ds-set-theme__name">' + label + '</span><span class="ds-set-theme__sub">' + sub + '</span></span>' +
      '<span class="ds-set-theme__on"><span class="material-icons" aria-hidden="true">check_circle</span>Em uso</span></label>';
  };
  const priv = function (icon, text) { return '<li><span class="material-icons" aria-hidden="true">' + icon + '</span><span>' + text + '</span></li>'; };
  const version = typeof DMStore !== 'undefined' && DMStore.APP_VERSION ? DMStore.APP_VERSION : null;
  return '<div class="ds-page ds-set-page">' +
    '<header class="ds-topbar"><button type="button" class="back-btn ds-iconbtn" data-back="#home" aria-label="Voltar"><span class="material-icons" aria-hidden="true">arrow_back</span></button>' +
    '<img src="logo.png" alt="DailyMed" class="ds-topbar__logo" /><span class="ds-topbar__spacer" aria-hidden="true"></span></header>' +
    '<main class="ds-main">' +
    '<div class="ds-pagehead"><h1 class="ds-greeting">Definições</h1><p class="ds-subtitle">As tuas preferências e os teus dados. Tudo fica guardado neste dispositivo.</p></div>' +
    (readOnly ? '<p class="ds-message ds-message--warn" id="set-readonly"><span class="material-icons" aria-hidden="true">lock</span><span>Este separador está só de leitura: podes consultar e exportar, mas as alterações não são guardadas aqui. Vê o aviso no topo.</span></p>' : '') +
    // A. Aparência
    '<section class="ds-section" aria-labelledby="h-set-theme"><h2 class="ds-h2" id="h-set-theme">Aparência</h2>' +
    '<div class="ds-card ds-set-card"><div class="ds-set-themes" role="radiogroup" aria-labelledby="h-set-theme" id="setting-theme">' +
    themeOpt('light', 'Claro', 'Fundo claro, ideal de dia') + themeOpt('dark', 'Escuro', 'Fundo grafite, mais suave à noite') + '</div>' +
    '<p class="ds-note">Muda logo e fica guardado neste browser.</p>' +
    '<p class="ds-message" id="set-theme-status" role="status" hidden></p></div></section>' +
    // B. Notificações
    '<section class="ds-section" aria-labelledby="h-set-notif"><h2 class="ds-h2" id="h-set-notif">Notificações e lembretes</h2>' +
    '<div class="ds-card ds-set-card">' +
    '<label class="ds-set-switch" for="setting-notifications"><span class="ds-set-switch__text"><span class="ds-set-switch__title">Avisos de lembretes e alertas</span>' +
    '<span class="ds-set-switch__sub" id="set-notif-sub">À hora das tomas e quando o stock ou a validade precisam de atenção.</span></span>' +
    '<input type="checkbox" role="switch" id="setting-notifications" class="ds-set-switch__input" aria-describedby="set-notif-sub"' + (s.notifications ? ' checked' : '') + ' />' +
    '<span class="ds-set-switch__track" aria-hidden="true"><span></span></span><span class="ds-set-switch__state" id="set-notif-state" aria-hidden="true">' + (s.notifications ? 'Ligados' : 'Desligados') + '</span></label>' +
    settingsNotifPermHtml(!!s.notifications) +
    '<p class="ds-message" id="set-notif-status" role="status" hidden></p>' +
    '<div class="ds-set-how" id="set-notif-how"><span class="material-icons" aria-hidden="true">info</span><div><p class="ds-set-how__title">Como funcionam</p>' +
    '<p>A DailyMed verifica os horários enquanto está aberta (num separador ou no ecrã). Com a app fechada não recebes avisos, por isso não a uses como único alarme para tomas importantes.</p></div></div>' +
    '</div></section>' +
    // C. Os meus dados
    '<section class="ds-section" aria-labelledby="h-set-data"><h2 class="ds-h2" id="h-set-data">Os meus dados</h2>' + V2UI.dataSection() + '</section>' +
    // Consultar (como antes)
    '<section class="ds-section" id="tools-section" aria-labelledby="h-set-tools"><h2 class="ds-h2" id="h-set-tools">Consultar</h2><div class="ds-alerts">' +
    '<a href="#relatorio" class="ds-alert ds-tool" id="link-report"><span class="ds-alert__icon material-icons" aria-hidden="true">description</span><span class="ds-alert__body"><span class="ds-alert__title">Relatório de Medicação</span><span class="ds-alert__sub">Para consultar, imprimir ou guardar em PDF</span></span><span class="material-icons ds-next__chev" aria-hidden="true">chevron_right</span></a>' +
    (V2UI.isV2() ? '<a href="#calendario" class="ds-alert ds-tool" id="link-calendar"><span class="ds-alert__icon material-icons" aria-hidden="true">calendar_month</span><span class="ds-alert__body"><span class="ds-alert__title">Calendário de tomas</span><span class="ds-alert__sub">O que foi registado em cada dia</span></span><span class="material-icons ds-next__chev" aria-hidden="true">chevron_right</span></a>' : '') +
    '</div></section>' +
    // D. Privacidade
    '<section class="ds-section" aria-labelledby="h-set-priv"><h2 class="ds-h2" id="h-set-priv">Privacidade e segurança</h2>' +
    '<div class="ds-card ds-set-card"><ul class="ds-set-list" id="set-privacy">' +
    priv('smartphone', 'Os teus dados de medicação ficam guardados localmente, neste browser. A DailyMed não tem contas nem guarda os teus dados num servidor.') +
    priv('cloud_off', 'A app não envia os teus dados de saúde para outros serviços. Carrega de fora apenas recursos como o tipo de letra, os estilos e as imagens do mapa, sem dados teus.') +
    priv('location_on', 'A localização só é pedida quando tocas em "Usar a minha localização" na Reciclagem, e não é guardada.') +
    priv('download', 'A cópia exportada é um ficheiro que passa a estar à tua guarda: protege-o como qualquer documento de saúde.') +
    priv('tab', 'Se abrires a DailyMed em vários separadores, só um grava de cada vez, para evitar gravações em conflito.') +
    '</ul></div></section>' +
    // E. Sobre
    '<section class="ds-section" aria-labelledby="h-set-about"><h2 class="ds-h2" id="h-set-about">Sobre a DailyMed</h2>' +
    '<div class="ds-card ds-set-card ds-set-about" id="set-about"><div class="ds-set-about__head"><span class="ds-set-about__logo material-icons" aria-hidden="true">medication</span><div><p class="ds-set-about__name">DailyMed</p>' +
    (version ? '<p class="ds-set-about__ver" id="set-version">Versão ' + escapeHtml(version) + '</p>' : '') + '</div></div>' +
    '<p>Ajuda-te a organizar a tua medicação: armário, lembretes, registo das tomas, relatório e reciclagem.</p>' +
    '<p class="ds-message ds-article__note" id="set-disclaimer"><span class="material-icons" aria-hidden="true">health_and_safety</span><span>A DailyMed é uma ferramenta de organização pessoal. Não substitui o médico, o farmacêutico nem o SNS 24.</span></p></div></section>' +
    '</main></div>';
}

const ROUTES = {
  home: viewHome,
  medicacao: viewMedicacaoCategorias,
  'medicacao-categorias': viewMedicacaoCategorias,
  'medicacao-armario': viewMedicacaoArmario,
  'medicacao-adicionar': viewMedicacaoAdicionar,
  'medicacao-detalhes': viewMedicacaoDetalhes,
  'medicacao-editar': viewMedicacaoEditar,
  'medicacao-pesquisar': viewMedicacaoPesquisar,
  'medicacao-interacoes': viewMedicacaoInteracoes,
  'medicacao-historico': viewMedicacaoHistorico,
  'medicacao-folheto': viewMedicacaoFolheto,
  'checklist-viagem': viewChecklistViagem,
  lembretes: viewLembretes,
  'lembretes-novo': viewLembretesNovo,
  'lembretes-editar': viewLembretesEditar,
  reciclagem: viewReciclagem,
  'reciclagem-registar': viewReciclagemRegistar,
  'reciclagem-guia': viewReciclagemGuia,
  'reciclagem-pontos': viewReciclagemPontos,
  'reciclagem-ponto': viewReciclagemPonto,
  'reciclagem-historico': viewReciclagemHistorico,
  dicas: function (params) { return viewDicas(params); },
  'dicas-artigo': viewDicasArtigo,
  definicoes: viewDefinicoes,
  'medicacao-stock': function (params) { return V2UI.isV2() ? V2UI.viewStock(params) : viewMedicacaoDetalhes(params); },
  'atualizar-dados': function () { return V2UI.viewMigration(); },
  calendario: function (params) { return V2UI.viewCalendar(params); },
  relatorio: function (params) { return V2UI.viewReport(params); },
};

function pageHeader(title, backHref) {
  var back = backHref ? '<button type="button" class="back-btn absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 p-1 rounded-full hover:bg-gray-100" data-back="' + backHref + '" aria-label="Voltar"><span class="material-icons">arrow_back</span></button>' : '';
  var safeTitle = title ? escapeHtml(title) : '';
  return '<header class="subpage-header relative px-4 flex items-center justify-center bg-white">' + back +
    '<img src="logo.png" alt="DailyMed" class="app-logo object-contain" />' +
    '</header>' +
    (title ? '<div class="subpage-title-wrap px-4 pb-4 bg-white"><h2 class="page-title text-black text-center">' + safeTitle + '</h2></div>' : '');
}

function runRoute() {
  const parsed = parseHash();
  const pathNorm = parsed.path || 'home';
  if (currentView === 'reciclagem-pontos' && pathNorm !== 'reciclagem-pontos') {
    teardownRecyclingMap();
  }
  currentView = pathNorm;
  const fn = ROUTES[pathNorm] || ROUTES.home;
  const showNav = ['home', 'medicacao', 'lembretes', 'reciclagem', 'dicas'].indexOf(pathNorm.split('-')[0]) >= 0;
  render(fn(parsed.params), showNav);
  afterRender(pathNorm, parsed.params);
}

function afterRender(path, params) {
  setupFab();
  if (path === 'reciclagem-pontos') initRecyclingMap(params);
  var mdToggle = document.getElementById('md-empty-toggle'); // Medicamentos: mostrar/esconder as categorias sem medicamentos
  if (mdToggle) mdToggle.addEventListener('click', function () {
    var open = mdToggle.getAttribute('aria-expanded') !== 'true';
    mdToggle.setAttribute('aria-expanded', String(open));
    document.getElementById('md-empty-list').hidden = !open;
  });
  var rcMapBtn = document.getElementById('rc-point-map');
  if (rcMapBtn) rcMapBtn.addEventListener('click', function (e) {
    // "Ver no mapa": se vieste da lista, volta a ela (sem duplicar a página no histórico) com o ponto destacado.
    var st = null; try { st = JSON.parse(sessionStorage.getItem('dailymed_nav_session') || 'null'); } catch (x) { st = null; }
    var prev = st && st.idx > 0 && Array.isArray(st.stack) ? st.stack[st.idx - 1] : null;
    if (prev && /^#reciclagem-pontos(\?|$)/.test(prev)) { e.preventDefault(); e.stopPropagation(); recyclingSession.select = parseInt(rcMapBtn.dataset.idx, 10); history.back(); }
  });

  // O botão "Voltar" é tratado por um único listener delegado (ver init), sem listeners duplicados por render.
  if (restoreFocus) {
    var rf = document.getElementById(restoreFocus.id);
    if (rf) { rf.focus(); try { rf.setSelectionRange(restoreFocus.caret, restoreFocus.caret); } catch (e) { /* input sem seleção */ } }
    restoreFocus = null;
  }

  var armarioSearch = document.getElementById('armario-search');
  if (armarioSearch) {
    var currentParams = parseHash().params;
    var onSearchInput = debounce(function () {
      var q = armarioSearch.value.trim();
      var np = compactParams({ filter: currentParams.filter, cat: currentParams.cat, q: q });
      // Pesquisa não cria entradas no histórico e o campo mantém o foco depois de redesenhar.
      restoreFocus = { id: 'armario-search', caret: armarioSearch.selectionStart || armarioSearch.value.length };
      navigate('medicacao-armario', np, { replace: true });
    }, 250);
    armarioSearch.addEventListener('input', onSearchInput);
  }
  var dicasSearch = document.getElementById('dicas-search');
  if (dicasSearch) {
    var dicasParams = parseHash().params;
    dicasSearch.addEventListener('input', debounce(function () {
      restoreFocus = { id: 'dicas-search', caret: dicasSearch.selectionStart || dicasSearch.value.length };
      navigate('dicas', compactParams({ cat: dicasParams.cat, q: dicasSearch.value.trim() }), { replace: true });
    }, 250));
  }
  var armarioFilter = document.getElementById('armario-filter');
  if (armarioFilter) {
    var currentParamsFilter = parseHash().params;
    armarioFilter.addEventListener('change', function () {
      var np = compactParams({ cat: currentParamsFilter.cat, filter: armarioFilter.value, q: currentParamsFilter.q });
      restoreFocus = { id: 'armario-filter', caret: 0 };
      navigate('medicacao-armario', np, { replace: true });
    });
  }

  var medName = document.getElementById('med-name');
  var medSubstance = document.getElementById('med-substance');
  var acList = document.getElementById('autocomplete-list');
  if (medName && acList) {
    medName.addEventListener('input', function () {
      var q = medName.value.trim();
      if (q.length < 2) { acList.classList.add('hidden'); acList.innerHTML = ''; return; }
      acList.innerHTML = '<li class="px-4 py-2 text-on-surface-variant text-sm">A carregar...</li>';
      acList.classList.remove('hidden');
      getInfomedReady().then(function () {
        var results = searchInfomed(q, 10);
        acList.innerHTML = results.map(function (item) {
          var d = getItemDisplay(item);
          var name = escapeHtml(d.name || '');
          var dosage = escapeHtml(d.dosage || '');
          var substance = escapeHtml(d.substance || '');
          var titular = escapeHtml(d.titular || '');
          return '<li class="px-4 py-2 cursor-pointer border-b border-outline last:border-0" data-name="' + name + '" data-dosage="' + dosage + '" data-substance="' + substance + '" data-manufacturer="' + titular + '">' + escapeHtml(d.name || '') + ' · ' + escapeHtml(d.dosage || '') + '</li>';
        }).join('');
        acList.classList.toggle('hidden', !results.length);
      });
    });
    medName.addEventListener('blur', function () { setTimeout(function () { acList.classList.add('hidden'); }, 200); });
    acList.addEventListener('click', function (e) {
      var li = e.target.closest('li');
      if (!li) return;
      medName.value = li.dataset.name || '';
      var dosageInput = document.querySelector('#form-add-med input[name="dosage"]');
      if (dosageInput) dosageInput.value = li.dataset.dosage || '';
      if (medSubstance) medSubstance.value = li.dataset.substance || '';
      var manuInput = document.querySelector('#form-add-med input[name="manufacturer"]');
      if (manuInput) manuInput.value = li.dataset.manufacturer || '';
      acList.classList.add('hidden');
    });
  }

  var formAdd = document.getElementById('form-add-med');
  if (formAdd) {
    formAdd.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(formAdd);
      var imageInput = formAdd.querySelector('input[name="image"]');
      if (imageInput && imageInput.files && imageInput.files[0]) {
        // A fotografia é validada pelos bytes reais e volta a ser codificada antes de ser guardada.
        DailyMedImages.prepareImageFile(imageInput.files[0]).then(function (safeUri) {
          saveMedAndShow(formAdd, safeUri);
        }).catch(function (err) {
          showToast(err.message || 'Fotografia inválida.', 'error');
        });
      } else {
        saveMedAndShow(formAdd, null);
      }
    });
  }

  function saveMedAndShow(form, imageUri) {
    var fd = new FormData(form);
    var med = {
      id: genId(),
      name: fd.get('name'),
      dosage: fd.get('dosage'),
      substance: fd.get('substance') || null,
      quantity: parseInt(fd.get('quantity'), 10) || 0,
      expiryDate: fd.get('expiryDate'),
      manufacturer: fd.get('manufacturer') || '',
      category: fd.get('category'),
      isActive: fd.get('isActive') === 'true',
      isInStock: true,
      addedDate: todayStr(),
      posology: fd.get('posology') || '',
      indication: fd.get('indication') || '',
      notes: fd.get('notes') || '',
      reminderTimes: [],
      dailyDosage: '',
      imageUri: imageUri || null,
    };
    if (V2UI.isV2()) {
      med.quantity = null;
      var resAdd = saveMedication(med);
      if (!V2UI.report(resAdd, null)) return;
      var unit = fd.get('stockUnit'), per = fd.get('amountPerDose'), qtyNow = fd.get('quantity');
      if (unit && per && qtyNow !== '' && qtyNow !== null) {
        V2UI.report(DMStore.applyV2({ operationId: DMStore.newOperationId(), type: 'stock_config', medicationId: med.id, unit: unit, amountPerDose: Number(per), initialQuantity: Number(qtyNow) }), null);
      }
    } else if (!saveMedication(med)) { return; }
    showToast('Medicamento guardado', 'check_circle');
    checkMedicationAlerts();
    var detected = detectInteractions();
    if (detected.length > 0) {
      showInteractionsModal(detected, function () { navigateAfterSave('medicacao-armario'); });
    } else {
      navigateAfterSave('medicacao-armario');
    }
  }

  var formEdit = document.getElementById('form-edit-med');
  if (formEdit) {
    formEdit.addEventListener('submit', function (e) {
      e.preventDefault();
      var id = formEdit.dataset.id;
      var fd = new FormData(formEdit);
      var m = getMedicationById(id);
      if (!m) return;
      m.name = fd.get('name');
      m.dosage = fd.get('dosage');
      m.substance = fd.get('substance') || null;
      m.quantity = parseInt(fd.get('quantity'), 10) || 0;
      m.expiryDate = fd.get('expiryDate');
      m.manufacturer = fd.get('manufacturer') || '';
      m.category = fd.get('category');
      m.isActive = fd.get('isActive') === 'true';
      m.posology = fd.get('posology') || '';
      m.indication = fd.get('indication') || '';
      m.notes = fd.get('notes') || '';
      var resEdit = saveMedication(m);
      if (V2UI.isV2() ? !V2UI.report(resEdit, null) : !resEdit) return;
      showToast('Medicamento guardado', 'check_circle');
      checkMedicationAlerts();
      navigateAfterSave('medicacao-detalhes', { id: id });
    });
  }

  document.querySelectorAll('.delete-med').forEach(function (btn) {
    btn.addEventListener('click', function (e) { e.stopPropagation(); });
    btn.addEventListener('click', function () {
      var m = getMedicationById(btn.dataset.id);
      var name = m ? (m.name || 'este medicamento') : 'este medicamento';
      if (confirm('Remover ' + name + '?')) {
        deleteMedication(btn.dataset.id);
        checkMedicationAlerts();
        runRoute();
      }
    });
  });

  document.querySelectorAll('.med-card-detail').forEach(function (el) {
    el.addEventListener('click', function () {
      var id = el.dataset.id;
      if (id) navigate('medicacao-detalhes', { id: id });
    });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } });
  });

  document.querySelectorAll('.travel-check').forEach(function (cb) {
    cb.addEventListener('change', function () {
      if (!setTravelChecklistItem(cb.dataset.id, cb.checked)) {
        cb.checked = !cb.checked; // não ficou gravado: o ecrã volta ao estado real
        showToast(DMStorageStatus.failureMessage(), 'error');
        return;
      }
      cb.closest('label').classList.toggle('done', cb.checked);
    });
  });

  function setupReminderForm(form, options) {
    options = options || {};
    var selectedTimes = (options.initialTimes || []).slice(0, 3);
    var medHidden = form.querySelector('#rem-medication-id');
    if (options.initialMedicationId && medHidden) medHidden.value = options.initialMedicationId;
    var errBox = form.querySelector('#rem-error');
    var timeMsg = form.querySelector('#rem-time-msg');
    var chosenList = form.querySelector('#rem-selected');
    var review = form.querySelector('#rem-review');
    var startIn = form.querySelector('[name="startDate"]'), endIn = form.querySelector('[name="endDate"]');
    var sortT = function (list) { return list.slice().sort(); };

    // Medicamento: um só escolhido (aria-pressed mostra o estado a leitores de ecrã)
    var medButtons = form.querySelectorAll('.med-option');
    function markMed() {
      medButtons.forEach(function (b) { var on = !!medHidden && b.dataset.id === medHidden.value; b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    }
    medButtons.forEach(function (btn) {
      btn.addEventListener('click', function () { if (!medHidden) return; medHidden.value = btn.dataset.id; markMed(); clearFieldError('step-med'); renderReview(); });
    });
    // Só um medicamento: fica escolhido logo (continua a poder ser visto e mudado)
    if (medHidden && !medHidden.value && medButtons.length === 1) medHidden.value = medButtons[0].dataset.id;
    markMed();

    var periodBtns = form.querySelectorAll('.period-option');
    var timeGrid = form.querySelector('#rem-time-grid');
    var toMin = Core && Core.timeToMinutes ? Core.timeToMinutes : function (t) { var p = (t || '').split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); };
    function getPeriodById(id) { return PERIODOS.find(function (p) { return p.id === id; }) || PERIODOS[0]; }
    function periodOf(t) { var m = toMin(t); var p = PERIODOS.find(function (x) { return m >= toMin(x.start) && m <= toMin(x.end); }); return p ? p.id : null; }
    var activePeriodId = Core && Core.pickPeriodId ? Core.pickPeriodId(options.initialTimes, PERIODOS) : (periodOf((options.initialTimes || [])[0]) || PERIODOS[0].id);

    function say(msg) { if (!timeMsg) return; timeMsg.textContent = msg || ''; timeMsg.hidden = !msg; }
    function renderPeriods() {
      periodBtns.forEach(function (btn) {
        var on = btn.dataset.id === activePeriodId;
        btn.classList.toggle('is-active', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        var n = selectedTimes.filter(function (t) { return periodOf(t) === btn.dataset.id; }).length;
        var c = btn.querySelector('[data-period-count]');
        if (c) { c.textContent = n ? String(n) : ''; c.hidden = !n; c.setAttribute('aria-label', n ? n + (n === 1 ? ' horário escolhido' : ' horários escolhidos') : ''); }
      });
    }
    function renderTimeGrid() {
      var period = getPeriodById(activePeriodId);
      if (!timeGrid || !period) return;
      var list = Core && Core.buildTimeGrid ? Core.buildTimeGrid(period.start, period.end, 30) : [];
      timeGrid.innerHTML = list.map(function (t) {
        var on = selectedTimes.indexOf(t) !== -1;
        return '<button type="button" class="time-chip ds-timechip' + (on ? ' is-selected' : '') + '" aria-pressed="' + on + '" data-time="' + t + '">' + (on ? '<span class="material-icons" aria-hidden="true">check</span>' : '') + t + '</button>';
      }).join('');
    }
    function renderChosen() {
      if (!chosenList) return;
      chosenList.innerHTML = selectedTimes.length
        ? sortT(selectedTimes).map(function (t) { return '<li class="ds-chosen__item"><span class="ds-chosen__time">' + t + '</span><button type="button" class="ds-chosen__rm" data-remove-time="' + t + '" aria-label="Tirar ' + t + '"><span class="material-icons" aria-hidden="true">close</span></button></li>'; }).join('')
        : '<li class="ds-chosen__none">Ainda nenhum.</li>';
    }
    function renderReview() {
      if (!review) return;
      var mb = medHidden && medHidden.value ? form.querySelector('.med-option[data-id="' + CSS.escape(medHidden.value) + '"]') : null;
      var s0 = startIn && startIn.value, e0 = endIn && endIn.value;
      var row = function (label, val, missing) { return '<div class="ds-review__row"><dt>' + label + '</dt><dd' + (missing ? ' class="is-missing"' : '') + '>' + val + '</dd></div>'; };
      var tt = sortT(selectedTimes);
      review.innerHTML = '<dl>' +
        row('Medicamento', mb ? escapeHtml(mb.dataset.name) + (mb.dataset.dosage ? ' · ' + escapeHtml(mb.dataset.dosage) : '') : 'Por escolher', !mb) +
        row('Quando', s0 ? 'Todos os dias, de ' + fmtDayPt(s0) + (e0 ? ' a ' + fmtDayPt(e0) : ', sem data de fim') : 'Falta a data de início', !s0) +
        row(tt.length === 1 ? 'Horário' : 'Horários', tt.length ? tt.join(', ') : 'Por escolher', !tt.length) + '</dl>';
    }
    function renderAll() { renderPeriods(); renderTimeGrid(); renderChosen(); renderReview(); }
    function toggleTime(t) {
      var res = Core && Core.toggleTimeSelection ? Core.toggleTimeSelection(selectedTimes, t, 3) : null;
      if (res) { if (res.exceeded) { say('Já tens 3 horários escolhidos. Tira um para escolheres outro.'); return; } selectedTimes = res.times; }
      say(''); clearFieldError('step-times'); renderAll();
    }
    periodBtns.forEach(function (btn) { btn.addEventListener('click', function () { activePeriodId = btn.dataset.id; say(''); renderPeriods(); renderTimeGrid(); }); });
    if (timeGrid) timeGrid.addEventListener('click', function (e) {
      var chip = e.target.closest('.time-chip'); if (!chip || !chip.dataset.time) return;
      var t = chip.dataset.time; toggleTime(t);
      var again = timeGrid.querySelector('[data-time="' + t + '"]'); if (again) again.focus({ preventScroll: true });
    });
    if (chosenList) chosenList.addEventListener('click', function (e) {
      var b = e.target.closest('[data-remove-time]'); if (!b) return; toggleTime(b.dataset.removeTime);
    });
    [startIn, endIn].forEach(function (inp) { if (inp) inp.addEventListener('change', function () { clearFieldError('step-dates'); renderReview(); }); });

    function clearFieldError(stepId) {
      var sec = form.querySelector('[aria-labelledby="' + stepId + '"]'); if (sec) sec.classList.remove('has-error');
    }
    /** Validação antes de gravar: mensagens simples, junto ao topo, e a secção com o problema assinalada. */
    form._validate = function () {
      var errs = [];
      if (!medHidden || !medHidden.value) errs.push(['step-med', 'Escolhe o medicamento.']);
      if (!startIn || !startIn.value) errs.push(['step-dates', 'Indica o dia em que começa.']);
      else if (endIn && endIn.value && endIn.value < startIn.value) errs.push(['step-dates', 'O dia em que termina não pode ser antes do dia em que começa.']);
      if (!selectedTimes.length) errs.push(['step-times', 'Escolhe pelo menos um horário.']);
      form.querySelectorAll('.ds-step').forEach(function (sec) { sec.classList.remove('has-error'); });
      errs.forEach(function (e) { var sec = form.querySelector('[aria-labelledby="' + e[0] + '"]'); if (sec) sec.classList.add('has-error'); });
      if (errBox) {
        errBox.innerHTML = errs.length ? '<span class="material-icons" aria-hidden="true">error_outline</span><div><p class="ds-message__title">Falta pouco para guardar:</p><ul>' + errs.map(function (e) { return '<li>' + e[1] + '</li>'; }).join('') + '</ul></div>' : '';
        errBox.hidden = !errs.length;
        if (errs.length) { errBox.focus(); errBox.scrollIntoView({ block: 'center', behavior: 'auto' }); }
      }
      return !errs.length;
    };
    form._getSelectedTimes = function () { return selectedTimes.slice(); };
    renderAll();
  }

  var formNewRem = document.getElementById('form-new-reminder');
  if (formNewRem) {
    setupReminderForm(formNewRem, { initialTimes: [] });
    formNewRem.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!formNewRem._validate()) return;
      var fd = new FormData(formNewRem);
      var times = formNewRem._getSelectedTimes().slice(0, 3);
      var rem = {
        id: genId(),
        medicationId: fd.get('medicationId'),
        startDate: fd.get('startDate'),
        endDate: fd.get('endDate') || null,
        period: null,
        time: times[0],
        times: times,
        isActive: true,
        lastTakenDate: null,
        lastNotifiedDate: null,
        lastNotifiedTimes: [],
      };
      var resRemNew = saveReminder(rem);
      if (V2UI.isV2() ? !V2UI.report(resRemNew, null) : !resRemNew) return;
      showToast('Lembrete criado', 'check_circle');
      setUiFlash('reminder', rem.id);
      scheduleReminderNotifications();
      navigateAfterSave('lembretes');
    });
  }

  var formEditRem = document.getElementById('form-edit-reminder');
  if (formEditRem) {
    var existingRem = getReminderById(formEditRem.dataset.id);
    var initialTimesEdit = existingRem && Array.isArray(existingRem.times)
      ? existingRem.times
      : (existingRem && existingRem.time ? [existingRem.time] : []);
    setupReminderForm(formEditRem, {
      initialTimes: initialTimesEdit,
      initialMedicationId: existingRem ? existingRem.medicationId : null,
    });
    formEditRem.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!formEditRem._validate()) return;
      var id = formEditRem.dataset.id;
      var fd = new FormData(formEditRem);
      var r = getReminderById(id);
      if (!r) return;
      var timesEdit = formEditRem._getSelectedTimes().slice(0, 3);
      r.medicationId = fd.get('medicationId');
      r.startDate = fd.get('startDate');
      r.endDate = fd.get('endDate') || null;
      r.period = null;
      r.time = timesEdit[0];
      r.times = timesEdit;
      var resRemEdit = saveReminder(r);
      if (V2UI.isV2() ? !V2UI.report(resRemEdit, null) : !resRemEdit) return;
      showToast('Lembrete guardado', 'check_circle');
      setUiFlash('reminder', r.id);
      scheduleReminderNotifications();
      navigateAfterSave('lembretes');
    });
  }

  document.querySelectorAll('.taken-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var r = getReminderById(btn.dataset.id);
      if (r) {
        var med = getMedicationById(r.medicationId);
        var today = todayStr();
        if (r.lastTakenDate === today) {
          // Voltar a "Não Tomado" (clique por engano): repor 1 unidade
          r.lastTakenDate = null;
          if (med && (med.quantity != null)) {
            med.quantity = (parseInt(med.quantity, 10) || 0) + 1;
            saveMedication(med);
          }
        } else {
          // Marcar como "Já Tomei" hoje: descontar 1 unidade
          if (med && (med.quantity != null)) {
            var qty = parseInt(med.quantity, 10) || 0;
            if (qty > 0) {
              med.quantity = qty - 1;
              saveMedication(med);
            }
          }
          addMedicationHistory({
            medicationName: med ? med.name : '',
            dosage: med ? med.dosage : '',
            dateTime: new Date().toLocaleString('pt-PT'),
            notes: '',
          });
          r.lastTakenDate = today;
          showSuccessFeedback('Feito! Medicamento registado.');
          playSuccessChime();
        }
        saveReminder(r);
      }
      checkMedicationAlerts();
      runRoute();
    });
  });
  document.querySelectorAll('.postpone-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var r = getReminderById(btn.dataset.id);
      if (!r) { alert('Não foi possível adiar o lembrete.'); return; }
      var now = new Date();
      var snoozeAt = new Date(now.getTime() + 15 * 60 * 1000);
      var hh = String(snoozeAt.getHours()).padStart(2, '0');
      var mm = String(snoozeAt.getMinutes()).padStart(2, '0');
      var horaTexto = hh + ':' + mm;

      var settings = getSettings();
      if (settings.notifications && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        var med = getMedicationById(r.medicationId);
        var titulo = 'Lembrete DailyMed';
        var corpo = 'Hora de tomar ' + (med ? med.name : 'o teu medicamento') + '.';
        setTimeout(function () {
          try {
            new Notification(titulo, { body: corpo });
          } catch (e) {}
        }, 15 * 60 * 1000);
      }

      alert('Lembrete adiado para ' + horaTexto + ' (simulação em HTML / navegador).');
    });
  });
  document.querySelectorAll('.deactivate-reminder-btn, .reactivate-reminder-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var on = btn.classList.contains('reactivate-reminder-btn');
      var r = getReminderById(btn.dataset.id);
      if (r) {
        r.isActive = on;
        var res = saveReminder(r);
        var ok = V2UI.isV2() ? V2UI.report(res, null) : !!res;
        if (ok) {
          showToast(on ? 'Lembrete reativado' : 'Lembrete desativado. Os registos antigos ficam guardados.', on ? 'notifications_active' : 'notifications_off');
          if (on) setUiFlash('reminder', r.id);
        }
      }
      scheduleReminderNotifications();
      runRoute();
    });
  });

  var formRecycling = document.getElementById('form-recycling');
  if (formRecycling) {
    // Registo de entrega (Sprint 4, fase 5B): mesmos campos gravados de sempre; a data passa a poder ser escolhida (hoje ou antes).
    var rcVal = function (name) { var el = formRecycling.querySelector('[name="' + name + '"]:checked') || formRecycling.querySelector('[name="' + name + '"]:not([type="radio"])'); return el ? el.value : ''; };
    var rcReview = function () {
      var date = rcVal('date'); var place = (formRecycling.elements.pharmacyName.value || '').trim(); var vol = rcVal('volume'); var v = RECYCLING_VOLUMES[vol];
      document.getElementById('rc-rev-date').textContent = /^\d{4}-\d{2}-\d{2}$/.test(date) ? fmtDayPt(date) : '—';
      document.getElementById('rc-rev-place').textContent = place || 'Não indicada';
      document.getElementById('rc-rev-volume').textContent = v ? RECYCLING_VOLUME_LABEL[vol] + ' (cerca de ' + (v.boxes + v.blisters + v.bottles) + ' embalagens, estimativa)' : '—';
      formRecycling.querySelectorAll('.ds-rc-vol').forEach(function (l) { l.classList.toggle('is-selected', !!l.querySelector('input:checked')); });
    };
    formRecycling.addEventListener('input', rcReview);
    formRecycling.addEventListener('change', rcReview);
    rcReview();
    formRecycling.addEventListener('submit', function (e) {
      e.preventDefault();
      var errBox = document.getElementById('rc-errors');
      var errors = [];
      var date = rcVal('date'); var today = todayStr();
      var vol = rcVal('volume'); var v = RECYCLING_VOLUMES[vol];
      formRecycling.querySelectorAll('.ds-step').forEach(function (s) { s.classList.remove('has-error'); });
      var dateEl = document.getElementById('rc-date');
      dateEl.removeAttribute('aria-invalid');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.push({ step: 'rc-step-date', focus: 'rc-date', text: 'Indica a data da entrega.' });
      else if (date > today) errors.push({ step: 'rc-step-date', focus: 'rc-date', text: 'A data não pode ser futura: regista só entregas já feitas.' });
      if (!v) errors.push({ step: 'rc-step-volume', focus: 'rc-vol-pequeno', text: 'Escolhe a quantidade (tamanho do saco).' });
      if (!document.getElementById('rc-done').checked) errors.push({ step: 'rc-step-review', focus: 'rc-done', text: 'Confirma que a entrega já foi feita.' });
      if (errors.length) {
        errors.forEach(function (x) { var s = document.getElementById(x.step); if (s) s.classList.add('has-error'); if (x.focus === 'rc-date') dateEl.setAttribute('aria-invalid', 'true'); });
        errBox.innerHTML = '<span class="material-icons" aria-hidden="true">error</span><div><p class="ds-message__title">Falta corrigir:</p><ul>' + errors.map(function (x) { return '<li>' + escapeHtml(x.text) + '</li>'; }).join('') + '</ul></div>';
        errBox.hidden = false;
        var f = document.getElementById(errors[0].focus); if (f) f.focus();
        return;
      }
      errBox.hidden = true;
      var boxes = v.boxes, blisters = v.blisters, bottles = v.bottles;
      var total = boxes + blisters + bottles;
      var greenUnits = boxes * GREEN_UNITS.box + blisters * GREEN_UNITS.blister + bottles * GREEN_UNITS.bottle;
      var points = boxes * POINTS_UNIT.box + blisters * POINTS_UNIT.blister + bottles * POINTS_UNIT.bottle;
      var place = (formRecycling.elements.pharmacyName.value || '').trim();
      // Sprint 5C (P3-3): se o que está guardado não é uma lista, não se grava por cima (e a gravação já não rebenta)
      var savedDelivery = false, failure = null;
      if (!recyclingListState().listOk) failure = { kind: 'damaged_key', blockReason: null, damagedKey: 'dailymed_recycling_deliveries' };
      else {
        try { savedDelivery = addRecyclingDelivery({ id: genId(), date: date, boxes: boxes, blisters: blisters, bottles: bottles, totalPackages: total, greenUnits: greenUnits, points: points, pharmacyName: place || null }); }
        catch (e) { savedDelivery = false; }
      }
      if (!savedDelivery) {
        // Sprint 5B, fase 3 (P2-3): a causa certa (cheio, bloqueado, só de leitura, danificado), não sempre "só de leitura"
        failure = failure || DMStorageStatus.current();
        errBox.dataset.failure = failure.kind;
        errBox.innerHTML = '<span class="material-icons" aria-hidden="true">error</span><span>' + escapeHtml(DMStorageStatus.message(failure.kind, { what: 'a entrega', blockReason: failure.blockReason, damagedKey: failure.damagedKey })) + '</span>';
        errBox.hidden = false; errBox.focus();
        showToast('Não foi possível guardar a entrega.', 'error');
        return;
      }
      setUiFlash('recycling', savedDelivery.id);
      showToast('Entrega registada com sucesso.', 'check_circle');
      navigateAfterSave('reciclagem');
    });
  }

  var pesquisaInput = document.getElementById('pesquisa-infomed');
  var pesquisaResultados = document.getElementById('pesquisa-resultados');
  if (pesquisaInput && pesquisaResultados) {
    pesquisaInput.addEventListener('input', function () {
      var q = pesquisaInput.value.trim();
      if (q.length < 2) { pesquisaResultados.innerHTML = ''; return; }
      pesquisaResultados.innerHTML = '<li class="p-3 text-on-surface-variant text-sm">A carregar...</li>';
      getInfomedReady().then(function () {
        var results = searchInfomed(q, 15);
        if (results.length === 0) {
          pesquisaResultados.innerHTML = '<li class="p-3 text-on-surface-variant text-sm">Nenhum medicamento encontrado.</li>';
          return;
        }
        pesquisaResultados.innerHTML = results.map(function (item) {
          var d = getItemDisplay(item);
          var goto = '#medicacao-adicionar?nome=' + encodeURIComponent(d.name) +
            '&dosagem=' + encodeURIComponent(d.dosage) +
            '&substancia=' + encodeURIComponent(d.substance) +
            '&titular=' + encodeURIComponent(d.titular || '');
          return '<li><a href="' + goto + '" class="block p-3 rounded-xl border border-outline hover:bg-primary-container">' + escapeHtml(d.name || '') + ' · ' + escapeHtml(d.dosage || '') + '</a></li>';
        }).join('');
      });
    });
  }

  // Definições (Sprint 4, fase 5C): cada mensagem diz o que aconteceu de facto.
  var setInline = function (id, kind, text) {
    var el = document.getElementById(id); if (!el) return;
    el.className = 'ds-message' + (kind ? ' ds-message--' + kind : '');
    el.innerHTML = '<span class="material-icons" aria-hidden="true">' + ({ ok: 'check_circle', warn: 'warning', error: 'error' }[kind] || 'info') + '</span><span>' + escapeHtml(text) + '</span>';
    el.hidden = false;
  };
  var settingsSaveError = function () { return DMStorageStatus.failureMessage(); }; // Sprint 5B, fase 3: causa certa
  var notifCheck = document.getElementById('setting-notifications');
  if (notifCheck) {
    var refreshPerm = function () {
      var box = document.getElementById('set-notif-perm');
      if (box) box.outerHTML = settingsNotifPermHtml(notifCheck.checked);
      var ask = document.getElementById('set-notif-ask');
      if (ask) ask.addEventListener('click', function () { askPermission(); });
    };
    var permResultText = function (perm) {
      return perm === 'granted' ? 'Avisos ligados. As notificações do sistema estão permitidas.'
        : perm === 'denied' ? 'Avisos ligados só dentro da app: o browser bloqueou as notificações do sistema.'
        : perm === 'unsupported' ? 'Avisos ligados só dentro da app: este browser não mostra notificações do sistema.'
        : 'Avisos ligados. As notificações do sistema ainda não foram autorizadas.';
    };
    /** Pede a permissão do sistema; só é chamado a partir de um clique. */
    var askPermission = function () {
      if (notifPermission() !== 'default') { refreshPerm(); return; }
      var done = false;
      var after = function () {
        if (done) return; done = true;
        refreshPerm();
        var perm = notifPermission();
        setInline('set-notif-status', perm === 'granted' ? 'ok' : 'warn', permResultText(perm));
        scheduleReminderNotifications();
      };
      try { var r = Notification.requestPermission(after); if (r && typeof r.then === 'function') r.then(after, after); } catch (e) { after(); }
    };
    refreshPerm();
    notifCheck.addEventListener('change', function () {
      var on = notifCheck.checked;
      if (!setSettings({ notifications: on })) {
        notifCheck.checked = !on;
        var msg = settingsSaveError();
        setInline('set-notif-status', 'error', msg);
        showToast(msg.indexOf('só de leitura') !== -1 ? 'Não foi possível guardar a definição (este separador está só de leitura).' : msg, 'error');
        return;
      }
      document.getElementById('set-notif-state').textContent = on ? 'Ligados' : 'Desligados';
      refreshPerm();
      if (!on) { setInline('set-notif-status', 'ok', 'Avisos desligados. Podes voltar a ligá-los aqui.'); showToast('Avisos desligados', 'check_circle'); }
      else if (notifPermission() === 'default') { setInline('set-notif-status', 'ok', 'Avisos ligados.'); askPermission(); }
      else { var perm = notifPermission(); setInline('set-notif-status', perm === 'granted' ? 'ok' : 'warn', permResultText(perm)); showToast('Avisos ligados', 'check_circle'); }
      scheduleReminderNotifications();
      checkDueRemindersNow();
      scheduleMedicationAlertChecks();
      checkMedicationAlerts();
    });
  }
  document.querySelectorAll('input[name="theme"].ds-set-radio').forEach(function (radio) {
    radio.addEventListener('change', function () {
      if (!radio.checked) return;
      var value = radio.value;
      var previous = value === 'dark' ? 'light' : 'dark';
      if (!setSettings({ theme: value })) {
        var prevEl = document.getElementById('setting-theme-' + previous); if (prevEl) prevEl.checked = true;
        var msg = settingsSaveError();
        setInline('set-theme-status', 'error', msg);
        showToast(msg.indexOf('só de leitura') !== -1 ? 'Não foi possível guardar a definição (este separador está só de leitura).' : msg, 'error');
        return;
      }
      document.getElementById('body-theme').classList.toggle('dark', value === 'dark');
      setInline('set-theme-status', 'ok', value === 'dark' ? 'Tema escuro em uso.' : 'Tema claro em uso.');
      showToast('Tema guardado', 'check_circle');
    });
  });
}

/**
 * Localizador (Sprint 4, fase 5B). Lista e mapa mostram os mesmos pontos com o mesmo número.
 * Pedidos externos, só os de sempre: imagens do mapa (OpenStreetMap) ao abrir; moradas das farmácias ao Nominatim
 * só depois de "Mostrar pontos no mapa" ou "Usar a minha localização" (ficam em cache em dailymed_geo_*).
 * A localização do utilizador só é pedida por ação explícita, fica em memória e nunca é enviada nem guardada.
 */
function initRecyclingMap(params) {
  var mapEl = document.getElementById('recycling-map');
  var listEl = document.getElementById('map-points-list');
  if (!mapEl || !listEl) return;
  if (mapEl._leaflet_id) return;
  teardownRecyclingMap(); // um mapa anterior ainda ativo (ex.: o mesmo ecrã redesenhado)
  var state = recyclingMapState;
  state.active = true;
  state.mapEl = mapEl;
  state.abortController = new AbortController();
  var statusEl = document.getElementById('map-status');
  var ctaEl = document.getElementById('rc-map-cta');
  var radiusNav = document.getElementById('rc-radius');
  var countEl = document.getElementById('rc-list-count');
  var btnLoc = document.getElementById('btn-use-location');
  var btnRefresh = document.getElementById('btn-refresh-location');
  var btnShow = document.getElementById('btn-show-points');
  var wanted = recyclingSession.select != null ? recyclingSession.select : parseInt(params && params.ponto, 10);
  recyclingSession.select = null;
  var selected = RECYCLING_POINTS[wanted] ? wanted : -1;
  var radius = 'all';
  var userLatLng = null; // só em memória, enquanto este ecrã está aberto
  var map = null, markers = {}, userMarker = null, tileErrorShown = false;
  var STATUS_ICON = { info: 'info', ok: 'check_circle', warn: 'warning', error: 'error', busy: 'hourglass_top' };

  function setStatus(kind, text, code) {
    if (!statusEl) return;
    if (!text) { statusEl.hidden = true; statusEl.textContent = ''; statusEl.removeAttribute('data-state'); return; }
    statusEl.className = 'ds-message ' + (kind === 'ok' || kind === 'warn' || kind === 'error' ? 'ds-message--' + kind : 'ds-rc-status');
    statusEl.innerHTML = '<span class="material-icons" aria-hidden="true">' + STATUS_ICON[kind] + '</span><span>' + escapeHtml(text) + '</span>';
    statusEl.setAttribute('data-state', code || kind);
    statusEl.hidden = false;
  }
  function hasCoords(p) { return typeof p.lat === 'number' && typeof p.lng === 'number' && !Number.isNaN(p.lat) && !Number.isNaN(p.lng); }
  function geoKey(address) { return 'dailymed_geo_' + encodeURIComponent(address); }
  function getCachedCoords(address) {
    try {
      var data = JSON.parse(localStorage.getItem(geoKey(address)) || 'null');
      return data && typeof data.lat === 'number' && typeof data.lng === 'number' ? { lat: data.lat, lng: data.lng } : null;
    } catch (e) { return null; }
  }
  function setCachedCoords(address, coords) { try { backgroundWrite(geoKey(address), JSON.stringify(coords)); } catch (e) {} }
  function applyCache() { RECYCLING_POINTS.forEach(function (p) { if (p.address && !hasCoords(p)) { var c = getCachedCoords(p.address); if (c) { p.lat = c.lat; p.lng = c.lng; } } }); }
  function allLocated() { return RECYCLING_POINTS.every(function (p) { return !p.address || hasCoords(p); }); }

  /* ----- lista ----- */
  function ordered() {
    var idx = RECYCLING_POINTS.map(function (p, i) { return i; });
    var d = recyclingSession.dist;
    if (Object.keys(d).length) idx.sort(function (a, b) { var da = d[a], db = d[b]; if (da == null) return 1; if (db == null) return -1; return da - db; });
    if (radius !== 'all') idx = idx.filter(function (i) { return typeof d[i] === 'number' && d[i] <= radius; });
    return idx;
  }
  function renderList() {
    var idx = ordered();
    if (!idx.length) {
      listEl.innerHTML = '<li class="ds-empty" id="rc-no-points"><p class="ds-empty__title">Nenhuma farmácia da lista fica a menos de ' + radius + ' km de ti.</p>' +
        '<button type="button" class="ds-btn ds-btn--secondary" id="rc-show-all">Ver todas as farmácias</button></li>';
      document.getElementById('rc-show-all').addEventListener('click', function () { setRadius('all'); });
    } else {
      listEl.innerHTML = idx.map(function (i) { return recyclingPointItem(RECYCLING_POINTS[i], i, i === selected); }).join('');
    }
    if (countEl) countEl.textContent = idx.length + (idx.length === 1 ? ' ponto' : ' pontos');
    if (map) renderMarkers(idx);
  }
  function setRadius(r) {
    radius = r === 'all' ? 'all' : parseFloat(r);
    document.querySelectorAll('.map-radius').forEach(function (b) { b.setAttribute('aria-pressed', String(String(b.dataset.radius) === String(r))); });
    renderList();
  }
  listEl.addEventListener('click', function (e) {
    var btn = e.target.closest('.map-point-item');
    if (!btn) return;
    select(parseInt(btn.dataset.idx, 10), 'list');
  });
  document.querySelectorAll('.map-radius').forEach(function (b) { b.addEventListener('click', function () { setRadius(b.dataset.radius); }); });

  /* ----- seleção partilhada ----- */
  function select(i, from) {
    var p = RECYCLING_POINTS[i];
    if (!p) return;
    selected = i;
    listEl.querySelectorAll('.ds-rc-point').forEach(function (li) {
      var on = li.dataset.idx === String(i);
      li.classList.toggle('is-active', on);
      var b = li.querySelector('.map-point-item');
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      var badge = li.querySelector('.ds-rc-point__sel');
      if (on && !badge) b.querySelector('.ds-rc-point__text').insertAdjacentHTML('beforeend', '<span class="ds-badge ds-badge--brand ds-rc-point__sel">Selecionado</span>');
      if (!on && badge) badge.remove();
    });
    Object.keys(markers).forEach(function (k) { markers[k].setIcon(markerIcon(+k, +k === i)); });
    if (from === 'map') {
      var li = listEl.querySelector('.ds-rc-point[data-idx="' + i + '"]');
      if (li && li.scrollIntoView) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    if (map && markers[i]) {
      if (from !== 'map') map.setView([p.lat, p.lng], Math.max(map.getZoom(), 15));
      markers[i].openPopup();
      setStatus('info', 'Selecionado: ' + (i + 1) + '. ' + p.name + '.', 'selected');
    } else if (map) {
      setStatus('info', 'Selecionado: ' + (i + 1) + '. ' + p.name + '. Ainda não está no mapa: carrega em "Mostrar pontos no mapa".', 'selected');
    } else {
      setStatus('info', 'Selecionado: ' + (i + 1) + '. ' + p.name + '. O mapa não está disponível: usa a morada da lista.', 'selected');
    }
  }

  /* ----- mapa ----- */
  function markerIcon(i, active) {
    return L.divIcon({ className: 'ds-rc-marker' + (active ? ' is-active' : ''), html: '<span>' + (i + 1) + '</span>', iconSize: [44, 44], iconAnchor: [22, 22], popupAnchor: [0, -20] });
  }
  function renderMarkers(idx) {
    Object.keys(markers).forEach(function (k) { map.removeLayer(markers[k]); });
    markers = {};
    idx.forEach(function (i) {
      var p = RECYCLING_POINTS[i];
      if (!hasCoords(p)) return;
      var m = L.marker([p.lat, p.lng], { icon: markerIcon(i, i === selected), title: (i + 1) + '. ' + p.name, alt: (i + 1) + '. ' + p.name, keyboard: true, riseOnHover: true }).addTo(map);
      m.bindPopup('<strong>' + (i + 1) + '. ' + escapeHtml(p.name) + '</strong>' + (p.address ? '<br>' + escapeHtml(p.address) : '') + '<br><a href="#reciclagem-ponto?id=' + i + '">Ver detalhes</a>');
      m.on('click', function () { select(i, 'map'); });
      var el = m.getElement(); // teclado: Enter ou espaço num marcador com foco selecionam o ponto
      if (el) el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i, 'map'); } });
      markers[i] = m;
    });
    if (ctaEl) ctaEl.hidden = allLocated() || !RECYCLING_POINTS.length;
  }
  function fitTo(points) {
    var ll = points.filter(hasCoords).map(function (p) { return [p.lat, p.lng]; });
    if (userLatLng) ll.push(userLatLng);
    if (ll.length === 1) map.setView(ll[0], 15);
    else if (ll.length) map.fitBounds(ll, { padding: [36, 36], maxZoom: 15 });
  }

  function sleep(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
  function geocodeAddress(address) {
    var url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=0&q=' + encodeURIComponent(address);
    return fetch(url, { headers: { 'Accept-Language': 'pt-PT' }, signal: state.abortController.signal })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (data) {
        if (!Array.isArray(data) || !data.length) return null;
        var c = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        return Number.isNaN(c.lat) || Number.isNaN(c.lng) ? null : c;
      })
      .catch(function () { return null; });
  }
  var locating = null;
  /** Encontra no mapa os pontos que ainda não têm coordenadas (envia só as moradas das farmácias). */
  function locatePoints() {
    if (locating) return locating;
    locating = (async function () {
      var missing = RECYCLING_POINTS.filter(function (p) { return p.address && !hasCoords(p); });
      if (!missing.length) return { failed: 0 };
      setStatus('busy', 'A procurar as farmácias no mapa…', 'locating-points');
      if (btnShow) btnShow.disabled = true;
      var failed = 0;
      for (var k = 0; k < missing.length; k += 1) {
        if (!state.active) return { failed: failed, aborted: true };
        var p = missing[k];
        var coords = await geocodeAddress(p.address);
        if (!state.active) return { failed: failed, aborted: true };
        if (coords) { p.lat = coords.lat; p.lng = coords.lng; setCachedCoords(p.address, coords); } else failed += 1;
        if (k < missing.length - 1) await sleep(1000); // regra de utilização do Nominatim: no máximo 1 pedido por segundo
      }
      if (btnShow) btnShow.disabled = false;
      return { failed: failed, total: missing.length };
    })().then(function (r) { locating = null; return r; });
    return locating;
  }
  function reportLocate(r) {
    if (!r || r.aborted) return;
    if (r.total && r.failed === r.total) setStatus('error', 'Não foi possível encontrar as farmácias no mapa (sem ligação ou serviço indisponível). A lista continua disponível.', 'geocode-failed');
    else if (r.failed) setStatus('warn', r.failed + (r.failed === 1 ? ' farmácia não foi encontrada' : ' farmácias não foram encontradas') + ' no mapa. Continuam na lista.', 'geocode-partial');
    else if (r.total) setStatus('ok', 'Farmácias mostradas no mapa.', 'points-shown');
  }

  /* ----- localização do utilizador ----- */
  function requestLocation() {
    if (!('geolocation' in navigator) || !navigator.geolocation) {
      setStatus('warn', 'A localização não está disponível neste dispositivo ou browser. Podes usar a lista e o mapa na mesma.', 'unavailable');
      return;
    }
    setStatus('busy', 'A obter a tua localização…', 'locating');
    btnLoc.disabled = true; btnLoc.setAttribute('aria-busy', 'true');
    navigator.geolocation.getCurrentPosition(function (pos) {
      if (!state.active) return;
      userLatLng = [pos.coords.latitude, pos.coords.longitude];
      locatePoints().then(function (r) {
        if (!state.active) return;
        btnLoc.disabled = false; btnLoc.removeAttribute('aria-busy');
        var d = {};
        RECYCLING_POINTS.forEach(function (p, i) { if (hasCoords(p)) d[i] = haversineKm(userLatLng[0], userLatLng[1], p.lat, p.lng); });
        recyclingSession.dist = d;
        if (radiusNav) radiusNav.hidden = false;
        if (btnRefresh) btnRefresh.hidden = false;
        renderList();
        if (map) {
          if (userMarker) map.removeLayer(userMarker);
          userMarker = L.circleMarker(userLatLng, { radius: 9, color: '#ffffff', weight: 3, fillColor: '#6b55a8', fillOpacity: 1 }).addTo(map).bindPopup('A tua localização (aproximada)');
          fitTo(ordered().map(function (i) { return RECYCLING_POINTS[i]; })); // tu e as farmácias da lista
        }
        if (!Object.keys(d).length) setStatus('warn', 'Não foi possível calcular distâncias: as farmácias não foram encontradas no mapa. A lista continua disponível.', 'no-distances');
        else setStatus('ok', 'Lista ordenada pela distância até ti (em linha reta).' + (r && r.failed ? ' ' + r.failed + ' sem distância.' : ''), 'ok');
      });
    }, function (err) {
      if (!state.active) return;
      btnLoc.disabled = false; btnLoc.removeAttribute('aria-busy');
      var code = err && err.code;
      if (code === 1) setStatus('warn', 'Não deste permissão para usar a localização. Podes ver a lista e o mapa na mesma. Para mudar, altera a permissão nas definições do browser.', 'denied');
      else if (code === 3) setStatus('warn', 'A localização demorou demasiado a responder. Tenta outra vez ou usa a lista.', 'timeout');
      else setStatus('warn', 'Não foi possível saber a tua localização agora. A lista e o mapa continuam disponíveis.', 'unavailable');
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }
  if (btnLoc) btnLoc.addEventListener('click', requestLocation);
  if (btnRefresh) btnRefresh.addEventListener('click', requestLocation);
  if (btnShow) btnShow.addEventListener('click', function () {
    locatePoints().then(function (r) { if (!state.active) return; renderList(); fitTo(RECYCLING_POINTS); reportLocate(r); });
  });

  /* ----- arranque ----- */
  applyCache(); // só o que já está guardado neste dispositivo; nenhum pedido
  if (Object.keys(recyclingSession.dist).length && radiusNav) radiusNav.hidden = false; // distâncias já calculadas nesta sessão
  if (typeof L === 'undefined') {
    mapEl.setAttribute('data-state', 'unavailable');
    mapEl.innerHTML = '<div class="ds-rc-mapfail" id="rc-map-fail"><span class="material-icons" aria-hidden="true">map</span><p>O mapa não está disponível agora (sem ligação?). Usa a lista abaixo: tem os mesmos pontos.</p></div>';
    if (ctaEl) ctaEl.hidden = true;
    renderList();
    if (selected >= 0) select(selected, 'list');
    return;
  }
  map = L.map(mapEl, { scrollWheelZoom: false });
  state.map = map;
  map.setView([41.1579, -8.6291], 13); // Porto, onde ficam os pontos da lista
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' })
    .on('tileerror', function () {
      if (tileErrorShown || !state.active) return;
      tileErrorShown = true;
      mapEl.setAttribute('data-tiles', 'error');
      setStatus('warn', 'As imagens do mapa não carregaram (sem ligação ou serviço indisponível). A lista continua disponível.', 'tiles-failed');
    }).addTo(map);
  mapEl.setAttribute('data-state', 'ready');
  renderList();
  if (RECYCLING_POINTS.some(hasCoords)) fitTo(selected >= 0 && hasCoords(RECYCLING_POINTS[selected]) ? [RECYCLING_POINTS[selected]] : RECYCLING_POINTS);
  if (selected >= 0) select(selected, 'list');
}

function showAddMedicationModal() {
  var html = '<div id="modal-add-med" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">' +
    '<div class="bg-white rounded-2xl max-w-md w-full shadow-lg p-5">' +
    '<h3 class="font-bold text-lg text-black text-center mb-5">Como queres adicionar o medicamento?</h3>' +
    '<div class="space-y-3">' +
    '<button type="button" id="modal-add-manual" class="btn-primary w-full"><span class="material-icons">edit</span><span>Adicionar manualmente</span></button>' +
    '<button type="button" id="modal-add-pesquisar" class="btn-secondary w-full"><span class="material-icons">search</span><span>Pesquisar medicamento</span></button>' +
    '<button type="button" id="modal-add-cancelar" class="btn-ghost w-full">Cancelar</button>' +
    '</div></div></div>';
  document.body.insertAdjacentHTML('beforeend', html);
  setTimeout(function () {
    var primary = document.getElementById('modal-add-manual');
    if (primary) primary.focus();
  }, 0);
  function closeModal() { var el = document.getElementById('modal-add-med'); if (el) el.remove(); }
  document.getElementById('modal-add-manual').addEventListener('click', function () { closeModal(); navigate('medicacao-adicionar'); });
  document.getElementById('modal-add-pesquisar').addEventListener('click', function () { closeModal(); navigate('medicacao-pesquisar'); });
  document.getElementById('modal-add-cancelar').addEventListener('click', closeModal);
  document.getElementById('modal-add-med').addEventListener('click', function (e) { if (e.target.id === 'modal-add-med') closeModal(); });
}

function showInteractionsModal(detected, onClose) {
  // Mesmo cartão do ecrã de interações: texto escapado, cor interna, regras em revisão à parte.
  var groups = DailyMedCore.groupDetectedInteractions(detected);
  var render = function (i) { return DailyMedCore.renderInteractionItem(i, 'compact'); };
  var body = '';
  if (groups.described.length > 0) {
    body += '<ul class="space-y-2 mb-4" id="modal-interactions-detected">' + groups.described.map(render).join('') + '</ul>';
  }
  if (groups.inReview.length > 0) {
    body += '<h4 class="font-semibold mb-1">A confirmar com o farmacêutico</h4><p class="text-sm mb-2">' + escapeHtml(DailyMedCore.REVIEW_MATCH_TEXT) + '</p>' +
      '<ul class="space-y-2 mb-4" id="modal-interactions-review">' + groups.inReview.map(render).join('') + '</ul>';
  }
  var title = groups.described.length > 0 ? 'Interações detetadas' : 'Combinação a confirmar';
  var html = '<div id="modal-overlay" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"><div class="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-y-auto p-4"><h3 class="font-bold text-lg mb-2" id="modal-interactions-title">' + title + '</h3><p class="text-sm text-on-surface-variant mb-4">Consulte um profissional de saúde.</p>' + body + '<button type="button" id="modal-close-btn" class="btn-primary w-full">Entendi</button></div></div>';
  document.body.insertAdjacentHTML('beforeend', html);
  setTimeout(function () {
    var primary = document.getElementById('modal-close-btn');
    if (primary) primary.focus();
  }, 0);
  document.getElementById('modal-close-btn').addEventListener('click', function () { document.getElementById('modal-overlay').remove(); if (onClose) onClose(); });
  document.getElementById('modal-overlay').addEventListener('click', function (e) { if (e.target.id === 'modal-overlay') { document.getElementById('modal-overlay').remove(); if (onClose) onClose(); } });
}

function showMedicationDetailModal(m) {
  if (!m) return;
  var nameEsc = escapeHtml(m.name || '');
  var dosageEsc = escapeHtml(m.dosage || '-');
  var substanceEsc = escapeHtml(m.substance || '-');
  var manufacturerEsc = escapeHtml(m.manufacturer || '-');
  var validityEsc = escapeHtml(formatDateYMD(m.expiryDate) || '-');
  var categoryEsc = escapeHtml(m.category || '-');
  var stateStr = m.isActive ? 'Ativo' : 'Inativo';
  var posologyEsc = escapeHtml(m.posology || '-');
  var indicationEsc = escapeHtml(m.indication || '-');
  var notesEsc = escapeHtml(cleanNotesFromLegacy(m.notes) || '-');
  var safeModalImg = DailyMedImages.safeImageSrc(m.imageUri);
  var imgBlock = safeModalImg ? '<img src="' + escapeHtml(safeModalImg) + '" alt="" class="w-full max-h-40 object-contain rounded-xl bg-gray-100" />' : '';
  var body = '<div id="modal-med-detail" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">' +
    '<div class="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-hidden shadow-xl border border-gray-100">' +
    '<div class="modal-med-header text-on-primary px-4 py-3 flex items-center justify-between">' +
    '<h2 class="font-bold text-lg truncate pr-2">' + nameEsc + '</h2>' +
    '<button type="button" class="modal-med-close flex-shrink-0 w-10 h-10 rounded-full bg-white/20 flex items-center justify-center" aria-label="Fechar"><span class="material-icons text-lg">close</span></button>' +
    '</div>' +
    '<div class="p-4 overflow-y-auto max-h-[calc(90vh-8rem)]">' +
    imgBlock +
    '<dl class="grid grid-cols-1 gap-2 mt-4 text-sm">' +
    '<div class="flex justify-between py-2 border-b border-gray-100"><dt class="text-gray-500">Dosagem</dt><dd class="font-medium">' + dosageEsc + '</dd></div>' +
    '<div class="flex justify-between py-2 border-b border-gray-100"><dt class="text-gray-500">Substância ativa</dt><dd class="font-medium">' + substanceEsc + '</dd></div>' +
    '<div class="flex justify-between py-2 border-b border-gray-100"><dt class="text-gray-500">Fabricante</dt><dd class="font-medium">' + manufacturerEsc + '</dd></div>' +
    '<div class="flex justify-between py-2 border-b border-gray-100"><dt class="text-gray-500">Posologia</dt><dd class="text-right max-w-[60%]">' + posologyEsc + '</dd></div>' +
    '<div class="flex justify-between py-2 border-b border-gray-100"><dt class="text-gray-500">Indicação Terapêutica</dt><dd class="text-right max-w-[60%]">' + indicationEsc + '</dd></div>' +
    '<div class="flex justify-between py-2 border-b border-gray-100"><dt class="text-gray-500">Quantidade</dt><dd>' + (m.quantity ?? '-') + '</dd></div>' +
    '<div class="flex justify-between py-2 border-b border-gray-100"><dt class="text-gray-500">Data de validade</dt><dd>' + validityEsc + '</dd></div>' +
    '<div class="flex justify-between py-2 border-b border-gray-100"><dt class="text-gray-500">Categoria</dt><dd>' + categoryEsc + '</dd></div>' +
    '<div class="flex justify-between py-2 border-b border-gray-100"><dt class="text-gray-500">Estado</dt><dd>' + stateStr + '</dd></div>' +
    '<div class="flex justify-between py-2 border-b border-gray-100"><dt class="text-gray-500">Notas</dt><dd class="text-right max-w-[60%]">' + notesEsc + '</dd></div>' +
    '</dl>' +
    '<div class="flex flex-wrap gap-2 mt-4">' +
    '<a href="#medicacao-editar?id=' + m.id + '" class="modal-med-link btn-primary"><span class="material-icons text-base">edit</span>Editar</a>' +
    '<a href="#medicacao-folheto?id=' + m.id + '" class="modal-med-link btn-outline">Ver a minha ficha</a>' +
    '<a href="#medicacao-interacoes" class="modal-med-link btn-outline">Ver interações</a>' +
    '<a href="#medicacao-historico" class="modal-med-link btn-ghost">Ver histórico</a>' +
    '</div></div></div></div>';
  document.body.insertAdjacentHTML('beforeend', body);
  function closeModal() { var el = document.getElementById('modal-med-detail'); if (el) el.remove(); }
  var wrap = document.getElementById('modal-med-detail');
  setTimeout(function () {
    var primary = wrap ? wrap.querySelector('.modal-med-link.btn-primary') : null;
    if (primary) primary.focus();
  }, 0);
  wrap.querySelector('.modal-med-close').addEventListener('click', closeModal);
  wrap.addEventListener('click', function (e) { if (e.target === wrap) closeModal(); });
  wrap.querySelectorAll('.modal-med-link').forEach(function (link) {
    link.addEventListener('click', function (e) { e.preventDefault(); closeModal(); window.location.hash = this.getAttribute('href') || ''; });
  });
}

function setupFab() {
  var existing = document.getElementById('fab-root');
  if (existing) existing.remove();
  var html = '<div id="fab-root">' +
    '<div class="fab-backdrop hidden" id="fab-backdrop"></div>' +
    '<div class="fab-menu hidden" id="fab-menu">' +
    '<a href="#medicacao-adicionar" class="fab-action"><span class="material-icons text-primary">add_circle_outline</span><span>Adicionar medicamento</span></a>' +
    '<a href="#lembretes-novo" class="fab-action"><span class="material-icons text-secondary">alarm</span><span>Adicionar lembrete</span></a>' +
    '</div>' +
    '<button type="button" class="fab" id="fab-btn" aria-label="Ações rápidas"><span class="material-icons">add</span></button>' +
    '</div>';
  document.body.insertAdjacentHTML('beforeend', html);
  var btn = document.getElementById('fab-btn');
  var menu = document.getElementById('fab-menu');
  var backdrop = document.getElementById('fab-backdrop');
  function closeFab() {
    if (menu) menu.classList.add('hidden');
    if (backdrop) backdrop.classList.add('hidden');
  }
  function toggleFab() {
    if (!menu || !backdrop) return;
    var isOpen = !menu.classList.contains('hidden');
    if (isOpen) closeFab();
    else { menu.classList.remove('hidden'); backdrop.classList.remove('hidden'); }
  }
  if (btn) btn.addEventListener('click', toggleFab);
  if (backdrop) backdrop.addEventListener('click', closeFab);
  if (menu) {
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeFab);
    });
  }
}

function maybeShowOnboarding() {
  try {
    if (localStorage.getItem('dailymed_onboarding_done') === 'true') return;
  } catch (e) {}
  var step = 0;
  var steps = [
    { title: 'Bem-vindo à DailyMed', text: 'Vamos configurar a tua rotina em 3 passos simples.' },
    { title: 'Adicionar medicamento', text: 'Regista o teu primeiro medicamento para começar.' },
    { title: 'Criar lembrete', text: 'Define horários para não te esqueceres.' },
  ];
  function renderStep() {
    var s = steps[step];
    var html = '<div class="modal-overlay" id="onboarding-overlay">' +
      '<div class="modal-card">' +
      '<div class="modal-title">' + s.title + '</div>' +
      '<p class="modal-text mt-2">' + s.text + '</p>' +
      '<div class="modal-actions">' +
      '<button type="button" class="modal-btn modal-btn--ghost" id="onb-skip">Saltar</button>' +
      '<button type="button" class="modal-btn modal-btn--primary" id="onb-next">' + (step === steps.length - 1 ? 'Concluir' : 'Seguinte') + '</button>' +
      '</div>' +
      '</div></div>';
    document.body.insertAdjacentHTML('beforeend', html);
    document.getElementById('onb-skip').addEventListener('click', finish);
    document.getElementById('onb-next').addEventListener('click', function () {
      if (step < steps.length - 1) {
        closeOverlay();
        step += 1;
        renderStep();
      } else {
        finish();
      }
    });
    setTimeout(function () {
      var primary = document.getElementById('onb-next');
      if (primary) primary.focus();
    }, 0);
  }
  function closeOverlay() {
    var el = document.getElementById('onboarding-overlay');
    if (el) el.remove();
  }
  function finish() {
    try { DMStore.writeRaw('dailymed_onboarding_done', 'true'); } catch (e) {}
    closeOverlay();
  }
  renderStep();
}

function init() {
  DMStore.init();
  DMStore.onChange(function (kind, detail) {
    V2UI.onStoreEvent(kind, detail);
    if (kind === 'writer' && DMStore.canWrite()) checkMedicationAlerts(); // verificação que ficou à espera da escrita
    if (kind === 'writer' && detail === true) checkDueRemindersNow(); // só o separador escritor avisa (DMNotify)
  });
  loadInfomed().catch(function () {});
  seedMedicationsIfEmpty();
  var meds = V2UI.isV2() ? [] : getMedications(); // em v2 não se reescrevem medicamentos no arranque
  var changed = false;
  meds.forEach(function (m) {
    if (m.notes && typeof m.notes === 'string') {
      var cleaned = cleanNotesFromLegacy(m.notes);
      if (cleaned !== m.notes) { m.notes = cleaned; changed = true; }
    }
  });
  if (changed && DMStore.canWrite()) setMedications(meds);
  var s = getSettings();
  document.getElementById('body-theme').classList.toggle('dark', s.theme === 'dark');
  // Sem pedido automático da permissão de notificações ao abrir: só nas Definições, depois de um clique (Sprint 4, fase 5C).
  maybeShowOnboarding();
  window.addEventListener('hashchange', runRoute);
  document.body.addEventListener('click', function (e) {
    // Calendário: escolher dia ou mês não cria entradas no histórico (como um filtro).
    var calLink = e.target.closest('#calendar a.cal-day, #calendar a.cal-nav');
    if (calLink) { e.preventDefault(); if (calLink.id) restoreFocus = { id: calLink.id, caret: 0 }; if (typeof DMNav !== 'undefined') DMNav.replace(calLink.getAttribute('href')); else location.hash = calLink.getAttribute('href'); return; }
    // Filtros rápidos do Armário: mudam o filtro sem criar entradas no histórico (como o seletor).
    var replaceLink = e.target.closest('.ds-page a[data-replace]');
    if (replaceLink) { e.preventDefault(); if (replaceLink.dataset.focus || replaceLink.id) restoreFocus = { id: replaceLink.dataset.focus || replaceLink.id, caret: 0 }; if (typeof DMNav !== 'undefined') DMNav.replace(replaceLink.getAttribute('href')); else location.hash = replaceLink.getAttribute('href'); return; }
    var backBtn = e.target.closest('.back-btn');
    if (backBtn) { e.preventDefault(); if (typeof DMNav !== 'undefined') DMNav.back(backBtn.dataset.back || '#home'); else location.hash = backBtn.dataset.back || '#home'; return; }
    var act = e.target.closest('[data-action]');
    if (act && !act.disabled) { e.preventDefault(); V2UI.handleAction(act, e); return; }
    if (e.target.closest('#btn-adicionar-medicamento') || e.target.closest('#btn-adicionar-medicamento-fab')) {
      e.preventDefault();
      showAddMedicationModal();
    }
  });
  // Calendário: as setas mudam de dia (como numa grelha); Enter abre o dia. Início/Fim vão ao início/fim da semana.
  document.body.addEventListener('keydown', function (e) {
    var day = e.target && e.target.closest && e.target.closest('#cal-grid a.cal-day');
    if (!day) return;
    var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    var days = Array.prototype.slice.call(document.querySelectorAll('#cal-grid a.cal-day'));
    var i = days.indexOf(day), j = null;
    if (step) j = i + step;
    else if (e.key === 'Home') j = i - (i % 7);
    else if (e.key === 'End') j = i - (i % 7) + 6;
    if (j === null) return;
    e.preventDefault();
    if (j < 0 || j >= days.length) return;
    days.forEach(function (d) { d.setAttribute('tabindex', '-1'); });
    days[j].removeAttribute('tabindex'); days[j].focus();
  });
  document.body.addEventListener('submit', function (e) {
    var f = e.target;
    if (f && f.classList && (f.classList.contains('stock-form'))) { e.preventDefault(); V2UI.handleSubmit(f); }
  });
  document.body.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'cal-med') {
      var cp = parseHash().params; restoreFocus = { id: 'cal-med', caret: 0 };
      navigate('calendario', compactParams({ m: cp.m, d: cp.d, med: e.target.value }), { replace: true });
    }
    if (e.target && e.target.id === 'history-filter') { var hp = parseHash().params; restoreFocus = { id: 'history-filter', caret: 0 }; navigate('medicacao-historico', compactParams({ med: e.target.value, estado: hp.estado }), { replace: true }); }
  });
  scheduleReminderNotifications();
  startReminderSweep();
  checkDueRemindersNow();
  scheduleMedicationAlertChecks();
  checkMedicationAlerts();
  runRoute();
}

init();
