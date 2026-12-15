/* Recursos de acessibilidade e interação do site */
(function () {
  'use strict';
  var root = document.documentElement;
  var aviso = document.getElementById('aviso');
  var reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function avisar(msg) {
    if (!aviso) return;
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
    menuBtn.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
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
      avisar(nome + (ativo ? ' ativado' : ' desativado'));
    });
  }
  alternancia('btn-contraste', 'alto-contraste', 'rt-contraste', 'Alto contraste');
  alternancia('btn-links', 'destacar-links', 'rt-links', 'Destaque de links');
  alternancia('btn-espacamento', 'espacamento', 'rt-espacamento', 'Espaçamento ampliado');

  /* ---------- Tamanho do texto ---------- */
  var niveis = [100, 112.5, 125, 150, 175, 200];
  function nivel() { var i = niveis.indexOf(parseFloat(ler('rt-fonte'))); return i < 0 ? 0 : i; }
  function fonte(i) {
    i = Math.max(0, Math.min(niveis.length - 1, i));
    root.style.fontSize = niveis[i] === 100 ? '' : niveis[i] + '%';
    gravar('rt-fonte', String(niveis[i]));
    avisar('Tamanho do texto: ' + String(niveis[i]).replace('.', ',') + '%');
  }
  $('btn-fonte-mais').addEventListener('click', function () { fonte(nivel() + 1); });
  $('btn-fonte-menos').addEventListener('click', function () { fonte(nivel() - 1); });
  $('btn-fonte-padrao').addEventListener('click', function () { fonte(0); });

  /* ---------- Restaurar ---------- */
  $('btn-restaurar').addEventListener('click', function () {
    ['alto-contraste', 'destacar-links', 'espacamento'].forEach(function (c) { root.classList.remove(c); });
    ['btn-contraste', 'btn-links', 'btn-espacamento'].forEach(function (id) { $(id).setAttribute('aria-pressed', 'false'); });
    ['rt-contraste', 'rt-links', 'rt-espacamento', 'rt-fonte'].forEach(function (k) { gravar(k, '0'); });
    root.style.fontSize = '';
    pararLeitura();
    avisar('Configurações restauradas');
  });

  /* ---------- Libras (VLibras) ---------- */
  $('btn-libras').addEventListener('click', function () {
    var b = document.querySelector('[vw-access-button]');
    if (b) { b.click(); avisar('Tradutor de Libras aberto. Selecione um texto para traduzir.'); }
    else { avisar('O tradutor de Libras ainda está carregando. Tente de novo em alguns segundos.'); }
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
    btnTudo.insertAdjacentHTML('afterend', '<p class="painel-ajuda">Seu navegador não oferece leitura em voz alta. Experimente o Chrome, o Edge ou o leitor de tela do seu sistema.</p>');
  }

  function vozPortugues() {
    var vozes = sintese.getVoices();
    return vozes.filter(function (v) { return /^pt(-|_)BR/i.test(v.lang); })[0] ||
           vozes.filter(function (v) { return /^pt/i.test(v.lang); })[0] || null;
  }

  var SELETOR = 'h1,h2,h3,p,li,dt,dd,summary,caption,th,td';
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
    btnPausar.textContent = pausado ? 'Continuar' : 'Pausar';
    document.querySelectorAll('.btn-ouvir').forEach(function (b) {
      var ativo = emLeitura && b === botaoAtivo;
      b.classList.toggle('lendo', ativo);
      b.lastChild.textContent = ativo ? ' Parar leitura' : ' Ouvir esta seção';
      var secao = b.getAttribute('data-secao') || '';
      b.setAttribute('aria-label', (ativo ? 'Parar leitura da seção ' : 'Ouvir esta seção: ') + secao);
    });
  }

  function falarProximo() {
    if (pos >= fila.length) { pararLeitura(); avisar('Leitura concluída'); return; }
    var el = fila[pos];
    var u = new SpeechSynthesisUtterance(el.innerText.replace(/\s+/g, ' ').trim());
    u.lang = 'pt-BR';
    var v = vozPortugues(); if (v) u.voice = v;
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
    avisar('Iniciando a leitura em voz alta');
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
    btnParar.addEventListener('click', function () { pararLeitura(); avisar('Leitura interrompida'); });
    btnPausar.addEventListener('click', function () {
      if (!emLeitura) return;
      if (pausado) { sintese.resume(); pausado = false; avisar('Leitura retomada'); }
      else { sintese.pause(); pausado = true; avisar('Leitura pausada'); }
      atualizarBotoes();
    });
    document.querySelectorAll('.btn-ouvir').forEach(function (b) {
      b.appendChild(document.createTextNode(''));  // nó de texto final, usado no rótulo
      b.childNodes.forEach(function (n) { if (n.nodeType === 3 && n.textContent.trim()) n.textContent = ''; });
      b.lastChild.textContent = ' Ouvir esta seção';
      var alvo = $(b.getAttribute('data-ler')), h = alvo && alvo.querySelector('h2');
      b.setAttribute('data-secao', h ? h.textContent.trim() : '');
      b.setAttribute('aria-label', 'Ouvir esta seção: ' + b.getAttribute('data-secao'));
      b.addEventListener('click', function () {
        if (emLeitura && botaoAtivo === b) { pararLeitura(); avisar('Leitura interrompida'); return; }
        iniciarLeitura($(b.getAttribute('data-ler')), b);
      });
    });
    window.addEventListener('beforeunload', function () { sintese.cancel(); });
  }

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
      $('aviso-filtro').textContent = 'Mostrando ' + total + (total === 1 ? ' trabalho' : ' trabalhos');
    });
  });
})();
