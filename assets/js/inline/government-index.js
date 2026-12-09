(function () {
              const grid = document.getElementById('sb-council-grid');
              const searchInput = document.getElementById('sb-search-input');
              const filterBtns = document.querySelectorAll('[data-sb-filter]');
              if (!grid) return;
              let activeGroup = 'all';
              function applyFilters() {
                const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
                grid.querySelectorAll('.sb-member-card').forEach((card) => {
                  const matchGroup = activeGroup === 'all' || card.dataset.sbGroup === activeGroup;
                  const name = (card.querySelector('h4')?.textContent || '').toLowerCase();
                  const matchSearch = !q || name.includes(q);
                  card.style.display = matchGroup && matchSearch ? '' : 'none';
                });
              }
              filterBtns.forEach((btn) => {
                btn.addEventListener('click', () => {
                  activeGroup = btn.dataset.sbFilter;
                  filterBtns.forEach((b) => b.classList.remove('is-active'));
                  btn.classList.add('is-active');
                  applyFilters();
                });
              });
              if (searchInput) searchInput.addEventListener('input', applyFilters);
            })();

(function () {
              const input = document.getElementById('office-search-input');
              const grid = document.getElementById('office-dir-grid');
              const countEl = document.getElementById('office-count-label');
              const emptyState = document.getElementById('office-empty-state');
              const resetBtn = document.getElementById('office-reset-btn');
              if (!grid || !input) return;
              const cards = Array.from(grid.querySelectorAll('.office-dir-card'));
              const total = cards.length;

              function filterOffices() {
                const q = input.value.trim().toLowerCase();
                let visible = 0;
                cards.forEach((card) => {
                  const text = card.textContent.toLowerCase();
                  const show = !q || text.includes(q);
                  card.style.display = show ? '' : 'none';
                  if (show) visible++;
                });
                if (countEl) {
                  countEl.textContent = 'Showing ' + visible + ' of ' + total + ' municipal offices';
                }
                if (emptyState) emptyState.hidden = visible > 0;
              }

              input.addEventListener('input', filterOffices);
              if (resetBtn) {
                resetBtn.addEventListener('click', () => {
                  input.value = '';
                  filterOffices();
                  input.focus();
                });
              }

              // Highlight active "On this page" pill on scroll
              const otpLinks = Array.from(document.querySelectorAll('.otp-link'));
              const sectionIds = otpLinks
                .map((a) => a.getAttribute('href'))
                .filter((h) => h && h.startsWith('#'))
                .map((h) => h.slice(1));
              if ('IntersectionObserver' in window && sectionIds.length) {
                const io = new IntersectionObserver(
                  (entries) => {
                    entries.forEach((entry) => {
                      if (entry.isIntersecting) {
                        otpLinks.forEach((a) => {
                          a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
                        });
                      }
                    });
                  },
                  { rootMargin: '-20% 0px -65% 0px', threshold: 0 }
                );
                sectionIds.forEach((id) => {
                  const sec = document.getElementById(id);
                  if (sec) io.observe(sec);
                });
              }
            })();

(function () {
              const input = document.getElementById('brgy-search-input');
              const grid = document.getElementById('brgy-dir-grid');
              const countEl = document.getElementById('brgy-count-label');
              const summaryCard = document.getElementById('brgy-summary-card');
              const emptyState = document.getElementById('brgy-empty-state');
              const resetBtn = document.getElementById('brgy-reset-btn');
              const filterBtns = document.querySelectorAll('[data-brgy-filter]');
              const alphaBtns = document.querySelectorAll('[data-brgy-alpha]');
              if (!grid) return;

              let activeGroup = 'all';
              let activeAlpha = 'all';

              function applyFilters() {
                const q = (input ? input.value : '').trim().toLowerCase();
                let visible = 0;
                grid.querySelectorAll('.brgy-dir-card').forEach((card) => {
                  const matchGroup = activeGroup === 'all' || card.dataset.brgyGroup === activeGroup;
                  const matchAlpha = activeAlpha === 'all' || card.dataset.brgyLetter === activeAlpha;
                  const name = card.dataset.brgyName || '';
                  const matchSearch = !q || name.includes(q);
                  const show = matchGroup && matchAlpha && matchSearch;
                  card.style.display = show ? '' : 'none';
                  if (show) visible++;
                });
                if (countEl) countEl.textContent = 'Showing ' + visible + ' of 37';
                if (summaryCard) {
                  summaryCard.style.display =
                    activeGroup === 'all' && activeAlpha === 'all' && !q ? '' : 'none';
                }
                if (emptyState) emptyState.hidden = visible > 0;
              }

              filterBtns.forEach((btn) => {
                btn.addEventListener('click', () => {
                  activeGroup = btn.dataset.brgyFilter;
                  filterBtns.forEach((b) => b.classList.remove('is-active'));
                  btn.classList.add('is-active');
                  applyFilters();
                });
              });

              alphaBtns.forEach((btn) => {
                btn.addEventListener('click', () => {
                  activeAlpha = btn.dataset.brgyAlpha;
                  alphaBtns.forEach((b) => b.classList.remove('is-active'));
                  btn.classList.add('is-active');
                  applyFilters();
                });
              });

              if (input) input.addEventListener('input', applyFilters);

              if (resetBtn) {
                resetBtn.addEventListener('click', () => {
                  activeGroup = 'all';
                  activeAlpha = 'all';
                  if (input) input.value = '';
                  filterBtns.forEach((b) =>
                    b.classList.toggle('is-active', b.dataset.brgyFilter === 'all')
                  );
                  alphaBtns.forEach((b) =>
                    b.classList.toggle('is-active', b.dataset.brgyAlpha === 'all')
                  );
                  applyFilters();
                });
              }
            })();
