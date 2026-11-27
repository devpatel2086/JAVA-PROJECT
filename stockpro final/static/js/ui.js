/* =========================================================
   StockPro UI Utilities — JavaScript
   Sidebar · Toast · Loading · Format helpers
   ========================================================= */

const UI = (() => {

  /* ── HTML escaping ─────────────────────────────────────── */
  function esc(s) {
    return String(s ?? '')
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  /* ── Format helpers ────────────────────────────────────── */
  function fmt$$(val) {
    const n = parseFloat(val) || 0;
    return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtNum(n) {
    return parseInt(n || 0).toLocaleString('en-IN');
  }

  function fmtDate(dt) {
    if (!dt) return '—';
    return new Date(dt).toLocaleString('en-IN', {
      day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'
    });
  }

  function fmtDateShort(dt) {
    if (!dt) return '—';
    return new Date(dt).toLocaleDateString('en-IN', {
      day:'2-digit',month:'short',year:'numeric'
    });
  }

  /* ── Toast Notifications ───────────────────────────────── */
  let _stack = null;

  function _ensureStack() {
    if (!_stack) {
      _stack = document.createElement('div');
      _stack.className = 'toast-stack';
      document.body.appendChild(_stack);
    }
    return _stack;
  }

  const _toastIcons = {
    success:'bi-check-circle-fill',
    error:'bi-x-circle-fill',
    warning:'bi-exclamation-triangle-fill',
    info:'bi-info-circle-fill'
  };

  function toast(message, type = 'info', duration = 4000) {
    const stack = _ensureStack();
    const el    = document.createElement('div');
    el.className = `sp-toast ${type}`;
    el.innerHTML = `<i class="bi ${_toastIcons[type] || _toastIcons.info}"></i><span>${esc(message)}</span>`;
    stack.appendChild(el);

    setTimeout(() => {
      el.style.animation = 'slideOutR .2s ease forwards';
      setTimeout(() => el.remove(), 220);
    }, duration);
  }

  /* ── Button loading state ──────────────────────────────── */
  function btnLoad(btn, loading, label = 'Saving…') {
    if (loading) {
      btn._orig    = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML= `<span class="sp-spinner" style="width:13px;height:13px;border-width:2px;vertical-align:middle;"></span> ${esc(label)}`;
    } else {
      btn.disabled = false;
      if (btn._orig) btn.innerHTML = btn._orig;
    }
  }

  /* ── Inline alert ──────────────────────────────────────── */
  const _alertIcons = { error:'bi-x-circle', success:'bi-check-circle',
                        warning:'bi-exclamation-triangle', info:'bi-info-circle' };

  function alertBox(id, message, type = 'error') {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = `sp-alert ${type}`;
    el.innerHTML = `<i class="bi ${_alertIcons[type]}"></i><span>${esc(message)}</span>`;
    el.style.display = 'flex';
  }

  function alertHide(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  }

  /* ── Table helpers ─────────────────────────────────────── */
  function emptyRow(colspan, msg = 'No data found', icon = 'bi-inbox') {
    return `<tr><td colspan="${colspan}">
      <div class="sp-empty">
        <i class="bi ${icon}"></i>
        <h6>${esc(msg)}</h6>
        <p>Try adjusting your search or filters.</p>
      </div>
    </td></tr>`;
  }

  function loadingRow(colspan) {
    return `<tr><td colspan="${colspan}" class="text-center" style="padding:2.5rem">
      <span class="sp-spinner" style="border-color:#cbd5e1;border-top-color:#2563eb;width:24px;height:24px;"></span>
    </td></tr>`;
  }

  /* ── Sidebar renderer ──────────────────────────────────── */
  function renderSidebar(activePage) {
    const user = API.currentUser();
    if (!user) return;

    const initials = (user.fullName || user.email || 'U')
      .split(/\s+/).map(w => w[0]).slice(0,2).join('').toUpperCase();

    const rolePill = user.role === 'ADMIN'
      ? '<span class="sp-badge blue" style="font-size:.62rem">Admin</span>'
      : '<span class="sp-badge gray" style="font-size:.62rem">Staff</span>';

    const links = [
      { key:'dashboard',  href:'dashboard.html',  icon:'bi-speedometer2',      label:'Dashboard'       },
      { key:'products',   href:'products.html',   icon:'bi-boxes',             label:'Products'        },
      { key:'stock',      href:'stock.html',       icon:'bi-arrow-left-right',  label:'Stock Movements' },
      { key:'suppliers',  href:'suppliers.html',   icon:'bi-truck',             label:'Suppliers'       },
      { key:'reports',    href:'reports.html',     icon:'bi-bar-chart-line',    label:'Reports & Analytics' },
    ];

    const linksHtml = links.map(l => `
      <a href="${l.href}" class="sidebar-link ${activePage === l.key ? 'active' : ''}">
        <i class="bi ${l.icon}"></i><span>${l.label}</span>
      </a>`).join('');

    const html = `
    <nav class="sidebar" id="sp-sidebar">
      <div class="sidebar-brand">
        <div class="sidebar-logo"><i class="bi bi-box-seam"></i></div>
        <div>
          <div class="sidebar-brand-name">StockPro</div>
          <div class="sidebar-brand-sub">Industrial IMS</div>
        </div>
      </div>

      <div class="sidebar-nav">
        <div class="sidebar-section">Navigation</div>
        ${linksHtml}
      </div>

      <div class="sidebar-footer">
        <div class="sidebar-user-row">
          <div class="sidebar-avatar">${esc(initials)}</div>
          <div>
            <div class="sidebar-user-name">${esc(user.fullName || user.email)}</div>
            <div class="sidebar-user-role">${rolePill}</div>
          </div>
        </div>
        <button class="sidebar-signout" onclick="API.logout()">
          <i class="bi bi-box-arrow-right"></i> Sign Out
        </button>
      </div>
    </nav>`;

    const container = document.getElementById('sidebar-container');
    if (container) container.innerHTML = html;

    // Show demo-mode banner once if running without a real server
    if (API.isMock && API.isMock() && !sessionStorage.getItem('sp_banner_shown')) {
      sessionStorage.setItem('sp_banner_shown', '1');
      const bar = document.createElement('div');
      bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;padding:.45rem 1rem;' +
        'background:#1d4ed8;color:#fff;font-size:.78rem;text-align:center;' +
        'display:flex;align-items:center;justify-content:center;gap:.6rem';
      bar.innerHTML = '<i class="bi bi-database-check"></i> <strong>Demo Mode</strong> — running with built-in data (no server needed). All changes are saved locally in your browser.' +
        '<button onclick="this.parentElement.remove()" style="margin-left:1rem;background:rgba(255,255,255,.2);border:none;color:#fff;border-radius:4px;padding:.15rem .5rem;cursor:pointer">✕</button>';
      document.body.prepend(bar);
      // Push main content down
      document.body.style.paddingTop = bar.offsetHeight + 'px';
      setTimeout(() => {
        bar.style.transition='opacity .5s';
        bar.style.opacity='0';
        setTimeout(() => { bar.remove(); document.body.style.paddingTop=''; }, 500);
      }, 5000);
    }
  }

  /* ── Stock movement badge ──────────────────────────────── */
  function movBadge(type) {
    return type === 'IN'
      ? '<span class="sp-badge green"><i class="bi bi-arrow-down-circle-fill"></i> IN</span>'
      : '<span class="sp-badge red"><i class="bi bi-arrow-up-circle-fill"></i> OUT</span>';
  }

  /* ── Low-stock pill ────────────────────────────────────── */
  function lowStockPill(qty, reorder) {
    if (qty <= reorder) return ' <span class="low-stock-pill"><i class="bi bi-exclamation-triangle-fill"></i> LOW</span>';
    return '';
  }

  return {
    esc, fmt$$, fmtNum, fmtDate, fmtDateShort,
    toast, btnLoad, alertBox, alertHide,
    emptyRow, loadingRow,
    renderSidebar, movBadge, lowStockPill
  };

})();

// Convenience globals
const esc = UI.esc;
