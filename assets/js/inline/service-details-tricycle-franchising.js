// Process Tabs
      document.addEventListener('DOMContentLoaded', function () {
        const tabBtns = document.querySelectorAll('.process-tab-btn');
        const tabContents = document.querySelectorAll('.process-content');
        tabBtns.forEach((btn) => {
          btn.addEventListener('click', function () {
            const tabId = this.getAttribute('data-tab');
            tabBtns.forEach((b) => b.classList.remove('active'));
            tabContents.forEach((c) => c.classList.remove('active'));
            this.classList.add('active');
            document.getElementById(tabId).classList.add('active');
          });
        });
      });
