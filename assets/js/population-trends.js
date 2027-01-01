(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  // Verified Philippine Statistics Authority (PSA) Census population series for Rosales, Pangasinan
  var SERIES = [
    { year: 1990, pop: 45275 },
    { year: 1995, pop: 47616 },
    { year: 2000, pop: 52086 },
    { year: 2007, pop: 57702 },
    { year: 2010, pop: 59687 },
    { year: 2015, pop: 63081 },
    { year: 2020, pop: 66711 },
  ];

  var MIN_Y = 40000;
  var MAX_Y = 70000;
  var Y_TICKS = [40000, 45000, 50000, 55000, 60000, 65000, 70000];

  function el(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    return node;
  }

  function formatNum(n) {
    return n.toLocaleString('en-US');
  }

  function smoothPath(points) {
    if (points.length < 2) return '';
    var d = 'M ' + points[0].x.toFixed(2) + ' ' + points[0].y.toFixed(2);
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[i === 0 ? i : i - 1];
      var p1 = points[i];
      var p2 = points[i + 1];
      var p3 = points[i + 2 < points.length ? i + 2 : i + 1];
      var cp1x = p1.x + (p2.x - p0.x) / 6;
      var cp1y = p1.y + (p2.y - p0.y) / 6;
      var cp2x = p2.x - (p3.x - p1.x) / 6;
      var cp2y = p2.y - (p3.y - p1.y) / 6;
      d +=
        ' C ' +
        cp1x.toFixed(2) +
        ' ' +
        cp1y.toFixed(2) +
        ', ' +
        cp2x.toFixed(2) +
        ' ' +
        cp2y.toFixed(2) +
        ', ' +
        p2.x.toFixed(2) +
        ' ' +
        p2.y.toFixed(2);
    }
    return d;
  }

  function renderChart(container, index) {
    var W = 960;
    var H = 330;
    var PAD_L = 56;
    var PAD_R = 26;
    var PAD_T = 22;
    var PAD_B = 42;
    var plotW = W - PAD_L - PAD_R;
    var plotH = H - PAD_T - PAD_B;

    var points = SERIES.map(function (d, i) {
      var x = PAD_L + (plotW * i) / (SERIES.length - 1);
      var ratio = (d.pop - MIN_Y) / (MAX_Y - MIN_Y);
      var y = PAD_T + plotH * (1 - ratio);
      return { x: x, y: y, year: d.year, pop: d.pop, idx: i };
    });

    var gradId = 'popTrendsGrad-' + index;
    var svg = el('svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'pop-trends-svg',
      role: 'img',
      'aria-label':
        'Line chart showing Rosales, Pangasinan population growth from 45,275 in 1990 to 66,711 in 2020 (+47.3%) based on PSA Census data.',
    });

    var defs = el('defs');
    var grad = el('linearGradient', { id: gradId, x1: '0', y1: '0', x2: '0', y2: '1' });
    grad.appendChild(el('stop', { offset: '0%', 'stop-color': '#0032a0', 'stop-opacity': '0.24' }));
    grad.appendChild(el('stop', { offset: '100%', 'stop-color': '#0032a0', 'stop-opacity': '0.02' }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    // Horizontal gridlines & Y-axis labels
    Y_TICKS.forEach(function (val) {
      var ratio = (val - MIN_Y) / (MAX_Y - MIN_Y);
      var y = PAD_T + plotH * (1 - ratio);
      svg.appendChild(
        el('line', {
          x1: PAD_L,
          y1: y.toFixed(2),
          x2: W - PAD_R,
          y2: y.toFixed(2),
          stroke: val === MIN_Y ? '#cbd5e1' : '#e2e8f0',
          'stroke-width': '1',
        })
      );
      var lbl = el('text', {
        x: PAD_L - 12,
        y: (y + 4).toFixed(2),
        'text-anchor': 'end',
        class: 'pop-trends-axis-lbl',
      });
      lbl.textContent = Math.round(val / 1000) + 'K';
      svg.appendChild(lbl);
    });

    // Left axis spine
    svg.appendChild(
      el('line', {
        x1: PAD_L,
        y1: PAD_T,
        x2: PAD_L,
        y2: PAD_T + plotH,
        stroke: '#e2e8f0',
        'stroke-width': '1',
      })
    );

    // Smooth curve + area fill
    var lineD = smoothPath(points);
    var baselineY = (PAD_T + plotH).toFixed(2);
    var areaD =
      lineD +
      ' L ' +
      points[points.length - 1].x.toFixed(2) +
      ' ' +
      baselineY +
      ' L ' +
      points[0].x.toFixed(2) +
      ' ' +
      baselineY +
      ' Z';

    svg.appendChild(el('path', { d: areaD, fill: 'url(#' + gradId + ')' }));
    svg.appendChild(
      el('path', {
        d: lineD,
        fill: 'none',
        stroke: '#0032a0',
        'stroke-width': '3',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      })
    );

    // Tooltip element
    var tooltip = document.createElement('div');
    tooltip.className = 'pop-trends-tooltip';
    tooltip.setAttribute('aria-hidden', 'true');

    function showTooltip(pt) {
      var prev = pt.idx > 0 ? SERIES[pt.idx - 1] : null;
      var diffText = '';
      if (prev) {
        var delta = pt.pop - prev.pop;
        var pct = ((delta / prev.pop) * 100).toFixed(1);
        diffText = ' (+' + formatNum(delta) + ' / +' + pct + '% vs ' + prev.year + ')';
      } else {
        diffText = ' (1990 PSA baseline)';
      }

      tooltip.textContent = '';
      var yr = document.createElement('strong');
      yr.textContent = 'PSA Census ' + pt.year;
      var val = document.createElement('div');
      val.className = 'pop-trends-tt-val';
      val.textContent = formatNum(pt.pop) + ' residents';
      var sub = document.createElement('div');
      sub.className = 'pop-trends-tt-sub';
      sub.textContent = diffText.trim();
      tooltip.appendChild(yr);
      tooltip.appendChild(val);
      tooltip.appendChild(sub);

      var pctX = (pt.x / W) * 100;
      var pctY = (pt.y / H) * 100;
      tooltip.style.left = Math.min(Math.max(pctX, 14), 86) + '%';
      tooltip.style.top = Math.max(pctY - 6, 8) + '%';
      tooltip.classList.add('is-visible');
      tooltip.setAttribute('aria-hidden', 'false');
    }

    function hideTooltip() {
      tooltip.classList.remove('is-visible');
      tooltip.setAttribute('aria-hidden', 'true');
    }

    // X-axis ticks + interactive data points
    points.forEach(function (pt) {
      var xLbl = el('text', {
        x: pt.x.toFixed(2),
        y: (H - 12).toFixed(2),
        'text-anchor': 'middle',
        class: 'pop-trends-axis-lbl',
      });
      xLbl.textContent = String(pt.year);
      svg.appendChild(xLbl);

      var dot = el('circle', {
        cx: pt.x.toFixed(2),
        cy: pt.y.toFixed(2),
        r: '6',
        class: 'pop-trends-dot',
        tabindex: '0',
        role: 'button',
        'aria-label': 'Year ' + pt.year + ': ' + formatNum(pt.pop) + ' residents',
      });

      dot.addEventListener('mouseenter', function () {
        showTooltip(pt);
      });
      dot.addEventListener('mouseleave', hideTooltip);
      dot.addEventListener('focus', function () {
        showTooltip(pt);
      });
      dot.addEventListener('blur', hideTooltip);
      dot.addEventListener('click', function () {
        showTooltip(pt);
      });

      svg.appendChild(dot);
    });

    container.textContent = '';
    container.appendChild(svg);
    container.appendChild(tooltip);
  }

  function init() {
    var nodes = document.querySelectorAll('[data-pop-trends-chart]');
    for (var i = 0; i < nodes.length; i++) {
      renderChart(nodes[i], i);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
