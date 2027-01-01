/**
 * BetterRosales — Live Budget Transparency Portal (2020–2027)
 * Consumes BetterGov.ph Budget API (https://budget.bettergov.ph/api/v1)
 * Safe DOM rendering only (textContent / createElement; zero unsafe innerHTML).
 */
(function () {
  'use strict';

  const API_BASE = 'https://budget.bettergov.ph/api/v1';
  const ROSALES_CENTER = [15.8944, 120.6328];
  const DEO_OFFICE_NAME = 'Pangasinan 3rd District Engineering Office';
  const PAGE_LIMIT = 50;

  const state = {
    activeTab: 'projects',
    scope: 'rosales', // 'rosales' | 'deo'
    view: 'list', // 'list' | 'map'
    group: '',
    search: '',
    offset: 0,
    total: 0,
    sums: null,
    rows: [],
    allRowsForCharts: [],
    mapRows: [],
    mapLoadedScope: null,
    leafletMap: null,
    leafletLayer: null,
    districtsLoaded: false,
    gaaDeptsLoaded: false,
    gaaLoaded: false,
    gaaNextCursor: null,
    gaaRows: [],
    gaaLoading: false,
    charts: { totals: null, groups: null, top10: null },
  };

  /* ------------------------------------------------------------------------
     Safe DOM & Formatting Utilities
     ------------------------------------------------------------------------ */
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        const v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'className') {
          node.className = v;
        } else if (k === 'textContent') {
          node.textContent = v;
        } else if (k.startsWith('on') && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (v === true) {
          node.setAttribute(k, '');
        } else {
          node.setAttribute(k, String(v));
        }
      });
    }
    if (children !== undefined && children !== null) {
      const list = Array.isArray(children) ? children : [children];
      list.forEach(function (child) {
        if (child === null || child === undefined || child === false) return;
        if (typeof child === 'string' || typeof child === 'number') {
          node.appendChild(document.createTextNode(String(child)));
        } else {
          node.appendChild(child);
        }
      });
    }
    return node;
  }

  function clearNode(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function safeExternalUrl(raw) {
    if (!raw || typeof raw !== 'string') return null;
    try {
      const u = new URL(raw, window.location.origin);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
    } catch (_) {
      return null;
    }
    return null;
  }

  function formatPHP(amount) {
    if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
      return '—';
    }
    return '₱' + Math.round(Number(amount)).toLocaleString('en-PH');
  }

  function formatCompactPHP(amount) {
    if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
      return '—';
    }
    const n = Number(amount);
    const abs = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    if (abs >= 1e9) return sign + '₱' + (abs / 1e9).toFixed(2) + 'B';
    if (abs >= 1e6) return sign + '₱' + (abs / 1e6).toFixed(2) + 'M';
    if (abs >= 1e3) return sign + '₱' + (abs / 1e3).toFixed(1) + 'K';
    return sign + '₱' + Math.round(abs).toLocaleString('en-PH');
  }

  function badgeClassForGroup(group) {
    switch (group) {
      case 'house_only': return 'bp-badge--purple';
      case 'nep_only': return 'bp-badge--danger';
      case 'increased': return 'bp-badge--success';
      case 'decreased': return 'bp-badge--warning';
      case 'unchanged': return 'bp-badge--neutral';
      case 'scope_review': return 'bp-badge--info';
      default: return 'bp-badge--neutral';
    }
  }

  async function fetchJSON(url, timeoutMs) {
    const controller = new AbortController();
    const timer = window.setTimeout(function () {
      controller.abort();
    }, timeoutMs || 15000);
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error('HTTP ' + res.status + ' ' + (res.statusText || 'Request failed'));
      }
      return await res.json();
    } finally {
      window.clearTimeout(timer);
    }
  }

  /* ------------------------------------------------------------------------
     Tab Navigation & URL Sync
     ------------------------------------------------------------------------ */
  const VALID_TABS = ['projects', 'charts', 'offices', 'gaa', 'about'];

  function switchTab(tabId, skipUrlUpdate) {
    const target = VALID_TABS.includes(tabId) ? tabId : 'projects';
    state.activeTab = target;

    document.querySelectorAll('.bp-tab-btn').forEach(function (btn) {
      const isMatch = btn.getAttribute('data-tab') === target;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      btn.setAttribute('tabindex', isMatch ? '0' : '-1');
    });

    VALID_TABS.forEach(function (id) {
      const panel = document.getElementById('bp-tab-' + id);
      if (!panel) return;
      const isMatch = id === target;
      panel.hidden = !isMatch;
      panel.classList.toggle('is-active', isMatch);
    });

    if (!skipUrlUpdate && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', target);
      window.history.replaceState(null, '', url.pathname + url.search);
    }

    if (target === 'charts' && typeof window.__bpRenderCharts === 'function') {
      window.__bpRenderCharts();
    } else if (target === 'offices' && typeof window.__bpLoadOffices === 'function') {
      window.__bpLoadOffices();
    } else if (target === 'gaa' && typeof window.__bpInitGaa === 'function') {
      window.__bpInitGaa();
    }
  }

  function initTabs() {
    const tablist = document.querySelector('.bp-tablist');
    const buttons = Array.from(document.querySelectorAll('.bp-tab-btn'));

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-tab'));
      });
    });

    if (tablist) {
      tablist.addEventListener('keydown', function (e) {
        const idx = buttons.indexOf(document.activeElement);
        if (idx === -1) return;
        let next = -1;
        if (e.key === 'ArrowRight') next = (idx + 1) % buttons.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + buttons.length) % buttons.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = buttons.length - 1;
        if (next !== -1) {
          e.preventDefault();
          buttons[next].focus();
          switchTab(buttons[next].getAttribute('data-tab'));
        }
      });
    }

    const params = new URLSearchParams(window.location.search);
    const initialTab = params.get('tab') || (window.location.hash ? window.location.hash.replace('#', '') : 'projects');
    if (VALID_TABS.includes(initialTab)) {
      switchTab(initialTab, true);
    }
  }

  /* ------------------------------------------------------------------------
     Tab 1: FY 2027 Projects Explorer
     ------------------------------------------------------------------------ */
  function buildProjectsUrl(opts) {
    const params = new URLSearchParams();
    if (state.scope === 'rosales') {
      params.set('q', 'Rosales');
      params.set('region', 'I');
    } else {
      params.set('office', DEO_OFFICE_NAME);
    }
    if (opts && opts.group) params.set('group', opts.group);
    if (opts && opts.hasCoordinates) params.set('has_coordinates', '1');
    params.set('limit', String((opts && opts.limit) || PAGE_LIMIT));
    params.set('offset', String((opts && opts.offset) || 0));
    return API_BASE + '/hgab/2027/datasets/dpwh/projects?' + params.toString();
  }

  function updateScopeNotice() {
    const notice = document.getElementById('bp-scope-notice');
    const text = document.getElementById('bp-scope-notice-text');
    if (!notice || !text) return;
    clearNode(text);
    if (state.scope === 'rosales') {
      notice.className = 'bp-callout bp-callout--info';
      text.appendChild(document.createTextNode('Showing DPWH FY 2027 project lines in Region I whose titles mention '));
      text.appendChild(el('strong', { textContent: 'Rosales' }));
      text.appendChild(document.createTextNode(' (q=Rosales, region=I). NEP and House Bill 10858 are two versions of one budget—compare them, never add them.'));
    } else {
      notice.className = 'bp-callout bp-callout--warning';
      text.appendChild(document.createTextNode('Tier B Shared District Office: '));
      text.appendChild(el('strong', { textContent: 'DPWH Pangasinan 3rd DEO' }));
      text.appendChild(document.createTextNode(' is headquartered in Tumana, Rosales, but covers multiple municipalities across Pangasinan 5th & 6th Districts. These totals are shared across towns, not Rosales-only.'));
    }
  }

  function renderKpis(total, sums) {
    const elTotal = document.getElementById('bp-kpi-total');
    const elTotalSub = document.getElementById('bp-kpi-total-sub');
    const elNep = document.getElementById('bp-kpi-nep');
    const elNepSub = document.getElementById('bp-kpi-nep-sub');
    const elHouse = document.getElementById('bp-kpi-house');
    const elHouseSub = document.getElementById('bp-kpi-house-sub');
    const elDelta = document.getElementById('bp-kpi-delta');
    const elDeltaSub = document.getElementById('bp-kpi-delta-sub');

    const nepVal = sums && typeof sums.nep_php === 'number' ? sums.nep_php : 0;
    const houseVal = sums && typeof sums.hgab3_php === 'number'
      ? sums.hgab3_php
      : (sums && typeof sums.hgab2_php === 'number' ? sums.hgab2_php : 0);
    const diff = houseVal - nepVal;
    const pct = nepVal > 0 ? ((diff / nepVal) * 100).toFixed(1) : null;

    if (elTotal) elTotal.textContent = Number(total || 0).toLocaleString('en-PH');
    if (elTotalSub) {
      elTotalSub.textContent = state.scope === 'rosales'
        ? 'Region I title matches for Rosales'
        : 'All projects under Pangasinan 3rd DEO';
    }
    if (elNep) elNep.textContent = formatCompactPHP(nepVal);
    if (elNepSub) {
      const nepCount = sums && sums.rows_with_amount ? sums.rows_with_amount.nep : null;
      elNepSub.textContent = nepCount !== null ? nepCount + ' rows with NEP amount' : 'President\'s proposed budget';
    }
    if (elHouse) elHouse.textContent = formatCompactPHP(houseVal);
    if (elHouseSub) {
      const houseCount = sums && sums.rows_with_amount ? (sums.rows_with_amount.hgab3 ?? sums.rows_with_amount.hgab2) : null;
      elHouseSub.textContent = houseCount !== null ? houseCount + ' rows in House Bill 10858' : 'HGAB 3rd Reading';
    }
    if (elDelta) {
      elDelta.textContent = (diff > 0 ? '+' : '') + formatCompactPHP(diff);
      elDelta.classList.toggle('is-positive', diff > 0);
      elDelta.classList.toggle('is-negative', diff < 0);
    }
    if (elDeltaSub) {
      elDeltaSub.textContent = pct !== null
        ? (diff > 0 ? '+' : '') + pct + '% vs. NEP FY 2027'
        : 'House vs. NEP difference';
    }
  }

  function getFilteredRows() {
    const q = state.search.trim().toLowerCase();
    if (!q) return state.rows;
    return state.rows.filter(function (row) {
      const haystack = [row.title, row.program, row.pap, row.office, row.status_label, row.group_label]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderProjectsTable() {
    const tbody = document.getElementById('bp-projects-tbody');
    const countEl = document.getElementById('bp-results-count');
    if (!tbody) return;
    clearNode(tbody);

    const rows = getFilteredRows();
    if (countEl) {
      const start = state.total === 0 ? 0 : state.offset + 1;
      const end = Math.min(state.offset + state.rows.length, state.total);
      countEl.textContent = state.search.trim()
        ? 'Showing ' + rows.length + ' matching rows on this page (of ' + state.total + ' total)'
        : 'Showing ' + start + '–' + end + ' of ' + state.total + ' FY 2027 projects';
    }

    if (!rows.length) {
      tbody.appendChild(
        el('tr', null, [
          el('td', { colspan: '6', className: 'bp-loading-cell', textContent: 'No FY 2027 projects matched the current filter.' }),
        ])
      );
      return;
    }

    rows.forEach(function (row) {
      const nep = row.nep_php;
      const house = row.hgab3_php !== undefined && row.hgab3_php !== null ? row.hgab3_php : row.house_php;
      const delta = typeof row.delta_php === 'number'
        ? row.delta_php
        : ((house || 0) - (nep || 0));

      let deltaClass = 'bp-delta-zero';
      let deltaText = '₱0';
      if (delta > 0) {
        deltaClass = 'bp-delta-pos';
        deltaText = '+' + formatPHP(delta);
      } else if (delta < 0) {
        deltaClass = 'bp-delta-neg';
        deltaText = '-' + formatPHP(Math.abs(delta));
      }

      const tr = el('tr', {
        className: 'bp-project-row',
        tabindex: '0',
        'aria-label': 'Inspect details for ' + (row.title || 'project'),
        onClick: function () {
          if (typeof window.__bpOpenProjectDetail === 'function') {
            window.__bpOpenProjectDetail(row);
          }
        },
        onKeydown: function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (typeof window.__bpOpenProjectDetail === 'function') {
              window.__bpOpenProjectDetail(row);
            }
          }
        },
      }, [
        el('td', null, [
          el('div', { className: 'bp-project-title', textContent: row.title || 'Untitled Project' }),
          el('div', {
            className: 'bp-project-sub',
            textContent: [row.program, row.pap].filter(Boolean).join(' · ') || 'DPWH FY 2027',
          }),
        ]),
        el('td', null, [
          el('span', { textContent: row.office || 'DPWH' }),
        ]),
        el('td', null, [
          el('span', {
            className: 'bp-badge ' + badgeClassForGroup(row.bridge_group),
            textContent: row.status_label || row.group_label || row.bridge_group || 'Listed',
          }),
        ]),
        el('td', { className: 'bp-num', textContent: formatPHP(nep) }),
        el('td', { className: 'bp-num', textContent: formatPHP(house) }),
        el('td', { className: 'bp-num ' + deltaClass, textContent: deltaText }),
      ]);

      tbody.appendChild(tr);
    });
  }

  function renderPagination() {
    const prevBtn = document.getElementById('bp-page-prev');
    const nextBtn = document.getElementById('bp-page-next');
    const infoEl = document.getElementById('bp-page-info');
    const totalPages = Math.max(1, Math.ceil(state.total / PAGE_LIMIT));
    const currentPage = Math.floor(state.offset / PAGE_LIMIT) + 1;

    if (prevBtn) prevBtn.disabled = state.offset <= 0;
    if (nextBtn) nextBtn.disabled = state.offset + PAGE_LIMIT >= state.total;
    if (infoEl) infoEl.textContent = 'Page ' + currentPage + ' of ' + totalPages;
  }

  async function loadProjects() {
    const tbody = document.getElementById('bp-projects-tbody');
    const errBox = document.getElementById('bp-projects-error');
    const errMsg = document.getElementById('bp-projects-error-msg');
    if (errBox) errBox.hidden = true;

    if (tbody) {
      clearNode(tbody);
      tbody.appendChild(
        el('tr', null, [
          el('td', { colspan: '6', className: 'bp-loading-cell' }, [
            el('span', { className: 'bp-spinner', 'aria-hidden': 'true' }),
            'Fetching live FY 2027 projects from BetterGov.ph…',
          ]),
        ])
      );
    }

    try {
      const url = buildProjectsUrl({
        group: state.group,
        limit: PAGE_LIMIT,
        offset: state.offset,
      });
      const json = await fetchJSON(url, 15000);
      const payload = json && json.data ? json.data : {};
      state.rows = Array.isArray(payload.rows) ? payload.rows : [];
      state.total = typeof payload.total === 'number' ? payload.total : state.rows.length;
      state.sums = payload.sums || null;

      if (!state.group && state.offset === 0) {
        state.allRowsForCharts = state.rows.slice();
      }

      renderKpis(state.total, state.sums);
      renderProjectsTable();
      renderPagination();

      if (state.activeTab === 'charts' && typeof window.__bpRenderCharts === 'function') {
        window.__bpRenderCharts();
      }
    } catch (err) {
      if (errBox) errBox.hidden = false;
      if (errMsg) {
        errMsg.textContent = 'The BetterGov.ph Budget API could not be reached (' + (err && err.message ? err.message : 'Network error') + ').';
      }
      if (tbody) {
        clearNode(tbody);
        tbody.appendChild(
          el('tr', null, [
            el('td', { colspan: '6', className: 'bp-loading-cell', textContent: 'Unable to load projects. Use "Try Again" above.' }),
          ])
        );
      }
    }
  }

  function initProjectsControls() {
    document.querySelectorAll('.bp-scope-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextScope = btn.getAttribute('data-scope');
        if (!nextScope || nextScope === state.scope) return;
        state.scope = nextScope;
        state.offset = 0;
        state.mapLoadedScope = null;

        document.querySelectorAll('.bp-scope-btn').forEach(function (b) {
          const active = b.getAttribute('data-scope') === nextScope;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        updateScopeNotice();
        loadProjects();
        if (state.view === 'map' && typeof window.__bpLoadMap === 'function') {
          window.__bpLoadMap();
        }
      });
    });

    const pillContainer = document.getElementById('bp-group-pills');
    if (pillContainer) {
      pillContainer.addEventListener('click', function (e) {
        const btn = e.target.closest('.bp-pill');
        if (!btn) return;
        state.group = btn.getAttribute('data-group') || '';
        state.offset = 0;
        pillContainer.querySelectorAll('.bp-pill').forEach(function (p) {
          p.classList.toggle('is-active', p === btn);
        });
        loadProjects();
      });
    }

    const searchInput = document.getElementById('bp-search-input');
    const searchClear = document.getElementById('bp-search-clear');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.search = searchInput.value;
        if (searchClear) searchClear.hidden = !state.search;
        renderProjectsTable();
      });
    }
    if (searchClear && searchInput) {
      searchClear.addEventListener('click', function () {
        searchInput.value = '';
        state.search = '';
        searchClear.hidden = true;
        renderProjectsTable();
        searchInput.focus();
      });
    }

    const prevBtn = document.getElementById('bp-page-prev');
    const nextBtn = document.getElementById('bp-page-next');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (state.offset >= PAGE_LIMIT) {
          state.offset -= PAGE_LIMIT;
          loadProjects();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (state.offset + PAGE_LIMIT < state.total) {
          state.offset += PAGE_LIMIT;
          loadProjects();
        }
      });
    }

    const retryBtn = document.getElementById('bp-projects-retry');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () {
        loadProjects();
      });
    }

    document.querySelectorAll('.bp-view-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextView = btn.getAttribute('data-view');
        if (!nextView || nextView === state.view) return;
        state.view = nextView;
        document.querySelectorAll('.bp-view-btn').forEach(function (b) {
          const active = b.getAttribute('data-view') === nextView;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        const listEl = document.getElementById('bp-projects-list-view');
        const mapEl = document.getElementById('bp-projects-map-view');
        if (listEl) listEl.hidden = nextView !== 'list';
        if (mapEl) mapEl.hidden = nextView !== 'map';
        if (nextView === 'map' && typeof window.__bpLoadMap === 'function') {
          window.__bpLoadMap();
        }
      });
    });
  }

  /* Expose shared helpers/state for subsequent modular extensions */
  window.__bp = {
    API_BASE: API_BASE,
    ROSALES_CENTER: ROSALES_CENTER,
    DEO_OFFICE_NAME: DEO_OFFICE_NAME,
    state: state,
    el: el,
    clearNode: clearNode,
    safeExternalUrl: safeExternalUrl,
    formatPHP: formatPHP,
    formatCompactPHP: formatCompactPHP,
    badgeClassForGroup: badgeClassForGroup,
    fetchJSON: fetchJSON,
    switchTab: switchTab,
    buildProjectsUrl: buildProjectsUrl,
    updateScopeNotice: updateScopeNotice,
    loadProjects: loadProjects,
  };

  document.addEventListener('DOMContentLoaded', function () {
    initTabs();
    initProjectsControls();
    updateScopeNotice();
    loadProjects();
  });
})();
