document.querySelectorAll('[data-action="reload"]').forEach(function (btn) {
  btn.addEventListener('click', function () { window.location.reload(); });
});
