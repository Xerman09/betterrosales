// Scenario tabs functionality
      document.querySelectorAll('.scenario-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('.scenario-tab').forEach((t) => t.classList.remove('active'));
          document
            .querySelectorAll('.scenario-content')
            .forEach((c) => c.classList.remove('active'));
          tab.classList.add('active');
          document.getElementById(tab.dataset.scenario).classList.add('active');
        });
      });
