/* Recursos de acessibilidade e interação do site (português, inglês e espanhol) */
(function () {
  'use strict';
  var root = document.documentElement;
  var aviso = document.getElementById('aviso');
  var reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Textos em cada idioma ---------- */
  var IDIOMA = (root.lang || 'pt').slice(0, 2).toLowerCase();
  var TEXTOS = {
    pt: {
      abrirMenu: 'Abrir menu', fecharMenu: 'Fechar menu',
      ativado: ' ativado', desativado: ' desativado',
      contraste: 'Alto contraste', links: 'Destaque de links', espaco: 'Espaçamento ampliado', escuro: 'Modo escuro',
      copiado: 'Endereço de e-mail copiado', copiadoCurto: 'Copiado!', copiaFalhou: 'Não foi possível copiar. Use uma das outras opções.',
      tamanho: 'Tamanho do texto: ', decimal: ',',
      restaurado: 'Configurações restauradas',
      librasAberto: 'Tradutor de Libras aberto. Selecione um texto para traduzir.',
      librasCarregando: 'O tradutor de Libras ainda está carregando. Tente de novo em alguns segundos.',
      semVoz: 'Seu navegador não oferece leitura em voz alta. Experimente o Chrome, o Edge ou o leitor de tela do seu sistema.',
      pausar: 'Pausar', continuar: 'Continuar',
      ouvir: ' Ouvir esta seção', parar: ' Parar leitura',
      rotuloOuvir: 'Ouvir esta seção: ', rotuloParar: 'Parar leitura da seção ',
      concluida: 'Leitura concluída', iniciando: 'Iniciando a leitura em voz alta',
      interrompida: 'Leitura interrompida', retomada: 'Leitura retomada', pausada: 'Leitura pausada',
      mostrando: function (n) { return 'Mostrando ' + n + (n === 1 ? ' trabalho' : ' trabalhos'); }
    },
    en: {
      abrirMenu: 'Open menu', fecharMenu: 'Close menu',
      ativado: ' on', desativado: ' off',
      contraste: 'High contrast', links: 'Link highlighting', espaco: 'Extra spacing', escuro: 'Dark mode',
      copiado: 'Email address copied', copiadoCurto: 'Copied!', copiaFalhou: 'Could not copy. Please use one of the other options.',
      tamanho: 'Text size: ', decimal: '.',
      restaurado: 'Settings restored',
      librasAberto: '', librasCarregando: '',
      semVoz: 'Your browser does not support reading aloud. Try Chrome, Edge or your system screen reader.',
      pausar: 'Pause', continuar: 'Resume',
      ouvir: ' Listen to this section', parar: ' Stop reading',
      rotuloOuvir: 'Listen to this section: ', rotuloParar: 'Stop reading the section ',
      concluida: 'Reading finished', iniciando: 'Starting to read aloud',
      interrompida: 'Reading stopped', retomada: 'Reading resumed', pausada: 'Reading paused',
      mostrando: function (n) { return 'Showing ' + n + (n === 1 ? ' item' : ' items'); }
    },
    es: {
      abrirMenu: 'Abrir menú', fecharMenu: 'Cerrar menú',
      ativado: ' activado', desativado: ' desactivado',
      contraste: 'Alto contraste', links: 'Resaltado de enlaces', espaco: 'Espaciado ampliado', escuro: 'Modo oscuro',
      copiado: 'Dirección de correo copiada', copiadoCurto: '¡Copiado!', copiaFalhou: 'No se pudo copiar. Use una de las otras opciones.',
      tamanho: 'Tamaño del texto: ', decimal: ',',
      restaurado: 'Configuración restablecida',
      librasAberto: '', librasCarregando: '',
      semVoz: 'Su navegador no ofrece lectura en voz alta. Pruebe Chrome, Edge o el lector de pantalla de su sistema.',
      pausar: 'Pausar', continuar: 'Continuar',
      ouvir: ' Escuchar esta sección', parar: ' Detener lectura',
      rotuloOuvir: 'Escuchar esta sección: ', rotuloParar: 'Detener la lectura de la sección ',
      concluida: 'Lectura finalizada', iniciando: 'Iniciando la lectura en voz alta',
      interrompida: 'Lectura detenida', retomada: 'Lectura reanudada', pausada: 'Lectura en pausa',
      mostrando: function (n) { return 'Mostrando ' + n + (n === 1 ? ' trabajo' : ' trabajos'); }
    }
  };
  var T = TEXTOS[IDIOMA] || TEXTOS.pt;

  function avisar(msg) {
    if (!aviso || !msg) return;
    aviso.textContent = '';
    setTimeout(function () { aviso.textContent = msg; }, 50);
  }
  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function $(id) { return document.getElementById(id); }

  /* ---------- Painel de acessibilidade ---------- */
  var btnPainel = $('btn-painel'), painel = $('painel-acess');
  function abrirPainel(abrir) {
    painel.hidden = !abrir;
    btnPainel.setAttribute('aria-expanded', String(abrir));
    if (abrir) { var b = painel.querySelector('button'); if (b) b.focus(); }
  }
  btnPainel.addEventListener('click', function () { abrirPainel(painel.hidden); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !painel.hidden && painel.contains(document.activeElement)) {
      abrirPainel(false); btnPainel.focus();
    }
  });

  /* ---------- Menu no celular ---------- */
  var menuBtn = $('menuBtn'), menu = $('menu');
  function abrirMenu(abrir) {
    menu.classList.toggle('aberto', abrir);
    menuBtn.setAttribute('aria-expanded', String(abrir));
    menuBtn.setAttribute('aria-label', abrir ? T.fecharMenu : T.abrirMenu);
  }
  menuBtn.addEventListener('click', function () { abrirMenu(!menu.classList.contains('aberto')); });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { abrirMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) { abrirMenu(false); menuBtn.focus(); }
  });
  $('ir-menu').addEventListener('click', function (e) {
    e.preventDefault();
    if (getComputedStyle(menuBtn).display !== 'none') abrirMenu(true);
    var a = menu.querySelector('a'); if (a) a.focus();
  });

  /* ---------- Alternâncias (contraste, links, espaçamento) ---------- */
  function alternancia(idBotao, classe, chave, nome) {
    var b = $(idBotao);
    b.setAttribute('aria-pressed', String(root.classList.contains(classe)));
    b.addEventListener('click', function () {
      var ativo = !root.classList.contains(classe);
      root.classList.toggle(classe, ativo);
      b.setAttribute('aria-pressed', String(ativo));
      gravar(chave, ativo ? '1' : '0');
      avisar(nome + (ativo ? T.ativado : T.desativado));
    });
  }
  alternancia('btn-contraste', 'alto-contraste', 'rt-contraste', T.contraste);
  alternancia('btn-links', 'destacar-links', 'rt-links', T.links);
  alternancia('btn-espacamento', 'espacamento', 'rt-espacamento', T.espaco);
  if ($('btn-tema')) alternancia('btn-tema', 'modo-escuro', 'rt-escuro', T.escuro);

  /* ---------- Tamanho do texto ---------- */
  var niveis = [100, 112.5, 125, 150, 175, 200];
  function nivel() { var i = niveis.indexOf(parseFloat(ler('rt-fonte'))); return i < 0 ? 0 : i; }
  function fonte(i) {
    i = Math.max(0, Math.min(niveis.length - 1, i));
    root.style.fontSize = niveis[i] === 100 ? '' : niveis[i] + '%';
    gravar('rt-fonte', String(niveis[i]));
    avisar(T.tamanho + String(niveis[i]).replace('.', T.decimal) + '%');
  }
  $('btn-fonte-mais').addEventListener('click', function () { fonte(nivel() + 1); });
  $('btn-fonte-menos').addEventListener('click', function () { fonte(nivel() - 1); });
  $('btn-fonte-padrao').addEventListener('click', function () { fonte(0); });

  /* ---------- Restaurar ---------- */
  $('btn-restaurar').addEventListener('click', function () {
    ['alto-contraste', 'destacar-links', 'espacamento', 'modo-escuro'].forEach(function (c) { root.classList.remove(c); });
    ['btn-contraste', 'btn-links', 'btn-espacamento', 'btn-tema'].forEach(function (id) { if ($(id)) $(id).setAttribute('aria-pressed', 'false'); });
    ['rt-contraste', 'rt-links', 'rt-espacamento', 'rt-fonte', 'rt-escuro'].forEach(function (k) { gravar(k, '0'); });
    root.style.fontSize = '';
    pararLeitura();
    avisar(T.restaurado);
  });

  /* ---------- Libras (VLibras, só na versão em português) ---------- */
  var btnLibras = $('btn-libras');
  if (btnLibras) btnLibras.addEventListener('click', function () {
    var b = document.querySelector('[vw-access-button]');
    if (b) { b.click(); avisar(T.librasAberto); }
    else { avisar(T.librasCarregando); }
  });

  /* ---------- Leitura em voz alta (Web Speech API) ---------- */
  var sintese = window.speechSynthesis;
  var btnTudo = $('btn-ouvir-tudo'), btnPausar = $('btn-pausar'), btnParar = $('btn-parar');
  var selVel = $('velocidade');
  var fila = [], pos = 0, emLeitura = false, pausado = false, botaoAtivo = null, blocoAtual = null;

  if (!sintese || typeof SpeechSynthesisUtterance === 'undefined') {
    // Navegador sem suporte: esconde os botões e explica.
    document.querySelectorAll('.btn-ouvir').forEach(function (b) { b.hidden = true; });
    btnTudo.disabled = true;
    var p = document.createElement('p');
    p.className = 'painel-ajuda'; p.textContent = T.semVoz;
    btnTudo.insertAdjacentElement('afterend', p);
  }

  /* Idioma de cada trecho: títulos de trabalhos em português são lidos com voz portuguesa. */
  function idiomaDe(el) {
    var c = el.closest('[lang]');
    return (c && c.getAttribute('lang')) || root.lang || 'pt-BR';
  }
  var PREFERIDAS = { pt: 'pt-BR', en: 'en-US', es: 'es-ES' };
  function vozPara(lang) {
    var base = lang.slice(0, 2).toLowerCase(), pref = (PREFERIDAS[base] || lang).toLowerCase();
    var vozes = sintese.getVoices();
    return vozes.filter(function (v) { return v.lang.replace('_', '-').toLowerCase() === pref; })[0] ||
           vozes.filter(function (v) { return v.lang.toLowerCase().indexOf(base) === 0; })[0] || null;
  }

  var SELETOR = 'h1,h2,h3,h4,p,li,dt,dd,summary,caption,th,td';
  function blocosLegiveis(alvo) {
    return Array.prototype.filter.call(alvo.querySelectorAll(SELETOR), function (el) {
      if (el.closest('.btn-ouvir,.filtros,[aria-hidden="true"],.sr-only,[vw]')) return false;
      var pai = el.parentElement && el.parentElement.closest(SELETOR);
      if (pai && alvo.contains(pai)) return false;            // evita ler o mesmo texto duas vezes
      if (!el.offsetParent && el.tagName !== 'SUMMARY') return false; // invisível (filtro, sanfona fechada)
      return el.innerText.trim().length > 0;
    });
  }

  function marcar(el) {
    if (blocoAtual) blocoAtual.classList.remove('lendo-agora');
    blocoAtual = el;
    if (el) {
      el.classList.add('lendo-agora');
      el.scrollIntoView({ block: 'center', behavior: reduzirMovimento ? 'auto' : 'smooth' });
    }
  }

  function atualizarBotoes() {
    btnPausar.disabled = !emLeitura;
    btnParar.disabled = !emLeitura;
    btnPausar.textContent = pausado ? T.continuar : T.pausar;
    document.querySelectorAll('.btn-ouvir').forEach(function (b) {
      var ativo = emLeitura && b === botaoAtivo;
      b.classList.toggle('lendo', ativo);
      b.lastChild.textContent = ativo ? T.parar : T.ouvir;
      var secao = b.getAttribute('data-secao') || '';
      b.setAttribute('aria-label', (ativo ? T.rotuloParar : T.rotuloOuvir) + secao);
    });
  }

  function falarProximo() {
    if (pos >= fila.length) { pararLeitura(); avisar(T.concluida); return; }
    var el = fila[pos];
    var u = new SpeechSynthesisUtterance(el.innerText.replace(/\s+/g, ' ').trim());
    u.lang = idiomaDe(el);
    var v = vozPara(u.lang); if (v) u.voice = v;
    u.rate = parseFloat(selVel.value) || 1;
    u.onend = function () { if (emLeitura) { pos++; falarProximo(); } };
    u.onerror = function (e) { if (e.error !== 'interrupted' && e.error !== 'canceled' && emLeitura) { pos++; falarProximo(); } };
    marcar(el);
    sintese.speak(u);
  }

  function iniciarLeitura(alvo, botao) {
    pararLeitura();
    fila = blocosLegiveis(alvo);
    if (!fila.length) return;
    pos = 0; emLeitura = true; pausado = false; botaoAtivo = botao || null;
    atualizarBotoes();
    avisar(T.iniciando);
    falarProximo();
  }

  function pararLeitura() {
    emLeitura = false; pausado = false;
    if (sintese) sintese.cancel();
    marcar(null);
    botaoAtivo = null;
    atualizarBotoes();
  }

  if (sintese) {
    sintese.getVoices();
    if ('onvoiceschanged' in sintese) sintese.onvoiceschanged = function () {};
    btnTudo.addEventListener('click', function () { iniciarLeitura($('conteudo'), null); });
    btnParar.addEventListener('click', function () { pararLeitura(); avisar(T.interrompida); });
    btnPausar.addEventListener('click', function () {
      if (!emLeitura) return;
      if (pausado) { sintese.resume(); pausado = false; avisar(T.retomada); }
      else { sintese.pause(); pausado = true; avisar(T.pausada); }
      atualizarBotoes();
    });
    document.querySelectorAll('.btn-ouvir').forEach(function (b) {
      b.appendChild(document.createTextNode(''));  // nó de texto final, usado no rótulo
      b.childNodes.forEach(function (n) { if (n.nodeType === 3 && n.textContent.trim()) n.textContent = ''; });
      b.lastChild.textContent = T.ouvir;
      var alvo = $(b.getAttribute('data-ler')), h = alvo && alvo.querySelector('h2');
      b.setAttribute('data-secao', h ? h.textContent.trim() : '');
      b.setAttribute('aria-label', T.rotuloOuvir + b.getAttribute('data-secao'));
      b.addEventListener('click', function () {
        if (emLeitura && botaoAtivo === b) { pararLeitura(); avisar(T.interrompida); return; }
        iniciarLeitura($(b.getAttribute('data-ler')), b);
      });
    });
    window.addEventListener('beforeunload', function () { sintese.cancel(); });
  }

  /* ---------- Copiar o endereço de e-mail (Contato) ---------- */
  function copiarTexto(txt, ok, falha) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(txt).then(ok, function () { copiarAntigo(txt) ? ok() : falha(); });
    } else { copiarAntigo(txt) ? ok() : falha(); }
  }
  function copiarAntigo(txt) {
    var t = document.createElement('textarea');
    t.value = txt; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    var r = false; try { r = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(t); return r;
  }
  document.querySelectorAll('.copiar-email').forEach(function (b) {
    var original = b.textContent;
    b.addEventListener('click', function () {
      copiarTexto(b.getAttribute('data-email'), function () {
        b.textContent = T.copiadoCurto; avisar(T.copiado);
        setTimeout(function () { b.textContent = original; }, 2500);
      }, function () { avisar(T.copiaFalhou); });
    });
  });

  /* ---------- Filtros da produção acadêmica ---------- */
  var filtros = document.querySelectorAll('.filtro');
  filtros.forEach(function (f) {
    f.addEventListener('click', function () {
      var valor = f.getAttribute('data-filtro'), total = 0;
      filtros.forEach(function (o) { o.setAttribute('aria-pressed', String(o === f)); });
      document.querySelectorAll('.grupo-producao').forEach(function (g) {
        var mostrar = valor === 'todos' || g.getAttribute('data-grupo') === valor;
        g.hidden = !mostrar;
        if (mostrar) total += g.querySelectorAll('li').length;
      });
      $('aviso-filtro').textContent = T.mostrando(total);
    });
  });
})();
