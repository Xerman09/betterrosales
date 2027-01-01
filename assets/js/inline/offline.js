(function () {
  'use strict';

  var badge = document.getElementById('offline-status-badge');
  var statusText = document.getElementById('offline-status-text');

  function setStatus(online) {
    if (!badge || !statusText) return;
    badge.classList.toggle('is-online', online);
    statusText.textContent = online ? 'Connection Restored' : 'Offline Mode';
  }

  document.querySelectorAll('[data-action="reload"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      btn.disabled = true;
      var label = btn.querySelector('span');
      if (label) label.textContent = 'Reconnecting…';
      else btn.textContent = 'Reconnecting…';
      window.location.reload();
    });
  });

  window.addEventListener('online', function () {
    setStatus(true);
  });

  window.addEventListener('offline', function () {
    setStatus(false);
  });
})();
