// Smooth scroll for navigation links
      document.querySelectorAll('.assessor-nav-btn').forEach((btn) => {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          const targetId = this.getAttribute('href');
          const targetElement = document.querySelector(targetId);
          if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
            document
              .querySelectorAll('.assessor-nav-btn')
              .forEach((b) => b.classList.remove('active'));
            this.classList.add('active');
          }
        });
      });

      // Highlight active section on scroll
      const sections = document.querySelectorAll('.service-section');
      const navBtns = document.querySelectorAll('.assessor-nav-btn');

      window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach((section) => {
          const sectionTop = section.offsetTop;
          if (scrollY >= sectionTop - 150) {
            current = section.getAttribute('id');
          }
        });

        navBtns.forEach((btn) => {
          btn.classList.remove('active');
          if (btn.getAttribute('href') === '#' + current) {
            btn.classList.add('active');
          }
        });
      });
