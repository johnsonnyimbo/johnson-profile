(function () {
  'use strict';
  var d = document, html = d.documentElement;
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = mq.matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  if (G && ST) G.registerPlugin(ST);
  function plain() { return html.classList.contains('plain'); }
  function fxOn() { return !reduce && !plain(); }
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  mq.addEventListener && mq.addEventListener('change', function (e) { reduce = e.matches; html.classList.toggle('motion', fxOn()); });

  /* ================= sound (muted by default) ================= */
  var ac = null, soundOn = false;
  function actx() { if (!ac) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); } if (ac.state === 'suspended') ac.resume(); return ac; }
  function env(g, t, a, peak, rel) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + rel); }
  var sfx = {
    slash: function () {
      var c = actx(); if (!c) return; var t = c.currentTime, len = 0.28;
      var buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate), ch = buf.getChannelData(0);
      for (var i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      var src = c.createBufferSource(); src.buffer = buf;
      var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 6;
      bp.frequency.setValueAtTime(7000, t); bp.frequency.exponentialRampToValueAtTime(700, t + 0.2);
      var g = c.createGain(); env(g, t, 0.01, 0.45, 0.24);
      src.connect(bp).connect(g).connect(c.destination); src.start(t); src.stop(t + len);
    },
    hum: function () {
      var c = actx(); if (!c) return; var t = c.currentTime;
      var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(2400, t + 0.45);
      var g = c.createGain(); env(g, t, 0.06, 0.22, 0.7); lp.connect(g).connect(c.destination);
      [70, 140.7, 210.3].forEach(function (f) {
        var o = c.createOscillator(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.9, t + 0.55);
        o.connect(lp); o.start(t); o.stop(t + 0.85);
      });
    },
    blip: function () {
      var c = actx(); if (!c) return; var t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'square'; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(440, t + 0.06);
      env(g, t, 0.005, 0.08, 0.07); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.1);
    }
  };
  function play(n) { if (soundOn && !plain()) try { sfx[n](); } catch (e) {} }
  var soundBtn = d.getElementById('sound');
  function paintSound() {
    soundBtn.setAttribute('aria-pressed', soundOn); soundBtn.title = 'Sound effects (' + (soundOn ? 'on' : 'off') + ')';
    soundBtn.querySelector('.w').style.display = soundOn ? '' : 'none'; soundBtn.querySelector('.m').style.display = soundOn ? 'none' : '';
  }
  soundBtn.addEventListener('click', function () { soundOn = !soundOn; paintSound(); if (soundOn) { actx(); play('blip'); } });
  paintSound();

  /* ================= black flash: one inversion, rate-limited ================= */
  var lastFlash = 0;
  function flash() {
    if (!fxOn()) return; var now = Date.now(); if (now - lastFlash < 900) return; lastFlash = now;
    html.classList.add('bf'); setTimeout(function () { html.classList.remove('bf'); }, 60);
  }
  d.addEventListener('click', function (e) { var b = e.target.closest('.fx'); if (b && !b.classList.contains('unleash')) { flash(); play('blip'); } });

  /* ================= domain expansion (theme) ================= */
  var domainBtn = d.getElementById('domain'), dtext = d.querySelector('.domain-text');
  function setTheme(t) { html.setAttribute('data-theme', t); store('jn-theme', t); domainBtn.setAttribute('aria-pressed', t === 'dark'); if (t === 'dark') got('domain'); }
  domainBtn.setAttribute('aria-pressed', html.getAttribute('data-theme') === 'dark');
  domainBtn.addEventListener('click', function () {
    var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    play('hum');
    if (!fxOn() || !d.startViewTransition) { setTheme(next); return; }
    var r = domainBtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    if (next === 'dark') { dtext.classList.remove('on'); void dtext.offsetWidth; dtext.classList.add('on'); }
    var vt = d.startViewTransition(function () { setTheme(next); });
    vt.ready.then(function () {
      html.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + R + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(function () {});
  });

  /* ================= plain reading ================= */
  var plainBtn = d.getElementById('plain');
  function paintPlain() { plainBtn.setAttribute('aria-pressed', plain()); plainBtn.title = plain() ? 'Plain reading is on: effects off' : 'Plain reading: turn effects off'; }
  plainBtn.addEventListener('click', function () {
    html.classList.toggle('plain'); store('jn-plain', plain() ? '1' : '0');
    html.classList.toggle('motion', fxOn()); paintPlain();
    if (plain()) { d.querySelectorAll('[data-reveal]').forEach(function (n) { n.classList.add('in'); }); setStep(3, true); }
    toast(plain() ? 'Plain reading on' : 'Effects on');
  });
  paintPlain();

  /* ================= chart ================= */
  var NS = 'http://www.w3.org/2000/svg', DATA = window.SIGNINGS || [];
  function el(tag, a, p) { var n = d.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
  var X0 = 64, X1 = 466, Y0 = 290, Y1 = 22;
  function px(f) { return X0 + f / 100 * (X1 - X0); } function py(s) { return Y0 - s * (Y0 - Y1); }
  function buildChart(svg) {
    el('line', { class: 'mid', x1: X0, x2: X1, y1: py(.5), y2: py(.5) }, svg);
    el('path', { class: 'axis', d: 'M' + X0 + ' ' + Y1 + 'V' + Y0 + 'H' + X1 }, svg);
    function t(x, y, s, an) { var n = el('text', { x: x, y: y, 'text-anchor': an || 'start' }, svg); n.textContent = s; return n; }
    t(X0 - 8, Y1 + 4, '100%', 'end'); t(X0 - 8, py(.5) + 4, '50%', 'end'); t(X0 - 8, Y0 + 4, '0%', 'end');
    t(X0, Y0 + 20, '€0'); t(px(50), Y0 + 20, '€50m', 'middle'); t(X1, Y0 + 20, '€100m fee', 'end');
    var yl = t(12, (Y0 + Y1) / 2, 'beats % of peers', 'middle'); yl.setAttribute('transform', 'rotate(-90 12 ' + (Y0 + Y1) / 2 + ')');
    var g = el('g', { class: 'dots' }, svg);
    DATA.forEach(function (p, i) { var c = el('circle', { class: 'dot c' + p.c, cx: px(p.f).toFixed(1), cy: py(p.s).toFixed(1), r: 6, 'data-i': i }, g); c.style.setProperty('--dy', (Y0 - py(p.s)).toFixed(1) + 'px'); c.style.setProperty('--dl', (i * 16) + 'ms'); });
    var card = svg.closest('.pnl-i'), tip = card.querySelector('.tip');
    function show(c) {
      var p = DATA[+c.getAttribute('data-i')];
      svg.querySelectorAll('.hot').forEach(function (h) { h.classList.remove('hot'); }); c.classList.add('hot');
      tip.textContent = ''; var b = d.createElement('b'); b.textContent = p.n; tip.appendChild(b);
      tip.appendChild(d.createTextNode((p.c ? 'Man United' : 'Brighton') + ' · ' + p.p + ' · €' + p.f.toFixed(1) + 'm'));
      tip.appendChild(d.createElement('br'));
      tip.appendChild(d.createTextNode('Beat ' + Math.round(p.s * 100) + '% of same-position peers'));
      tip.classList.add('on');
      var cr = card.getBoundingClientRect(), r = c.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
      var left = Math.max(8, Math.min(cr.width - tw - 8, r.left - cr.left + r.width / 2 - tw / 2)), top = r.top - cr.top - th - 12;
      if (top < 8) top = r.bottom - cr.top + 12;
      tip.style.left = left + 'px'; tip.style.top = top + 'px';
    }
    g.addEventListener('pointerover', function (e) { if (e.target.classList.contains('dot')) show(e.target); });
    g.addEventListener('pointerdown', function (e) { if (e.target.classList.contains('dot')) show(e.target); });
    svg.addEventListener('pointerleave', function () { tip.classList.remove('on'); svg.querySelectorAll('.hot').forEach(function (h) { h.classList.remove('hot'); }); });
    return g;
  }
  var heroSvg = d.querySelector('[data-chart="hero"]'), storySvg = d.querySelector('[data-chart="story"]');
  var heroDots = buildChart(heroSvg), storyDots = buildChart(storySvg);

  /* ================= cover entrance ================= */
  var title = d.querySelector('.title'), chars = [];
  title.textContent.split('').forEach(function (c, i) { if (i === 0) title.textContent = ''; var s = d.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = c; title.appendChild(s); chars.push(s); });
  if (G && fxOn()) {
    var tl = G.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.vol', { x: -40, opacity: 0, duration: .5 }, .05)
      .from(chars, { yPercent: 120, opacity: 0, rotate: -6, duration: .8, stagger: .05, ease: 'back.out(1.7)' }, .12)
      .from('.arc', { scaleX: 0, transformOrigin: 'left', duration: .5 }, .55)
      .from('.cover .credit, .cover .lede, .cover .actions, .barcode', { y: 18, opacity: 0, duration: .7, stagger: .07 }, .7)
      .from('#hero-chart', { x: 60, opacity: 0, rotate: 2, duration: .9 }, .35)
      .from('.cover .speed', { opacity: 0, scale: 1.3, duration: 1.2 }, .5)
      .from(heroDots.children, { y: -40, opacity: 0, duration: .7, ease: 'back.out(1.6)', stagger: { each: .022, from: 'random' } }, 1.0)
      .from('.cover .sfx', { scale: 0, rotate: -40, duration: .5, ease: 'back.out(2.4)' }, 1.6)
      .from('.cover .bubble', { scale: .2, opacity: 0, duration: .55, ease: 'back.out(2)' }, 1.75);
  }

  /* ================= story ================= */
  var steps = [].slice.call(d.querySelectorAll('.step')), duel = d.querySelector('.duel'), stick = d.querySelector('.stick'), cur = 0, dropped = false;
  function setStep(n, force) {
    if (n === cur && !force) return; cur = n;
    steps.forEach(function (s) { s.classList.toggle('on', +s.dataset.step === n); });
    storySvg.classList.toggle('neutral', n < 2); storySvg.classList.toggle('flat', n < 2 && fxOn()); storySvg.classList.toggle('dim', n >= 3);
    duel.classList.toggle('on', n >= 3); stick.classList.toggle('boom', n >= 3);
    if (n >= 3 && !force) play('slash');
  }
  function drop() { dropped = true; }
  if (!fxOn()) setStep(3, true);
  else if (G && ST) {
    steps.forEach(function (s) { ST.create({ trigger: s, start: 'top 62%', end: 'bottom 62%', onToggle: function (self) { if (self.isActive) { setStep(+s.dataset.step); drop(); } } }); });
    ST.create({ trigger: '#story', start: 'top 85%', once: true, onEnter: drop });
    setStep(1, true);
  } else {
    var sio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) setStep(+e.target.dataset.step); }); }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { sio.observe(s); }); setStep(1, true);
  }

  /* ================= power-ups ================= */
  var P = window.PROJECTS || [], POW = window.POWERS || [];
  var grid = d.getElementById('pw-grid');
  POW.forEach(function (pw) {
    var used = P.filter(function (p) { return p.langs.indexOf(pw.id) > -1; });
    var dev = used.filter(function (p) { return p.dev; }).length;
    var a = d.createElement('article'); a.className = 'pcard pnl'; a.setAttribute('data-reveal', ''); a.style.setProperty('--aura', pw.aura);
    a.innerHTML = '<div class="pnl-f"><div class="pnl-i">' +
      '<span class="kv" aria-hidden="true" lang="ja"></span><span class="seal"><i></i>SEALED</span>' +
      '<h3 class="disp"></h3><p class="count rank"></p><p class="count sealed-only">Unleash to see what it unlocks.</p>' +
      '<div class="bk"><p class="bk-title"></p><ul></ul></div>' +
      '<button class="btn solid unleash" type="button" aria-pressed="false">UNLEASH <span class="jp" lang="ja">(卍解)</span></button></div></div>';
    a.querySelector('.kv').textContent = pw.kanji;
    a.querySelector('h3').textContent = pw.name;
    a.querySelector('.rank').textContent = 'Rank: proven in ' + used.length + ' project' + (used.length === 1 ? '' : 's') + (dev ? ' (' + dev + ' in development)' : '');
    var bt = d.createElement('span'); bt.textContent = 'Bankai: ' + pw.title; a.querySelector('.bk-title').appendChild(bt);
    var ul = a.querySelector('ul');
    pw.unlocks.forEach(function (u, i) { var li = d.createElement('li'); li.textContent = u; li.style.setProperty('--i', i); ul.appendChild(li); });
    grid.appendChild(a);
  });
  var cards = [].slice.call(grid.querySelectorAll('.pcard'));
  function release(card, on) {
    card.classList.toggle('on', on);
    var b = card.querySelector('.unleash'); b.setAttribute('aria-pressed', on);
    b.firstChild.textContent = on ? 'SEAL AGAIN ' : 'UNLEASH ';
  }
  function shake(n) { if (!fxOn()) return; n.classList.remove('shake'); void n.offsetWidth; n.classList.add('shake'); }
  cards.forEach(function (c) {
    var b = c.querySelector('.unleash'), timer = null, charged = false;
    function stop() { clearTimeout(timer); b.classList.remove('charging'); }
    b.addEventListener('pointerdown', function (e) {
      if (c.classList.contains('on') || !fxOn() || e.button > 0) return;
      charged = false; b.classList.add('charging'); play('hum');
      timer = setTimeout(function () {
        stop(); charged = true; release(c, true); flash(); shake(c.closest('.pw-grid')); play('slash');
        if (navigator.vibrate) try { navigator.vibrate([30, 40, 60]); } catch (er) {}
        syncAll();
      }, 600);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, stop); });
    b.addEventListener('click', function () {
      if (charged) { charged = false; return; }
      var on = !c.classList.contains('on'); release(c, on);
      if (on) { flash(); shake(c); play('hum'); if (navigator.vibrate && fxOn()) try { navigator.vibrate(30); } catch (er) {} } syncAll();
    });
  });
  var relBtn = d.getElementById('release-all'), powSec = d.getElementById('powers');
  function syncAll() { var all = cards.every(function (c) { return c.classList.contains('on'); }); if (all) got('release'); relBtn.setAttribute('aria-pressed', all); relBtn.firstChild.textContent = all ? '[ SEAL ALL // ' : '[ RELEASE ALL // '; }
  relBtn.addEventListener('click', function () {
    var all = cards.every(function (c) { return c.classList.contains('on'); });
    if (all) { cards.forEach(function (c) { release(c, false); }); syncAll(); return; }
    play('hum'); setTimeout(function () { play('slash'); }, 180);
    if (fxOn()) { powSec.classList.remove('surge'); void powSec.offsetWidth; powSec.classList.add('surge'); shake(grid); }
    cards.forEach(function (c, i) { setTimeout(function () { release(c, true); if (i === cards.length - 1) syncAll(); }, fxOn() ? i * 110 : 0); });
  });

  /* radar: projects per area */
  var AX = [['database', 'Database/SQL'], ['backend', 'Backend'], ['frontend', 'Frontend'], ['mobile', 'Mobile/OOP'], ['data', 'Data analytics']];
  var radar = d.getElementById('radar'), CX = 210, CY = 196, RR = 128;
  var counts = AX.map(function (a) { return P.filter(function (p) { return p.areas.indexOf(a[0]) > -1; }).length; });
  var MAX = Math.max.apply(null, counts);
  function pt(i, r) { var ang = -Math.PI / 2 + i * 2 * Math.PI / AX.length; return [CX + Math.cos(ang) * r, CY + Math.sin(ang) * r]; }
  [.25, .5, .75, 1].forEach(function (k) { el('polygon', { class: 'web', points: AX.map(function (_, i) { return pt(i, RR * k).join(','); }).join(' ') }, radar); });
  AX.forEach(function (_, i) { var q = pt(i, RR); el('line', { class: 'web', x1: CX, y1: CY, x2: q[0], y2: q[1] }, radar); });
  el('polygon', { class: 'poly', points: counts.map(function (c, i) { return pt(i, RR * Math.max(c, .4) / MAX).join(','); }).join(' ') }, radar);
  var radarList = d.getElementById('radar-list');
  function areaProjects(key) { return P.filter(function (p) { return p.areas.indexOf(key) > -1; }); }
  function showArea(i) {
    var ps = areaProjects(AX[i][0]); radarList.textContent = '';
    var b = d.createElement('b'); b.textContent = AX[i][1] + ': '; radarList.appendChild(b);
    radarList.appendChild(d.createTextNode(ps.map(function (p) { return p.title; }).join(' · ')));
    radar.querySelectorAll('.ax').forEach(function (g, k) { g.classList.toggle('sel', k === i); });
  }
  AX.forEach(function (a, i) {
    var q = pt(i, RR + 34), anchor = Math.abs(q[0] - CX) < 10 ? 'middle' : (q[0] > CX ? 'start' : 'end');
    var g = el('g', { class: 'ax', tabindex: '0', role: 'button', 'aria-label': a[1] + ': ' + counts[i] + ' projects. Show them.' }, radar);
    var w = 120, x0 = anchor === 'middle' ? q[0] - w / 2 : (anchor === 'start' ? q[0] - 6 : q[0] - w + 6);
    el('rect', { x: x0, y: q[1] - 26, width: w, height: 46 }, g);
    var n = el('text', { x: q[0], y: q[1] - 4, 'text-anchor': anchor, class: 'n' }, g); n.textContent = counts[i];
    var l = el('text', { x: q[0], y: q[1] + 12, 'text-anchor': anchor }, g); l.textContent = a[1];
    g.addEventListener('pointerenter', function () { showArea(i); });
    g.addEventListener('focus', function () { showArea(i); });
    function go() {
      showArea(i); var ids = areaProjects(a[0]).map(function (p) { return p.id; });
      applyFilter(function (el) { return ids.indexOf(el.dataset.pid) > -1; }, ids.length + ' project' + (ids.length === 1 ? '' : 's') + ' in ' + a[1] + '. Matching panels are outlined in crimson.');
      play('blip'); d.getElementById(a[0] === 'mobile' || a[0] === 'backend' || a[0] === 'frontend' ? 'school' : 'data').scrollIntoView({ behavior: fxOn() ? 'smooth' : 'auto' });
    }
    g.addEventListener('click', go);
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  radar.setAttribute('aria-label', 'Battle stats, projects shipped per area: ' + AX.map(function (a, i) { return a[1] + ' ' + counts[i]; }).join(', ') + '.');

  /* ================= reveal, counters ================= */
  function countUp(n) {
    var end = parseFloat(n.dataset.count); if (!fxOn()) { n.textContent = end.toLocaleString(); return; }
    var t0 = null; requestAnimationFrame(function st(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - k, 3); n.textContent = Math.round(end * e).toLocaleString(); if (k < 1) requestAnimationFrame(st); });
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; var t = e.target; t.classList.add('in');
      t.querySelectorAll('[data-count]').forEach(countUp);
      if (t.contains(radar)) radar.classList.add('go');
      io.unobserve(t);
    });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  d.querySelectorAll('[data-reveal]').forEach(function (n) { if (plain()) n.classList.add('in'); io.observe(n); });
  if (!fxOn()) radar.classList.add('go');

  /* ================= scroll: progress, nav, speed lines ================= */
  var bar = d.querySelector('.progress span'), nav = d.querySelector('.nav'), lines = d.querySelector('.speedlines');
  var lastY = scrollY, lastT = performance.now(), ticking = false, linesT, navOpen = false;
  function onScroll() {
    var y = scrollY, h = html.scrollHeight - innerHeight, now = performance.now();
    bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    nav.classList.toggle('scrolled', y > 30);
    nav.classList.toggle('hide', y > lastY && y > 600 && !navOpen);
    var v = Math.abs(y - lastY) / Math.max(16, now - lastT);
    if (v > 2.4 && fine && fxOn()) { lines.classList.add('on'); clearTimeout(linesT); linesT = setTimeout(function () { lines.classList.remove('on'); }, 260); }
    lastY = y; lastT = now;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); } }, { passive: true });
  onScroll();
  var links = {}; d.querySelectorAll('.links a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var nio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { for (var k in links) links[k].classList.remove('active'); if (links[e.target.id]) links[e.target.id].classList.add('active'); } }); }, { rootMargin: '-45% 0px -50% 0px' });
  d.querySelectorAll('main section[id]').forEach(function (s) { nio.observe(s); });
  var menuBtn = d.querySelector('.menu-btn'), linkList = d.getElementById('links');
  menuBtn.addEventListener('click', function () { navOpen = !navOpen; linkList.classList.toggle('open', navOpen); menuBtn.setAttribute('aria-expanded', navOpen); menuBtn.textContent = navOpen ? 'Close' : 'Menu'; });
  linkList.addEventListener('click', function (e) { if (e.target.tagName === 'A' && navOpen) menuBtn.click(); });

  /* ================= filter ================= */
  var names = { all: 'All', sql: 'SQL', python: 'Python', powerbi: 'Power BI', excel: 'Excel', laravel: 'Laravel', php: 'PHP', java: 'Java' };
  var status = d.querySelector('.filter-status');
  function applyFilter(test, msg) {
    d.querySelectorAll('[data-skills]').forEach(function (p) {
      var on = !test || test(p);
      p.classList.toggle('dim', !on); p.classList.toggle('match', !!test && on); p.classList.add('in');
    });
    d.querySelectorAll('.filters button').forEach(function (x) { x.setAttribute('aria-pressed', !test && x.dataset.skill === 'all'); });
    status.textContent = msg || '';
  }
  d.querySelectorAll('.filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      var s = b.dataset.skill; play('blip');
      if (s === 'all') { applyFilter(null); clearRoutes(); return; }
      var n = 0; applyFilter(function (p) { var on = p.dataset.skills.split(' ').indexOf(s) > -1; if (on && p.matches('.card, #story, .sims')) n++; return on; });
      d.querySelectorAll('.filters button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      status.textContent = 'Panels using ' + names[s] + ' are outlined in crimson, across the Data and School arcs.';
    });
  });

  /* ================= project file + katana slash ================= */
  var file = d.getElementById('file'), sheet = d.getElementById('sheet'), slashEl = d.querySelector('.slash'), lastFocus = null;
  function txt(tag, cls, s) { var n = d.createElement(tag); if (cls) n.className = cls; n.textContent = s; return n; }
  var order = P.map(function (p) { return p.id; }), curFile = null;
  function openFile(id, opener) {
    var p = P.filter(function (x) { return x.id === id; })[0]; if (!p) return;
    sheet.textContent = '';
    var close = d.createElement('button'); close.className = 'btn solid close'; close.type = 'button'; close.textContent = 'Close ✕'; close.addEventListener('click', closeFile);
    sheet.appendChild(close);
    sheet.appendChild(txt('p', 'label', (p.arc + ' · ' + p.kicker).toUpperCase()));
    var h = txt('h2', 'disp', p.title); h.id = 'file-title'; sheet.appendChild(h);
    sheet.appendChild(txt('p', 'stack', p.stack));
    sheet.appendChild(txt('p', 'sum', p.summary));
    if (p.tldr) { var tl = d.createElement('div'); tl.className = 'tldr'; [['PROBLEM', p.tldr.problem], ['I BUILT', p.tldr.built], ['RESULT', p.tldr.result]].forEach(function (r) { var dv = d.createElement('div'); dv.appendChild(txt('b', '', r[0])); dv.appendChild(txt('span', '', r[1])); tl.appendChild(dv); }); sheet.appendChild(tl); }
    if (p.img) { var im = d.createElement('img'); im.src = p.img; im.alt = 'Screenshot of ' + p.title; im.loading = 'lazy'; sheet.appendChild(im); }
    p.sections.forEach(function (s) { sheet.appendChild(txt('h3', '', s.h)); var ul = d.createElement('ul'); s.items.forEach(function (i) { ul.appendChild(txt('li', '', i)); }); sheet.appendChild(ul); });
    if (p.links.length) { var lu = d.createElement('ul'); lu.className = 'links'; p.links.forEach(function (l) { var li = d.createElement('li'), a = d.createElement('a'); a.className = 'btn red'; a.href = l.u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = l.t; li.appendChild(a); lu.appendChild(li); }); sheet.appendChild(lu); }
    var k = order.indexOf(id), nav = d.createElement('div'); nav.className = 'file-nav';
    var prev = d.createElement('button'), next = d.createElement('button');
    prev.className = next.className = 'btn'; prev.type = next.type = 'button';
    prev.textContent = '← ' + P[(k - 1 + P.length) % P.length].title; next.textContent = P[(k + 1) % P.length].title + ' →';
    prev.addEventListener('click', function () { stepFile(-1); }); next.addEventListener('click', function () { stepFile(1); });
    nav.appendChild(prev); nav.appendChild(next); sheet.appendChild(nav);
    sheet.appendChild(txt('p', 'file-hint', 'Swipe or use the arrow keys to turn the page.'));
    curFile = id; if (opener) lastFocus = opener;
    seenFile(id);
    function show() { file.classList.add('open'); html.style.overflow = 'hidden'; sheet.scrollTop = 0; setTimeout(function () { close.focus(); }, 80); }
    if (fxOn()) { play('slash'); slashEl.classList.remove('go'); void slashEl.offsetWidth; slashEl.classList.add('go'); setTimeout(show, 130); } else show();
  }
  function closeFile() { file.classList.remove('open'); html.style.overflow = ''; curFile = null; if (lastFocus) lastFocus.focus(); }
  function stepFile(dir) { if (!curFile) return; var k = order.indexOf(curFile); openFile(order[(k + dir + order.length) % order.length], null); }
  var sx = null;
  sheet.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') sx = e.clientX; });
  sheet.addEventListener('pointerup', function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 70) stepFile(dx < 0 ? 1 : -1); });
  d.querySelectorAll('[data-file]').forEach(function (b) { b.addEventListener('click', function () { openFile(b.dataset.file, b); }); });
  file.addEventListener('click', function (e) { if (e.target === file) closeFile(); });

  /* ================= lightbox ================= */
  var lb = d.getElementById('lightbox'), lbImg = lb.querySelector('img'), lbFrom = null;
  function closeLb() { lb.classList.remove('open'); if (lbFrom) lbFrom.focus(); }
  d.querySelectorAll('.shot').forEach(function (f) {
    function open() { var im = f.querySelector('img'); lbImg.src = im.src; lbImg.alt = im.alt; lbFrom = f; lb.classList.add('open'); lb.querySelector('button').focus(); }
    f.addEventListener('click', open);
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  lb.addEventListener('click', closeLb);

  /* ================= toast + copy ================= */
  var toastEl = d.getElementById('toast'), tt;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove('show'); }, 2000); }
  d.getElementById('copy-email').addEventListener('click', function () {
    var e = 'johnsonnyimbo20@gmail.com';
    (navigator.clipboard ? navigator.clipboard.writeText(e) : Promise.reject()).then(function () { toast('Email copied'); play('blip'); }, function () { toast(e); });
  });

  /* ================= WhatsApp ================= */
  var fab = d.getElementById('wa-fab'), card = d.getElementById('wa-card'), err = d.getElementById('wa-err'), send = d.getElementById('wa-send'), msg = '';
  var num = ['255', '743', '016', '449'].join('');
  function wa(open) { card.classList.toggle('open', open); fab.setAttribute('aria-expanded', open); if (open) { play('blip'); setTimeout(function () { card.querySelector('.wa-opt').focus(); }, 60); } }
  fab.addEventListener('click', function () { wa(!card.classList.contains('open')); });
  d.querySelectorAll('[data-open-wa]').forEach(function (b) { b.addEventListener('click', function () { wa(true); }); });
  card.querySelectorAll('.wa-opt').forEach(function (b) {
    b.addEventListener('click', function () {
      card.querySelectorAll('.wa-opt').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true'); msg = b.dataset.msg; err.textContent = '';
      send.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);
    });
  });
  send.addEventListener('click', function (e) { if (!msg) { e.preventDefault(); err.textContent = 'Pick a topic first.'; } });
  d.addEventListener('pointerdown', function (e) { if (card.classList.contains('open') && !card.contains(e.target) && !fab.contains(e.target) && !e.target.closest('[data-open-wa]')) wa(false); });

  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (lb.classList.contains('open')) closeLb();
    else if (file.classList.contains('open')) closeFile();
    else if (!zukan.hidden) toggleZukan(false);
    else if (card.classList.contains('open')) { wa(false); fab.focus(); }
  });


  /* ================= collection (図鑑) ================= */
  var ZK = [
    ['files', 'Opened 3 project files'],
    ['guess', 'Answered the transfer question'],
    ['release', 'Released every power'],
    ['domain', 'Expanded the domain (dark mode)'],
    ['bankai', 'Found the secret word'],
    ['finish', 'Reached the final page']
  ];
  var have = {}, seen = {};
  try { have = JSON.parse(localStorage.getItem('jn-zukan') || '{}'); seen = JSON.parse(localStorage.getItem('jn-files') || '{}'); } catch (e) {}
  var zukan = d.getElementById('zukan'), zBtn = d.getElementById('zukan-btn'), zList = d.getElementById('zukan-list'), zCount = d.getElementById('zukan-count'), bonus = d.getElementById('bonus');
  function paintZukan() {
    zList.textContent = ''; var n = 0;
    ZK.forEach(function (z, i) {
      var li = d.createElement('li'), ic = d.createElement('i'), sp = d.createElement('span');
      if (have[z[0]]) { li.className = 'got'; n++; ic.textContent = '✓'; sp.textContent = z[1]; }
      else { ic.textContent = i + 1; sp.textContent = z[0] === 'bankai' ? 'A secret word, typed anywhere…' : z[1]; }
      li.appendChild(ic); li.appendChild(sp); zList.appendChild(li);
    });
    zCount.textContent = n + '/' + ZK.length;
    var done = n === ZK.length; bonus.hidden = !done;
    var last = zList.lastChild;
    if (done) { var li = d.createElement('li'); li.className = 'got'; li.innerHTML = '<i>★</i><span></span>'; li.querySelector('span').textContent = 'Complete! A bonus panel is waiting on the final page.'; zList.appendChild(li); }
    return done;
  }
  function got(id) {
    if (have[id]) return; have[id] = Date.now(); store('jn-zukan', JSON.stringify(have));
    var label = ZK.filter(function (z) { return z[0] === id; })[0][1];
    var done = paintZukan();
    zBtn.classList.remove('pulse'); void zBtn.offsetWidth; zBtn.classList.add('pulse');
    toast(done ? '図鑑 complete! Check the final page.' : '図鑑 +1: ' + label);
  }
  function seenFile(id) { seen[id] = 1; store('jn-files', JSON.stringify(seen)); if (Object.keys(seen).length >= 3) got('files'); }
  function toggleZukan(open) { zukan.hidden = !open; zBtn.setAttribute('aria-expanded', open); if (open) { paintZukan(); d.getElementById('zukan-close').focus(); } else zBtn.focus(); }
  zBtn.addEventListener('click', function () { toggleZukan(zukan.hidden); play('blip'); });
  d.getElementById('zukan-close').addEventListener('click', function () { toggleZukan(false); });
  paintZukan();
  new IntersectionObserver(function (es) { if (es[0].isIntersecting) got('finish'); }, { threshold: .4 }).observe(d.getElementById('contact'));

  /* ================= routes ================= */
  var ROUTES = {
    data: { ids: ['transfers', 'covid', 'nashville', 'bikes'], to: 'data', msg: 'Route: data. The four data projects are outlined in crimson.' },
    software: { ids: ['sims', 'msaada', 'attendance', 'retail', 'cart'], to: 'school', msg: 'Route: software. The five apps are outlined in crimson.' },
    it: { ids: [], to: 'training', msg: '' }
  };
  var routeBtns = d.querySelectorAll('.routes button');
  function clearRoutes() { routeBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); d.querySelectorAll('#training .pnl').forEach(function (p) { p.classList.remove('match'); }); }
  routeBtns.forEach(function (b) {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      var r = ROUTES[b.dataset.route]; clearRoutes(); b.setAttribute('aria-pressed', 'true');
      if (b.dataset.route === 'it') { applyFilter(null); d.querySelectorAll('#training .pnl').forEach(function (p) { p.classList.add('match'); }); }
      else applyFilter(function (el) { return r.ids.indexOf(el.dataset.pid) > -1; }, r.msg);
      flash(); play('slash');
      d.getElementById(r.to).scrollIntoView({ behavior: fxOn() ? 'smooth' : 'auto' });
    });
  });

  /* ================= guess first ================= */
  var gRes = d.querySelector('.g-res');
  d.querySelectorAll('[data-guess]').forEach(function (b) {
    b.addEventListener('click', function () {
      var right = b.dataset.guess === 'b'; gRes.textContent = '';
      var st = d.createElement('b'); st.textContent = right ? 'Correct!' : 'Wrong!'; gRes.appendChild(st);
      gRes.appendChild(d.createTextNode(right ? 'Brighton paid about half as much per minute played: €8.2m to United’s €15.6m.' : 'It was Brighton: €8.2m per 1,000 minutes, against United’s €15.6m. Keep scrolling.'));
      gRes.classList.remove('pop'); void gRes.offsetWidth; gRes.classList.add('pop');
      d.querySelectorAll('[data-guess]').forEach(function (x) { x.classList.toggle('solid', x === b); });
      if (right) flash(); play(right ? 'hum' : 'blip'); got('guess');
    });
  });

  /* ================= secret word ================= */
  var typed = '';
  d.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, textarea, [contenteditable]')) return;
    if (file.classList.contains('open') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { stepFile(e.key === 'ArrowRight' ? 1 : -1); return; }
    if (e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-6);
    if (typed === 'bankai') {
      typed = '';
      var span = dtext.querySelector('span'), old = span.textContent; span.textContent = '卍解';
      if (fxOn()) { dtext.classList.remove('on'); void dtext.offsetWidth; dtext.classList.add('on'); }
      setTimeout(function () { span.textContent = old; }, 950);
      cards.forEach(function (c) { release(c, true); }); syncAll(); flash(); play('hum'); setTimeout(function () { play('slash'); }, 200);
      got('bankai'); powSec.scrollIntoView({ behavior: fxOn() ? 'smooth' : 'auto' });
    }
  });

  /* ================= 30-second version ================= */
  d.getElementById('dossier-btn').addEventListener('click', function () {
    sheet.textContent = ''; curFile = null;
    var close = d.createElement('button'); close.className = 'btn solid close'; close.type = 'button'; close.textContent = 'Close ✕'; close.addEventListener('click', closeFile); sheet.appendChild(close);
    sheet.appendChild(txt('p', 'label', 'THE 30-SECOND VERSION'));
    var h = txt('h2', 'disp', 'Johnson John Nyimbo'); h.id = 'file-title'; sheet.appendChild(h);
    sheet.appendChild(txt('p', 'stack', 'Computer Science graduate (IFM, 2026) · Dar es Salaam · Data analyst, aspiring data engineer'));
    sheet.appendChild(txt('p', 'sum', 'I clean, model and explain data with SQL, Python and Power BI, and I build the apps that collect it. Three proofs:'));
    var ul = d.createElement('ul'); ul.className = 'dossier-proofs';
    [['€8.2m vs €15.6m', 'My transfer analysis: a Python and PostgreSQL pipeline over two data sources, 14 SQL scripts and a Power BI report. Fee and output turned out unrelated.'],
     ['348 tests. Built solo.', 'Primary SIMS: a Laravel and PostgreSQL school system for Tanzanian primary schools, with every access rule checked twice.'],
     ['Air Tanzania ICT', 'Active Directory, Sophos Firewall, network troubleshooting and VoIP in a live enterprise network.']].forEach(function (r) {
      var li = d.createElement('li'); li.appendChild(txt('b', '', r[0])); li.appendChild(txt('span', '', r[1])); ul.appendChild(li);
    });
    sheet.appendChild(ul);
    var row = d.createElement('div'); row.className = 'row';
    var cv = d.createElement('a'); cv.className = 'btn red'; cv.href = 'assets/cv/Johnson_John_Nyimbo_CV.pdf'; cv.setAttribute('download', ''); cv.textContent = 'Download CV';
    var waB = d.createElement('button'); waB.type = 'button'; waB.className = 'btn solid'; waB.textContent = 'Chat on WhatsApp';
    waB.addEventListener('click', function () { closeFile(); wa(true); });
    var em = d.createElement('a'); em.className = 'btn'; em.href = 'mailto:johnsonnyimbo20@gmail.com'; em.textContent = 'Email';
    var rd = d.createElement('button'); rd.type = 'button'; rd.className = 'btn'; rd.textContent = 'Read the manga instead';
    rd.addEventListener('click', function () { closeFile(); d.getElementById('origin').scrollIntoView({ behavior: fxOn() ? 'smooth' : 'auto' }); });
    [cv, waB, em, rd].forEach(function (x) { row.appendChild(x); }); sheet.appendChild(row);
    lastFocus = this;
    function show() { file.classList.add('open'); html.style.overflow = 'hidden'; sheet.scrollTop = 0; setTimeout(function () { close.focus(); }, 80); }
    if (fxOn()) { play('slash'); slashEl.classList.remove('go'); void slashEl.offsetWidth; slashEl.classList.add('go'); setTimeout(show, 130); } else show();
  });

  /* ================= live GitHub activity ================= */
  function ago(iso) { var days = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5); return days <= 0 ? 'today' : days === 1 ? 'yesterday' : days < 60 ? days + ' days ago' : Math.round(days / 30) + ' months ago'; }
  var cache = {}; try { cache = JSON.parse(sessionStorage.getItem('jn-gh') || '{}'); } catch (e) {}
  d.querySelectorAll('.live[data-repo]').forEach(function (p) {
    var repo = p.dataset.repo;
    function paint(iso) { p.textContent = 'Live from GitHub: last push ' + ago(iso); }
    if (cache[repo]) { paint(cache[repo]); return; }
    if (!window.fetch) return;
    fetch('https://api.github.com/repos/johnsonnyimbo/' + repo).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.pushed_at) return; cache[repo] = j.pushed_at; try { sessionStorage.setItem('jn-gh', JSON.stringify(cache)); } catch (e) {} paint(j.pushed_at);
    }).catch(function () {});
  });

  /* phone menu proxies for sound and plain reading */
  function paintProxies() {
    d.querySelectorAll('[data-proxy]').forEach(function (b) {
      var on = d.getElementById(b.dataset.proxy).getAttribute('aria-pressed') === 'true';
      b.textContent = (b.dataset.proxy === 'sound' ? 'Sound effects: ' : 'Plain reading: ') + (on ? 'on' : 'off');
    });
  }
  d.querySelectorAll('[data-proxy]').forEach(function (b) { b.addEventListener('click', function () { d.getElementById(b.dataset.proxy).click(); paintProxies(); }); });
  paintProxies();

  try { console.log('%c領域展開!%c\nKaribu. You opened the console, so you are my kind of person.\nCode: github.com/johnsonnyimbo', 'font:900 24px sans-serif;color:#FF2A3C', 'font:13px monospace'); } catch (e) {}
})();
