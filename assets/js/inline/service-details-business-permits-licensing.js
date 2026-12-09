// Tab functionality
      document.querySelectorAll('.service-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('.service-tab').forEach((t) => t.classList.remove('active'));
          document
            .querySelectorAll('.service-content')
            .forEach((c) => c.classList.remove('active'));
          tab.classList.add('active');
          document.getElementById(tab.dataset.tab).classList.add('active');
        });
      });
