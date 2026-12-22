// Interactive Instant Search preview
(function setupSuiteSection() {
  const SAMPLE_FILES = [
    { name: 'Cargo.toml', path: 'C:\\dev\\WinRust\\Cargo.toml' },
    { name: 'Cargo.lock', path: 'C:\\dev\\WinRust\\Cargo.lock' },
    { name: 'winrust.toml', path: 'C:\\Users\\Ryan\\.config\\winrust\\winrust.toml' },
    { name: 'topbar.exe', path: 'C:\\Program Files\\WinRust\\topbar.exe' },
    { name: 'rust-explorer.exe', path: 'C:\\Program Files\\WinRust\\rust-explorer.exe' },
    { name: 'manifest.txt', path: 'C:\\Users\\Ryan\\Downloads\\WinRust-v0.8.8\\manifest.txt' }
  ];
  const searchInput = document.getElementById('wideSearchInput');
  const searchList = document.getElementById('wideSearchResults');
  const searchMs = document.getElementById('wideSearchMs');

  function renderWideSearch() {
    if (!searchInput || !searchList) return;
    const q = (searchInput.value || '').trim().toLowerCase();
    const matches = q
      ? SAMPLE_FILES.filter(f => f.name.toLowerCase().includes(q) || f.path.toLowerCase().includes(q))
      : SAMPLE_FILES.slice(0, 4);
    const items = matches.length ? matches.slice(0, 4) : [{ name: 'No local match (try "cargo" or "winrust")', path: 'C:\\' }];
    searchList.innerHTML = items.map((item, i) => `
      <div class="sim-res-row ${i === 0 ? 'active' : ''}">
        <span>${item.name}</span>
        <span class="sim-res-path mono">${item.path}</span>
      </div>
    `).join('');
    if (searchMs) searchMs.textContent = (38 + (q.length % 11)) + ' ms';
  }
  if (searchInput) {
    searchInput.addEventListener('input', renderWideSearch);
    renderWideSearch();
  }
})();

// Interactive Live Benchmark Race Arena with Auto-Showcase Rail
// Edit BENCHMARKS below to update both the race arena and the bottom metric rail.
(function initBenchmarkArena() {
  const stage = document.getElementById('raceStage');
  if (!stage) return;

  const ORDER = ['search', 'zip', 'memory', 'folder', 'copy'];
  const CYCLE_MS = 5400;

  const BENCHMARKS = {
    search: {
      mode: 'race',
      mult: '185',
      label: 'faster full C: drive search',
      sub: 'Direct NTFS MFT index vs Windows dir /s on the same NVMe drive.',
      rustTarget: 45, stockTarget: 8340,
      rustDur: 130, stockDur: 2400,
      fmt: v => Math.round(v).toLocaleString('en-US') + ' ms'
    },
    zip: {
      mode: 'race',
      mult: '64',
      label: 'faster 5,000-file ZIP compression',
      sub: 'Built-in multi-core archive engine vs stock Windows Explorer ZIP.',
      rustTarget: 0.75, stockTarget: 48.4,
      rustDur: 160, stockDur: 2400,
      fmt: v => v.toFixed(v < 1 ? 2 : 1) + ' s'
    },
    memory: {
      mode: 'scale',
      mult: '8',
      label: 'lighter full desktop shell memory',
      sub: 'topbar + rust-explorer + rs-shell + reshell vs stock explorer.exe.',
      rustTarget: 46, stockTarget: 366,
      rustPct: 12.6, stockPct: 100,
      fmt: v => Math.round(v) + ' MB'
    },
    folder: {
      mode: 'race',
      mult: '7',
      label: 'faster cold folder window open',
      sub: 'Median across 5 cold runs opening a directory window.',
      rustTarget: 60, stockTarget: 420,
      rustDur: 260, stockDur: 1820,
      fmt: v => Math.round(v) + ' ms'
    },
    copy: {
      mode: 'race',
      mult: '7',
      label: 'faster small-file SSD copy',
      sub: 'Copying 5,000 small files (~160 MB payload) on NVMe SSD.',
      rustTarget: 2.3, stockTarget: 16.3,
      rustDur: 280, stockDur: 1960,
      fmt: v => v.toFixed(1) + ' s'
    }
  };

  const multEl = document.getElementById('raceMult');
  const labelEl = document.getElementById('raceLabel');
  const subEl = document.getElementById('raceSub');
  const rustBar = document.getElementById('raceRustBar');
  const stockBar = document.getElementById('raceStockBar');
  const rustVal = document.getElementById('raceRustVal');
  const stockVal = document.getElementById('raceStockVal');
  const doneBadge = document.getElementById('raceDoneBadge');
  const replayBtn = document.getElementById('raceReplayBtn');
  const railItems = Array.from(document.querySelectorAll('.bench-rail-item'));

  railItems.forEach(el => {
    const b = BENCHMARKS[el.getAttribute('data-bench')];
    if (!b) return;
    const m = el.querySelector('.bench-rail-mult');
    const v = el.querySelector('.bench-rail-val');
    if (m) m.textContent = b.mult + 'x';
    if (v) v.textContent = b.fmt(b.rustTarget);
  });

  let activeKey = 'search';
  let raceRafId = null;
  let cycleRafId = null;
  let cycleElapsed = 0;
  let lastTick = 0;
  let isPaused = false;
  let isVisible = false;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setStatic(b) {
    if (b.mode === 'race') {
      rustBar.style.width = '100%';
      stockBar.style.width = '100%';
      doneBadge.textContent = 'Done';
      doneBadge.classList.add('show');
    } else {
      rustBar.style.width = b.rustPct + '%';
      stockBar.style.width = b.stockPct + '%';
      doneBadge.textContent = b.rustPct.toFixed(1) + '% of stock';
      doneBadge.classList.add('show');
    }
    rustVal.textContent = b.fmt(b.rustTarget);
    stockVal.textContent = b.fmt(b.stockTarget);
  }

  function setRailProgress(key, ratio) {
    railItems.forEach(el => {
      const prog = el.querySelector('.bench-rail-prog');
      if (!prog) return;
      const isMatch = el.getAttribute('data-bench') === key;
      prog.style.transform = isMatch ? 'scaleX(' + Math.max(0, Math.min(1, ratio)).toFixed(4) + ')' : 'scaleX(0)';
    });
  }

  function tickCycle(now) {
    if (!lastTick) lastTick = now;
    const dt = now - lastTick;
    lastTick = now;
    if (isVisible && !isPaused && !reduced) {
      cycleElapsed += dt;
      const ratio = cycleElapsed / CYCLE_MS;
      setRailProgress(activeKey, ratio);
      if (cycleElapsed >= CYCLE_MS) {
        const nextIdx = (ORDER.indexOf(activeKey) + 1) % ORDER.length;
        runAnimation(ORDER[nextIdx]);
        return;
      }
    }
    cycleRafId = requestAnimationFrame(tickCycle);
  }

  function restartCycle() {
    cancelAnimationFrame(cycleRafId);
    cycleElapsed = 0;
    lastTick = 0;
    setRailProgress(activeKey, reduced ? 1 : 0);
    if (!reduced) {
      cycleRafId = requestAnimationFrame(tickCycle);
    }
  }

  function runAnimation(key) {
    cancelAnimationFrame(raceRafId);
    const b = BENCHMARKS[key];
    if (!b) return;
    activeKey = key;

    multEl.innerHTML = b.mult + '<span>x</span>';
    labelEl.textContent = b.label;
    subEl.textContent = b.sub;
    replayBtn.querySelector('span').textContent = b.mode === 'race' ? 'Replay race' : 'Replay comparison';

    railItems.forEach(el => {
      const isMatch = el.getAttribute('data-bench') === key;
      el.classList.toggle('active', isMatch);
      el.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });

    restartCycle();

    if (reduced) {
      setStatic(b);
      return;
    }

    doneBadge.classList.remove('show');
    rustBar.style.width = '0%';
    stockBar.style.width = '0%';
    const start = performance.now();

    function frame(now) {
      const elapsed = now - start;
      if (b.mode === 'race') {
        const rp = Math.min(1, elapsed / b.rustDur);
        const sp = Math.min(1, elapsed / b.stockDur);
        const re = 1 - Math.pow(1 - rp, 2.2);
        const se = 1 - Math.pow(1 - sp, 1.4);
        rustBar.style.width = (re * 100).toFixed(2) + '%';
        stockBar.style.width = (se * 100).toFixed(2) + '%';
        rustVal.textContent = b.fmt(b.rustTarget * rp);
        stockVal.textContent = b.fmt(b.stockTarget * sp);
        if (rp >= 1) {
          doneBadge.textContent = 'Done';
          doneBadge.classList.add('show');
        }
        if (sp < 1) raceRafId = requestAnimationFrame(frame);
        else {
          rustVal.textContent = b.fmt(b.rustTarget);
          stockVal.textContent = b.fmt(b.stockTarget);
        }
      } else {
        const p = Math.min(1, elapsed / 750);
        const eased = 1 - Math.pow(1 - p, 3);
        rustBar.style.width = (b.rustPct * eased).toFixed(2) + '%';
        stockBar.style.width = (b.stockPct * eased).toFixed(2) + '%';
        rustVal.textContent = b.fmt(b.rustTarget * eased);
        stockVal.textContent = b.fmt(b.stockTarget * eased);
        if (p < 1) raceRafId = requestAnimationFrame(frame);
        else setStatic(b);
      }
    }
    raceRafId = requestAnimationFrame(frame);
  }

  railItems.forEach(el => {
    el.addEventListener('click', () => runAnimation(el.getAttribute('data-bench')));
  });
  replayBtn.addEventListener('click', () => runAnimation(activeKey));

  stage.addEventListener('pointerenter', () => { isPaused = true; });
  stage.addEventListener('pointerleave', () => { isPaused = false; lastTick = 0; });

  if ('IntersectionObserver' in window && !reduced) {
    setStatic(BENCHMARKS[activeKey]);
    let hasStarted = false;
    const io = new IntersectionObserver(entries => {
      const visible = entries.some(e => e.isIntersecting);
      isVisible = visible;
      if (visible && !hasStarted) {
        hasStarted = true;
        runAnimation(activeKey);
      }
      if (visible) lastTick = 0;
    }, { threshold: 0.25 });
    io.observe(stage);
  } else {
    setStatic(BENCHMARKS[activeKey]);
    setRailProgress(activeKey, 1);
  }
})();

// GitHub Contribution Scoreboard (pauses off-screen, syncs with layout.js stats)
(function initGhScoreboard() {
  const grid = document.getElementById('ghBoardGrid');
  if (!grid) return;

  const ROWS = 7;
  const COLS = 43;
  const FONT = {
    '0': ['01110','10001','10011','10101','11001','10001','01110'],
    '1': ['00100','01100','00100','00100','00100','00100','01110'],
    '2': ['01110','10001','00001','00110','01000','10000','11111'],
    '3': ['11110','00001','00001','01110','00001','00001','11110'],
    '4': ['00010','00110','01010','10010','11111','00010','00010'],
    '5': ['11111','10000','11110','00001','00001','10001','01110'],
    '6': ['01110','10000','11110','10001','10001','10001','01110'],
    '7': ['11111','00001','00010','00100','01000','01000','01000'],
    '8': ['01110','10001','10001','01110','10001','10001','01110'],
    '9': ['01110','10001','10001','01111','00001','00010','01100'],
    ',': ['00','00','00','00','00','01','10'],
    '.': ['00','00','00','00','00','11','11'],
    'V': ['10001','10001','10001','10001','10001','01010','00100'],
    'S': ['01111','10000','10000','01110','00001','00001','11110'],
    'T': ['11111','00100','00100','00100','00100','00100','00100'],
    'A': ['01110','10001','10001','11111','10001','10001','10001'],
    'R': ['11110','10001','10001','11110','10100','10010','10001'],
    'F': ['11111','10000','10000','11110','10000','10000','10000'],
    'O': ['01110','10001','10001','10001','10001','10001','01110'],
    'K': ['10001','10010','10100','11000','10100','10010','10001'],
    ' ': ['00','00','00','00','00','00','00'],
    '*': ['00100','00100','11111','01110','01010','10001','00000']
  };

  let slides = ['* 8,300', '578 FORKS', 'V0.8.8'];
  const cells = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const el = document.createElement('div');
      el.className = 'gh-cell';
      grid.appendChild(el);
      cells.push(el);
    }
  }

  function buildMatrix(str) {
    const glyphs = str.toUpperCase().split('').map(ch => FONT[ch] || FONT[' ']);
    const totalW = glyphs.reduce((acc, g) => acc + g[0].length, 0) + Math.max(0, glyphs.length - 1);
    const startCol = Math.max(0, Math.floor((COLS - totalW) / 2));
    const endCol = startCol + totalW - 1;

    const mat = Array.from({ length: ROWS }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => {
        if (c >= startCol - 3 && c <= endCol + 3) return 0;
        const hash = (r * 37 + c * 19 + str.length * 11) % 23;
        return (hash === 0 || hash === 11) ? 1 : 0;
      })
    );

    let col = startCol;
    for (const g of glyphs) {
      const w = g[0].length;
      for (let r = 0; r < ROWS; r++) {
        for (let x = 0; x < w; x++) {
          if (g[r][x] === '1' && col + x < COLS) {
            mat[r][col + x] = (r === 0 || r === 6) ? 3 : 4;
          }
        }
      }
      col += w + 1;
    }
    return mat;
  }

  let idx = 0;
  let flipTimer = null;
  let isBoardVisible = false;
  let hasAnimatedOnce = false;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function renderSlide(slideIdx, animate) {
    idx = slideIdx % slides.length;
    const mat = buildMatrix(slides[idx]);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const el = cells[r * COLS + c];
        const lv = mat[r][c];
        const delay = c * 15 + r * 11;
        if (animate) {
          el.classList.remove('flip');
          void el.offsetWidth;
          el.style.animationDelay = delay + 'ms';
          el.classList.add('flip');
          setTimeout(() => {
            el.className = 'gh-cell' + (lv ? ' lv' + lv : '') + ' flip';
          }, delay + 170);
        } else {
          el.className = 'gh-cell' + (lv ? ' lv' + lv : '');
        }
      }
    }
  }

  function stopCycle() {
    clearInterval(flipTimer);
    flipTimer = null;
  }

  function startCycle() {
    stopCycle();
    if (reduced || !isBoardVisible || document.hidden) return;
    flipTimer = setInterval(() => renderSlide(idx + 1, true), 5200);
  }

  function advance() {
    stopCycle();
    renderSlide(idx + 1, true);
    startCycle();
  }

  grid.addEventListener('click', advance);
  grid.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(); }
  });

  renderSlide(0, false);

  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver(entries => {
      isBoardVisible = entries.some(e => e.isIntersecting);
      if (isBoardVisible) {
        if (!hasAnimatedOnce) {
          hasAnimatedOnce = true;
          renderSlide(0, true);
        }
        startCycle();
      } else {
        stopCycle();
      }
    }, { threshold: 0.1 });
    io.observe(grid);
  } else {
    isBoardVisible = true;
    startCycle();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopCycle();
    else startCycle();
  });

  window.addEventListener('winrust:stats', e => {
    const { repo, rel } = e.detail || {};
    if (repo && typeof repo.stargazers_count === 'number') {
      slides[0] = '* ' + repo.stargazers_count.toLocaleString('en-US');
      slides[1] = (repo.forks_count || 578).toLocaleString('en-US') + ' FORKS';
      if (idx === 0 || idx === 1) renderSlide(idx, false);
    }
    if (rel && rel.tag_name) {
      slides[2] = rel.tag_name.toUpperCase();
      if (idx === 2) renderSlide(idx, false);
    }
  });
})();

// Components page category filter
(function initComponentFilters() {
  const btns = Array.from(document.querySelectorAll('[data-filter]'));
  const cards = Array.from(document.querySelectorAll('[data-cat]'));
  if (!btns.length || !cards.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-filter');
      btns.forEach(b => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      cards.forEach(card => {
        const match = cat === 'all' || card.getAttribute('data-cat') === cat;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });
})();

// Releases page live GitHub feed (reuses 6-hour cached payload from layout.js)
(function initReleasesFeed() {
  const list = document.getElementById('releasesList');
  if (!list) return;

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function render(releases) {
    if (!releases || !releases.length) return;
    list.innerHTML = releases.slice(0, 8).map(rel => {
      const date = rel.published_at
        ? new Date(rel.published_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
        : '';
      const dlText = typeof rel.exeDownloads === 'number' && rel.exeDownloads > 0
        ? ' · ' + rel.exeDownloads.toLocaleString('en-US') + ' downloads'
        : '';
      const body = (rel.body || 'See full release notes on GitHub.').trim();
      const preview = body.length > 900 ? body.slice(0, 900).trimEnd() + '\n...' : body;
      return `
        <article class="release-card">
          <div class="release-head">
            <h2 class="release-tag mono">${esc(rel.tag_name || rel.name)}</h2>
            <span class="release-meta mono">${esc(date)}${esc(dlText)}${rel.prerelease ? ' / Pre-release' : ''}</span>
          </div>
          <div class="release-body">${esc(preview)}</div>
          <div class="release-foot">
            ${rel.exeUrl ? `<a class="btn-primary-sm" href="${esc(rel.exeUrl)}" target="_blank" rel="noopener noreferrer">Download ${esc(rel.exeName || 'WinRust.exe')}</a>` : ''}
            <a class="btn-dark" href="${esc(rel.html_url)}" target="_blank" rel="noopener noreferrer">View on GitHub</a>
          </div>
        </article>
      `;
    }).join('');
  }

  if (window.__WINRUST_STATS__ && Array.isArray(window.__WINRUST_STATS__.recentReleases)) {
    render(window.__WINRUST_STATS__.recentReleases);
  }
  window.addEventListener('winrust:stats', e => {
    const recent = e.detail && e.detail.recentReleases;
    if (Array.isArray(recent) && recent.length) render(recent);
  });
})();

// Scroll Progress Bar, Hero Stage Parallax & Varied Component Scroll Animations
(function initScrollAnimations() {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.getElementById('scrollProgress');
  const stageFrame = document.querySelector('.stage-frame');

  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / docH));
      if (progressBar) progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';

      if (stageFrame && !reduced) {
        const wrap = stageFrame.parentElement;
        const rect = wrap ? wrap.getBoundingClientRect() : stageFrame.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const raw = (vh * 0.94 - rect.top) / (vh * 0.72);
        const p = Math.max(0, Math.min(1, raw));
        const eased = 1 - Math.pow(1 - p, 3);
        const rotX = (19 * (1 - eased)).toFixed(2);
        const scale = (0.91 + 0.09 * eased).toFixed(4);
        const ty = (48 * (1 - eased)).toFixed(1);
        const op = (0.84 + 0.16 * eased).toFixed(3);
        stageFrame.style.transform = 'translate3d(0,' + ty + 'px,0) rotateX(' + rotX + 'deg) scale(' + scale + ')';
        stageFrame.style.opacity = op;
      }
      scrollTicking = false;
    });
  }
  if (window.__winrustScrollHandler) {
    window.removeEventListener('scroll', window.__winrustScrollHandler);
  }
  window.__winrustScrollHandler = onScroll;
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (reduced || !('IntersectionObserver' in window)) return;

  function tag(el, type, delayMs) {
    if (!el) return;
    el.setAttribute('data-reveal', type);
    if (delayMs) el.style.setProperty('--rev-delay', delayMs + 'ms');
  }

  tag(document.querySelector('#platform .sec-title'), 'fade-blur', 0);
  tag(document.querySelector('#platform .sec-sub'), 'up', 80);
  document.querySelectorAll('#wideRows .wide-row').forEach((row) => {
    const rev = row.classList.contains('reverse');
    tag(row.querySelector('.wide-media'), rev ? 'right' : 'left', 40);
    tag(row.querySelector('.wide-copy'), rev ? 'left' : 'right', 120);
  });
  tag(document.querySelector('#utilStrip .util-strip-title'), 'up', 20);
  document.querySelectorAll('#utilStrip .suite-cell').forEach((cell, i) => {
    tag(cell, 'up', 40 + (i % 4) * 55);
  });

  tag(document.querySelector('#benchmarks .sec-title'), 'fade-blur', 0);
  tag(document.querySelector('#benchmarks .sec-sub'), 'up', 70);
  tag(document.getElementById('raceStage'), 'zoom', 110);

  tag(document.querySelector('#opensource .sec-title'), 'fade-blur', 0);
  tag(document.querySelector('#opensource .sec-sub'), 'up', 75);
  tag(document.querySelector('#opensource .gh-board-card'), 'zoom', 100);
  document.querySelectorAll('#opensource .oss-spec-item').forEach((item, i) => {
    tag(item, 'up', 60 + i * 75);
  });

  tag(document.querySelector('.final-cta .sec-title'), 'fade-blur', 0);
  tag(document.querySelector('.final-cta .sec-sub'), 'up', 85);
  tag(document.querySelector('.final-cta .hero-cta'), 'up', 165);

  document.documentElement.classList.add('js-scroll-ready');

  const targets = document.querySelectorAll('[data-reveal]');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => io.observe(el));
})();

// Paper Design MeshGradient (@paper-design/shaders@0.0.84 via jsDelivr, pauses off-screen)
(function initPaperMeshGradient() {
  const mount = document.getElementById('heroMeshMount');
  if (!mount) return;
  const heroBand = mount.closest('.hero-band') || mount;

  const PARAMS = {
    colors: ['#0b0e18', '#1b4fd8', '#d94e1f', '#3b2a8f'],
    speed: 0.45,
    scale: 0.85,
    distortion: 0.75,
    swirl: 0.35,
    grainMixer: 0.12,
    grainOverlay: 0.08,
    rotation: 215
  };
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const effectiveSpeed = reducedMotion ? 0 : PARAMS.speed;

  let isHeroVisible = true;
  let onActiveChange = null;

  function syncActive() {
    if (onActiveChange) onActiveChange(isHeroVisible && !document.hidden && effectiveSpeed > 0);
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      isHeroVisible = entries.some(e => e.isIntersecting);
      syncActive();
    }, { threshold: 0.01 });
    io.observe(heroBand);
  }
  document.addEventListener('visibilitychange', syncActive);

  function mountPaperFallback() {
    const canvas = document.createElement('canvas');
    mount.innerHTML = '';
    mount.appendChild(canvas);
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: false });
    if (!gl) return;

    const vsSrc = `#version 300 es
precision mediump float;
layout(location = 0) in vec4 a_position;
uniform vec2 u_resolution;
uniform float u_scale;
uniform float u_rotation;
out vec2 v_objectUV;
vec2 rotate2d(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}
void main() {
  gl_Position = a_position;
  vec2 uv = a_position.xy * 0.5;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  if (aspect > 1.0) { uv.y /= aspect; } else { uv.x *= aspect; }
  uv = rotate2d(uv, u_rotation * 3.14159265359 / 180.0);
  uv /= max(u_scale, 0.01);
  v_objectUV = uv;
}`;

    const fsSrc = `#version 300 es
precision mediump float;
uniform float u_time;
uniform vec4 u_colors[10];
uniform float u_colorsCount;
uniform float u_distortion;
uniform float u_swirl;
uniform float u_grainMixer;
uniform float u_grainOverlay;
in vec2 v_objectUV;
out vec4 fragColor;

vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}
float hash21(vec2 p) {
  p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1;
  p += dot(p, p + 19.19);
  return fract(p.x * p.y);
}
float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}
float noise(vec2 n, vec2 seedOffset) { return valueNoise(n + seedOffset); }
vec2 getPosition(int i, float t) {
  float a = float(i) * .37;
  float b = .6 + fract(float(i) / 3.) * .9;
  float c = .8 + fract(float(i + 1) / 4.);
  float x = sin(t * b + a);
  float y = cos(t * c + a * 1.5);
  return .5 + .5 * vec2(x, y);
}
void main() {
  vec2 uv = v_objectUV;
  uv += .5;
  vec2 grainUV = uv * 1000.;
  float mixerGrain = 0.;
  if (u_grainMixer > 0.) {
    mixerGrain = .4 * u_grainMixer * (noise(grainUV, vec2(0.)) - .5);
  }
  const float firstFrameOffset = 41.5;
  float t = .5 * (u_time + firstFrameOffset);
  float radius = smoothstep(0., 1., length(uv - .5));
  float center = 1. - radius;
  for (float i = 1.; i <= 2.; i++) {
    uv.x += u_distortion * center / i * sin(t + i * .4 * smoothstep(.0, 1., uv.y)) * cos(.2 * t + i * 2.4 * smoothstep(.0, 1., uv.y));
    uv.y += u_distortion * center / i * cos(t + i * 2. * smoothstep(.0, 1., uv.x));
  }
  vec2 uvRotated = uv - vec2(.5);
  float angle = 3. * u_swirl * radius;
  uvRotated = rotate(uvRotated, -angle) + vec2(.5);
  vec3 color = vec3(0.);
  float opacity = 0.;
  float totalWeight = 0.;
  for (int i = 0; i < 10; i++) {
    if (i >= int(u_colorsCount)) break;
    vec2 pos = getPosition(i, t) + mixerGrain;
    vec3 colorFraction = u_colors[i].rgb * u_colors[i].a;
    float opacityFraction = u_colors[i].a;
    float dist = pow(length(uvRotated - pos), 3.5);
    float weight = 1. / (dist + 1e-3);
    color += colorFraction * weight;
    opacity += opacityFraction * weight;
    totalWeight += weight;
  }
  color /= max(1e-4, totalWeight);
  opacity /= max(1e-4, totalWeight);
  if (u_grainOverlay > 0.) {
    float grainOverlay = valueNoise(rotate(grainUV, 1.) + vec2(3.));
    grainOverlay = mix(grainOverlay, valueNoise(rotate(grainUV, 2.) + vec2(-1.)), .5);
    grainOverlay = pow(grainOverlay, 1.3);
    float grainOverlayV = grainOverlay * 2. - 1.;
    vec3 grainOverlayColor = vec3(step(0., grainOverlayV));
    float grainOverlayStrength = (u_grainOverlay <= 1. ? u_grainOverlay : sqrt(u_grainOverlay)) * abs(grainOverlayV);
    grainOverlayStrength = pow(grainOverlayStrength, .8);
    color = mix(color, grainOverlayColor, min(1., .35 * grainOverlayStrength));
    opacity += .5 * grainOverlayStrength;
  }
  fragColor = vec4(color, clamp(opacity, 0., 1.));
}`;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    }
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const colorsFlat = new Float32Array(40);
    PARAMS.colors.slice(0, 10).forEach((hex, idx) => {
      const clean = hex.replace('#', '');
      const num = parseInt(clean, 16);
      colorsFlat.set([((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255, 1], idx * 4);
    });
    gl.uniform4fv(gl.getUniformLocation(prog, 'u_colors'), colorsFlat);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_colorsCount'), Math.min(PARAMS.colors.length, 10));
    gl.uniform1f(gl.getUniformLocation(prog, 'u_scale'), PARAMS.scale);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_rotation'), PARAMS.rotation);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_distortion'), PARAMS.distortion);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_swirl'), PARAMS.swirl);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_grainMixer'), PARAMS.grainMixer);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_grainOverlay'), PARAMS.grainOverlay);

    const uRes = gl.getUniformLocation(prog, 'u_resolution');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    let rafId = null;
    let simTime = 0;
    let lastNow = 0;

    function draw(now) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(mount.clientWidth * dpr));
      const h = Math.max(1, Math.floor(mount.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      if (lastNow) simTime += (now - lastNow) * 0.001 * effectiveSpeed;
      lastNow = now;
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, simTime);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (isHeroVisible && !document.hidden && effectiveSpeed > 0) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = null;
      }
    }

    onActiveChange = active => {
      if (active) {
        if (!rafId) {
          lastNow = 0;
          rafId = requestAnimationFrame(draw);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    draw(performance.now());
  }

  import('https://cdn.jsdelivr.net/npm/@paper-design/shaders@0.0.84/dist/index.js')
    .then(mod => {
      const { ShaderMount, meshGradientFragmentShader, getShaderColorFromString, ShaderFitOptions } = mod;
      const colors = PARAMS.colors.map(c => getShaderColorFromString(c));
      const instance = new ShaderMount(
        mount,
        meshGradientFragmentShader,
        {
          u_colors: colors,
          u_colorsCount: colors.length,
          u_distortion: PARAMS.distortion,
          u_swirl: PARAMS.swirl,
          u_grainMixer: PARAMS.grainMixer,
          u_grainOverlay: PARAMS.grainOverlay,
          u_fit: ShaderFitOptions.cover,
          u_scale: PARAMS.scale,
          u_rotation: PARAMS.rotation,
          u_originX: 0.5,
          u_originY: 0.5,
          u_offsetX: 0,
          u_offsetY: 0,
          u_worldWidth: 1280,
          u_worldHeight: 720
        },
        undefined,
        effectiveSpeed
      );
      onActiveChange = active => {
        if (typeof instance.setSpeed === 'function') {
          instance.setSpeed(active ? effectiveSpeed : 0);
        }
      };
      syncActive();
    })
    .catch(() => {
      mountPaperFallback();
    });
})();

// Contributors page live GitHub hydration (6-hour localStorage cache)
(function initContributorsGrid() {
  const grid = document.getElementById('contributorsGrid');
  if (!grid) return;

  const KEY = 'winrust_gh_contribs_v1';
  const TTL = 6 * 60 * 60 * 1000;

  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function render(items) {
    if (!Array.isArray(items) || !items.length) return;
    grid.innerHTML = items.slice(0, 24).map(c => {
      const commits = Number(c.contributions || 0);
      return `
        <a class="contrib-card" href="${esc(c.html_url || ('https://github.com/' + c.login))}" target="_blank" rel="noopener noreferrer">
          <img class="contrib-avatar" src="${esc(c.avatar_url)}" alt="${esc(c.login)} avatar" width="44" height="44" loading="lazy">
          <div class="contrib-info">
            <span class="contrib-name">@${esc(c.login)}</span>
            <span class="contrib-commits mono">${commits.toLocaleString('en-US')} ${commits === 1 ? 'commit' : 'commits'}</span>
          </div>
        </a>
      `;
    }).join('');
  }

  try {
    const cached = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (cached && Array.isArray(cached.items)) {
      render(cached.items);
      if (Date.now() - cached.ts < TTL) return;
    }
  } catch (e) {}

  fetch('https://api.github.com/repos/HuhDept/WinRust/contributors?per_page=24')
    .then(r => r.ok ? r.json() : null)
    .then(data => {
      if (Array.isArray(data) && data.length) {
        const compact = data.map(c => ({
          login: c.login,
          contributions: c.contributions,
          avatar_url: c.avatar_url,
          html_url: c.html_url
        }));
        try { localStorage.setItem(KEY, JSON.stringify({ ts: Date.now(), items: compact })); } catch (e) {}
        render(compact);
      }
    })
    .catch(() => {});
})();
