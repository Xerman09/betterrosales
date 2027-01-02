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
    drawerMap: null,
    barangayLookup: null,
    rosalesBoundary: null,
    districtsLoaded: false,
    gaaDeptsLoaded: false,
    gaaDepts: [
      { id: '18', label: '18 — Department of Public Works and Highways (DPWH)' },
    ],
    gaaLoaded: false,
    gaaNextCursor: null,
    gaaRows: [],
    gaaLoading: false,
    charts: { totals: null, groups: null, top10: null, lguHistory: null },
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
    const elDeltaCard = document.getElementById('bp-kpi-delta-card');
    const elDeltaPct = document.getElementById('bp-kpi-delta-pct');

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
    if (elDeltaCard) {
      elDeltaCard.classList.toggle('is-positive', diff > 0);
      elDeltaCard.classList.toggle('is-negative', diff < 0);
    }
    if (elDeltaPct) {
      elDeltaPct.textContent = pct !== null ? (diff > 0 ? '+' : '') + pct + '%' : 'House vs. NEP';
    }
    if (elDeltaSub) {
      elDeltaSub.textContent = pct !== null
        ? (diff > 0 ? 'Increase' : (diff < 0 ? 'Decrease' : 'Unchanged')) + ' vs. NEP FY 2027'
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
        el('div', { className: 'bp-loading-cell', textContent: 'No FY 2027 projects matched the current filter.' })
      );
      return;
    }

    rows.forEach(function (row) {
      const nep = row.nep_php;
      const house = row.hgab3_php !== undefined && row.hgab3_php !== null ? row.hgab3_php : row.house_php;
      const primaryAmount = (house !== null && house !== undefined) ? house : nep;
      const delta = typeof row.delta_php === 'number'
        ? row.delta_php
        : ((house || 0) - (nep || 0));

      const statusText = (row.status_label || row.group_label || row.bridge_group || 'LISTED').toUpperCase();
      const rawPdf = row.pdf_url && (row.pdf_url.hgab3 || row.pdf_url.hgab2 || row.pdf_url.nep);
      const safePdfUrl = safeExternalUrl(rawPdf);
      const hasCoords = typeof row.lat === 'number' && typeof row.lon === 'number';

      const tagChildren = [
        el('span', { className: 'bp-ledger-tag bp-ledger-tag--fy', textContent: 'FY 2027 DPWH' }),
        el('span', { className: 'bp-ledger-tag bp-ledger-tag--status', textContent: statusText }),
      ];
      if (hasCoords) {
        tagChildren.push(
          el('span', { className: 'bp-ledger-tag bp-ledger-tag--geo', title: 'Includes GPS coordinates' }, [
            el('i', { className: 'bi bi-geo-alt-fill', 'aria-hidden': 'true' }),
            'MAPPED',
          ])
        );
      }

      const rightChildren = [
        el('div', { className: 'bp-ledger-amount-wrap' }, [
          el('strong', { className: 'bp-ledger-amount', textContent: formatPHP(primaryAmount) }),
          (nep !== null && nep !== undefined && house !== null && house !== undefined && delta !== 0)
            ? el('span', {
                className: 'bp-ledger-delta ' + (delta > 0 ? 'bp-delta-pos' : 'bp-delta-neg'),
                textContent: (delta > 0 ? '+' : '-') + formatCompactPHP(Math.abs(delta)) + ' vs. NEP',
              })
            : null,
        ]),
      ];

      if (safePdfUrl) {
        rightChildren.push(
          el('a', {
            href: safePdfUrl,
            target: '_blank',
            rel: 'noopener noreferrer',
            className: 'bp-ledger-pdf-btn',
            'aria-label': 'Open official PDF for ' + (row.title || 'project'),
            onClick: function (e) { e.stopPropagation(); },
          }, [
            el('i', { className: 'bi bi-file-earmark-pdf', 'aria-hidden': 'true' }),
            'PDF',
          ])
        );
      } else {
        rightChildren.push(
          el('button', {
            type: 'button',
            className: 'bp-ledger-pdf-btn bp-ledger-pdf-btn--muted',
            textContent: 'DETAILS',
            onClick: function (e) {
              e.stopPropagation();
              if (typeof window.__bpOpenProjectDetail === 'function') {
                window.__bpOpenProjectDetail(row);
              }
            },
          })
        );
      }

      const item = el('article', {
        className: 'bp-project-row bp-ledger-row',
        role: 'listitem',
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
        el('div', { className: 'bp-ledger-left' }, [
          el('div', { className: 'bp-ledger-tags' }, tagChildren),
          el('h3', { className: 'bp-ledger-title', textContent: row.title || 'Untitled Project' }),
          el('div', {
            className: 'bp-ledger-sub',
            textContent: [row.office, row.program].filter(Boolean).join(' · '),
          }),
        ]),
        el('div', { className: 'bp-ledger-right' }, rightChildren),
      ]);

      tbody.appendChild(item);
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
        el('div', { className: 'bp-loading-cell' }, [
          el('span', { className: 'bp-spinner', 'aria-hidden': 'true' }),
          'Fetching live FY 2027 projects from BetterGov.ph…',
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
          el('div', { className: 'bp-loading-cell', textContent: 'Unable to load projects. Use "Try Again" above.' })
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
          const active = p === btn;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-pressed', active ? 'true' : 'false');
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

  /* ------------------------------------------------------------------------
     Phase 1.2: Interactive Leaflet Map & Project Detail Drawer
     ------------------------------------------------------------------------ */
  function markerColorForGroup(group) {
    switch (group) {
      case 'house_only': return '#7c3aed';
      case 'nep_only': return '#dc2626';
      case 'increased': return '#059669';
      case 'decreased': return '#d97706';
      case 'scope_review': return '#0284c7';
      default: return '#0032a0';
    }
  }

  async function ensureRosalesBoundary() {
    if (state.rosalesBoundary) return state.rosalesBoundary;
    try {
      const json = await fetchJSON('../data/rosales-gis.json', 8000);
      if (json && json.boundary && json.boundary.type && json.boundary.coordinates) {
        state.rosalesBoundary = json.boundary;
      }
    } catch (_) {
      state.rosalesBoundary = null;
    }
    return state.rosalesBoundary;
  }

  function addRosalesBoundaryToMap(map) {
    if (!map || !window.L) return;
    ensureRosalesBoundary().then(function (boundary) {
      if (!boundary || !map || !map._container) return;
      try {
        const layer = window.L.geoJSON(boundary, {
          interactive: false,
          style: {
            color: '#0032a0',
            weight: 2.5,
            opacity: 0.9,
            dashArray: '6 4',
            fillColor: '#0032a0',
            fillOpacity: 0.08,
          },
        }).addTo(map);
        if (typeof layer.bringToBack === 'function') layer.bringToBack();
      } catch (_) {}
    });
  }

  function ensureLeafletMap() {
    const mapEl = document.getElementById('bp-leaflet-map');
    if (!mapEl) return null;
    if (!window.L) {
      clearNode(mapEl);
      mapEl.appendChild(
        el('div', { className: 'bp-loading-card' }, [
          'Map library unavailable. ',
          el('a', {
            href: 'https://www.openstreetmap.org/?mlat=15.8944&mlon=120.6328#map=12/15.8944/120.6328',
            target: '_blank',
            rel: 'noopener noreferrer',
            textContent: 'Open Rosales in OpenStreetMap',
          }),
        ])
      );
      return null;
    }
    if (!state.leafletMap) {
      state.leafletMap = window.L.map(mapEl, { scrollWheelZoom: true }).setView(ROSALES_CENTER, 12);
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(state.leafletMap);
      addRosalesBoundaryToMap(state.leafletMap);
      state.leafletLayer = window.L.layerGroup().addTo(state.leafletMap);
    }
    window.setTimeout(function () {
      if (state.leafletMap) state.leafletMap.invalidateSize();
    }, 80);
    return state.leafletMap;
  }

  function pointInRing(lon, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1];
      const xj = ring[j][0], yj = ring[j][1];
      const intersect = ((yi > lat) !== (yj > lat)) &&
        (lon < ((xj - xi) * (lat - yi)) / ((yj - yi) || 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function isPointInRosalesBoundary(lat, lon) {
    const b = state.rosalesBoundary;
    if (!b || !b.type || !b.coordinates) return true; // If boundary unavailable, don't override
    if (b.type === 'Polygon') {
      if (!pointInRing(lon, lat, b.coordinates[0])) return false;
      for (let h = 1; h < b.coordinates.length; h++) {
        if (pointInRing(lon, lat, b.coordinates[h])) return false;
      }
      return true;
    }
    if (b.type === 'MultiPolygon') {
      return b.coordinates.some(function (poly) {
        if (!pointInRing(lon, lat, poly[0])) return false;
        for (let h = 1; h < poly.length; h++) {
          if (pointInRing(lon, lat, poly[h])) return false;
        }
        return true;
      });
    }
    return true;
  }

  function resolveProjectLocation(data) {
    const hasRawGps = typeof data.lat === 'number' && typeof data.lon === 'number' &&
      Number.isFinite(data.lat) && Number.isFinite(data.lon);
    const matchedBrgys = matchBarangaysInTitle(data.title);
    const mentionsRosales = /rosales/i.test(String(data.title || '')) || state.scope === 'rosales';

    if (hasRawGps) {
      const inside = isPointInRosalesBoundary(data.lat, data.lon);
      if (!inside && mentionsRosales && matchedBrgys.length) {
        return {
          mode: 'gps_corrected_to_brgy',
          lat: matchedBrgys[0].lat,
          lon: matchedBrgys[0].lon,
          rawLat: data.lat,
          rawLon: data.lon,
          brgys: matchedBrgys,
          badgeClass: 'bp-badge--warning',
          badgeText: 'Source GPS Outside Rosales · Pinned to Brgy.',
          caption: 'Published HB 10858 GPS (' + data.lat.toFixed(5) + ', ' + data.lon.toFixed(5) + ') falls outside Rosales; pinned to verified Brgy. ' + matchedBrgys[0].shortLabel + '.',
        };
      }
      if (!inside && mentionsRosales) {
        return {
          mode: 'gps_outside',
          lat: data.lat,
          lon: data.lon,
          rawLat: data.lat,
          rawLon: data.lon,
          brgys: [],
          badgeClass: 'bp-badge--warning',
          badgeText: 'Published GPS Outside Rosales',
          caption: 'Published API GPS (' + data.lat.toFixed(5) + ', ' + data.lon.toFixed(5) + ') falls outside the Rosales municipal boundary—verify source PDF.',
        };
      }
      return {
        mode: 'exact_gps',
        lat: data.lat,
        lon: data.lon,
        rawLat: data.lat,
        rawLon: data.lon,
        brgys: matchedBrgys,
        badgeClass: 'bp-badge--success',
        badgeText: 'Exact GPS (DPWH / BetterGov API)',
        caption: 'Coordinates: ' + data.lat.toFixed(5) + ', ' + data.lon.toFixed(5),
      };
    }

    if (matchedBrgys.length) {
      return {
        mode: 'brgy_matched',
        lat: matchedBrgys[0].lat,
        lon: matchedBrgys[0].lon,
        rawLat: null,
        rawLon: null,
        brgys: matchedBrgys,
        badgeClass: 'bp-badge--info',
        badgeText: 'Approx. Barangay Center',
        caption: 'Matched from project title: ' + matchedBrgys.map(function (b) { return 'Brgy. ' + b.shortLabel; }).join(', '),
      };
    }

    return {
      mode: 'general',
      lat: ROSALES_CENTER[0],
      lon: ROSALES_CENTER[1],
      rawLat: null,
      rawLon: null,
      brgys: [],
      badgeClass: 'bp-badge--neutral',
      badgeText: 'Municipality of Rosales (General)',
      caption: 'No exact GPS or barangay listed in API — centered on Rosales, Pangasinan.',
    };
  }

  async function loadMapProjects() {
    const mapList = document.getElementById('bp-map-list');
    const countBadge = document.getElementById('bp-map-count');
    const map = ensureLeafletMap();

    if (state.mapLoadedScope === state.scope && state.mapRows.length >= 0 && state.mapLoadedScope !== null) {
      if (map) map.invalidateSize();
      return;
    }

    if (mapList) {
      clearNode(mapList);
      mapList.appendChild(
        el('div', { className: 'bp-loading-cell' }, [
          el('span', { className: 'bp-spinner', 'aria-hidden': 'true' }),
          'Loading geotagged projects…',
        ])
      );
    }

    try {
      await Promise.all([ensureRosalesBoundary(), ensureBarangayLookup()]);
      const url = buildProjectsUrl({ hasCoordinates: true, limit: 200, offset: 0 });
      const json = await fetchJSON(url, 15000);
      const rows = (json && json.data && Array.isArray(json.data.rows)) ? json.data.rows : [];
      state.mapRows = rows.filter(function (r) {
        return typeof r.lat === 'number' && typeof r.lon === 'number' && Number.isFinite(r.lat) && Number.isFinite(r.lon);
      });
      state.mapLoadedScope = state.scope;

      if (countBadge) {
        countBadge.textContent = state.mapRows.length + (state.mapRows.length === 1 ? ' pin' : ' pins');
      }
      if (state.leafletLayer) state.leafletLayer.clearLayers();
      if (mapList) clearNode(mapList);

      if (!state.mapRows.length) {
        if (mapList) {
          mapList.appendChild(
            el('div', {
              className: 'bp-loading-cell',
              textContent: 'No geotagged projects returned for this scope.',
            })
          );
        }
        if (map) map.setView(ROSALES_CENTER, 12);
        return;
      }

      const bounds = [];
      state.mapRows.forEach(function (row) {
        const loc = resolveProjectLocation(row);
        const latlng = [loc.lat, loc.lon];
        bounds.push(latlng);
        const house = row.hgab3_php !== undefined && row.hgab3_php !== null ? row.hgab3_php : row.house_php;
        const amountLabel = house ? formatCompactPHP(house) : formatCompactPHP(row.nep_php);

        let marker = null;
        if (map && state.leafletLayer && window.L) {
          const isCorrected = loc.mode === 'gps_corrected_to_brgy';
          marker = window.L.circleMarker(latlng, {
            radius: 8,
            fillColor: markerColorForGroup(row.bridge_group),
            color: isCorrected ? '#f59e0b' : '#ffffff',
            weight: isCorrected ? 3 : 2,
            opacity: 1,
            fillOpacity: 0.9,
          }).addTo(state.leafletLayer);

          const popupChildren = [
            el('strong', { textContent: row.title || 'DPWH Project' }),
            el('div', { textContent: (row.status_label || 'FY 2027') + ' · ' + amountLabel }),
          ];
          if (isCorrected) {
            popupChildren.push(
              el('div', {
                style: 'margin-top:4px;font-size:11px;color:#92400e;',
                textContent: 'Note: Source PDF GPS (' + loc.rawLat.toFixed(4) + ', ' + loc.rawLon.toFixed(4) + ') falls outside Rosales; pinned to Brgy. ' + loc.brgys[0].shortLabel + '.',
              })
            );
          }
          popupChildren.push(
            el('button', {
              type: 'button',
              className: 'bp-btn bp-btn--primary',
              style: 'margin-top:6px;padding:4px 8px;font-size:12px;',
              textContent: 'Inspect Details',
              onClick: function () { openProjectDetail(row); },
            })
          );
          marker.bindPopup(el('div', null, popupChildren));
        }

        if (mapList) {
          const item = el('button', {
            type: 'button',
            className: 'bp-map-item',
            role: 'listitem',
            onClick: function () {
              if (map) {
                map.setView(latlng, 14, { animate: true });
                if (marker) marker.openPopup();
              }
              openProjectDetail(row);
            },
          }, [
            el('span', { className: 'bp-map-item-title', textContent: row.title || 'Untitled Project' }),
            el('span', { className: 'bp-map-item-meta' }, [
              el('span', {
                textContent: loc.mode === 'gps_corrected_to_brgy'
                  ? 'Brgy. ' + loc.brgys[0].shortLabel + ' (Source GPS corrected)'
                  : (row.status_label || row.bridge_group || 'FY 2027'),
              }),
              el('strong', { textContent: amountLabel }),
            ]),
          ]);
          mapList.appendChild(item);
        }
      });

      if (map && bounds.length) {
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
      }
    } catch (err) {
      if (mapList) {
        clearNode(mapList);
        mapList.appendChild(
          el('div', {
            className: 'bp-loading-cell',
            textContent: 'Could not load map pins (' + (err && err.message ? err.message : 'Network error') + ').',
          })
        );
      }
    }
  }

  function closeProjectDetail() {
    const drawer = document.getElementById('bp-detail-drawer');
    const backdrop = document.getElementById('bp-detail-backdrop');
    if (state.drawerMap) {
      try { state.drawerMap.remove(); } catch (_) {}
      state.drawerMap = null;
    }
    if (drawer) drawer.hidden = true;
    if (backdrop) backdrop.hidden = true;
  }

  async function ensureBarangayLookup() {
    if (state.barangayLookup) return state.barangayLookup;
    try {
      const json = await fetchJSON('../data/rosales-barangays-map.json', 8000);
      const list = (json && Array.isArray(json.barangays)) ? json.barangays : [];
      state.barangayLookup = list.map(function (b) {
        const shortName = b.shortLabel || b.name || '';
        const aliases = [shortName.toLowerCase()];
        if (shortName.toLowerCase().includes('tumana')) {
          aliases.push(shortName.toLowerCase().replace('tumana', 'tomana'));
        }
        return {
          name: b.name || shortName,
          shortLabel: shortName,
          lat: b.lat,
          lon: b.lon,
          aliases: aliases,
        };
      });
    } catch (_) {
      state.barangayLookup = [];
    }
    return state.barangayLookup;
  }

  function matchBarangaysInTitle(title) {
    if (!title || !state.barangayLookup || !state.barangayLookup.length) return [];
    const lower = String(title).toLowerCase();
    // Sort longer names first so "Zone IV" matches before "Zone I", "Carmen West" before "Carmen"
    const sorted = state.barangayLookup.slice().sort(function (a, b) {
      return b.shortLabel.length - a.shortLabel.length;
    });
    const matched = [];
    const seen = new Set();
    sorted.forEach(function (b) {
      const hit = b.aliases.some(function (alias) {
        if (!alias) return false;
        const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp('\\b' + escaped + '\\b', 'i').test(lower);
      });
      if (hit && !seen.has(b.shortLabel) && typeof b.lat === 'number' && typeof b.lon === 'number') {
        seen.add(b.shortLabel);
        matched.push(b);
      }
    });
    return matched;
  }

  function mountDrawerLocationMap(container, data, loc) {
    if (!container || !window.L) return;
    if (state.drawerMap) {
      try { state.drawerMap.remove(); } catch (_) {}
      state.drawerMap = null;
    }

    const map = window.L.map(container, {
      scrollWheelZoom: false,
      attributionControl: true,
    });
    state.drawerMap = map;

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);
    addRosalesBoundaryToMap(map);

    if (loc.mode === 'exact_gps' || loc.mode === 'gps_outside') {
      const pt = [loc.lat, loc.lon];
      map.setView(pt, loc.mode === 'exact_gps' ? 15 : 11);
      window.L.circleMarker(pt, {
        radius: 9,
        fillColor: markerColorForGroup(data.bridge_group),
        color: loc.mode === 'gps_outside' ? '#f59e0b' : '#ffffff',
        weight: 2.5,
        fillOpacity: 0.95,
      }).addTo(map).bindPopup(data.title || 'Project Site').openPopup();
    } else if (loc.mode === 'gps_corrected_to_brgy') {
      const pt = [loc.lat, loc.lon];
      map.setView(pt, 14);
      window.L.circleMarker(pt, {
        radius: 9,
        fillColor: markerColorForGroup(data.bridge_group),
        color: '#f59e0b',
        weight: 3,
        fillOpacity: 0.92,
      }).addTo(map).bindPopup('Brgy. ' + loc.brgys[0].shortLabel + ' (Verified barangay center)').openPopup();
    } else if (loc.mode === 'brgy_matched' && loc.brgys.length) {
      const pts = [];
      loc.brgys.forEach(function (b) {
        const pt = [b.lat, b.lon];
        pts.push(pt);
        window.L.circleMarker(pt, {
          radius: 8,
          fillColor: '#0032a0',
          color: '#ffffff',
          weight: 2,
          dashArray: '3 3',
          fillOpacity: 0.85,
        }).addTo(map).bindPopup('Brgy. ' + b.shortLabel + ' (Approx. barangay center)');
      });
      if (pts.length === 1) {
        map.setView(pts[0], 14);
      } else {
        map.fitBounds(pts, { padding: [28, 28], maxZoom: 14 });
      }
    } else {
      map.setView(ROSALES_CENTER, 12);
      window.L.circleMarker(ROSALES_CENTER, {
        radius: 8,
        fillColor: '#475569',
        color: '#ffffff',
        weight: 2,
        fillOpacity: 0.75,
      }).addTo(map).bindPopup('Rosales, Pangasinan (General location)');
    }

    window.setTimeout(function () {
      if (state.drawerMap === map) map.invalidateSize();
    }, 100);
  }

  function renderDrawerContent(data, isLoading) {
    const body = document.getElementById('bp-drawer-body');
    const titleEl = document.getElementById('bp-drawer-title');
    const statusEl = document.getElementById('bp-drawer-status');
    if (!body) return;
    clearNode(body);

    if (titleEl) titleEl.textContent = data.title || 'FY 2027 Project Details';
    if (statusEl) {
      statusEl.className = 'bp-badge ' + badgeClassForGroup(data.bridge_group);
      statusEl.textContent = data.status_label || data.group_label || 'FY 2027 Project';
    }

    const nep = data.nep_php;
    const house = data.hgab3_php !== undefined && data.hgab3_php !== null ? data.hgab3_php : data.house_php;
    const delta = typeof data.delta_php === 'number' ? data.delta_php : ((house || 0) - (nep || 0));

    body.appendChild(
      el('div', { className: 'bp-drawer-amounts' }, [
        el('div', { className: 'bp-drawer-amount-box' }, [
          el('span', { textContent: 'NEP FY 2027' }),
          el('strong', { textContent: formatPHP(nep) }),
        ]),
        el('div', { className: 'bp-drawer-amount-box' }, [
          el('span', { textContent: 'House Bill 10858' }),
          el('strong', { textContent: formatPHP(house) }),
        ]),
        el('div', { className: 'bp-drawer-amount-box' }, [
          el('span', { textContent: 'Delta' }),
          el('strong', {
            className: delta > 0 ? 'bp-delta-pos' : (delta < 0 ? 'bp-delta-neg' : 'bp-delta-zero'),
            textContent: (delta > 0 ? '+' : (delta < 0 ? '-' : '')) + formatPHP(Math.abs(delta)),
          }),
        ]),
      ])
    );

    const metaPairs = [
      ['Implementing Office', data.office || 'DPWH'],
      ['Region', data.region || 'Region I'],
      ['Program', data.program || '—'],
      ['PAP / Sub-Program', data.pap || '—'],
      ['Comparison Group', data.group_label || data.bridge_group || '—'],
      ['Record ID', data.id || '—'],
    ];

    const dl = el('dl', { className: 'bp-drawer-meta-list' });
    metaPairs.forEach(function (pair) {
      dl.appendChild(
        el('div', { className: 'bp-drawer-meta-item' }, [
          el('dt', { textContent: pair[0] }),
          el('dd', { textContent: pair[1] }),
        ])
      );
    });
    body.appendChild(dl);

    const loc = resolveProjectLocation(data);
    const gmaps = safeExternalUrl('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(loc.lat + ',' + loc.lon));

    const mapCanvas = el('div', {
      className: 'bp-drawer-map-canvas',
      'aria-label': 'Project location map',
    });

    body.appendChild(
      el('div', { className: 'bp-drawer-map-card' }, [
        el('div', { className: 'bp-drawer-map-head' }, [
          el('span', { className: 'bp-drawer-map-title' }, [
            el('i', { className: 'bi bi-pin-map-fill', 'aria-hidden': 'true' }),
            'Project Location',
          ]),
          el('span', { className: 'bp-badge ' + loc.badgeClass, textContent: loc.badgeText }),
        ]),
        mapCanvas,
        el('div', { className: 'bp-drawer-map-foot' }, [
          el('span', { textContent: loc.caption }),
          gmaps ? el('a', {
            href: gmaps,
            target: '_blank',
            rel: 'noopener noreferrer',
            className: 'bp-drawer-map-link',
          }, [
            'Google Maps ',
            el('i', { className: 'bi bi-box-arrow-up-right', 'aria-hidden': 'true' }),
          ]) : null,
        ]),
      ])
    );

    if (window.L) {
      mountDrawerLocationMap(mapCanvas, data, loc);
    }

    if (isLoading) {
      body.appendChild(
        el('div', { className: 'bp-loading-cell' }, [
          el('span', { className: 'bp-spinner', 'aria-hidden': 'true' }),
          'Fetching verified PDF page citations…',
        ])
      );
      return;
    }

    const linksWrap = el('div', { className: 'bp-drawer-links' });
    const pdf = data.pdf_url || {};
    const linkDefs = [
      { url: pdf.nep, label: 'Official NEP FY 2027 PDF' + (data.nep_page ? ' (Page ' + data.nep_page + ')' : '') },
      { url: pdf.hgab3, label: 'House Bill 10858 — 3rd Reading PDF' + (data.hgab3_page ? ' (Page ' + data.hgab3_page + ')' : '') },
      { url: pdf.hgab2 && pdf.hgab2 !== pdf.hgab3 ? pdf.hgab2 : null, label: 'House Bill 10858 — 2nd Reading PDF' + (data.hgab2_page ? ' (Page ' + data.hgab2_page + ')' : '') },
      { url: data.url, label: 'View Record on BetterGov.ph' },
    ];

    linkDefs.forEach(function (item) {
      const safe = safeExternalUrl(item.url);
      if (!safe) return;
      linksWrap.appendChild(
        el('a', {
          href: safe,
          target: '_blank',
          rel: 'noopener noreferrer',
          className: 'bp-btn bp-btn--ghost',
        }, [
          el('i', { className: 'bi bi-file-earmark-pdf', 'aria-hidden': 'true' }),
          item.label,
          el('i', { className: 'bi bi-box-arrow-up-right', 'aria-hidden': 'true' }),
        ])
      );
    });

    if (linksWrap.childNodes.length) {
      body.appendChild(el('h3', { style: 'margin:0;font-size:0.92rem;color:#0f172a;', textContent: 'Official Source Documents' }));
      body.appendChild(linksWrap);
    }
  }

  async function openProjectDetail(row) {
    const drawer = document.getElementById('bp-detail-drawer');
    const backdrop = document.getElementById('bp-detail-backdrop');
    if (drawer) drawer.hidden = false;
    if (backdrop) backdrop.hidden = false;

    await Promise.all([ensureBarangayLookup(), ensureRosalesBoundary()]);
    renderDrawerContent(row, true);

    if (!row || !row.id) {
      renderDrawerContent(row || {}, false);
      return;
    }

    try {
      const url = API_BASE + '/hgab/2027/datasets/dpwh/projects/' + encodeURIComponent(row.id);
      const json = await fetchJSON(url, 15000);
      const detail = (json && json.data) ? json.data : row;
      renderDrawerContent(detail, false);
    } catch (_) {
      renderDrawerContent(row, false);
    }
  }

  function initDrawer() {
    const closeBtn = document.getElementById('bp-drawer-close');
    const backdrop = document.getElementById('bp-detail-backdrop');
    if (closeBtn) closeBtn.addEventListener('click', closeProjectDetail);
    if (backdrop) backdrop.addEventListener('click', closeProjectDetail);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeProjectDetail();
    });
  }

  /* ------------------------------------------------------------------------
     Phase 2.1: Tab 2 Charts (NEP vs. House, Change Groups, Top 10 Projects)
     ------------------------------------------------------------------------ */
  function destroyChart(key) {
    if (state.charts[key]) {
      try { state.charts[key].destroy(); } catch (_) {}
      state.charts[key] = null;
    }
  }

  function renderCharts() {
    const scopeBadge = document.getElementById('bp-charts-scope-badge');
    const subtitle = document.getElementById('bp-charts-subtitle');
    const totalsFoot = document.getElementById('bp-chart-totals-summary');
    const groupsFoot = document.getElementById('bp-chart-groups-summary');

    const scopeLabel = state.scope === 'rosales'
      ? 'Rosales Only (Region I)'
      : 'Pangasinan 3rd DEO (Shared Office)';
    if (scopeBadge) scopeBadge.textContent = scopeLabel;
    if (subtitle) {
      subtitle.textContent = 'Computed live from ' + state.total + ' matched FY 2027 projects (' + scopeLabel + ').';
    }

    const nepTotal = state.sums && typeof state.sums.nep_php === 'number' ? state.sums.nep_php : 0;
    const houseTotal = state.sums && typeof state.sums.hgab3_php === 'number'
      ? state.sums.hgab3_php
      : (state.sums && typeof state.sums.hgab2_php === 'number' ? state.sums.hgab2_php : 0);

    if (totalsFoot) {
      totalsFoot.textContent = 'NEP FY 2027: ' + formatPHP(nepTotal) + ' · House Bill 10858: ' + formatPHP(houseTotal) + ' (non-additive budget versions).';
    }

    const rows = state.allRowsForCharts.length ? state.allRowsForCharts : state.rows;
    const groupOrder = [
      { key: 'house_only', label: 'House Only', color: '#7c3aed' },
      { key: 'increased', label: 'Increased', color: '#059669' },
      { key: 'unchanged', label: 'Unchanged', color: '#0032a0' },
      { key: 'decreased', label: 'Decreased', color: '#d97706' },
      { key: 'nep_only', label: 'NEP Only', color: '#dc2626' },
      { key: 'scope_review', label: 'Scope Review', color: '#0284c7' },
    ];
    const groupCounts = {};
    const groupAmounts = {};
    groupOrder.forEach(function (g) { groupCounts[g.key] = 0; groupAmounts[g.key] = 0; });

    rows.forEach(function (r) {
      const k = groupCounts[r.bridge_group] !== undefined ? r.bridge_group : 'unchanged';
      groupCounts[k] += 1;
      const amt = (r.hgab3_php !== undefined && r.hgab3_php !== null) ? r.hgab3_php : (r.house_php || r.nep_php || 0);
      groupAmounts[k] += Number(amt || 0);
    });

    if (groupsFoot) {
      const parts = groupOrder
        .filter(function (g) { return groupCounts[g.key] > 0; })
        .map(function (g) { return g.label + ': ' + groupCounts[g.key] + ' (' + formatCompactPHP(groupAmounts[g.key]) + ')'; });
      groupsFoot.textContent = parts.length ? parts.join(' · ') : 'Waiting for FY 2027 project data…';
    }

    if (typeof window.Chart !== 'function') return;

    // 1. NEP vs. House Totals
    const cTotals = document.getElementById('bp-chart-totals');
    if (cTotals) {
      destroyChart('totals');
      state.charts.totals = new window.Chart(cTotals, {
        type: 'bar',
        data: {
          labels: ['NEP FY 2027 (Proposed)', 'House Bill 10858 (3rd Reading)'],
          datasets: [{
            label: 'Total Allocation (PHP)',
            data: [nepTotal, houseTotal],
            backgroundColor: ['#2563eb', '#0032a0'],
            borderRadius: 8,
            maxBarThickness: 72,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: function (ctx) { return formatPHP(ctx.raw); },
              },
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function (v) { return formatCompactPHP(v); },
              },
            },
          },
        },
      });
    }

    // 2. Group Breakdown
    const cGroups = document.getElementById('bp-chart-groups');
    if (cGroups) {
      destroyChart('groups');
      state.charts.groups = new window.Chart(cGroups, {
        type: 'bar',
        data: {
          labels: groupOrder.map(function (g) { return g.label; }),
          datasets: [{
            label: 'Projects',
            data: groupOrder.map(function (g) { return groupCounts[g.key]; }),
            backgroundColor: groupOrder.map(function (g) { return g.color; }),
            borderRadius: 6,
            maxBarThickness: 44,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                afterLabel: function (ctx) {
                  const g = groupOrder[ctx.dataIndex];
                  return 'Allocation: ' + formatPHP(groupAmounts[g.key]);
                },
              },
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { precision: 0 },
            },
          },
        },
      });
    }

    // 3. Top 10 Projects by Allocation
    const cTop10 = document.getElementById('bp-chart-top10');
    if (cTop10) {
      destroyChart('top10');
      const ranked = rows
        .map(function (r) {
          const house = r.hgab3_php !== undefined && r.hgab3_php !== null ? r.hgab3_php : (r.house_php || 0);
          const nep = r.nep_php || 0;
          return {
            title: r.title || 'Untitled Project',
            house: Number(house || 0),
            nep: Number(nep || 0),
            sortVal: Math.max(Number(house || 0), Number(nep || 0)),
          };
        })
        .sort(function (a, b) { return b.sortVal - a.sortVal; })
        .slice(0, 10);

      state.charts.top10 = new window.Chart(cTop10, {
        type: 'bar',
        data: {
          labels: ranked.map(function (r) {
            return r.title.length > 52 ? r.title.slice(0, 50) + '…' : r.title;
          }),
          datasets: [
            {
              label: 'NEP FY 2027',
              data: ranked.map(function (r) { return r.nep; }),
              backgroundColor: '#93c5fd',
              borderRadius: 4,
            },
            {
              label: 'House Bill 10858',
              data: ranked.map(function (r) { return r.house; }),
              backgroundColor: '#0032a0',
              borderRadius: 4,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            tooltip: {
              callbacks: {
                title: function (items) {
                  const idx = items && items[0] ? items[0].dataIndex : 0;
                  return ranked[idx] ? ranked[idx].title : '';
                },
                label: function (ctx) { return ctx.dataset.label + ': ' + formatPHP(ctx.raw); },
              },
            },
          },
          scales: {
            x: {
              beginAtZero: true,
              ticks: {
                callback: function (v) { return formatCompactPHP(v); },
              },
            },
          },
        },
      });
    }
  }

  /* ------------------------------------------------------------------------
     Phase 2.2: Tab 3 Offices & Districts (Pangasinan, Region I)
     ------------------------------------------------------------------------ */
  function activateDeoScopeInProjectsTab() {
    state.scope = 'deo';
    state.offset = 0;
    state.group = '';
    state.mapLoadedScope = null;

    document.querySelectorAll('.bp-scope-btn').forEach(function (b) {
      const active = b.getAttribute('data-scope') === 'deo';
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const pillContainer = document.getElementById('bp-group-pills');
    if (pillContainer) {
      pillContainer.querySelectorAll('.bp-pill').forEach(function (p) {
        p.classList.toggle('is-active', (p.getAttribute('data-group') || '') === '');
      });
    }

    updateScopeNotice();
    switchTab('projects');
    loadProjects();
  }

  async function loadOfficesAndDistricts(forceReload) {
    if (state.districtsLoaded && !forceReload) return;
    const grid = document.getElementById('bp-districts-grid');
    const errBox = document.getElementById('bp-offices-error');
    const errMsg = document.getElementById('bp-offices-error-msg');
    if (errBox) errBox.hidden = true;
    if (!grid) return;

    clearNode(grid);
    grid.appendChild(
      el('div', { className: 'bp-loading-card' }, [
        el('span', { className: 'bp-spinner', 'aria-hidden': 'true' }),
        'Loading Pangasinan districts & DEO records…',
      ])
    );

    try {
      const url = API_BASE + '/hgab/2027/districts?region=I&q=Pangasinan';
      const json = await fetchJSON(url, 15000);
      const list = (json && json.data && Array.isArray(json.data.districts)) ? json.data.districts : [];
      state.districtsLoaded = true;

      // Sort 6th District (Rosales) first, then 5th District (co-served by 3rd DEO), then rest
      const sorted = list.slice().sort(function (a, b) {
        const a6 = String(a.id || '').includes('6th') ? 0 : (String(a.id || '').includes('5th') ? 1 : 2);
        const b6 = String(b.id || '').includes('6th') ? 0 : (String(b.id || '').includes('5th') ? 1 : 2);
        return a6 - b6;
      });

      clearNode(grid);
      if (!sorted.length) {
        grid.appendChild(el('div', { className: 'bp-loading-card', textContent: 'No Pangasinan district records returned.' }));
        return;
      }

      sorted.forEach(function (d) {
        const isSixth = String(d.id || '').includes('6th') || String(d.district_label || '').includes('6th');
        const repName = d.representative && d.representative.name ? d.representative.name : 'Unresolved';
        const attrCode = d.attribution && d.attribution.code ? 'Tier ' + d.attribution.code : 'Attribution';
        const attrLabel = d.attribution && d.attribution.label ? d.attribution.label : '';
        const headline = d.headline || {};
        const offices = Array.isArray(d.offices) ? d.offices : [];
        const safeUrl = safeExternalUrl(d.url);

        const officeBadges = offices.map(function (o) {
          const isThird = String(o.name || '').toLowerCase().includes('3rd');
          return el('span', {
            className: 'bp-badge ' + (isThird ? 'bp-badge--primary' : 'bp-badge--neutral'),
            textContent: (o.name || 'DEO') + (o.tier ? ' (Tier ' + o.tier + ')' : ''),
          });
        });

        const card = el('article', {
          className: 'bp-district-card' + (isSixth ? ' bp-district-card--highlight' : ''),
        }, [
          el('div', { className: 'bp-district-top' }, [
            el('div', null, [
              el('h3', { textContent: d.label || d.district_label || 'Pangasinan District' }),
              el('p', { className: 'bp-district-rep', textContent: 'Representative: ' + repName }),
            ]),
            el('div', { style: 'display:flex;flex-direction:column;align-items:flex-end;gap:4px;' }, [
              isSixth ? el('span', { className: 'bp-badge bp-badge--primary', textContent: 'Rosales District' }) : null,
              el('span', {
                className: 'bp-badge ' + (attrCode === 'Tier B' ? 'bp-badge--warning' : 'bp-badge--info'),
                textContent: attrCode,
              }),
            ]),
          ]),
          el('div', { className: 'bp-district-metrics' }, [
            el('div', { className: 'bp-district-metric' }, [
              el('span', { textContent: 'FY 2026 GAA' }),
              el('strong', { textContent: formatCompactPHP(headline.fy2026_gaa_php) }),
            ]),
            el('div', { className: 'bp-district-metric' }, [
              el('span', { textContent: 'FY 2027 NEP' }),
              el('strong', { textContent: formatCompactPHP(headline.fy2027_nep_php) }),
            ]),
            el('div', { className: 'bp-district-metric' }, [
              el('span', { textContent: 'House Bill 10858' }),
              el('strong', { textContent: formatCompactPHP(headline.fy2027_hgab3_php) }),
            ]),
          ]),
          officeBadges.length ? el('div', { className: 'bp-district-offices' }, officeBadges) : null,
          el('div', { className: 'bp-district-foot' }, [
            el('span', { textContent: attrLabel || 'Region I · Pangasinan' }),
            safeUrl ? el('a', {
              href: safeUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              textContent: 'BetterGov Card ↗',
            }) : null,
          ]),
        ]);

        grid.appendChild(card);
      });
    } catch (err) {
      if (errBox) errBox.hidden = false;
      if (errMsg) {
        errMsg.textContent = 'Unable to load Pangasinan districts (' + (err && err.message ? err.message : 'Network error') + ').';
      }
      clearNode(grid);
    }
  }

  function initOfficesControls() {
    const deoBtn = document.getElementById('bp-switch-to-deo-btn');
    if (deoBtn) deoBtn.addEventListener('click', activateDeoScopeInProjectsTab);
    const retryBtn = document.getElementById('bp-offices-retry');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () {
        loadOfficesAndDistricts(true);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Phase 2.3: Tab 4 Enacted National GAA 2020–2026 (Keyset Cursor Pagination)
     + Verified LGU Rosales 2020–2026 Trend Chart & 7-Year GAA Strip
     ------------------------------------------------------------------------ */
  const GAA_YEARS = ['2020', '2021', '2022', '2023', '2024', '2025', '2026'];

  function renderLguHistoryChart() {
    const canvas = document.getElementById('bp-chart-lgu-history');
    if (!canvas || typeof window.Chart !== 'function') return;
    destroyChart('lguHistory');
    state.charts.lguHistory = new window.Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['FY 2020', 'FY 2021', 'FY 2022', 'FY 2023', 'FY 2024', 'FY 2025*', 'FY 2026'],
        datasets: [
          {
            label: 'Verified Annual Budget (PHP)',
            data: [249718576, 246011727.88, 311321849, 282048554, 299270362, null, 394277410.97],
            backgroundColor: '#0032a0',
            borderRadius: 8,
            maxBarThickness: 54,
          },
          {
            label: 'Verified Supplemental Budgets (PHP)',
            data: [null, null, 33400000, 34493451.17, 12154449.59, 33074665.77, 11000000],
            backgroundColor: '#f59e0b',
            borderRadius: 8,
            maxBarThickness: 54,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          tooltip: {
            callbacks: {
              label: function (ctx) {
                if (ctx.raw === null || ctx.raw === undefined) return '';
                return ctx.dataset.label + ': ' + formatPHP(ctx.raw);
              },
            },
          },
        },
        scales: {
          x: { stacked: true },
          y: {
            stacked: true,
            beginAtZero: true,
            ticks: {
              callback: function (v) { return formatCompactPHP(v); },
            },
          },
        },
      },
    });
  }

  async function loadGaaYearStrip() {
    const strip = document.getElementById('bp-gaa-years-strip');
    const deptEl = document.getElementById('bp-gaa-dept');
    const yearEl = document.getElementById('bp-gaa-year');
    const queryEl = document.getElementById('bp-gaa-query');
    if (!strip) return;

    const deptId = deptEl ? deptEl.value : '18';
    const selectedYear = yearEl ? yearEl.value : '';
    const q = queryEl ? queryEl.value.trim() : 'Rosales';

    clearNode(strip);
    const buttons = {};
    GAA_YEARS.forEach(function (y) {
      const valNode = el('strong', { className: 'bp-gaa-year-val', textContent: '…' });
      const btn = el('button', {
        type: 'button',
        className: 'bp-gaa-year-btn' + (selectedYear === y ? ' is-active' : ''),
        'data-year': y,
        onClick: function () {
          if (yearEl) yearEl.value = y;
          strip.querySelectorAll('.bp-gaa-year-btn').forEach(function (b) {
            b.classList.toggle('is-active', b.getAttribute('data-year') === y);
          });
          loadGaaPrograms(false);
        },
      }, [
        el('span', { className: 'bp-gaa-year-lbl', textContent: 'FY ' + y }),
        valNode,
      ]);
      buttons[y] = valNode;
      strip.appendChild(btn);
    });

    await Promise.all(
      GAA_YEARS.map(async function (y) {
        try {
          const params = new URLSearchParams();
          if (q) params.set('q', q);
          params.set('year', y);
          params.set('limit', '1');
          const url = API_BASE + '/gaa/departments/' + encodeURIComponent(deptId) + '/programs?' + params.toString();
          const json = await fetchJSON(url, 12000);
          const amt = json && json.meta ? json.meta.matched_amount : null;
          buttons[y].textContent = amt !== null && amt !== undefined ? formatCompactPHP(amt) : '—';
        } catch (_) {
          buttons[y].textContent = '—';
        }
      })
    );
  }
  function renderDeptComboboxOptions(filterText) {
    const listbox = document.getElementById('bp-gaa-dept-listbox');
    const hiddenInput = document.getElementById('bp-gaa-dept');
    const textInput = document.getElementById('bp-gaa-dept-input');
    if (!listbox) return;

    const currentId = hiddenInput ? hiddenInput.value : '18';
    const q = (filterText || '').trim().toLowerCase();
    const matches = state.gaaDepts.filter(function (d) {
      return !q || d.label.toLowerCase().includes(q) || d.id.toLowerCase().includes(q);
    });

    clearNode(listbox);
    if (!matches.length) {
      listbox.appendChild(el('li', { className: 'bp-combobox-empty', textContent: 'No matching department found.' }));
      return;
    }

    matches.forEach(function (d) {
      const opt = el('li', {
        className: 'bp-combobox-option',
        role: 'option',
        'data-id': d.id,
        'aria-selected': d.id === currentId ? 'true' : 'false',
        textContent: d.label,
        onMousedown: function (e) {
          e.preventDefault();
          if (hiddenInput) hiddenInput.value = d.id;
          if (textInput) {
            textInput.value = d.label;
            textInput.setAttribute('aria-expanded', 'false');
          }
          listbox.hidden = true;
          loadGaaYearStrip();
          loadGaaPrograms(false);
        },
      });
      listbox.appendChild(opt);
    });
  }

  function initDeptCombobox() {
    const input = document.getElementById('bp-gaa-dept-input');
    const toggle = document.getElementById('bp-gaa-dept-toggle');
    const listbox = document.getElementById('bp-gaa-dept-listbox');
    const hiddenInput = document.getElementById('bp-gaa-dept');
    if (!input || !listbox) return;

    function openList(filter) {
      renderDeptComboboxOptions(filter);
      listbox.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }

    function closeList(restoreLabel) {
      listbox.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      if (restoreLabel && hiddenInput) {
        const match = state.gaaDepts.find(function (d) { return d.id === hiddenInput.value; });
        if (match) input.value = match.label;
      }
    }

    input.addEventListener('focus', function () {
      input.select();
      openList('');
    });

    input.addEventListener('input', function () {
      openList(input.value);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeList(true);
      } else if (e.key === 'Enter') {
        const firstOpt = listbox.querySelector('.bp-combobox-option');
        if (firstOpt && !listbox.hidden) {
          e.preventDefault();
          const id = firstOpt.getAttribute('data-id');
          const match = state.gaaDepts.find(function (d) { return d.id === id; });
          if (match) {
            if (hiddenInput) hiddenInput.value = match.id;
            input.value = match.label;
            closeList(false);
            loadGaaYearStrip();
            loadGaaPrograms(false);
          }
        }
      }
    });

    input.addEventListener('blur', function () {
      window.setTimeout(function () { closeList(true); }, 150);
    });

    if (toggle) {
      toggle.addEventListener('click', function () {
        if (listbox.hidden) {
          input.focus();
          openList('');
        } else {
          closeList(true);
        }
      });
    }
  }

  async function loadGaaDepartments() {
    if (state.gaaDeptsLoaded) return;
    try {
      const json = await fetchJSON(API_BASE + '/gaa/departments', 15000);
      const depts = (json && Array.isArray(json.data)) ? json.data : [];
      if (!depts.length) return;
      state.gaaDepts = depts.map(function (d) {
        return {
          id: String(d.id),
          label: String(d.id) + ' — ' + (d.description || d.slug || 'Department'),
        };
      });
      state.gaaDeptsLoaded = true;
      renderDeptComboboxOptions('');
    } catch (_) {
      // Keep default DPWH (18) option if departments endpoint temporarily fails
    }
  }

  function renderGaaTable() {
    const tbody = document.getElementById('bp-gaa-tbody');
    const loadedEl = document.getElementById('bp-gaa-loaded');
    const loadMoreBtn = document.getElementById('bp-gaa-load-more');
    const yearSelect = document.getElementById('bp-gaa-year');
    const selectedYear = yearSelect ? yearSelect.value : '';

    if (loadedEl) loadedEl.textContent = state.gaaRows.length.toLocaleString('en-PH');
    if (loadMoreBtn) loadMoreBtn.hidden = !state.gaaNextCursor;
    if (!tbody) return;
    clearNode(tbody);

    if (!state.gaaRows.length) {
      tbody.appendChild(
        el('div', { className: 'bp-loading-cell', textContent: 'No GAA 2020–2026 program families matched your current filter.' })
      );
      return;
    }

    state.gaaRows.forEach(function (item) {
      const yearsObj = item.years || {};
      const activeYearKeys = Object.keys(yearsObj)
        .filter(function (y) { return yearsObj[y] && Number(yearsObj[y].amount) > 0; })
        .sort();

      let displayAmount = 0;
      if (selectedYear && yearsObj[selectedYear]) {
        displayAmount = Number(yearsObj[selectedYear].amount || 0);
      } else {
        activeYearKeys.forEach(function (y) {
          displayAmount += Number(yearsObj[y].amount || 0);
        });
      }

      const tagChildren = [
        el('span', { className: 'bp-ledger-tag bp-ledger-tag--gaa', textContent: selectedYear ? 'GAA FY ' + selectedYear : 'GAA 2020–2026' }),
      ];
      activeYearKeys.forEach(function (y) {
        tagChildren.push(
          el('span', {
            className: 'bp-ledger-tag bp-ledger-tag--status',
            textContent: y + ': ' + formatCompactPHP(yearsObj[y].amount),
          })
        );
      });

      tbody.appendChild(
        el('article', { className: 'bp-ledger-row bp-ledger-row--static', role: 'listitem' }, [
          el('div', { className: 'bp-ledger-left' }, [
            el('div', { className: 'bp-ledger-tags' }, tagChildren),
            el('h3', { className: 'bp-ledger-title', textContent: item.name || 'Unnamed GAA Program' }),
            el('div', {
              className: 'bp-ledger-sub',
              textContent: 'Dept ' + (item.department_id || '—') + ' · Agency ' + (item.agency_id || '—') + ' · ' + activeYearKeys.length + (activeYearKeys.length === 1 ? ' active year' : ' active years'),
            }),
          ]),
          el('div', { className: 'bp-ledger-right' }, [
            el('div', { className: 'bp-ledger-amount-wrap' }, [
              el('strong', { className: 'bp-ledger-amount', textContent: formatPHP(displayAmount) }),
              el('span', {
                className: 'bp-ledger-delta bp-delta-zero',
                textContent: selectedYear ? 'FY ' + selectedYear + ' Enacted' : 'Cumulative Enacted',
              }),
            ]),
          ]),
        ])
      );
    });
  }

  async function loadGaaPrograms(append) {
    if (state.gaaLoading) return;
    const deptEl = document.getElementById('bp-gaa-dept');
    const yearEl = document.getElementById('bp-gaa-year');
    const queryEl = document.getElementById('bp-gaa-query');
    const matchedEl = document.getElementById('bp-gaa-matched');
    const amountEl = document.getElementById('bp-gaa-amount');
    const tbody = document.getElementById('bp-gaa-tbody');
    const errBox = document.getElementById('bp-gaa-error');
    const errMsg = document.getElementById('bp-gaa-error-msg');
    const loadMoreBtn = document.getElementById('bp-gaa-load-more');

    const deptId = deptEl ? deptEl.value : '18';
    const year = yearEl ? yearEl.value : '';
    const q = queryEl ? queryEl.value.trim() : 'Rosales';

    // CRITICAL: Always reset cursor & rows when starting a fresh query / filter change
    if (!append) {
      state.gaaNextCursor = null;
      state.gaaRows = [];
      if (tbody) {
        clearNode(tbody);
        tbody.appendChild(
          el('div', { className: 'bp-loading-cell' }, [
            el('span', { className: 'bp-spinner', 'aria-hidden': 'true' }),
            'Searching enacted GAA 2020–2026 records…',
          ])
        );
      }
    } else if (loadMoreBtn) {
      loadMoreBtn.disabled = true;
    }

    if (errBox) errBox.hidden = true;
    state.gaaLoading = true;

    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (year) params.set('year', year);
      params.set('limit', '100');
      if (append && state.gaaNextCursor) {
        params.set('cursor', state.gaaNextCursor);
      }

      const url = API_BASE + '/gaa/departments/' + encodeURIComponent(deptId) + '/programs?' + params.toString();
      const json = await fetchJSON(url, 15000);
      const meta = (json && json.meta) ? json.meta : {};
      const rows = (json && Array.isArray(json.data)) ? json.data : [];

      if (matchedEl) {
        matchedEl.textContent = meta.matched !== undefined ? Number(meta.matched).toLocaleString('en-PH') : String(rows.length);
      }
      if (amountEl) {
        amountEl.textContent = meta.matched_amount !== undefined ? formatCompactPHP(meta.matched_amount) : '—';
      }

      state.gaaRows = append ? state.gaaRows.concat(rows) : rows;
      state.gaaNextCursor = json && json.next_cursor ? json.next_cursor : null;
      state.gaaLoaded = true;
      renderGaaTable();
    } catch (err) {
      if (errBox) errBox.hidden = false;
      if (errMsg) {
        errMsg.textContent = 'Unable to load GAA programs (' + (err && err.message ? err.message : 'Network error') + ').';
      }
      if (!append && tbody) {
        clearNode(tbody);
        tbody.appendChild(
          el('div', { className: 'bp-loading-cell', textContent: 'Could not load GAA data. Use "Try Again" above.' })
        );
      }
    } finally {
      state.gaaLoading = false;
      if (loadMoreBtn) loadMoreBtn.disabled = false;
    }
  }

  function initGaaTab() {
    renderLguHistoryChart();
    loadGaaDepartments();
    if (!state.gaaLoaded) {
      loadGaaYearStrip();
      loadGaaPrograms(false);
    }
  }

  function initGaaControls() {
    initDeptCombobox();
    const yearEl = document.getElementById('bp-gaa-year');
    const queryEl = document.getElementById('bp-gaa-query');
    const searchBtn = document.getElementById('bp-gaa-search-btn');
    const loadMoreBtn = document.getElementById('bp-gaa-load-more');
    const retryBtn = document.getElementById('bp-gaa-retry');

    if (yearEl) {
      yearEl.addEventListener('change', function () {
        const strip = document.getElementById('bp-gaa-years-strip');
        if (strip) {
          strip.querySelectorAll('.bp-gaa-year-btn').forEach(function (b) {
            b.classList.toggle('is-active', b.getAttribute('data-year') === yearEl.value);
          });
        }
        loadGaaPrograms(false);
      });
    }
    if (searchBtn) searchBtn.addEventListener('click', function () { loadGaaYearStrip(); loadGaaPrograms(false); });
    if (queryEl) {
      queryEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          loadGaaYearStrip();
          loadGaaPrograms(false);
        }
      });
    }
    if (loadMoreBtn) loadMoreBtn.addEventListener('click', function () { loadGaaPrograms(true); });
    if (retryBtn) retryBtn.addEventListener('click', function () { loadGaaYearStrip(); loadGaaPrograms(false); });
  }

  window.__bpLoadMap = loadMapProjects;
  window.__bpOpenProjectDetail = openProjectDetail;
  window.__bpRenderCharts = renderCharts;
  window.__bpLoadOffices = loadOfficesAndDistricts;
  window.__bpInitGaa = initGaaTab;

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

  function syncStickyHeaderOffset() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const h = Math.round(header.getBoundingClientRect().height);
    if (h > 40) {
      document.documentElement.style.setProperty('--bp-header-h', h + 'px');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    syncStickyHeaderOffset();
    window.addEventListener('resize', syncStickyHeaderOffset, { passive: true });
    initTabs();
    initProjectsControls();
    initDrawer();
    initOfficesControls();
    initGaaControls();
    updateScopeNotice();
    loadProjects();
  });
})();
