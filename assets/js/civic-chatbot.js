(function () {
  'use strict';

  if (document.getElementById('brc-chatbot-root')) return;

  function getPrefix() {
    var mainScript = document.querySelector('script[src*="assets/js/main.js"]');
    var src = mainScript ? mainScript.getAttribute('src') : '';
    var match = src ? src.match(/^((?:\.\.\/)+)/) : null;
    return match ? match[1] : '';
  }

  var PREFIX = getPrefix();

  var MAX_QUERY_LEN = 240;
  var MAX_MESSAGES = 50;
  var SEND_COOLDOWN_MS = 400;

  function isSafeUrl(url, external) {
    if (typeof url !== 'string' || !url) return false;
    var trimmed = url.trim();
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
    if (trimmed.indexOf('//') === 0) return false;
    if (external) return /^https:\/\//i.test(trimmed);
    return /^tel:[0-9+()-]+$/i.test(trimmed) || /^[a-zA-Z0-9._/-]+(?:#[a-zA-Z0-9_-]+)?$/.test(trimmed);
  }

  function sanitizeInput(str) {
    return String(str || '')
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_QUERY_LEN);
  }

  function createSafeLink(label, href, external) {
    var rawUrl = external ? href : PREFIX + href;
    if (!isSafeUrl(rawUrl, !!external)) return null;
    var a = document.createElement('a');
    a.className = 'brc-link';
    a.href = rawUrl;
    if (external) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    a.appendChild(document.createTextNode(label + ' '));
    var ico = document.createElement('i');
    ico.className = 'bi bi-arrow-up-right';
    ico.setAttribute('aria-hidden', 'true');
    a.appendChild(ico);
    return a;
  }

  var QUICK_PROMPTS = [
    'How do I get a business permit in Rosales?',
    'What are Rosales emergency hotlines?',
    'How do I renew my passport?',
    'What are the requirements for an NBI clearance?',
    'How do I get a PhilSys national ID?',
  ];

  var KB = [
    {
      keywords: [
        'business permit',
        'mayor permit',
        'mayors permit',
        'bplo',
        'business tax',
        'dti',
        'negosyo',
        'renewal',
      ],
      title: 'Business Permit & Licensing (BPLO Rosales)',
      body:
        'Apply or renew at the <strong>Business Permits &amp; Licensing Office (BPLO)</strong>, The Presidencia (Municipal Hall), Poblacion, Rosales.<br>' +
        '<strong>Core requirements:</strong> Barangay Business Clearance, DTI/SEC/CDA Registration, Community Tax Certificate (Cedula), Fire Safety Inspection Certificate (BFP), Sanitary Permit (RHU), and Zoning Clearance (MPDO).',
      links: [
        { label: 'Business Permit Guide', href: 'service-details/business-permit.html' },
        { label: 'Business Tax Estimator (RA 7160)', href: 'services/business-tax-estimator.html' },
      ],
    },
    {
      keywords: [
        'hotline',
        'emergency',
        'police',
        'pnp',
        'fire',
        'bfp',
        'hospital',
        'cfermtc',
        'rhu',
        'ambulance',
        'typhoon',
        'flood',
        'mdrrmo',
        'panelco',
        'rosalwd',
        'water',
        'brownout',
        '911',
      ],
      title: 'Verified Rosales Emergency & Utility Hotlines',
      body:
        '<strong>National Emergency:</strong> <a href="tel:911">911</a><br>' +
        '<strong>PNP Rosales:</strong> <a href="tel:09985985140">0998-598-5140</a> / <a href="tel:0756321332">(075) 632-1332</a><br>' +
        '<strong>BFP Fire Station:</strong> <a href="tel:0755820995">(075) 582-0995</a> / <a href="tel:09171871611">0917-187-1611</a><br>' +
        '<strong>Municipal Hall / Disaster:</strong> <a href="tel:0755824920">(075) 582-4920</a> / <a href="tel:09189345754">0918-934-5754</a><br>' +
        '<strong>CFERMTC &amp; RHU:</strong> <a href="tel:0755296863">(075) 529-6863</a> / <a href="tel:0755827114">(075) 582-7114</a><br>' +
        '<strong>ROSALWD (Water):</strong> <a href="tel:0755822642">(075) 582-2642</a> &middot; <strong>PANELCO III (Power):</strong> <a href="tel:09437009419">0943-700-9419</a>',
      links: [
        { label: 'Emergency & Typhoon Hub', href: 'services/emergency-guide.html' },
        { label: 'Contact Directory', href: 'contact/' },
      ],
    },
    {
      keywords: ['passport', 'dfa', 'travel'],
      title: 'Philippine Passport Application / Renewal (DFA)',
      body:
        '1. Book an appointment online at the official <strong>DFA Online Appointment System</strong> (nearest regional consular offices include DFA Calasiao, Pangasinan and DFA La Union).<br>' +
        '2. Prepare your <strong>current ePassport</strong> (for renewal) or <strong>PSA Birth Certificate + valid government ID</strong> (for new applicants), plus confirmed appointment packet.<br>' +
        '3. Appear personally on your scheduled date for biometrics and processing.',
      links: [
        { label: 'DFA Passport Portal', href: 'https://www.passport.gov.ph/', external: true },
        { label: 'Official Forms & Portals', href: 'services/forms.html' },
      ],
    },
    {
      keywords: ['nbi', 'clearance', 'police clearance'],
      title: 'NBI Clearance Application & Renewal',
      body:
        '1. Register or log in at the official <strong>NBI Clearance Online</strong> portal.<br>' +
        '2. Select your preferred NBI branch/satellite site and schedule, then pay via authorized online banking or payment centers.<br>' +
        '3. Bring <strong>two valid government-issued IDs</strong> and your reference number for biometrics capture (first-time jobseekers may present a Barangay Certification under RA 11261 for fee exemption).',
      links: [
        { label: 'NBI Clearance Online', href: 'https://clearance.nbi.gov.ph/', external: true },
        { label: 'Official Forms & Portals', href: 'services/forms.html' },
      ],
    },
    {
      keywords: ['philsys', 'national id', 'ephilid', 'psa id'],
      title: 'PhilSys National ID (PSA)',
      body:
        '1. Visit a <strong>PSA PhilSys Registration Center</strong> with an accepted supporting document (such as a PSA Birth Certificate, passport, driver&rsquo;s license, or UMID).<br>' +
        '2. Complete demographic verification and biometric capture (fingerprints, iris scan, photograph) — registration is <strong>free of charge</strong>.<br>' +
        '3. You can also access your digital National ID via the official <strong>eGovPH app</strong> or PhilSys portal.',
      links: [
        { label: 'PSA PhilSys Portal', href: 'https://philsys.gov.ph/', external: true },
        { label: 'Official Forms & Portals', href: 'services/forms.html' },
      ],
    },
    {
      keywords: [
        'birth',
        'marriage',
        'death',
        'certificate',
        'civil registry',
        'lcro',
        'psa',
        'cenomar',
      ],
      title: 'Civil Registry & Certificates (LCRO Rosales / PSA)',
      body:
        'For local civil registry copies, delayed registration, or clerical corrections (RA 9048 / RA 10172), visit the <strong>Local Civil Registrar&rsquo;s Office (LCRO)</strong> at The Presidencia, Poblacion, Rosales.<br>' +
        'Bring a valid government ID and complete details of the record holder. National PSA security paper copies may also be ordered online via PSAHelpline.',
      links: [
        { label: 'Certificates & Civil Registry', href: 'services/certificates.html' },
        { label: 'Birth Certificate Guide', href: 'service-details/birth-certificate.html' },
      ],
    },
    {
      keywords: [
        'cedula',
        'ctc',
        'real property',
        'rpt',
        'amillaramiento',
        'tax',
        'treasurer',
        'mto',
        'assessor',
        'land tax',
      ],
      title: 'Real Property Tax (RPT) & Cedula (MTO / Assessor)',
      body:
        'Pay <strong>Real Property Tax</strong> and obtain your <strong>Community Tax Certificate (Cedula)</strong> at the <strong>Municipal Treasurer&rsquo;s Office (MTO)</strong>, The Presidencia, Rosales.<br>' +
        'Bring your latest Tax Declaration / previous Official Receipt (for RPT) or a valid ID (for Cedula). You can estimate statutory RA 7160 amounts beforehand using our calculator.',
      links: [
        { label: 'RPT & Cedula Estimator', href: 'services/rpt-estimator.html' },
        { label: 'Tax & Payments Guide', href: 'services/tax-payments.html' },
      ],
    },
    {
      keywords: [
        'senior',
        'pwd',
        'solo parent',
        'mswdo',
        'discount',
        'indigency',
        'aics',
        'social',
        'welfare',
        'pension',
      ],
      title: 'Senior Citizen, PWD & Solo Parent Benefits (MSWDO)',
      body:
        'Apply for Senior Citizen (OSCA), PWD, or Solo Parent IDs and social assistance at the <strong>Municipal Social Welfare &amp; Development Office (MSWDO)</strong>, Rosales.<br>' +
        'Eligible citizens enjoy statutory <strong>20% discount + VAT exemption</strong> under RA 9994 and RA 10754, plus Solo Parent benefits under RA 11861.',
      links: [
        { label: 'Benefits Guide & 20% Calculator', href: 'services/benefits-guide.html' },
        { label: 'Social Services', href: 'services/social-services.html' },
      ],
    },
    {
      keywords: [
        'mayor',
        'vice mayor',
        'official',
        'council',
        'sangguniang',
        'office',
        'department',
        'barangay',
        'presidencia',
      ],
      title: 'Rosales Municipal Government & 37 Barangays',
      body:
        'Rosales is a <strong>1st-Class Municipality</strong> of <strong>37 barangays</strong> led by Mayor <strong>Hon. William S. Cezar</strong> and Vice Mayor <strong>Hon. John Isaac Kho</strong>.<br>' +
        'Browse all 17 municipal offices, Sangguniang Bayan members, and verified barangay contacts in the Government Directory.',
      links: [
        { label: 'Government Directory', href: 'government/' },
        { label: 'About Rosales & History', href: 'about/' },
      ],
    },
    {
      keywords: [
        'budget',
        'transparency',
        'dpwh',
        'procurement',
        'philgeps',
        'fund',
        'drrm',
        'sef',
        'ira',
        'nta',
      ],
      title: 'Municipal Budget & Public Transparency',
      body:
        'Explore Rosales&rsquo;s verified fiscal transparency data — including IRA/NTA dependencies, Receipts &amp; Expenditures, DRRM Funds, Special Education Funds, PhilGEPS procurement portals, and DPWH projects.',
      links: [
        { label: 'Transparency & Budget Portal', href: 'budget/' },
        { label: 'Municipal Statistics', href: 'statistics/' },
      ],
    },
    {
      keywords: ['ordinance', 'resolution', 'executive order', 'law', 'legislative', 'sb'],
      title: 'Ordinances, Resolutions & Executive Orders',
      body:
        'Review verified Sangguniang Bayan ordinances, Provincial Board resolutions, and Municipal Executive Orders (including 2026 enactments) in the Legislative Portal.',
      links: [{ label: 'Legislative Portal', href: 'legislative/' }],
    },
    {
      keywords: [
        'tourism',
        'tourist',
        'resort',
        'tupig',
        'tinapa',
        'landmark',
        'sm city',
        'tplex',
        'carmen bridge',
        'quiz',
        'history',
        'sionil',
      ],
      title: 'Rosales Tourism, Landmarks & Heritage',
      body:
        'Discover verified Rosales resorts, Carmen Bridge <em>tupig</em> &amp; <em>tinapa</em> (OTOP), St. Anthony of Padua Parish, The Presidencia (1924), SM City Rosales, and our 10-question Rosales Heritage Quiz.',
      links: [
        { label: 'Rosales Tourism Directory', href: 'tourism/' },
        { label: 'Rosales Heritage Quiz', href: 'quiz/' },
        { label: 'About & History of Rosales', href: 'about/' },
      ],
    },
    {
      keywords: ['building permit', 'engineering', 'meo', 'zoning', 'mpdo', 'construction'],
      title: 'Building & Zoning Permits (MEO / MPDO)',
      body:
        'Secure your <strong>Locational / Zoning Clearance</strong> from the MPDO and <strong>Building / Occupancy Permit</strong> from the Municipal Engineering Office (MEO) at The Presidencia, Rosales.',
      links: [{ label: 'Infrastructure & Permits', href: 'services/infrastructure.html' }],
    },
  ];

  function findAnswer(query) {
    var q = String(query || '').toLowerCase().trim();
    if (!q) return null;

    var best = null;
    var bestScore = 0;

    for (var i = 0; i < KB.length; i++) {
      var item = KB[i];
      var score = 0;
      for (var j = 0; j < item.keywords.length; j++) {
        var kw = item.keywords[j];
        if (q.indexOf(kw) !== -1) {
          score += kw.indexOf(' ') !== -1 ? 3 : 2;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }

    if (best) return best;

    return {
      title: 'Let me point you to the right portal',
      echoQuery: query,
      body:
        'You can explore all Rosales municipal services, use the Official Forms Hub, or ask BetterGov&rsquo;s live national AI assistant (<strong>Kuya J / eGovAI</strong>).',
      links: [
        { label: 'All Rosales Services', href: 'services/' },
        { label: 'Official Forms & Portals', href: 'services/forms.html' },
        { label: 'Ask BetterGov.ph AI (chat.bettergov.ph)', href: 'https://chat.bettergov.ph/', external: true },
      ],
    };
  }

  function buildWidget() {
    var root = document.createElement('div');
    root.id = 'brc-chatbot-root';
    root.className = 'brc-root';
    root.innerHTML =
      '<div class="brc-panel" id="brc-panel" role="dialog" aria-label="BetterGov Rosales Chatbot" aria-hidden="true">' +
      '  <div class="brc-head">' +
      '    <div class="brc-head-left">' +
      '      <span class="brc-head-icon" aria-hidden="true"><i class="bi bi-robot"></i></span>' +
      '      <div class="brc-head-text">' +
      '        <div class="brc-head-title">BetterGov Chatbot <span class="brc-beta">BETA</span></div>' +
      '        <div class="brc-head-sub">BetterRosales Civic Assistant</div>' +
      '      </div>' +
      '    </div>' +
      '    <button type="button" class="brc-close" id="brc-close" aria-label="Close chatbot">' +
      '      <i class="bi bi-x-lg" aria-hidden="true"></i>' +
      '    </button>' +
      '  </div>' +
      '  <div class="brc-body" id="brc-messages" aria-live="polite">' +
      '    <div class="brc-msg brc-msg--bot">' +
      '      <span class="brc-avatar" aria-hidden="true"><i class="bi bi-robot"></i></span>' +
      '      <div class="brc-bubble">Hello! Ask me about Rosales &amp; Philippine government services &mdash; requirements, steps, fees, offices, and hotlines.</div>' +
      '    </div>' +
      '    <div class="brc-prompts" id="brc-prompts"></div>' +
      '  </div>' +
      '  <div class="brc-foot">' +
      '    <form class="brc-form" id="brc-form">' +
      '      <label for="brc-input" class="sr-only">Ask about permits, passports, IDs, offices, or hotlines</label>' +
      '      <input type="text" id="brc-input" class="brc-input" maxlength="240" placeholder="Ask about passports, IDs, permits, hotlines..." autocomplete="off" />' +
      '      <button type="submit" class="brc-send" aria-label="Send message"><i class="bi bi-send" aria-hidden="true"></i></button>' +
      '    </form>' +
      '    <p class="brc-disclaimer">Answers use verified BetterRosales.org &amp; official agency guides. Confirm requirements with the office before acting. <a href="https://chat.bettergov.ph/" target="_blank" rel="noopener noreferrer">Open eGovAI</a></p>' +
      '  </div>' +
      '</div>' +
      '<button type="button" class="brc-fab" id="brc-fab" aria-label="Open BetterGov Chatbot" aria-expanded="false" aria-controls="brc-panel">' +
      '  <i class="bi bi-robot brc-fab-ico-open" aria-hidden="true"></i>' +
      '  <i class="bi bi-x-lg brc-fab-ico-close" aria-hidden="true"></i>' +
      '</button>';

    document.body.appendChild(root);

    var fab = document.getElementById('brc-fab');
    var panel = document.getElementById('brc-panel');
    var closeBtn = document.getElementById('brc-close');
    var form = document.getElementById('brc-form');
    var input = document.getElementById('brc-input');
    var messages = document.getElementById('brc-messages');
    var promptsWrap = document.getElementById('brc-prompts');
    var lastSentAt = 0;

    QUICK_PROMPTS.forEach(function (promptText) {
      var pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'brc-prompt-pill';
      pill.textContent = promptText;
      pill.addEventListener('click', function () {
        handleQuery(promptText);
      });
      promptsWrap.appendChild(pill);
    });

    function pruneMessages() {
      var msgNodes = messages.querySelectorAll('.brc-msg');
      while (msgNodes.length > MAX_MESSAGES) {
        if (msgNodes[0].parentNode) {
          msgNodes[0].parentNode.removeChild(msgNodes[0]);
        }
        msgNodes = messages.querySelectorAll('.brc-msg');
      }
    }

    function setOpen(open) {
      root.classList.toggle('is-open', open);
      panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      fab.setAttribute('aria-expanded', open ? 'true' : 'false');
      fab.setAttribute('aria-label', open ? 'Close BetterGov Chatbot' : 'Open BetterGov Chatbot');
      if (open) {
        window.setTimeout(function () {
          input.focus();
        }, 120);
      }
    }

    function appendUserMessage(text) {
      var row = document.createElement('div');
      row.className = 'brc-msg brc-msg--user';
      var bubble = document.createElement('div');
      bubble.className = 'brc-bubble';
      bubble.textContent = text;
      row.appendChild(bubble);
      messages.appendChild(row);
      pruneMessages();
      messages.scrollTop = Math.max(0, row.offsetTop - 12);
    }

    function appendBotAnswer(ans) {
      var row = document.createElement('div');
      row.className = 'brc-msg brc-msg--bot';

      var avatar = document.createElement('span');
      avatar.className = 'brc-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      var avatarIco = document.createElement('i');
      avatarIco.className = 'bi bi-robot';
      avatar.appendChild(avatarIco);

      var bubble = document.createElement('div');
      bubble.className = 'brc-bubble';

      var titleEl = document.createElement('div');
      titleEl.className = 'brc-ans-title';
      titleEl.textContent = ans.title;
      bubble.appendChild(titleEl);

      if (ans.echoQuery) {
        var echoEl = document.createElement('div');
        echoEl.className = 'brc-ans-body';
        echoEl.textContent =
          'No exact local guide matched "' + ans.echoQuery + '". ';
        bubble.appendChild(echoEl);
      }

      var bodyEl = document.createElement('div');
      bodyEl.className = 'brc-ans-body';
      bodyEl.innerHTML = ans.body;
      bubble.appendChild(bodyEl);

      if (ans.links && ans.links.length) {
        var linksWrap = document.createElement('div');
        linksWrap.className = 'brc-links';
        ans.links.forEach(function (l) {
          var anchor = createSafeLink(l.label, l.href, l.external);
          if (anchor) linksWrap.appendChild(anchor);
        });
        if (linksWrap.childNodes.length) {
          bubble.appendChild(linksWrap);
        }
      }

      row.appendChild(avatar);
      row.appendChild(bubble);
      messages.appendChild(row);
      pruneMessages();
      messages.scrollTop = Math.max(0, row.offsetTop - 12);
    }

    function handleQuery(text) {
      var now = Date.now();
      if (now - lastSentAt < SEND_COOLDOWN_MS) return;

      var clean = sanitizeInput(text);
      if (!clean) return;
      lastSentAt = now;

      if (promptsWrap && promptsWrap.parentNode) {
        promptsWrap.style.display = 'none';
      }
      appendUserMessage(clean);
      input.value = '';

      var ans = findAnswer(clean);
      window.setTimeout(function () {
        appendBotAnswer(ans);
      }, 180);
    }

    fab.addEventListener('click', function () {
      setOpen(!root.classList.contains('is-open'));
    });

    closeBtn.addEventListener('click', function () {
      setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('is-open')) {
        setOpen(false);
        fab.focus();
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      handleQuery(input.value);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildWidget);
  } else {
    buildWidget();
  }
})();
