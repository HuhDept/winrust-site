// Shared site chrome (Header, Mobile Nav, Footer, Try Modal, Toast, Live GitHub stats)
// Single source of truth so nav and footer never duplicate across pages.
(function initSiteChrome() {
  const path = (window.location.pathname || '').toLowerCase();
  const page = path.endsWith('components.html') ? 'components'
    : path.endsWith('benchmarks.html') ? 'benchmarks'
    : path.endsWith('docs.html') ? 'docs'
    : path.endsWith('releases.html') ? 'releases'
    : path.endsWith('about.html') ? 'about'
    : path.endsWith('contributors.html') ? 'contributors'
    : path.endsWith('privacy.html') ? 'privacy'
    : path.endsWith('security.html') ? 'security'
    : 'home';

  function logoSvg(prefix, size) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="${prefix}_tile" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0%" stop-color="#282B35"/><stop offset="100%" stop-color="#15171D"/></linearGradient>
        <linearGradient id="${prefix}_rim" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/><stop offset="55%" stop-color="#494d59" stop-opacity="0.36"/><stop offset="100%" stop-color="#282B35" stop-opacity="0.22"/></linearGradient>
        <linearGradient id="${prefix}_win" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0A84FF"/><stop offset="100%" stop-color="#0078D4"/></linearGradient>
        <linearGradient id="${prefix}_rust" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#EA5B25"/><stop offset="100%" stop-color="#B7410E"/></linearGradient>
        <clipPath id="${prefix}_right"><rect x="1.5" y="-60" width="58.5" height="120"/></clipPath>
        <mask id="${prefix}_holes">
          <rect x="-60" y="-60" width="120" height="120" fill="white"/>
          <circle cx="0" cy="-40" r="3.2" fill="black"/>
          <circle cx="0" cy="-40" r="3.2" fill="black" transform="rotate(72)"/>
          <circle cx="0" cy="-40" r="3.2" fill="black" transform="rotate(144)"/>
          <circle cx="0" cy="-40" r="3.2" fill="black" transform="rotate(216)"/>
          <circle cx="0" cy="-40" r="3.2" fill="black" transform="rotate(288)"/>
        </mask>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#${prefix}_tile)" stroke="url(#${prefix}_rim)" stroke-width="1.4"/>
      <path d="M16 3.2h32" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1.1" stroke-linecap="round"/>
      <rect x="11" y="11" width="19.5" height="19.5" rx="3" fill="url(#${prefix}_win)"/>
      <rect x="11" y="33.5" width="19.5" height="19.5" rx="3" fill="url(#${prefix}_win)"/>
      <g transform="translate(32,32) scale(0.42)" clip-path="url(#${prefix}_right)">
        <path fill="url(#${prefix}_rust)" stroke="url(#${prefix}_rust)" stroke-width="1.2" stroke-linejoin="round" d="M -9,-15 H 4 C 12,-15 12,-7 4,-7 H -9 Z M -40,22 H 0 V 11 H -9 V 3 H 1 C 12,3 6,22 15,22 H 40 V 3 H 34 V 5 C 34,13 25,12 24,7 C 23,2 19,-2 18,-2 C 33,-10 24,-26 12,-26 H -35 V -15 H -25 V 11 H -40 Z"/>
        <g mask="url(#${prefix}_holes)">
          <circle r="43" fill="none" stroke="url(#${prefix}_rust)" stroke-width="9.5"/>
          <g fill="url(#${prefix}_rust)" stroke="url(#${prefix}_rust)" stroke-width="2.5" stroke-linejoin="round">
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(-78.75)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(-67.5)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(-56.25)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(-45)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(-33.75)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(-22.5)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(-11.25)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(0)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(11.25)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(22.5)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(33.75)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(45)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(56.25)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(67.5)"/>
            <polygon points="46,3.2 52,0 46,-3.2" transform="rotate(78.75)"/>
          </g>
          <g fill="url(#${prefix}_rust)" stroke="url(#${prefix}_rust)" stroke-width="5" stroke-linejoin="round">
            <polygon points="-7,-42 0,-35 7,-42" transform="rotate(72)"/>
            <polygon points="-7,-42 0,-35 7,-42" transform="rotate(144)"/>
          </g>
        </g>
      </g>
    </svg>`;
  }

  const navLink = (key, href, label) => {
    const active = page === key;
    return `<a href="${href}"${active ? ' class="active" aria-current="page"' : ''}>${label}</a>`;
  };

  const headerEl = document.getElementById('siteHeader');
  if (headerEl) {
    headerEl.innerHTML = `
      <div class="wrap topbar-inner">
        <div class="nav-left">
          <a class="logo" href="index.html">
            ${logoSvg('wr_nav', 28)}
            <span>WinRust</span>
          </a>
          <nav class="nav-links" aria-label="Primary">
            ${navLink('components', 'components.html', 'Components')}
            ${navLink('benchmarks', 'benchmarks.html', 'Benchmarks')}
            ${navLink('docs', 'docs.html', 'Docs')}
            ${navLink('releases', 'releases.html', 'Releases')}
          </nav>
        </div>
        <div class="nav-right">
          <a class="gh-link hide-sm mono tnum" href="https://github.com/HuhDept/WinRust" target="_blank" rel="noopener noreferrer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-1.95c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.26 5.67.42.36.79 1.07.79 2.15v3.19c0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>
            <span id="navStarCount">8.3K</span>
          </a>
          <a class="btn-dark hide-sm" href="https://discord.gg/5H4r7kBsxP" target="_blank" rel="noopener noreferrer">Discord</a>
          <a class="btn-primary-sm" id="navDownloadBtn" href="https://github.com/HuhDept/WinRust/releases/latest" target="_blank" rel="noopener noreferrer">Download</a>
          <button type="button" class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="mobileNav">Menu</button>
        </div>
      </div>
      <div class="scroll-progress" id="scrollProgress" aria-hidden="true"></div>
      <div class="mobile-nav" id="mobileNav">
        ${navLink('home', 'index.html', 'Home')}
        ${navLink('components', 'components.html', 'Components')}
        ${navLink('benchmarks', 'benchmarks.html', 'Benchmarks')}
        ${navLink('docs', 'docs.html', 'Docs')}
        ${navLink('releases', 'releases.html', 'Releases')}
        <a href="https://github.com/HuhDept/WinRust" target="_blank" rel="noopener noreferrer" id="mobileGhLink">GitHub (8.3K)</a>
      </div>
    `;
  }

  const footerEl = document.getElementById('siteFooter');
  if (footerEl) {
    footerEl.innerHTML = `
      <div class="wrap">
        <div class="footer-grid">
          <div>
            <a class="logo" href="index.html">
              ${logoSvg('wr_foot', 26)}
              <span>WinRust</span>
            </a>
            <p style="margin-top:12px;font-size:13.5px;color:var(--text-muted);max-width:30ch;">
              Native Windows 10 &amp; 11 shell replacement in Rust. Zero .NET, zero Electron.
            </p>
          </div>
          <div class="footer-col">
            <h4>Product</h4>
            <ul>
              <li><a href="components.html">Components</a></li>
              <li><a href="benchmarks.html">Benchmarks</a></li>
              <li><a href="docs.html">Install &amp; Docs</a></li>
              <li><a href="releases.html">Releases</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Guides</h4>
            <ul>
              <li><a href="docs.html#install">Quick Install</a></li>
              <li><a href="docs.html#verify">Verify Checksums</a></li>
              <li><a href="docs.html#build">Build from Source</a></li>
              <li><a href="docs.html#rollback">Rollback to Stock</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Community</h4>
            <ul>
              <li><a href="https://github.com/HuhDept/WinRust" target="_blank" rel="noopener noreferrer">Source Code</a></li>
              <li><a href="https://discord.gg/5H4r7kBsxP" target="_blank" rel="noopener noreferrer">Discord (EN / RU)</a></li>
              <li><a href="https://github.com/HuhDept/WinRust/issues/new" target="_blank" rel="noopener noreferrer">Report a Bug</a></li>
              <li><a href="https://github.com/HuhDept/WinRust/blob/main/ROADMAP.md" target="_blank" rel="noopener noreferrer">Roadmap</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Legal &amp; About</h4>
            <ul>
              <li><a href="about.html">About WinRust</a></li>
              <li><a href="contributors.html">Contributors</a></li>
              <li><a href="privacy.html">Privacy Policy</a></li>
              <li><a href="security.html">Security Policy</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom mono">
          <div class="footer-meta-group">
            <a href="https://github.com/HuhDept/WinRust" target="_blank" rel="noopener noreferrer">github.com/HuhDept/WinRust</a>
            <span class="meta-sep" aria-hidden="true"></span>
            <span>&copy; 2026 HuhDept</span>
          </div>
          <div class="footer-meta-group">
            <span>License: <a href="https://github.com/HuhDept/WinRust/blob/main/LICENSE-MIT" target="_blank" rel="noopener noreferrer">MIT</a> / <a href="https://github.com/HuhDept/WinRust/blob/main/LICENSE-APACHE" target="_blank" rel="noopener noreferrer">Apache-2.0</a></span>
            <span class="meta-sep" aria-hidden="true"></span>
            <a class="version-link" id="footerVersionTag" href="releases.html">v0.8.8</a>
          </div>
        </div>
      </div>
    `;
  }

  // Shared Toast & Try Modal
  if (!document.getElementById('toast')) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.id = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }

  let toastTimer = null;
  window.showToast = function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
  };

  function fallbackCopy(txt) {
    const ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); window.showToast('Copied to clipboard'); } catch (e) {}
    ta.remove();
  }

  window.copyText = function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => window.showToast('Copied to clipboard')).catch(() => fallbackCopy(txt));
    } else {
      fallbackCopy(txt);
    }
  };

  // Wire any [data-copy] buttons across all pages
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-copy]');
    if (btn) window.copyText(btn.getAttribute('data-copy'));
  });

  // Mobile menu
  const menuBtn = document.getElementById('menuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }));
  }

  // Try modal (only injected if a page has #openTryBtn)
  const openTryBtn = document.getElementById('openTryBtn');
  if (openTryBtn && !document.getElementById('tryModal')) {
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.id = 'tryModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'tryModalTitle');
    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-top">
          <h3 id="tryModalTitle">Try WinRust</h3>
          <button class="modal-close" type="button" id="closeTryBtn" aria-label="Close">&times;</button>
        </div>
        <p class="modal-desc">
          Download the official Windows installer from GitHub Releases, or install the default suite and rust-explorer directly from PowerShell.
        </p>
        <div class="modal-cmd mono">
          <code>plugin-launcher install all rust-explorer --yes</code>
          <button class="btn-dark" type="button" data-copy="plugin-launcher install all rust-explorer --yes" style="height:28px;padding:0 10px;font-size:12px;">Copy</button>
        </div>
        <div class="modal-actions">
          <a class="shiny-cta" style="padding:0.65rem 1.35rem;font-size:0.9rem;" href="https://github.com/HuhDept/WinRust/releases/latest" target="_blank" rel="noopener noreferrer">
            <span>
              <svg class="dl-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download WinRust.exe
            </span>
          </a>
          <a class="btn-dark" style="height:40px;padding:0 16px;" href="docs.html">Read install guide</a>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    const closeBtn = document.getElementById('closeTryBtn');
    const close = () => modal.classList.remove('open');
    openTryBtn.addEventListener('click', () => { modal.classList.add('open'); closeBtn.focus(); });
    closeBtn.addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
  }


  // Live GitHub stats + lifetime WinRust.exe downloads (cached in localStorage for 6 hours)
  const STATS_CACHE_KEY = 'winrust_gh_stats_v2';
  const STATS_TTL_MS = 6 * 60 * 60 * 1000;

  function formatRoundedDownloads(count) {
    if (typeof count !== 'number' || count <= 0) return '191K+';
    if (count >= 1000000) return (count / 1000000).toFixed(1).replace(/\.0$/, '') + 'M+';
    if (count >= 1000) return Math.floor(count / 1000) + 'K+';
    return String(count);
  }

  function applyStats(stats) {
    if (!stats) return;
    window.__WINRUST_STATS__ = stats;
    const { repo, rel, totalDownloads } = stats;

    if (repo && typeof repo.stargazers_count === 'number') {
      const shortStars = repo.stargazers_count >= 1000
        ? (repo.stargazers_count / 1000).toFixed(1) + 'K'
        : String(repo.stargazers_count);
      const navStar = document.getElementById('navStarCount');
      const mobGh = document.getElementById('mobileGhLink');
      if (navStar) navStar.textContent = shortStars;
      if (mobGh) mobGh.textContent = 'GitHub (' + shortStars + ')';
    }
    if (rel && rel.tag_name) {
      const finalDl = document.getElementById('finalDlText');
      const heroVer = document.getElementById('heroVersionTag');
      const footVer = document.getElementById('footerVersionTag');
      if (finalDl) finalDl.textContent = 'Download WinRust.exe (' + rel.tag_name + ')';
      if (heroVer) heroVer.textContent = rel.tag_name;
      if (footVer) footVer.textContent = rel.tag_name;
    }
    if (typeof totalDownloads === 'number' && totalDownloads > 0) {
      const heroDl = document.getElementById('heroDownloadCount');
      const relTotal = document.getElementById('releasesTotalDownloads');
      if (heroDl) heroDl.textContent = formatRoundedDownloads(totalDownloads);
      if (relTotal) relTotal.textContent = totalDownloads.toLocaleString('en-US');
    }
    window.dispatchEvent(new CustomEvent('winrust:stats', { detail: stats }));
  }

  window.applyWinRustStats = function () {
    if (window.__WINRUST_STATS__) applyStats(window.__WINRUST_STATS__);
  };

  let cachedStats = null;
  try {
    const raw = JSON.parse(localStorage.getItem(STATS_CACHE_KEY) || 'null');
    if (raw && typeof raw.ts === 'number') {
      cachedStats = raw;
      if (Date.now() - raw.ts < STATS_TTL_MS) {
        applyStats(raw);
        return;
      }
      // Show stale cache immediately while refreshing in the background
      applyStats(raw);
    }
  } catch (e) {}

  Promise.all([
    fetch('https://api.github.com/repos/HuhDept/WinRust').then(r => r.ok ? r.json() : null).catch(() => null),
    fetch('https://api.github.com/repos/HuhDept/WinRust/releases?per_page=100').then(r => r.ok ? r.json() : null).catch(() => null)
  ]).then(([repoRaw, releasesRaw]) => {
    const repo = repoRaw && typeof repoRaw.stargazers_count === 'number'
      ? { stargazers_count: repoRaw.stargazers_count, forks_count: repoRaw.forks_count }
      : (cachedStats ? cachedStats.repo : null);

    let rel = cachedStats ? cachedStats.rel : null;
    let totalDownloads = cachedStats ? cachedStats.totalDownloads : null;
    let recentReleases = cachedStats ? cachedStats.recentReleases : null;

    if (Array.isArray(releasesRaw) && releasesRaw.length) {
      let sum = 0;
      releasesRaw.forEach(item => {
        (item.assets || []).forEach(asset => {
          if ((asset.name || '').toLowerCase() === 'winrust.exe') {
            sum += asset.download_count || 0;
          }
        });
      });
      totalDownloads = sum;
      const latest = releasesRaw[0];
      rel = { tag_name: latest.tag_name, html_url: latest.html_url };
      recentReleases = releasesRaw.slice(0, 8).map(item => {
        const exe = (item.assets || []).find(a => (a.name || '').toLowerCase() === 'winrust.exe')
          || (item.assets || []).find(a => /\.exe$/i.test(a.name || ''));
        return {
          tag_name: item.tag_name,
          name: item.name,
          published_at: item.published_at,
          prerelease: !!item.prerelease,
          html_url: item.html_url,
          body: (item.body || '').slice(0, 1000),
          exeName: exe ? exe.name : '',
          exeUrl: exe ? exe.browser_download_url : '',
          exeDownloads: exe ? (exe.download_count || 0) : 0
        };
      });
    }

    if (repo || rel || totalDownloads) {
      const payload = { ts: Date.now(), repo, rel, totalDownloads, recentReleases };
      try { localStorage.setItem(STATS_CACHE_KEY, JSON.stringify(payload)); } catch (e) {}
      applyStats(payload);
    }
  }).catch(() => {});
})();
