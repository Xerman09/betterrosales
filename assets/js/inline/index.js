(function () {
            var buttons = document.querySelectorAll('[data-landmark-filter]');
            var cards = document.querySelectorAll('#landmarks-grid .landmark-card');
            buttons.forEach(function (btn) {
              btn.addEventListener('click', function () {
                var cat = btn.getAttribute('data-landmark-filter');
                buttons.forEach(function (b) {
                  var active = b === btn;
                  b.classList.toggle('active', active);
                  b.setAttribute('aria-selected', active ? 'true' : 'false');
                });
                cards.forEach(function (card) {
                  var match = cat === 'all' || card.getAttribute('data-category') === cat;
                  card.style.display = match ? '' : 'none';
                });
              });
            });
          })();

(function () {
        setTimeout(function () {
          var weatherContainer = document.getElementById('weather-container');
          if (weatherContainer && !weatherContainer.getAttribute('data-weather-loaded')) {
            console.warn('Weather failsafe: API timeout, using fallback data');
            if (typeof window.WeatherMapInit === 'function') {
              console.log('Weather failsafe: Attempting manual initialization');
              window.WeatherMapInit();
            } else {
              console.warn('Weather failsafe: Scripts not loaded, showing static fallback');
              weatherContainer.innerHTML =
                '<div class="weather-widget" role="region" aria-label="Current weather in Rosales"><div class="weather-current"><div class="weather-current-icon"><i class="bi bi-cloud-sun-fill"></i></div><div class="weather-current-info"><div class="weather-current-temp">29°C</div><div class="weather-current-condition">Mainly clear</div><div class="weather-current-location"><i class="bi bi-geo-alt"></i> Rosales, Pangasinan</div></div></div><div class="weather-stats"><div class="weather-stat"><i class="bi bi-droplet"></i><span>65%</span></div><div class="weather-stat"><i class="bi bi-wind"></i><span>12 km/h</span></div></div><div class="weather-hourly"><div class="weather-hour"><span class="weather-hour-time">1 PM</span><i class="bi bi-cloud-sun-fill"></i><span class="weather-hour-temp">26°</span></div><div class="weather-hour"><span class="weather-hour-time">2 PM</span><i class="bi bi-cloud-sun-fill"></i><span class="weather-hour-temp">27°</span></div><div class="weather-hour"><span class="weather-hour-time">3 PM</span><i class="bi bi-sun-fill"></i><span class="weather-hour-temp">28°</span></div><div class="weather-hour"><span class="weather-hour-time">4 PM</span><i class="bi bi-sun-fill"></i><span class="weather-hour-temp">29°</span></div></div></div>';
              weatherContainer.setAttribute('data-weather-loaded', 'failsafe');
            }
          }
        }, 15000);
      })();
