/* RASTAG: peças comuns à porta, ao painel e à área RASTAG.
   1. Identificador do aparelho, enviado em todos os pedidos (o bloqueio por PINs errados é por aparelho).
   2. Indicador de processamento: o botão carregado mostra que está a trabalhar e aparece uma barra no topo,
      sem ser preciso tratar disso em cada botão. Pedidos de fundo (actualizações automáticas) não mostram nada.
   3. Textos de espera quando o aparelho está bloqueado. */
(function () {
  var DISP = '';
  try {
    DISP = localStorage.getItem('rastag_disp') || '';
    if (!DISP) {
      DISP = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      localStorage.setItem('rastag_disp', DISP);
    }
  } catch (e) { DISP = 'sem-id'; }

  // Os PINs já não ficam guardados no telemóvel: duram só enquanto a app está aberta (sessionStorage).
  // Para não ter de escrever, o gestor de palavras-passe do telemóvel sugere o PIN no campo.
  // Limpa os PINs que versões anteriores deixaram guardados.
  try {
    Object.keys(localStorage).forEach(function (k) {
      if (/(^|:)(painel_pin|qr_pin)$/.test(k) || k === 'rastag_conta_pin' || k === 'rastag_uso') localStorage.removeItem(k);
    });
  } catch (e) {}

  // Barra no topo
  var css = document.createElement('style');
  css.textContent =
    '#rastagOcupado{position:fixed;left:0;right:0;top:0;height:3px;z-index:99999;pointer-events:none;opacity:0;transition:opacity .15s;overflow:hidden}' +
    '#rastagOcupado.on{opacity:1}' +
    '#rastagOcupado i{position:absolute;top:0;bottom:0;width:40%;background:linear-gradient(90deg,transparent,#a78bfa,#7c3aed,transparent);animation:rastagBarra 1s ease-in-out infinite}' +
    '@keyframes rastagBarra{from{left:-40%}to{left:100%}}' +
    'button.a-processar{opacity:.85;pointer-events:none}' +
    'button.a-processar::before{content:"";width:13px;height:13px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;display:inline-block;margin-right:8px;vertical-align:-2px;animation:rastagGira .7s linear infinite}' +
    '@keyframes rastagGira{to{transform:rotate(360deg)}}';
  // Sem zoom: a app comporta-se como uma app, não como um site. Os campos têm pelo menos 16 px,
  // para o iPhone não ampliar sozinho quando se toca num campo; o duplo toque e o gesto de pinça ficam desligados.
  css.textContent += 'html,body{touch-action:manipulation;-webkit-text-size-adjust:100%;text-size-adjust:100%}' +
    '@media (max-width:900px){input:not(.pin),textarea,select{font-size:16px!important}}';
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.head.appendChild(css);
  var barra = null;
  function mostrarBarra(on) {
    if (!barra) {
      if (!document.body) return;
      barra = document.createElement('div'); barra.id = 'rastagOcupado'; barra.innerHTML = '<i></i>';
      document.body.appendChild(barra);
    }
    barra.classList.toggle('on', on);
  }

  // O último botão carregado: se um pedido sair logo a seguir, foi ele que o pediu
  var ultimo = null, quando = 0, toque = 0, pendentes = 0;
  function marcar(e) {
    toque = Date.now();
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (b) { ultimo = b; quando = toque; }
  }
  document.addEventListener('click', marcar, true);
  document.addEventListener('change', function () { toque = Date.now(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter') toque = Date.now(); }, true);

  var fetchOriginal = window.fetch;
  window.fetch = function (url, op) {
    var deUtilizador = false, botao = null;
    if (op && op.method === 'POST' && typeof op.body === 'string' && op.body.charAt(0) === '{') {
      try { var j = JSON.parse(op.body); if (!j.disp) { j.disp = DISP; op = Object.assign({}, op, { body: JSON.stringify(j) }); } } catch (e) {}
      deUtilizador = Date.now() - toque < 600;
      if (ultimo && Date.now() - quando < 400 && !ultimo.classList.contains('a-carregar')) botao = ultimo;
    }
    if (deUtilizador) { pendentes++; mostrarBarra(true); }
    if (botao) botao.classList.add('a-processar');
    var fim = function () {
      if (deUtilizador) { pendentes = Math.max(0, pendentes - 1); if (!pendentes) mostrarBarra(false); }
      if (botao) botao.classList.remove('a-processar');
    };
    return fetchOriginal.call(window, url, op).then(function (r) { fim(); return r; }, function (e) { fim(); throw e; });
  };

  function espera(s) {
    s = +s || 0;
    if (s <= 60) return '1 minuto';
    if (s < 3600) return Math.ceil(s / 60) + ' minutos';
    return '1 hora';
  }

  window.RASTAG_UI = {
    disp: DISP,
    ocupado: function (on) { pendentes += on ? 1 : -1; if (pendentes < 0) pendentes = 0; mostrarBarra(pendentes > 0); },
    bloqueio: function (r) {
      return r && r.bloqueado ? 'Muitas tentativas erradas. Espere ' + espera(r.bloqueado) + ' e tente de novo.' : '';
    },
    pinValido: function (p) { return /^[\x21-\x7E]{6}$/.test(String(p || '')); },
    // Data e hora: o calendário dá 2027-01-22 e o relógio 19:00; guardamos "Sexta-feira, 22 de Janeiro de 2027" e "19h00"
    dataTexto: function (iso) {
      var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return '';
      var d = new Date(+m[1], +m[2] - 1, +m[3]);
      var dias = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
      var meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
      return dias[d.getDay()] + ', ' + d.getDate() + ' de ' + meses[d.getMonth()] + ' de ' + d.getFullYear();
    },
    dataIso: function (txt) {
      txt = String(txt || '');
      var meses = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
      var n = txt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      var m = n.match(/(\d{1,2})\s+de\s+([a-z]+)\s+de\s+(\d{4})/);
      var dd, mm, aa;
      if (m && meses.indexOf(m[2]) !== -1) { dd = +m[1]; mm = meses.indexOf(m[2]) + 1; aa = +m[3]; }
      else if ((m = n.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/))) { dd = +m[1]; mm = +m[2]; aa = +m[3]; }
      else if ((m = n.match(/(\d{4})-(\d{2})-(\d{2})/))) { return m[0]; }
      else return '';
      return aa + '-' + ('0' + mm).slice(-2) + '-' + ('0' + dd).slice(-2);
    },
    horaTexto: function (v) { var m = String(v || '').match(/^(\d{1,2}):(\d{2})/); return m ? ('0' + m[1]).slice(-2) + 'h' + m[2] : ''; },
    horaIso: function (txt) { var m = String(txt || '').match(/(\d{1,2})\s*[:hH]\s*(\d{2})?/); return m ? ('0' + m[1]).slice(-2) + ':' + (m[2] || '00') : ''; }
  };
})();
