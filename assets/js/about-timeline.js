(function () {
  'use strict';

  var jumpButtons = Array.prototype.slice.call(
    document.querySelectorAll('.about-tl-jump[data-target]')
  );
  if (!jumpButtons.length) return;

  var items = jumpButtons
    .map(function (btn) {
      return document.getElementById(btn.getAttribute('data-target'));
    })
    .filter(Boolean);

  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setActiveButton(targetId) {
    jumpButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-target') === targetId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'true' : 'false');
    });
  }

  var highlightTimer = null;
  jumpButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-target');
      var targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      setActiveButton(targetId);
      targetEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });

      items.forEach(function (el) {
        el.classList.remove('is-highlighted');
      });
      targetEl.classList.add('is-highlighted');
      if (highlightTimer) window.clearTimeout(highlightTimer);
      highlightTimer = window.setTimeout(function () {
        targetEl.classList.remove('is-highlighted');
      }, 1600);
    });
  });

  if ('IntersectionObserver' in window && items.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (entry) {
            return entry.isIntersecting;
          })
          .sort(function (a, b) {
            return b.intersectionRatio - a.intersectionRatio;
          });
        if (visible.length) {
          setActiveButton(visible[0].target.id);
        }
      },
      { rootMargin: '-32% 0px -42% 0px', threshold: [0.2, 0.5, 0.8] }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }
})();
