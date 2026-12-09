document.querySelectorAll('.faq-question').forEach(function (el) {
  el.addEventListener('click', function () {
    if (el.parentElement) el.parentElement.classList.toggle('active');
  });
});
