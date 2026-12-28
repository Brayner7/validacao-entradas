/* RASTAG Contacto: peças comuns ao cartão público, à edição e ao gerador grátis.
   - vcard(d, foto): o ficheiro de contacto que o telemóvel guarda (vCard 3.0, com foto se houver)
   - links(d): ligar, WhatsApp, email, site, mapa e redes, já com o endereço certo
   - desenharQR / pngQR: o QR no ecrã e o PNG para a gráfica (com margem branca) */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;'); }
  function tel(s) { return String(s || '').replace(/[^\d+]/g, ''); }
  function nomeCompleto(d) { return [d.nome, d.apelido].filter(function (x) { return x && String(x).trim(); }).join(' ').trim(); }

  // Linhas com mais de 75 caracteres dobram-se (regra do vCard): a linha seguinte começa com um espaço
  function dobrar(linha) {
    if (linha.length <= 75) return linha;
    var partes = [linha.slice(0, 75)];
    for (var i = 75; i < linha.length; i += 74) partes.push(' ' + linha.slice(i, i + 74));
    return partes.join('\r\n');
  }

  function site(s) {
    s = String(s || '').trim();
    if (!s) return '';
    return /^https?:\/\//i.test(s) ? s : 'https://' + s;
  }
  function rede(s, base) {
    s = String(s || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    if (/^(www\.)?[a-z0-9.-]+\.[a-z]{2,}\//i.test(s)) return 'https://' + s;
    return base + s.replace(/^@/, '');
  }

  function vcard(d, foto) {
    var l = ['BEGIN:VCARD', 'VERSION:3.0'];
    l.push('N:' + esc(d.apelido || '') + ';' + esc(d.nome || '') + ';;;');
    l.push('FN:' + esc(nomeCompleto(d) || d.empresa || 'Contacto'));
    if (d.empresa) l.push('ORG:' + esc(d.empresa));
    if (d.cargo) l.push('TITLE:' + esc(d.cargo));
    if (d.telemovel) l.push('TEL;TYPE=CELL:' + tel(d.telemovel));
    if (d.telefone) l.push('TEL;TYPE=WORK:' + tel(d.telefone));
    if (d.whatsapp && tel(d.whatsapp) !== tel(d.telemovel)) l.push('TEL;TYPE=CELL:' + tel(d.whatsapp));
    if (d.email) l.push('EMAIL;TYPE=INTERNET:' + d.email.trim());
    if (d.site) l.push('URL:' + site(d.site));
    if (d.cartao) l.push('URL;TYPE=RASTAG:' + d.cartao);
    if (d.morada) l.push('ADR;TYPE=WORK:;;' + esc(d.morada) + ';;;;');
    if (d.linkedin) l.push('X-SOCIALPROFILE;TYPE=linkedin:' + rede(d.linkedin, 'https://www.linkedin.com/in/'));
    if (d.instagram) l.push('X-SOCIALPROFILE;TYPE=instagram:' + rede(d.instagram, 'https://instagram.com/'));
    if (d.sobre) l.push('NOTE:' + esc(d.sobre));
    var m = String(foto || '').match(/^data:image\/(jpeg|png);base64,(.+)$/);
    if (m) l.push('PHOTO;ENCODING=b;TYPE=' + (m[1] === 'png' ? 'PNG' : 'JPEG') + ':' + m[2]);
    l.push('END:VCARD');
    return l.map(dobrar).join('\r\n');
  }

  function links(d) {
    var r = [];
    var w = tel(d.whatsapp || d.telemovel).replace(/^\+/, '');
    if (w && w.length === 9 && w.charAt(0) === '9') w = '244' + w; // número angolano sem indicativo
    if (d.telemovel) r.push({ tipo: 'ligar', texto: 'Ligar', valor: telFormatado(d.telemovel), href: 'tel:' + tel(d.telemovel) });
    if (d.whatsapp || d.telemovel) r.push({ tipo: 'whatsapp', texto: 'WhatsApp', valor: telFormatado(d.whatsapp || d.telemovel), href: 'https://wa.me/' + w });
    if (d.telefone) r.push({ tipo: 'ligar', texto: 'Escritório', valor: telFormatado(d.telefone), href: 'tel:' + tel(d.telefone) });
    if (d.email) r.push({ tipo: 'email', texto: 'Email', valor: d.email, href: 'mailto:' + d.email.trim() });
    if (d.site) r.push({ tipo: 'site', texto: 'Site', valor: site(d.site).replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''), href: site(d.site) });
    if (d.morada) r.push({ tipo: 'mapa', texto: 'Morada', valor: d.morada, href: 'https://maps.google.com/?q=' + encodeURIComponent(d.morada) });
    if (d.instagram) r.push({ tipo: 'instagram', texto: 'Instagram', valor: '@' + String(d.instagram).replace(/^.*instagram\.com\//i, '').replace(/^@/, '').replace(/\/$/, ''), href: rede(d.instagram, 'https://instagram.com/') });
    if (d.linkedin) r.push({ tipo: 'linkedin', texto: 'LinkedIn', valor: 'LinkedIn', href: rede(d.linkedin, 'https://www.linkedin.com/in/') });
    if (d.facebook) r.push({ tipo: 'facebook', texto: 'Facebook', valor: 'Facebook', href: rede(d.facebook, 'https://facebook.com/') });
    if (d.tiktok) r.push({ tipo: 'tiktok', texto: 'TikTok', valor: '@' + String(d.tiktok).replace(/^.*tiktok\.com\/@?/i, '').replace(/^@/, '').replace(/\/$/, ''), href: rede(d.tiktok, 'https://www.tiktok.com/@') });
    return r;
  }

  // Ícones simples (traço), da mesma família
  var ICONES = {
    ligar: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    whatsapp: '<path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    site: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    mapa: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    facebook: '<path d="M14 21v-8h3l.5-3.5H14V8c0-1 .4-1.6 1.7-1.6H18V3.3A22 22 0 0 0 15.3 3C12.8 3 11 4.5 11 7.3v2.2H8V13h3v8"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.6 2.4 4.4 5 4.6"/>',
    guardar: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  };
  function icone(tipo) {
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONES[tipo] || '') + '</svg>';
  }

  function desenharQR(alvo, texto, cor) {
    alvo.innerHTML = '';
    return new QRCode(alvo, { text: texto, width: 600, height: 600, colorDark: cor || '#120a3a', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
  }
  function pngQR(alvo) {
    var origem = alvo.querySelector('canvas');
    var margem = 60, lado = origem.width + margem * 2;
    var c = document.createElement('canvas'); c.width = lado; c.height = lado;
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, lado, lado); x.drawImage(origem, margem, margem);
    return c.toDataURL('image/png');
  }
  function descarregar(href, nome) {
    var a = document.createElement('a'); a.href = href; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  }
  function semAcentos(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '') || 'contacto'; }

  // Foto: corta ao centro em quadrado e reduz para 480 px (JPEG), para a página carregar depressa
  function prepararFoto(ficheiro) {
    return new Promise(function (ok, falha) {
      var r = new FileReader();
      r.onerror = falha;
      r.onload = function () {
        var img = new Image();
        img.onerror = function () { falha(new Error('Não foi possível ler a imagem.')); };
        img.onload = function () {
          var lado = Math.min(img.width, img.height), t = 480;
          var c = document.createElement('canvas'); c.width = t; c.height = t;
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, t, t);
          x.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, t, t);
          ok(c.toDataURL('image/jpeg', 0.82));
        };
        img.src = r.result;
      };
      r.readAsDataURL(ficheiro);
    });
  }

  function api(o) {
    var url = (window.RASTAG && RASTAG.api) || '';
    return fetch(url, { method: 'POST', body: JSON.stringify(o), redirect: 'follow' }).then(function (r) { return r.json(); });
  }


  /* ---------- Telefones com país e bandeira ----------
     Cada <input data-tel> passa a ter, à esquerda, o país (bandeira e indicativo). O input original fica escondido
     e guarda o número completo ("+244 923 000 000"), por isso o resto do código lê-o como antes.
     Se a pessoa escrever ou colar um número começado por + ou 00, o país muda sozinho. */
  var PAISES = [
    ['AO', 'Angola', '244'], ['PT', 'Portugal', '351'], ['BR', 'Brasil', '55'], ['MZ', 'Moçambique', '258'], ['CV', 'Cabo Verde', '238'],
    ['ST', 'São Tomé e Príncipe', '239'], ['GW', 'Guiné-Bissau', '245'], ['TL', 'Timor-Leste', '670'],
    ['ZA', 'África do Sul', '27'], ['DE', 'Alemanha', '49'], ['SA', 'Arábia Saudita', '966'], ['DZ', 'Argélia', '213'], ['AR', 'Argentina', '54'],
    ['AU', 'Austrália', '61'], ['AT', 'Áustria', '43'], ['BE', 'Bélgica', '32'], ['BW', 'Botswana', '267'], ['BI', 'Burundi', '257'],
    ['CM', 'Camarões', '237'], ['CA', 'Canadá', '1'], ['QA', 'Catar', '974'], ['TD', 'Chade', '235'], ['CN', 'China', '86'], ['CG', 'Congo', '242'],
    ['KR', 'Coreia do Sul', '82'], ['CI', 'Costa do Marfim', '225'], ['CU', 'Cuba', '53'], ['DK', 'Dinamarca', '45'], ['EG', 'Egipto', '20'],
    ['AE', 'Emirados Árabes Unidos', '971'], ['ES', 'Espanha', '34'], ['SZ', 'Eswatini', '268'], ['US', 'Estados Unidos', '1'], ['ET', 'Etiópia', '251'],
    ['FR', 'França', '33'], ['GA', 'Gabão', '241'], ['GH', 'Gana', '233'], ['GR', 'Grécia', '30'], ['GQ', 'Guiné Equatorial', '240'], ['IN', 'Índia', '91'],
    ['IE', 'Irlanda', '353'], ['IL', 'Israel', '972'], ['IT', 'Itália', '39'], ['JP', 'Japão', '81'], ['LS', 'Lesoto', '266'], ['LU', 'Luxemburgo', '352'],
    ['MG', 'Madagáscar', '261'], ['MW', 'Malawi', '265'], ['MA', 'Marrocos', '212'], ['MU', 'Maurícia', '230'], ['MX', 'México', '52'],
    ['NA', 'Namíbia', '264'], ['NG', 'Nigéria', '234'], ['NO', 'Noruega', '47'], ['NL', 'Países Baixos', '31'], ['PL', 'Polónia', '48'],
    ['KE', 'Quénia', '254'], ['GB', 'Reino Unido', '44'], ['CD', 'República Democrática do Congo', '243'], ['RW', 'Ruanda', '250'],
    ['RU', 'Rússia', '7'], ['SN', 'Senegal', '221'], ['SD', 'Sudão', '249'], ['SE', 'Suécia', '46'], ['CH', 'Suíça', '41'], ['TZ', 'Tanzânia', '255'],
    ['TN', 'Tunísia', '216'], ['TR', 'Turquia', '90'], ['UG', 'Uganda', '256'], ['VE', 'Venezuela', '58'], ['ZM', 'Zâmbia', '260'], ['ZW', 'Zimbabué', '263'],
  ];
  function bandeira(iso) { return String.fromCodePoint.apply(null, iso.split('').map(function (c) { return 127397 + c.charCodeAt(0); })); }
  // Indicativo de um número completo: o mais longo que bate certo (+1 fica nos Estados Unidos)
  function separarTel(valor) {
    var d = String(valor || '').trim().replace(/^00/, '+');
    if (d.charAt(0) !== '+') return null;
    var dig = d.replace(/\D/g, ''), melhor = null;
    PAISES.forEach(function (p) { if (dig.indexOf(p[2]) === 0 && (!melhor || p[2].length > melhor[2].length || (p[2] === melhor[2] && p[0] === 'US'))) melhor = p; });
    return melhor ? { pais: melhor, resto: dig.slice(melhor[2].length) } : null;
  }
  function agrupar(dig) { return String(dig || '').replace(/\D/g, '').replace(/(\d{3})(?=\d)/g, '$1 ').trim(); }
  function telFormatado(valor) {
    var x = separarTel(valor);
    return x ? '+' + x.pais[2] + ' ' + agrupar(x.resto) : String(valor || '').trim();
  }
  var cssTel = false;
  function campoTelefone(original) {
    if (original._tel) return original._tel;
    if (!cssTel) {
      cssTel = true;
      var st = document.createElement('style');
      st.textContent = '.rc-tel{display:flex;gap:6px;align-items:stretch}.rc-tel .rc-pais{position:relative;flex:none;display:flex;align-items:center;gap:6px;padding:0 10px;border:1px solid var(--linha,#e6e3f0);border-radius:11px;font-size:15px;white-space:nowrap;background:inherit}' +
        '.rc-tel .rc-pais b{font-size:19px;line-height:1}.rc-tel .rc-pais select{position:absolute;inset:0;opacity:0;width:100%;cursor:pointer;font-size:16px}.rc-tel input{flex:1;min-width:0}';
      document.head.appendChild(st);
    }
    var caixa = document.createElement('div'); caixa.className = 'rc-tel';
    var rot = document.createElement('label'); rot.className = 'rc-pais';
    var sel = document.createElement('select'); sel.setAttribute('aria-label', 'País');
    sel.innerHTML = PAISES.map(function (p, i) { return '<option value="' + i + '">' + bandeira(p[0]) + ' ' + p[1] + ' +' + p[2] + '</option>'; }).join('');
    var mostra = document.createElement('span');
    rot.appendChild(mostra); rot.appendChild(sel);
    var num = document.createElement('input');
    num.type = 'tel'; num.inputMode = 'tel'; num.autocomplete = original.getAttribute('autocomplete') || 'tel-national';
    num.placeholder = '9XX XXX XXX'; num.maxLength = 20;
    original.type = 'hidden';
    original.parentNode.insertBefore(caixa, original);
    caixa.appendChild(rot); caixa.appendChild(num); caixa.appendChild(original);
    function desenharPais() { var p = PAISES[+sel.value]; mostra.innerHTML = '<b>' + bandeira(p[0]) + '</b>+' + p[2]; }
    function guardar() {
      var p = PAISES[+sel.value], dig = num.value.replace(/\D/g, '');
      original.value = dig ? '+' + p[2] + ' ' + agrupar(dig) : '';
      original.dispatchEvent(new Event('input', { bubbles: true }));
    }
    function carregar() {
      var v = original.value, x = separarTel(v);
      if (x) { sel.value = String(PAISES.indexOf(x.pais)); num.value = agrupar(x.resto); }
      else { sel.value = sel.value || '0'; num.value = agrupar(v); }
      desenharPais();
    }
    sel.onchange = function () { desenharPais(); guardar(); num.focus(); };
    num.addEventListener('input', function () {
      var x = separarTel(num.value);
      if (x) { sel.value = String(PAISES.indexOf(x.pais)); desenharPais(); num.value = agrupar(x.resto); }
      guardar();
    });
    num.addEventListener('blur', function () { num.value = agrupar(num.value); });
    sel.value = '0'; carregar();
    original._tel = { carregar: carregar, input: num };
    return original._tel;
  }
  function telefones(raiz) {
    Array.prototype.forEach.call((raiz || document).querySelectorAll('input[data-tel]'), campoTelefone);
  }
  // Depois de pôr um valor no input original por código, chamar isto para o país e o número aparecerem
  function telCarregar(original) { if (original && original._tel) original._tel.carregar(); }

  // Cor do botão no tema escuro: uma cor muito escura não se vê no fundo escuro; usa-se o violeta RASTAG
  function corVisivel(cor, escuro) {
    var m = String(cor || '').match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    if (!m || !escuro) return cor;
    var l = (0.2126 * parseInt(m[1], 16) + 0.7152 * parseInt(m[2], 16) + 0.0722 * parseInt(m[3], 16)) / 255;
    return l < 0.16 ? '#7c5cff' : cor;
  }
  window.RC = { vcard: vcard, links: links, icone: icone, nomeCompleto: nomeCompleto, desenharQR: desenharQR, pngQR: pngQR,
    descarregar: descarregar, semAcentos: semAcentos, prepararFoto: prepararFoto, api: api, site: site,
    telefones: telefones, telCarregar: telCarregar, telFormatado: telFormatado, corVisivel: corVisivel,
    endereco: function (codigo) { return location.origin + '/cartao/?c=' + codigo; } };
})();
