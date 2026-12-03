(function () {
  'use strict';
  var root = document.documentElement;
  var osReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (osReduce) root.classList.add('no-motion');
  function reduce() { return root.classList.contains('no-motion'); }
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* footer year */
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* motion toggle */
  var mt = $('#motionToggle');
  function paintToggle() {
    if (!mt) return;
    var off = reduce();
    mt.textContent = off ? '▶ Motion: off' : '⏸ Motion: on';
    mt.setAttribute('aria-pressed', String(!off));
  }
  if (mt) { mt.addEventListener('click', function () { root.classList.toggle('no-motion'); paintToggle(); }); paintToggle(); }

  /* mobile menu */
  var toggle = $('#menuToggle'), links = $('#navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    $$('a', links).forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* header state + scroll progress */
  var header = $('#siteHeader'), bar = $('#progress');
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('scrolled', y > 20);
    if (bar) bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* reveal on scroll */
  $$('.skills-grid, .approach-steps, .about-facts, .hero-copy').forEach(function (g) {
    $$('.reveal', g).forEach(function (el, i) { el.style.setProperty('--rd', (i * 0.1) + 's'); });
  });
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15 }) : null;
  $$('.reveal').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });

  /* count-up numbers */
  function countUp(el) {
    var target = parseFloat(el.dataset.count), dec = parseInt(el.dataset.decimals || '0', 10);
    if (reduce()) { el.textContent = target.toFixed(dec); return; }
    var dur = 1600, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var cio = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
  }, { threshold: 0.6 }) : null;
  $$('[data-count]').forEach(function (el) { cio ? cio.observe(el) : countUp(el); });

  /* rotating typed text in hero */
  var typedEl = $('#typed');
  if (typedEl) {
    var words = ['SQL & MySQL', 'Excel PivotTables', 'Power BI dashboards', 'Python & pandas', 'clean, clear insights'];
    var wi = 0, ci = 0, del = false;
    (function tick() {
      if (reduce()) { typedEl.textContent = words[0]; ci = words[0].length; setTimeout(tick, 600); return; }
      var w = words[wi];
      ci += del ? -1 : 1;
      typedEl.textContent = w.slice(0, ci);
      var delay = del ? 35 : 80;
      if (!del && ci === w.length) { del = true; delay = 1400; }
      else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; delay = 350; }
      setTimeout(tick, delay);
    })();
  }

  /* SQL terminal typing */
  var sqlOut = $('#sqlOut'), termResult = $('#termResult'), terminal = $('#terminal');
  var sql = "SELECT category,\n       SUM(sales) AS total_sales\nFROM   retail_sales\nGROUP  BY category\nORDER  BY total_sales DESC;";
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function hl(s) {
    return esc(s)
      .replace(/\b(SELECT|FROM|GROUP|ORDER|BY|AS|DESC|WHERE|JOIN)\b/g, '<span class="k">$1</span>')
      .replace(/\b(SUM|COUNT|AVG)\b(?=\()/g, '<span class="f">$1</span>');
  }
  function runTerminal() {
    if (!sqlOut) return;
    if (reduce()) { sqlOut.innerHTML = hl(sql); termResult.classList.add('show'); return; }
    var i = 0;
    (function type() {
      i++; sqlOut.innerHTML = hl(sql.slice(0, i));
      if (i < sql.length) setTimeout(type, 28);
      else setTimeout(function () { termResult.classList.add('show'); }, 300);
    })();
  }
  if (terminal && 'IntersectionObserver' in window) {
    var tio = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { runTerminal(); tio.disconnect(); }
    }, { threshold: 0.5 });
    tio.observe(terminal);
  } else runTerminal();

  /* 3D tilt + glow follow on cards */
  if (window.matchMedia('(hover: hover)').matches) {
    $$('.tilt').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        if (reduce()) return;
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * 8) + 'deg) rotateY(' + ((x - 0.5) * 8) + 'deg) translateY(-4px)';
        el.style.setProperty('--mx', (x * 100) + '%'); el.style.setProperty('--my', (y * 100) + '%');
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* animated background: waves + data streams + data network */
  var cv = $('#bg');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pts = [], tokens = [], mouse = { x: -999, y: -999 }, t = 0, last = 0;
    var tokenWords = ['SELECT', 'JOIN', 'GROUP BY', 'SUM()', 'AVG()', 'COUNT()', 'PIVOT', 'DAX', 'KPI', 'ETL', '+12.4%', '36.14K', '292', 'WHERE', 'VLOOKUP', 'CAGR', '▲ 8.2%', 'Q3'];
    var streams = [
      { y: 0.10, sp: 34,  txt: '  12.4%    36.14K    292    +8.2%    SELECT    SUM(sales)    GROUP BY    ▲ Q3    KPI    JOIN    AVG()    ORDERS 100    ' },
      { y: 0.31, sp: -26, txt: '  PIVOT    DAX    COUNT(*)    North ▲    April ▲    Laptop    ETL    WHERE    CAGR    YoY +14%    VLOOKUP    ' },
      { y: 0.52, sp: 40,  txt: '  1010    0110    36.14K    0.82    1.47    ▲ 22%    ▼ 3%    mean    median    σ    Σ    r = 0.91    p < 0.05    ' },
      { y: 0.72, sp: -32, txt: '  Electronics    Furniture    Accessories    Laptop    North    South    East    West    Total Sales    Units    ' },
      { y: 0.91, sp: 28,  txt: '  CREATE VIEW    ORDER BY    LEFT JOIN    HAVING    CASE WHEN    DATEPART    RANK()    OVER()    ' }
    ];
    var waves = [
      { base: 0.22, amp: 26, f: 0.0042, s: 0.55, a: 0.20 },
      { base: 0.46, amp: 34, f: 0.0031, s: -0.42, a: 0.22 },
      { base: 0.64, amp: 38, f: 0.0036, s: 0.62, a: 0.30 },
      { base: 0.78, amp: 46, f: 0.0027, s: -0.50, a: 0.36 },
      { base: 0.90, amp: 40, f: 0.0045, s: 0.72, a: 0.42 }
    ];

    function size() {
      W = cv.width = Math.floor(window.innerWidth * dpr); H = cv.height = Math.floor(window.innerHeight * dpr);
      cv.style.width = window.innerWidth + 'px'; cv.style.height = window.innerHeight + 'px';
      var n = Math.min(80, Math.floor((window.innerWidth * window.innerHeight) / 18000));
      pts = []; for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .5 * dpr, vy: (Math.random() - .5) * .5 * dpr, ph: Math.random() * 6.28 });
      tokens = []; for (var j = 0; j < 18; j++) tokens.push({ t: tokenWords[j % tokenWords.length], x: Math.random() * W, y: Math.random() * H, v: (.25 + Math.random() * .45) * dpr, a: .16 + Math.random() * .2, s: 11 + Math.random() * 6 });
    }

    function drawWaves() {
      var grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, 'rgba(34,211,238,1)'); grad.addColorStop(0.5, 'rgba(139,92,246,1)'); grad.addColorStop(1, 'rgba(244,114,182,1)');
      var step = 10 * dpr;
      for (var k = 0; k < waves.length; k++) {
        var w = waves[k], base = H * w.base, amp = w.amp * dpr, f = w.f / dpr;
        ctx.beginPath();
        for (var x = 0; x <= W + step; x += step) {
          var y = base + Math.sin(x * f + t * w.s + k) * amp + Math.sin(x * f * 2.3 - t * w.s * 0.7) * amp * 0.38;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.globalAlpha = w.a; ctx.strokeStyle = grad; ctx.lineWidth = 1.6 * dpr; ctx.stroke();
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
        ctx.globalAlpha = w.a * 0.14; ctx.fillStyle = grad; ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function drawStreams() {
      ctx.font = (13 * dpr) + 'px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(165,190,255,0.20)';
      for (var i = 0; i < streams.length; i++) {
        var s = streams[i], w = ctx.measureText(s.txt).width, off = (((t * s.sp * dpr) % w) + w) % w;
        for (var x = -off; x < W; x += w) ctx.fillText(s.txt, x, H * s.y);
      }
    }

    function drawNetwork(dt) {
      var link = 150 * dpr, i, j;
      ctx.lineWidth = dpr;
      for (i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (dt) { p.x += p.vx * dt * 60; p.y += p.vy * dt * 60; }
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        var mdx = p.x - mouse.x * dpr, mdy = p.y - mouse.y * dpr, md = Math.sqrt(mdx * mdx + mdy * mdy) || 1;
        if (dt && md < 120 * dpr) { p.x += mdx / md * 1.6; p.y += mdy / md * 1.6; }
        for (j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < link) {
            var al = 0.38 * (1 - d / link);
            ctx.strokeStyle = 'rgba(139,92,246,' + al + ')';
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
            var pr = (t * 0.35 + p.ph) % 1;
            ctx.fillStyle = 'rgba(34,211,238,' + (al * 2.2) + ')';
            ctx.beginPath(); ctx.arc(p.x + (q.x - p.x) * pr, p.y + (q.y - p.y) * pr, 1.6 * dpr, 0, 6.283); ctx.fill();
          }
        }
        if (md < 170 * dpr) {
          ctx.strokeStyle = 'rgba(244,114,182,' + (0.5 * (1 - md / (170 * dpr))) + ')';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x * dpr, mouse.y * dpr); ctx.stroke();
        }
      }
      ctx.shadowColor = 'rgba(34,211,238,.9)'; ctx.shadowBlur = 10 * dpr; ctx.fillStyle = 'rgba(34,211,238,.95)';
      for (i = 0; i < pts.length; i++) { ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, 2.4 * dpr, 0, 6.283); ctx.fill(); }
      ctx.shadowBlur = 0;
    }

    function drawTokens(dt) {
      for (var i = 0; i < tokens.length; i++) {
        var k = tokens[i];
        if (dt) { k.y -= k.v * dt * 60; if (k.y < -20) { k.y = H + 20; k.x = Math.random() * W; } }
        ctx.font = (k.s * dpr) + 'px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(190,210,255,' + k.a + ')'; ctx.fillText(k.t, k.x, k.y);
      }
    }

    function frame(now) {
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0; last = now;
      if (reduce()) dt = 0;
      t += dt;
      ctx.clearRect(0, 0, W, H);
      drawWaves(); drawStreams(); drawNetwork(dt); drawTokens(dt);
      requestAnimationFrame(frame);
    }
    window.addEventListener('resize', size);
    window.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    size(); requestAnimationFrame(frame);
  }
})();
