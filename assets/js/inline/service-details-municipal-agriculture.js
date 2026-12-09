// Tab functionality
      document.querySelectorAll('.program-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('.program-tab').forEach((t) => t.classList.remove('active'));
          document
            .querySelectorAll('.program-content')
            .forEach((c) => c.classList.remove('active'));
          tab.classList.add('active');
          document.getElementById(tab.dataset.tab).classList.add('active');
        });
      });
