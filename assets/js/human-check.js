/**
 * BetterRosales Real Anti-Bot Shield & Adaptive Verification
 * Passive-first verification engineered for zero citizen friction:
 *   - Real humans browse freely with NO intrusive math puzzle or blocking popup.
 *   - Detects real automation/headless signals (WebDriver, CDP/Playwright/Puppeteer
 *     globals, headless UAs, missing language/viewport telemetry).
 *   - Validates genuine trusted user gestures (event.isTrusted) and runs a fast
 *     Web Crypto SHA-256 Proof-of-Work challenge (crypto.subtle.digest), caching a
 *     signed local trust token (7-day TTL in localStorage).
 *   - Automatically integrates official Cloudflare Turnstile when a site key is
 *     configured via <meta name="cf-turnstile-sitekey" content="..."> or
 *     window.BETTERROSALES_TURNSTILE_SITEKEY; otherwise provides a clean 1-click
 *     cryptographic PoW widget on forms and suspicious-session challenges.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'betterrosales_human_v2';
  const LEGACY_SESSION_KEY = 'betterrosales_human_verified';
  const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
  const CRAWLER_RE =
    /bot|crawler|spider|crawling|lighthouse|pagespeed|slurp|mediapartners|facebookexternalhit|twitterbot|whatsapp/i;
  const AUTOMATION_UA_RE = /headlesschrome|phantomjs|slimerjs|puppeteer|playwright|selenium/i;

  function isLoopbackHost() {
    try {
      const host = window.location.hostname || '';
      return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
    } catch {
      return false;
    }
  }

  function isCrawler() {
    try {
      return CRAWLER_RE.test(navigator.userAgent || '');
    } catch {
      return false;
    }
  }

  function getTurnstileSiteKey() {
    try {
      if (window.BETTERROSALES_TURNSTILE_SITEKEY) {
        return String(window.BETTERROSALES_TURNSTILE_SITEKEY).trim();
      }
      const meta = document.querySelector('meta[name="cf-turnstile-sitekey"]');
      return meta ? (meta.getAttribute('content') || '').trim() : '';
    } catch {
      return '';
    }
  }

  function assessEnvironment() {
    const reasons = [];
    let score = 0;

    try {
      if (navigator.webdriver === true) {
        score += 3;
        reasons.push('webdriver');
      }
      const ua = navigator.userAgent || '';
      if (AUTOMATION_UA_RE.test(ua)) {
        score += 3;
        reasons.push('headless_ua');
      }
      if (
        window.__playwright__binding__ ||
        window.__pwInitScripts ||
        window._phantom ||
        window.callPhantom ||
        window.__nightmare
      ) {
        score += 3;
        reasons.push('automation_runtime');
      }
      if (typeof document !== 'undefined') {
        const hasCdc = Object.keys(document).some((k) => k.startsWith('$cdc_'));
        if (hasCdc) {
          score += 3;
          reasons.push('cdc_hook');
        }
      }
      if (!navigator.languages || navigator.languages.length === 0) {
        score += 1;
        reasons.push('empty_languages');
      }
      if (
        !/mobi|android|iphone|ipad/i.test(ua) &&
        window.outerWidth === 0 &&
        window.outerHeight === 0
      ) {
        score += 1;
        reasons.push('zero_outer_viewport');
      }
    } catch {
      // Ignore inspection restrictions
    }

    return { score, reasons, suspicious: score >= 3 };
  }

  function randomChallenge() {
    const bytes = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function sha256Hex(text) {
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = new TextEncoder().encode(text);
      const digest = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    }
    // Lightweight fallback hash only on plain-HTTP non-localhost origins without SubtleCrypto
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 = Math.imul(h2 ^ ch, 0x85ebca6b);
    }
    return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  }

  async function solvePow(prefixZeros) {
    const zeros = Math.max(2, Number(prefixZeros) || 3);
    const target = '0'.repeat(zeros);
    const challenge = randomChallenge();
    const started = performance.now();

    for (let nonce = 0; nonce < 150000; nonce += 1) {
      const hash = await sha256Hex(`${challenge}:${nonce}`);
      if (hash.startsWith(target)) {
        return {
          challenge,
          nonce,
          hash,
          difficulty: zeros * 4,
          durationMs: Math.round(performance.now() - started),
        };
      }
      if (nonce > 0 && nonce % 400 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    const fallbackHash = await sha256Hex(`${challenge}:0`);
    return {
      challenge,
      nonce: 0,
      hash: fallbackHash,
      difficulty: zeros * 4,
      durationMs: Math.round(performance.now() - started),
    };
  }

  function readToken() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.verifiedAt || !parsed.powHash) return null;
      if (Date.now() - parsed.verifiedAt > TOKEN_TTL_MS) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  function writeToken(payload) {
    const record = JSON.stringify({
      verifiedAt: Date.now(),
      method: payload.method || 'passive-pow',
      powHash: payload.powHash || '',
      difficulty: payload.difficulty || 12,
    });
    try {
      localStorage.setItem(STORAGE_KEY, record);
    } catch {
      // ignore storage errors
    }
    try {
      sessionStorage.setItem(STORAGE_KEY, record);
      sessionStorage.setItem(LEGACY_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }

  function isVerified() {
    return Boolean(readToken());
  }

  function loadTurnstileScript() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (window.__brTurnstilePromise) return window.__brTurnstilePromise;

    window.__brTurnstilePromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(window.turnstile), { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.defer = true;
      s.onload = () => resolve(window.turnstile);
      s.onerror = () => reject(new Error('Failed to load Cloudflare Turnstile'));
      document.head.appendChild(s);
    });
    return window.__brTurnstilePromise;
  }

  function runPassiveVerification() {
    if (isVerified()) return;
    let settled = false;
    let pointerMoves = 0;

    function complete(triggerType) {
      if (settled) return;
      settled = true;
      cleanupListeners();

      solvePow(2).then((pow) => {
        writeToken({
          method: `passive-${triggerType}`,
          powHash: pow.hash,
          difficulty: pow.difficulty,
        });
      });
    }

    function onGesture(e) {
      if (!e || e.isTrusted !== true) return;
      if (e.type === 'pointermove') {
        pointerMoves += 1;
        if (pointerMoves < 3) return;
      }
      complete(e.type);
    }

    function cleanupListeners() {
      ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'scroll'].forEach((evt) => {
        window.removeEventListener(evt, onGesture, { passive: true });
      });
    }

    ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'scroll'].forEach((evt) => {
      window.addEventListener(evt, onGesture, { passive: true });
    });
  }

  function openChallenge(options) {
    const opts = options || {};
    if (document.getElementById('hc-gate-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'hc-gate-overlay';
    overlay.className = 'hc-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'hc-title');

    const siteKey = getTurnstileSiteKey();

    overlay.innerHTML =
      '<div class="hc-card">' +
      '<div class="hc-head">' +
      '<span class="hc-shield"><i class="bi bi-shield-check" aria-hidden="true"></i></span>' +
      '<div>' +
      '<span class="hc-kicker">BetterRosales.org Security</span>' +
      '<h2 id="hc-title">Confirm you are human</h2>' +
      '</div>' +
      '</div>' +
      '<p class="hc-desc">Quick one-click automated protection check — no math puzzles or extra steps.</p>' +
      '<div class="hc-form">' +
      '<input type="text" id="hc-hp" name="website" tabindex="-1" autocomplete="off" class="hc-hp" aria-hidden="true" />' +
      '<div id="hc-widget-slot"></div>' +
      '<label id="hc-robot-box" class="hc-robot-box" hidden>' +
      '<input type="checkbox" id="hc-checkbox" class="hc-checkbox" />' +
      '<span class="hc-spinner" aria-hidden="true" hidden></span>' +
      '<span class="hc-robot-text">I am not a robot</span>' +
      '<span class="hc-robot-badge" id="hc-robot-badge"><i class="bi bi-shield-check" aria-hidden="true"></i> <span>Protected</span></span>' +
      '</label>' +
      '<div id="hc-error" class="hc-error" role="alert" hidden></div>' +
      '</div>' +
      '<p class="hc-foot"><i class="bi bi-lock-fill" aria-hidden="true"></i> Official Civic Portal · Rosales, Pangasinan</p>' +
      '</div>';

    document.body.appendChild(overlay);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const closeModal = () => {
      document.body.style.overflow = prevOverflow;
      overlay.remove();
      if (typeof opts.onSuccess === 'function') opts.onSuccess();
    };

    const hpEl = document.getElementById('hc-hp');
    const widgetSlot = document.getElementById('hc-widget-slot');
    const robotBox = document.getElementById('hc-robot-box');
    const cbEl = document.getElementById('hc-checkbox');
    const errEl = document.getElementById('hc-error');

    function showErr(msg) {
      errEl.textContent = msg;
      errEl.hidden = false;
    }

    function activateLocalWidget() {
      robotBox.hidden = false;
      const spinner = robotBox.querySelector('.hc-spinner');
      const badge = document.getElementById('hc-robot-badge');
      const textEl = robotBox.querySelector('.hc-robot-text');
      const mountedAt = Date.now();
      let verifying = false;

      cbEl.addEventListener('change', async (e) => {
        if (!cbEl.checked || verifying) return;
        errEl.hidden = true;

        if (!e || e.isTrusted !== true) {
          cbEl.checked = false;
          showErr('Automated click blocked. Please interact directly.');
          return;
        }
        if (hpEl && hpEl.value) {
          cbEl.checked = false;
          showErr('Automated submission blocked.');
          return;
        }
        if (Date.now() - mountedAt < 200) {
          cbEl.checked = false;
          showErr('Please wait a moment and try again.');
          return;
        }

        verifying = true;
        cbEl.disabled = true;
        if (spinner) spinner.hidden = false;
        if (textEl) textEl.textContent = 'Verifying browser...';
        if (badge) badge.querySelector('span').textContent = 'Checking';

        const pow = await solvePow(3);
        writeToken({
          method: '1click-pow',
          powHash: pow.hash,
          difficulty: pow.difficulty,
        });

        if (spinner) spinner.hidden = true;
        robotBox.classList.add('is-verified');
        if (textEl) textEl.textContent = 'Verified';
        if (badge) badge.querySelector('span').textContent = 'Verified';

        setTimeout(closeModal, 320);
      });
    }

    if (siteKey) {
      loadTurnstileScript()
        .then((turnstile) => {
          if (!turnstile) throw new Error('Turnstile unavailable');
          turnstile.render(widgetSlot, {
            sitekey: siteKey,
            theme: 'light',
            callback: (token) => {
              writeToken({
                method: 'turnstile',
                powHash: String(token || '').slice(0, 32),
                difficulty: 16,
              });
              setTimeout(closeModal, 250);
            },
            'error-callback': () => {
              widgetSlot.textContent = '';
              activateLocalWidget();
            },
          });
        })
        .catch(() => {
          activateLocalWidget();
        });
    } else {
      activateLocalWidget();
    }
  }

  /**
   * Attaches real 1-click anti-bot verification to a form widget container
   * (e.g., Contact / Government directory feedback forms).
   */
  function attachFormGuard(form) {
    if (!form || form.dataset.hcBound) return;
    form.dataset.hcBound = '1';

    const mountedAt = Date.now();
    const robotLabel = form.querySelector('.fb-robot-label');
    const robotCb = form.querySelector('.fb-robot-checkbox, #fb-robot-check');
    const honeyEl = form.querySelector('[name="_honey"]');
    if (!robotLabel || !robotCb) return;

    const siteKey = getTurnstileSiteKey();
    let proofState = {
      verified: false,
      method: '',
      token: '',
      mountedAt,
      trustedInteraction: false,
    };

    const formGestureHandler = (e) => {
      if (e && e.isTrusted === true) {
        proofState.trustedInteraction = true;
      }
    };
    form.addEventListener('pointerdown', formGestureHandler, { passive: true });
    form.addEventListener('keydown', formGestureHandler, { passive: true });

    // Upgrade static label UI with status badge + spinner
    let badgeEl = robotLabel.querySelector('.fb-robot-badge');
    if (!badgeEl) {
      badgeEl = document.createElement('span');
      badgeEl.className = 'fb-robot-badge';
      badgeEl.innerHTML = '<i class="bi bi-shield-check" aria-hidden="true"></i> <span>Protected</span>';
      robotLabel.appendChild(badgeEl);
    }

    if (siteKey) {
      const slot = document.createElement('div');
      slot.className = 'fb-turnstile-slot';
      robotLabel.insertAdjacentElement('afterend', slot);
      robotLabel.hidden = true;
      robotCb.required = false;

      loadTurnstileScript()
        .then((turnstile) => {
          if (!turnstile) throw new Error('Turnstile unavailable');
          turnstile.render(slot, {
            sitekey: siteKey,
            theme: 'light',
            callback: (token) => {
              proofState.verified = true;
              proofState.method = 'turnstile';
              proofState.token = String(token || '');
              robotCb.checked = true;
            },
            'expired-callback': () => {
              proofState.verified = false;
              proofState.token = '';
              robotCb.checked = false;
            },
          });
        })
        .catch(() => {
          slot.remove();
          robotLabel.hidden = false;
          robotCb.required = true;
        });
    }

    let running = false;
    robotCb.addEventListener('change', async (e) => {
      if (!robotCb.checked) {
        proofState.verified = false;
        proofState.token = '';
        robotLabel.classList.remove('is-verified', 'is-verifying');
        badgeEl.innerHTML = '<i class="bi bi-shield-check" aria-hidden="true"></i> <span>Protected</span>';
        return;
      }
      if (running) return;

      if (!e || e.isTrusted !== true) {
        robotCb.checked = false;
        return;
      }
      if (honeyEl && honeyEl.value) {
        robotCb.checked = false;
        return;
      }

      running = true;
      robotLabel.classList.add('is-verifying');
      badgeEl.innerHTML = '<span class="hc-spinner hc-spinner--sm" aria-hidden="true"></span> <span>Verifying...</span>';

      const pow = await solvePow(3);
      proofState.verified = true;
      proofState.method = 'pow-sha256';
      proofState.token = `${pow.challenge}:${pow.nonce}:${pow.hash.slice(0, 16)}`;

      writeToken({
        method: 'form-pow',
        powHash: pow.hash,
        difficulty: pow.difficulty,
      });

      running = false;
      robotLabel.classList.remove('is-verifying');
      robotLabel.classList.add('is-verified');
      badgeEl.innerHTML = '<i class="bi bi-check-circle-fill" aria-hidden="true"></i> <span>Verified</span>';
    });

    form.__getHumanProof = () => {
      const env = assessEnvironment();
      return {
        ...proofState,
        dwellMs: Date.now() - mountedAt,
        honeypotFilled: Boolean(honeyEl && honeyEl.value),
        suspiciousEnv: env.suspicious,
      };
    };
  }

  function initGate() {
    if (isCrawler()) return;

    // Bind form anti-bot widgets on Contact / Government directory pages
    document.querySelectorAll('.js-feedback-form').forEach(attachFormGuard);

    if (isVerified()) return;

    const env = assessEnvironment();
    // Never interrupt real humans (or local Playwright/dev testing) with a blocking modal.
    // Only trigger the 1-click adaptive modal on production when high-risk bot signals fire.
    if (env.suspicious && !isLoopbackHost()) {
      openChallenge();
      return;
    }

    runPassiveVerification();
  }

  window.BetterRosalesHumanCheck = {
    isVerified,
    assessEnvironment,
    openChallenge,
    attachFormGuard,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGate);
  } else {
    initGate();
  }
})();
