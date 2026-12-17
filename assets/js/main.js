/* Dedy Dwi Putra — portfolio interactions (no dependencies) */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  // ?static in the URL disables animations (handy for screenshots / testing)
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]static\b/.test(location.search);

  $('#year').textContent = new Date().getFullYear();

  /* ---------- theme ---------- */
  $('#themeToggle').addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('dd-theme', next); } catch (e) {}
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = $('#menuBtn'), navLinks = $('#navLinks');
  menuBtn.addEventListener('click', function () {
    var open = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  $$('#navLinks a').forEach(function (a) {
    a.addEventListener('click', function () { navLinks.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); });
  });

  /* ---------- scroll: progress bar, nav border, active link ---------- */
  var nav = $('#nav'), bar = $('#progressBar');
  var sections = $$('main section[id]');
  function onScroll() {
    var h = document.documentElement;
    var p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.width = (p * 100).toFixed(2) + '%';
    nav.classList.toggle('scrolled', h.scrollTop > 10);
    var current = '';
    sections.forEach(function (s) { if (s.getBoundingClientRect().top < 140) current = s.id; });
    $$('#navLinks a').forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + current); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  $$('.hero .reveal').forEach(function (el, i) { el.style.setProperty('--i', i); });
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- counters ---------- */
  function countUp(el) {
    var to = +el.dataset.to, t0 = null, dur = 1400;
    if (reduceMotion) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    $$('.count').forEach(function (el) { co.observe(el); });
  } else { $$('.count').forEach(function (el) { el.textContent = el.dataset.to; }); }

  /* ---------- role rotator ---------- */
  var roles = ['Enterprise Data Architect', 'Head of BI & Data Warehouse', 'Digital Transformation Leader', 'AI Chatbot Builder', 'BI Team Builder'];
  var rr = $('#roleRotator'), ri = 0;
  if (!reduceMotion) {
    setInterval(function () {
      ri = (ri + 1) % roles.length;
      var word = roles[ri], i = 0;
      rr.textContent = '';
      var t = setInterval(function () {
        rr.textContent = word.slice(0, ++i);
        if (i >= word.length) clearInterval(t);
      }, 38);
    }, 3200);
  }

  /* ---------- hero console ---------- */
  var lines = [
    ['k', 'SELECT'], ['', ' impact '], ['k', 'FROM'], ['', ' career\n'],
    ['k', 'WHERE'], ['', ' years >= 14;\n\n'],
    ['c', '-- 4 rows returned\n'],
    ['v', '20+'], ['', '  entities unified\n'],
    ['v', '5d→1d'], ['', ' reporting cycle\n'],
    ['v', '100%'], ['', '  re-entry removed\n'],
    ['v', 'AI'], ['', '    chatbot on the DWH ✓']
  ];
  var out = $('#consoleOut');
  function renderConsole(full) {
    out.innerHTML = '';
    var li = 0, ci = 0, span = null;
    function tick() {
      if (li >= lines.length) return;
      var cls = lines[li][0], txt = lines[li][1];
      if (ci === 0) { span = document.createElement('span'); if (cls) span.className = cls; out.appendChild(span); }
      if (full) { span.textContent = txt; li++; ci = 0; tick(); return; }
      span.textContent += txt[ci++];
      if (ci >= txt.length) { li++; ci = 0; }
      setTimeout(tick, txt[ci - 1] === '\n' ? 160 : 22);
    }
    tick();
  }
  setTimeout(function () { renderConsole(reduceMotion); }, reduceMotion ? 0 : 900);

  /* ---------- platform flow diagram ---------- */
  var flow = $('#flow'), svg = $('#flowLines'), core = $('#coreNode'), caption = $('#flowCaption');
  var buInfo = {
    retail: 'Retail — sales & store dashboards used daily by operations',
    health: 'Healthcare — operational & financial data on the group platform',
    b2b: 'B2B — sales, inventory and receivables in one view',
    re: 'Real estate — sales, AR, inventory → monthly business review',
    life: 'Lifestyle — performance tracked in the same group view',
    fin: 'Financial services — balance sheet, P&L and ratios',
    inv: 'Investment — portfolio reporting consolidated at group level',
    edu: 'Education — consolidated into group reporting',
    others: 'Other business units across multiple sectors — same standards, same platform'
  };
  var defaultCaption = caption.textContent;

  function rel(el) {
    var a = el.getBoundingClientRect(), b = flow.getBoundingClientRect();
    return { l: a.left - b.left, r: a.right - b.left, cy: a.top - b.top + a.height / 2 };
  }
  function drawLines() {
    if (getComputedStyle(svg).display === 'none') return;
    var c = rel(core), html = '';
    $$('.node.src', flow).forEach(function (n) {
      var s = rel(n), mx = (s.r + c.l) / 2;
      html += '<path data-bu="' + n.dataset.bu + '" d="M' + s.r + ',' + s.cy + ' C' + mx + ',' + s.cy + ' ' + mx + ',' + c.cy + ' ' + c.l + ',' + c.cy + '"/>';
    });
    $$('.node.out', flow).forEach(function (n) {
      var o = rel(n), mx = (c.r + o.l) / 2;
      html += '<path data-out="' + n.dataset.out + '" d="M' + c.r + ',' + c.cy + ' C' + mx + ',' + c.cy + ' ' + mx + ',' + o.cy + ' ' + o.l + ',' + o.cy + '"/>';
    });
    svg.innerHTML = html;
  }
  function highlight(bu) {
    $$('.node.src', flow).forEach(function (n) {
      n.classList.toggle('is-hot', n.dataset.bu === bu);
      n.classList.toggle('is-dim', !!bu && n.dataset.bu !== bu);
    });
    $$('path', svg).forEach(function (p) {
      var hot = bu && (p.dataset.bu === bu || p.dataset.out);
      p.classList.toggle('hot', !!hot);
      p.classList.toggle('dim', !!bu && !hot);
    });
    caption.textContent = bu ? buInfo[bu] : defaultCaption;
  }
  $$('.node.src', flow).forEach(function (n) {
    n.addEventListener('mouseenter', function () { highlight(n.dataset.bu); });
    n.addEventListener('focus', function () { highlight(n.dataset.bu); });
    n.addEventListener('click', function () { highlight(n.classList.contains('is-hot') ? null : n.dataset.bu); });
  });
  flow.addEventListener('mouseleave', function () { highlight(null); });
  drawLines();
  window.addEventListener('resize', drawLines);
  window.addEventListener('load', drawLines);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawLines);

  /* ---------- experience tabs ---------- */
  var tabs = $$('.exp-tab'), indicator = $('.exp-indicator');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    indicator.style.height = tab.offsetHeight + 'px';
    indicator.style.transform = 'translateY(' + tab.offsetTop + 'px)';
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (k === 'ArrowUp' || k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });
  selectTab(tabs[0]);
  window.addEventListener('resize', function () { selectTab($('.exp-tab[aria-selected="true"]')); });

  /* ---------- skills filter ---------- */
  $$('.filter-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.filter;
      $$('.filter-btn').forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); });
      $$('#skillList li').forEach(function (li) {
        var match = f === 'all' || li.dataset.cat === f;
        li.classList.toggle('is-hidden', !match);
        li.classList.toggle('is-match', match && f !== 'all');
      });
    });
  });

  /* ---------- chess board (drawn from the FEN in data-fen) ---------- */
  (function () {
    var board = $('#chessBoard');
    if (!board) return;
    var glyph = { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' };
    var hot = [board.dataset.from, board.dataset.to], html = '';
    board.dataset.fen.split('/').forEach(function (row, y) {
      var x = 0, pieces = [];
      row.split('').forEach(function (ch) {
        if (/\d/.test(ch)) { x += +ch; return; }
        pieces.push([ch, x++]);
      });
      for (var f = 0; f < 8; f++) {
        html += '<rect class="' + ((f + y) % 2 ? 'sq-d' : 'sq-l') + '" x="' + f + '" y="' + y + '" width="1.01" height="1.01"/>';
        if (hot.indexOf('abcdefgh'[f] + (8 - y)) > -1) html += '<rect class="sq-hot" x="' + f + '" y="' + y + '" width="1" height="1"/>';
      }
      pieces.forEach(function (p) {
        var low = p[0].toLowerCase();
        // U+FE0E keeps phones from swapping the pawn for an emoji
        html += '<text class="' + (p[0] === low ? 'pc-b' : 'pc-w') + '" x="' + (p[1] + .5) + '" y="' + (y + .8) + '">' + glyph[low] + '\uFE0E</text>';
      });
    });
    board.innerHTML = html;
  })();

  /* ---------- copy email ---------- */
  $('#copyEmail').addEventListener('click', function () {
    var b = this, email = 'dedy.dwiputra@gmail.com';
    function done() { b.textContent = 'Copied ✓'; setTimeout(function () { b.textContent = 'Copy email'; }, 1800); }
    if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, function () { window.location.href = 'mailto:' + email; });
    else window.location.href = 'mailto:' + email;
  });

  /* ---------- "Ask about Dedy" chatbot (rule-based, fully client-side) ---------- */
  var KB = [
    { k: ['hello', 'hi', 'hey', 'halo', 'hai', 'pagi', 'siang', 'malam'],
      a: 'Hi! I can tell you about Dedy\'s experience, the Lippo data warehouse, his AI chatbot work, skills, education or how to contact him.' },
    { k: ['who', 'about', 'summary', 'siapa', 'profile', 'profil', 'yourself'],
      a: 'Dedy Dwi Putra is Head of Business Intelligence & Data Warehouse at the CEO Office of PT. Lippo Indonesia Tbk — an enterprise data & BI leader with 14+ years across healthcare, hospitality, real estate, F&B, retail, education, financial services and aviation.' },
    { k: ['lippo', 'current', 'now', 'sekarang', 'dwh', 'warehouse', 'entities', 'entitas', 'unify', 'unified'],
      a: 'At Lippo (2022–now) he built the group\'s first unified data warehouse: 20+ entities across 6+ business units — retail, healthcare, B2B, real estate, lifestyle, financial services, investment and education — on one trusted platform, with group-wide BI/DWH standards.' },
    { k: ['chatbot', 'ai', 'llm', 'gpt', 'claude', 'genai', 'bot', 'artificial'],
      a: 'Dedy developed an AI chatbot on the Lippo BI portal: business users ask questions in plain language and get answers straight from the data warehouse, via curated SQL Server views. He moved its query layer from DAX to SQL for speed and accuracy. (I\'m a small rule-based demo of that idea!)' },
    { k: ['power bi', 'powerbi', 'dashboard', 'tableau', 'report', 'laporan', 'dax'],
      a: 'Power BI is his core tool — dashboards his team built are used daily by retail operations and weekly/monthly by finance and C-level leadership. He also works with Tableau and semantic modeling (DAX/SSAS).' },
    { k: ['cap lang', 'borden', 'eagle', 'capl'],
      a: 'At Borden Eagle (Cap Lang), 2017–2022, he built the company\'s first-ever BI & DWH from scratch — 2–3 days of manual work became real-time — and won Best Employee in 2020 and 2021.' },
    { k: ['matahari', 'retail', 'store', 'toko'],
      a: 'At Matahari Department Store (2015–2017) he cut the monthly financial reporting cycle from 5 days to 1 and reduced stock discrepancies across 50+ stores.' },
    { k: ['lion', 'airline', 'aviation', 'maskapai'],
      a: 'At Lion Mentari Airlines (2010–2014) he eliminated 100% of manual data re-entry and built the Lion Tour ticketing & analytics system.' },
    { k: ['experience', 'career', 'job', 'work', 'pengalaman', 'karir', 'karier', 'history'],
      a: 'Career path: Lion Air (MIS Programmer, 2010–14) → Matahari (MIS Asst. Manager, 2015–17) → Cap Lang (IS Manager, 2017–22) → Lippo Indonesia (Head of BI & DWH, 2022–now).' },
    { k: ['skill', 'tool', 'tech', 'stack', 'sql', 'postgres', 'clickhouse', 'fabric', 'azure', 'keahlian'],
      a: 'Stack: SQL Server, PostgreSQL, ClickHouse, Microsoft Fabric & Azure, Power BI, Tableau, DAX/SSAS, data pipelines & automation, data governance — plus LLM/AI chatbots.' },
    { k: ['education', 'degree', 'study', 'university', 'master', 'gpa', 'pendidikan', 'kuliah', 's2'],
      a: 'M.Sc. Computer Science, Esa Unggul University (2023, GPA 3.78) and B.Sc. Computer Science, STMIK Inti Indonesia (2012, GPA 3.04).' },
    { k: ['award', 'achievement', 'best', 'prestasi', 'penghargaan'],
      a: 'Highlights: 20+ entities unified, reporting 5 days → 1 day at Matahari, 100% re-entry removed at Lion Air, and Best Employee Award 2020 & 2021 at Borden Eagle.' },
    { k: ['team', 'lead', 'manage', 'tim', 'leadership'],
      a: 'He builds and scales BI teams and set up 1–2 embedded BI/DWH practitioners per business unit, aligned on shared standards across the group.' },
    { k: ['contact', 'email', 'hire', 'reach', 'linkedin', 'kontak', 'hubungi'],
      a: 'Email <a href="mailto:dedy.dwiputra@gmail.com">dedy.dwiputra@gmail.com</a> or connect on <a href="https://www.linkedin.com/in/dedy-dwi-putra-71617286" target="_blank" rel="noopener">LinkedIn</a>.' },
    { k: ['cv', 'resume', 'pdf', 'download'],
      a: 'For a full CV, email <a href="mailto:dedy.dwiputra@gmail.com">dedy.dwiputra@gmail.com</a> or message him on <a href="https://www.linkedin.com/in/dedy-dwi-putra-71617286" target="_blank" rel="noopener">LinkedIn</a>.' },
    { k: ['approach', 'solve', 'problem', 'process', 'workflow', 'method', 'how does he work', 'forward deployed', 'forward-deployed', 'fde', 'cara kerja', 'cara pikir', 'alur kerja', 'masalah'],
      a: 'He leads his team from the process outward: follow the work from its origin, find the first place it breaks, agree with the owners on what "right" means, ship something small, then stay until it\'s used. <a href="#approach">See the five steps</a>.' },
    { k: ['chess', 'catur', 'hobby', 'hobbies', 'hobi', 'bidak', 'fun', 'free time'],
      a: 'Dedy plays chess for fun, and he built Bidak, an online chess app with challenges by link, a computer opponent, leagues and game review. The code is on <a href="https://github.com/dput2009/chess-app" target="_blank" rel="noopener">GitHub</a>.' },
    { k: ['language', 'english', 'bahasa'],
      a: 'Indonesian (native) and English (professional working proficiency).' }
  ];
  var SUGGEST = ['What did he build at Lippo?', 'Tell me about the AI chatbot', 'How does he solve problems?', 'Hobbies?', 'Skills?', 'Career path', 'How to contact?'];

  var fab = $('#chatFab'), panel = $('#chatPanel'), log = $('#chatLog'), form = $('#chatForm'), input = $('#chatInput');
  var greeted = false;

  function addMsg(html, who) {
    var m = document.createElement('div');
    m.className = 'msg ' + who;
    if (who === 'user') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function answer(q) {
    var s = ' ' + q.toLowerCase() + ' ', best = null, score = 0;
    KB.forEach(function (item) {
      var sc = 0;
      item.k.forEach(function (w) {
        var re = w.length <= 3 ? new RegExp('[^a-z]' + w + '[^a-z]') : null;
        if (re ? re.test(s) : s.indexOf(w) > -1) sc += w.length;
      });
      if (sc > score) { score = sc; best = item; }
    });
    return best ? best.a : 'Good question — I\'m only a small offline demo. Try asking about his experience, the Lippo data warehouse, the AI chatbot, skills or contact. Or email <a href="mailto:dedy.dwiputra@gmail.com">Dedy directly</a>.';
  }
  function ask(q) {
    q = (q || '').trim();
    if (!q) return;
    addMsg(q, 'user');
    var t = addMsg('<span class="typing"><span></span><span></span><span></span></span>', 'bot');
    setTimeout(function () { t.innerHTML = answer(q); log.scrollTop = log.scrollHeight; }, reduceMotion ? 0 : 520);
  }
  function openChat() {
    panel.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    if (!greeted) {
      greeted = true;
      addMsg('Hi 👋 I\'m a mini assistant that knows Dedy\'s CV. Ask me anything — in English or Bahasa Indonesia keywords.', 'bot');
      var sug = $('#chatSuggest');
      SUGGEST.forEach(function (s) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = s;
        b.addEventListener('click', function () { ask(s); });
        sug.appendChild(b);
      });
    }
    input.focus();
  }
  function closeChat() { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.focus(); }

  fab.addEventListener('click', function () { panel.hidden ? openChat() : closeChat(); });
  $('#chatClose').addEventListener('click', closeChat);
  $$('[data-open-chat]').forEach(function (b) { b.addEventListener('click', openChat); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) closeChat(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
})();
