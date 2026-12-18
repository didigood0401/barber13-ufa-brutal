/* 13 by Timati · Уфа, брутальный вариант */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var qs = new URLSearchParams(location.search);
  var STATIC = qs.has('static');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  if (STATIC) root.classList.add('static');

  var BOOK = 'https://w268165.yclients.com/';
  var ARROW = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* данные: ufa.13bytimati.ru */
  var SERVICES = {
    hair: [
      ['Мужская стрижка', 1700, 1], ['Мужская стрижка под машинку', 1100, 1],
      ['Детская стрижка (4–7 лет)', 1400], ['Укладка', 650],
      ['Окрашивание', 4000, 1], ['Химическая завивка', 3500, 1]
    ],
    beard: [
      ['Стрижка бороды', 1000], ['Моделирование бороды', 1400], ['Тонирование бороды', 1100, 1],
      ['Королевское бритьё', 1800], ['Бритьё головы', 2200], ['Тонирование головы', 1300, 1]
    ],
    care: [
      ['СПА-уход для головы', 900], ['Воск', 450], ['Чёрная маска', 650],
      ['Гидрогелевые патчи', 350], ['Тонизирующий и увлажняющий уход за кожей лица', 1300]
    ],
    ink: [
      ['Татуировка (за час работы)', 3000, 1], ['Перманентный макияж', 8000, 1], ['Консультация', 0]
    ]
  };
  var MASTERS = [
    { n: 'Сергей', role: 'Барбер', img: 'img/masters_barber_serg.jpg', tag: 'Микс стилей',
      d: 'Ранее работал в сети 13 в Казахстане. Отлично разбирается в разных стилях, умеет миксовать. Если ты давно не можешь определиться со своим образом либо хочешь попробовать что-то новое без риска для имиджа, смело к этому мастеру!',
      url: 'https://n268165.yclients.com/company:260938/idx:0/master' },
    { n: 'Ильнар', role: 'Барбер', img: 'img/masters_barber_ilnar.jpg', tag: 'Хим. завивка · окрашивание · текстура',
      d: 'В стрижках более 5 лет, к работе подхожу с творчеством и профессионализмом. Химзавивки, окрашивание, удлинённые дизайны и текстурные стрижки, это всё про меня. Хочешь подобрать грамотный стиль, тогда тебе ко мне!',
      url: 'https://b268165.yclients.com/company/260938/select-services?o=m2521523' },
    { n: 'Альберт', role: 'Барбер', img: 'img/masters_barber_albert.jpg', tag: 'Современная классика', mono: 1,
      d: 'Ты точно попал по адресу, если твой стиль, современная классика!',
      url: 'https://w276708.yclients.com/' },
    { n: 'Денис', role: 'Барбер', img: 'img/masters_barber_denis.jpg', tag: 'Тренды и укладки', mono: 1,
      d: 'Следит за новостями барберинга, поможет подобрать стрижку, которая лучше всего тебе подойдёт, и покажет, как сделать трендовую укладку.',
      url: 'https://w299808.yclients.com/' },
    { n: 'Элис', role: 'Перманентный макияж', img: 'img/masters_tattoo_elis.jpg', tag: 'Перманентный макияж',
      d: 'Запишитесь на бесплатную консультацию, подберём форму и оттенок.',
      url: 'https://b268165.yclients.com/company/260938/select-services?o=m2593949' }
  ];
  var fmt = function (n) { return n.toLocaleString('ru-RU'); };
  var toastT;
  function toast(t) { var el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2600); }

  /* прелоадер */
  var loader = $('#loader');
  function ready() {
    if (root.classList.contains('ready')) return;
    root.classList.add('ready'); loader.classList.add('done');
    setTimeout(function () { loader.style.display = 'none'; }, 1000);
    revealCheck();
  }
  if (STATIC || reduce) { root.classList.add('ready'); loader.style.display = 'none'; }
  else { window.addEventListener('load', function () { setTimeout(ready, 900); }); setTimeout(ready, 2600); }

  /* плавная прокрутка */
  function headerH() { return $('#header').offsetHeight; }
  function goTo(hash) {
    var el = hash === '#top' ? null : $(hash);
    var y = el ? el.getBoundingClientRect().top + pageYOffset - (hash === '#hero' ? 0 : headerH() - 4) : 0;
    window.scrollTo({ top: Math.max(0, y), behavior: reduce || STATIC ? 'auto' : 'smooth' });
    if (history.replaceState) history.replaceState(null, '', hash === '#top' ? location.pathname + location.search : hash);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (h.length < 2) return;
    e.preventDefault();
    if (a.dataset.tabgo) { var tb = $('#svcTabs [data-tab="' + a.dataset.tabgo + '"]'); if (tb) tb.click(); }
    var wasOpen = menu.classList.contains('open');
    closeMenu(); closeMega();
    setTimeout(function () { goTo(h); }, wasOpen ? 380 : 0);
  });

  /* шапка, прогресс, док, скорость вращения столба */
  var header = $('#header'), fill = $('#spineFill'), dock = $('#dock');
  var lastY = 0, boostT;
  function onScroll() {
    var y = pageYOffset, max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('solid', y > 30);
    header.classList.toggle('hide', y > innerHeight * .9 && y > lastY + 4 && !menu.classList.contains('open') && !megaOpen);
    if (y < lastY - 4) header.classList.remove('hide');
    fill.style.height = (max > 0 ? y / max * 100 : 0) + '%';
    dock.classList.toggle('on', y > innerHeight * .55);
    /* столб крутится быстрее, пока листаешь */
    var d = Math.abs(y - lastY);
    lastY = y;
    if (d > 2 && !reduce) {
      var rate = Math.min(6, 1 + d / 10);
      $$('.pole .stripes, .spine-fill').forEach(function (s) { s.getAnimations().forEach(function (an) { an.playbackRate = rate; }); });
      clearTimeout(boostT);
      boostT = setTimeout(function () { $$('.pole .stripes, .spine-fill').forEach(function (s) { s.getAnimations().forEach(function (an) { an.playbackRate = 1; }); }); }, 160);
    }
    revealCheck();
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  var navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) navLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['about', 'tattoo', 'contacts'].forEach(function (id) { io.observe($('#' + id)); });
  }

  /* мобильное меню */
  var menu = $('#menu'), burger = $('#burger');
  function closeMenu() {
    if (!menu.classList.contains('open')) return;
    menu.classList.remove('open'); burger.classList.remove('on');
    burger.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock');
  }
  burger.addEventListener('click', function () {
    if (menu.classList.contains('open')) return closeMenu();
    menu.classList.add('open'); burger.classList.add('on'); header.classList.remove('hide');
    burger.setAttribute('aria-expanded', 'true'); menu.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
  });

  /* мега-меню */
  var mega = $('#mega'), shade = $('#megaShade'), megaOpen = false, megaT;
  $('#megaMasters').innerHTML = MASTERS.map(function (m) {
    return '<a href="#masters" data-nav><img src="' + m.img + '" alt="" loading="lazy"><b>' + m.n + '</b><i>' + m.tag + '</i></a>';
  }).join('');
  function openMega(k) {
    clearTimeout(megaT);
    $$('.mega-pane').forEach(function (p) { p.classList.toggle('on', p.dataset.pane === k); });
    $$('.nav-mega').forEach(function (b) { b.setAttribute('aria-expanded', b.dataset.mega === k ? 'true' : 'false'); });
    mega.classList.add('open'); shade.classList.add('on'); mega.setAttribute('aria-hidden', 'false'); megaOpen = true;
    header.classList.add('solid');
  }
  function closeMega() {
    mega.classList.remove('open'); shade.classList.remove('on'); mega.setAttribute('aria-hidden', 'true'); megaOpen = false;
    $$('.nav-mega').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    header.classList.toggle('solid', pageYOffset > 30);
  }
  $$('.nav-mega').forEach(function (b) {
    b.addEventListener('mouseenter', function () { openMega(b.dataset.mega); });
    b.addEventListener('click', function () { megaOpen && b.getAttribute('aria-expanded') === 'true' ? closeMega() : openMega(b.dataset.mega); });
  });
  header.addEventListener('mouseleave', function () { megaT = setTimeout(closeMega, 200); });
  header.addEventListener('mouseenter', function () { clearTimeout(megaT); });
  shade.addEventListener('click', closeMega);
  $$('.nav a').forEach(function (a) { a.addEventListener('mouseenter', closeMega); });

  /* появление и счётчики */
  var reveals = $$('.reveal');
  function revealCheck() {
    if (!root.classList.contains('ready')) return;
    var h = innerHeight;
    reveals = reveals.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < h * .92 && r.bottom > -50) {
        var sib = el.parentNode ? $$(':scope > .reveal', el.parentNode).indexOf(el) : 0;
        el.style.transitionDelay = (Math.max(0, sib) % 6) * 0.08 + 's';
        el.classList.add('in'); countIn(el); return false;
      }
      return true;
    });
  }
  window.addEventListener('resize', revealCheck);
  function countIn(el) {
    $$('[data-count]', el).concat(el.hasAttribute('data-count') ? [el] : []).forEach(function (c) {
      if (c.dataset.done) return; c.dataset.done = 1;
      var to = +c.dataset.count, suf = c.dataset.suffix || '', t0 = null;
      if (STATIC || reduce || !to) { c.textContent = to + suf; return; }
      (function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / 1400), e = 1 - Math.pow(1 - p, 3);
        c.textContent = Math.round(to * e) + suf;
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
    });
  }

  /* услуги */
  var priceList = $('#priceList'), current = 'hair';
  function renderPrices(k) {
    current = k;
    priceList.innerHTML = SERVICES[k].map(function (s, i) {
      return '<button class="price-row" data-svc="' + s[0] + '" style="animation-delay:' + i * 60 + 'ms">' +
        '<span class="n">' + String(i + 1).padStart(2, '0') + '</span><span class="nm">' + s[0] + '</span>' +
        '<span class="pr">' + (s[1] === 0 ? 'бесплатно' : (s[2] ? '<small>от</small>' : '') + fmt(s[1]) + ' ₽') + '</span>' +
        '<span class="go">' + ARROW + '</span></button>';
    }).join('');
  }
  $$('#svcTabs [data-tab]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#svcTabs [data-tab]').forEach(function (x) { x.classList.toggle('on', x === b); });
      renderPrices(b.dataset.tab);
    });
  });
  renderPrices('hair');
  priceList.addEventListener('click', function (e) { var r = e.target.closest('[data-svc]'); if (r) openSheet(r.dataset.svc); });

  /* мастера */
  $('#mGrid').innerHTML = MASTERS.map(function (m, i) {
    return '<article class="m-card reveal"><div class="m-photo' + (m.mono ? " duo" : "") + '"><img src="' + m.img + '" alt="' + m.n + ', ' + m.role + '" loading="lazy"><span class="m-role mono">' + m.role + '</span></div>' +
      '<div class="m-body"><span class="m-tag mono">' + String(i + 1).padStart(2, '0') + ' / ' + m.tag + '</span><h3>' + m.n + '</h3><p class="m-d">' + m.d + '</p>' +
      '<a class="btn btn-red btn-sm" href="' + m.url + '" target="_blank" rel="noopener">К мастеру</a></div></article>';
  }).join('');
  reveals = $$('.reveal');

  /* окно записи */
  var sheet = $('#sheet');
  $('#sheetMasters').innerHTML = MASTERS.map(function (m) {
    return '<a href="' + m.url + '" target="_blank" rel="noopener"><img src="' + m.img + '" alt=""><span><b>' + m.n + '</b><small>' + m.role + '</small></span></a>';
  }).join('');
  function openSheet(svc) {
    $('#sheetSvc').textContent = svc ? 'Услуга: ' + svc : '';
    sheet.classList.add('open'); sheet.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock');
  }
  function closeSheet() { sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock'); }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-book]')) { closeMenu(); openSheet(''); }
    if (e.target.closest('[data-close]')) closeSheet();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeSheet(); closeMega(); closeMenu(); } });

  /* купон */
  $('#promoForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var inp = this.elements.email;
    if (!/^\S+@\S+\.\S+$/.test(inp.value)) { toast('Введите корректный e-mail'); inp.focus(); return; }
    this.hidden = true; $('#promoOk').hidden = false;
  });
  $('#promoCode').addEventListener('click', function () {
    if (navigator.clipboard) navigator.clipboard.writeText('13BS_RDN');
    toast('Код скопирован');
  });

  /* открыто сейчас */
  (function () {
    var h = new Date().getHours(), open = h >= 10 && h < 22;
    var el = $('#openNow'); el.textContent = open ? '● открыто сейчас' : '○ сейчас закрыто';
    el.style.color = open ? '#4ade80' : '';
  })();

  /* карта */
  $('#mapLoad').addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://yandex.ru/map-widget/v1/?text=' + encodeURIComponent('Уфа, ул. Коммунистическая, 54') + '&z=16';
    f.title = 'Карта'; f.loading = 'lazy';
    $('#map').innerHTML = ''; $('#map').appendChild(f);
  });

  /* лента: дублируем для бесшовности */
  var tt = $('#tickerTrack'); tt.innerHTML += tt.innerHTML;

  onScroll();
})();
