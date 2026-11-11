// Aplica o tema escuro antes de a app desenhar o ecrã (evita o "flash" claro).
// Antes estava num <script> inline no index.html; passou para ficheiro para a CSP poder proibir scripts inline.
// Só lê as definições; não escreve nada.
(function () {
  try {
    var s = localStorage.getItem('dailymed_settings');
    if (s) { var j = JSON.parse(s); document.body.classList.toggle('dark', j.theme === 'dark'); }
  } catch (e) {}
})();
