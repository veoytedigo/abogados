document.addEventListener('DOMContentLoaded', function () {
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var revealTargets = document.querySelectorAll('.reveal');
  if (revealTargets.length && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(function (el) { observer.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  var navToggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      navToggle.classList.toggle('is-open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        navToggle.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function debounce(fn, wait) {
    var t;
    return function () {
      clearTimeout(t);
      var args = arguments;
      t = setTimeout(function () { fn.apply(null, args); }, wait);
    };
  }

  // Header height as a CSS var, used to offset the pinned team section below the sticky header.
  var headerEl = document.getElementById('header');
  function syncHeaderHeight() {
    if (headerEl) {
      document.documentElement.style.setProperty('--header-h', headerEl.offsetHeight + 'px');
    }
  }
  syncHeaderHeight();
  window.addEventListener('resize', debounce(syncHeaderHeight, 200));

  // Subtle parallax drift on the hero background glow.
  var heroBg = document.querySelector('.hero-bg');
  if (heroBg && !prefersReducedMotion) {
    var heroSection = document.querySelector('.hero');
    var parallaxTicking = false;
    window.addEventListener('scroll', function () {
      if (parallaxTicking) return;
      parallaxTicking = true;
      requestAnimationFrame(function () {
        var offset = heroSection ? heroSection.getBoundingClientRect().top : 0;
        heroBg.style.transform = 'translateY(' + (offset * -0.12) + 'px)';
        parallaxTicking = false;
      });
    }, { passive: true });
  }

  // Count-up animation for hero stats and about counters.
  var countTargets = document.querySelectorAll('.hero-stats strong, .counter-item strong');
  if (countTargets.length) {
    var animateCount = function (el) {
      var original = el.textContent.trim();
      var match = original.match(/^([\d.,]+)(.*)$/);
      if (!match) return;
      var target = parseFloat(match[1].replace(/,/g, ''));
      var suffix = match[2] || '';
      if (isNaN(target) || prefersReducedMotion) return;
      var duration = 1400;
      var start = null;
      function step(ts) {
        if (start === null) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = original;
      }
      requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window) {
      var countObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      countTargets.forEach(function (el) { countObserver.observe(el); });
    }
  }

  // Testimonial carousel.
  var testimonialTrack = document.getElementById('testimonialTrack');
  if (testimonialTrack) {
    var slides = Array.prototype.slice.call(testimonialTrack.children);
    var dotsWrap = document.getElementById('testimonialDots');
    var prevBtn = document.getElementById('testimonialPrev');
    var nextBtn = document.getElementById('testimonialNext');
    var current = 0;
    var dots = slides.map(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider-dot';
      dot.setAttribute('aria-label', 'Ir al testimonio ' + (i + 1));
      dot.addEventListener('click', function () { goTo(i); });
      dotsWrap.appendChild(dot);
      return dot;
    });
    function goTo(index) {
      current = (index + slides.length) % slides.length;
      testimonialTrack.style.transform = 'translateX(-' + (current * 100) + '%)';
      dots.forEach(function (dot, i) { dot.classList.toggle('is-active', i === current); });
    }
    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(current + 1); });
    goTo(0);

    if (!prefersReducedMotion && slides.length > 1) {
      var autoplay = setInterval(function () { goTo(current + 1); }, 6000);
      var sliderEl = document.getElementById('testimonialSlider');
      ['mouseenter', 'focusin'].forEach(function (evt) {
        sliderEl.addEventListener(evt, function () { clearInterval(autoplay); });
      });
    }
  }

  // Team section: pinned horizontal scroll on desktop, plain snap-scroll on mobile/reduced-motion.
  var teamPin = document.getElementById('teamPin');
  var teamSticky = document.getElementById('teamPinSticky');
  var teamTrack = document.getElementById('teamTrack');
  if (teamPin && teamSticky && teamTrack) {
    var desktopQuery = window.matchMedia('(min-width: 900px)');
    var pinActive = false;
    var scrollDistance = 0;
    var pinTicking = false;
    var progressFill = document.getElementById('teamProgressFill');

    function layoutTeamPin() {
      if (!pinActive) return;
      scrollDistance = Math.max(0, teamTrack.scrollWidth - teamSticky.clientWidth);
      var stickyHeight = teamSticky.offsetHeight;
      teamPin.style.height = (scrollDistance + stickyHeight) + 'px';
      updateTeamPin();
    }

    function updateTeamPin() {
      if (pinTicking) return;
      pinTicking = true;
      requestAnimationFrame(function () {
        var rect = teamPin.getBoundingClientRect();
        var stickyHeight = teamSticky.offsetHeight;
        var travel = teamPin.offsetHeight - stickyHeight;
        var progress = travel > 0 ? Math.min(Math.max(-rect.top / travel, 0), 1) : 0;
        teamTrack.style.transform = 'translateX(' + (-progress * scrollDistance) + 'px)';
        if (progressFill) progressFill.style.width = (progress * 100) + '%';
        pinTicking = false;
      });
    }

    function enablePin() {
      if (pinActive) return;
      pinActive = true;
      teamPin.classList.add('is-pinned');
      layoutTeamPin();
      window.addEventListener('scroll', updateTeamPin, { passive: true });
    }
    function disablePin() {
      if (!pinActive) return;
      pinActive = false;
      teamPin.classList.remove('is-pinned');
      teamPin.style.height = '';
      teamTrack.style.transform = '';
      if (progressFill) progressFill.style.width = '0%';
      window.removeEventListener('scroll', updateTeamPin);
    }
    function evaluatePin() {
      if (desktopQuery.matches && !prefersReducedMotion) enablePin(); else disablePin();
    }

    evaluatePin();
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', evaluatePin);
    window.addEventListener('resize', debounce(layoutTeamPin, 200));
  }

  var form = document.getElementById('contactForm');
  if (!form) return;

  var validators = {
    nombre: function (value) {
      return value.trim().length >= 3 ? '' : 'Ingresá tu nombre y apellido.';
    },
    telefono: function (value) {
      return /^[0-9+()\s-]{6,}$/.test(value.trim()) ? '' : 'Ingresá un teléfono válido.';
    },
    email: function (value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Ingresá un email válido.';
    },
    mensaje: function (value) {
      return value.trim().length >= 10 ? '' : 'Contanos un poco más sobre tu consulta (mínimo 10 caracteres).';
    },
    privacidad: function (value, field) {
      return field.checked ? '' : 'Debés aceptar para continuar.';
    }
  };

  function showError(fieldName, message) {
    var field = form.elements[fieldName];
    var errorEl = form.querySelector('[data-error-for="' + fieldName + '"]');
    var wrapper = field.closest('.form-field, .form-check');
    if (errorEl) errorEl.textContent = message;
    if (wrapper) wrapper.classList.toggle('is-invalid', Boolean(message));
  }

  function validateField(name) {
    var field = form.elements[name];
    if (!field || !validators[name]) return true;
    var message = validators[name](field.value, field);
    showError(name, message);
    return !message;
  }

  Object.keys(validators).forEach(function (name) {
    var field = form.elements[name];
    if (!field) return;
    var evt = field.type === 'checkbox' ? 'change' : 'blur';
    field.addEventListener(evt, function () { validateField(name); });
  });

  form.addEventListener('submit', function (event) {
    var isValid = Object.keys(validators)
      .map(validateField)
      .every(Boolean);

    if (!isValid) {
      event.preventDefault();
      var firstInvalid = form.querySelector('.is-invalid input, .is-invalid textarea, .is-invalid select');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // No hay backend conectado todavía: el envío real de datos (por ejemplo
    // vía Formspree, EmailJS o un endpoint propio) se agrega cambiando el
    // atributo "action" del <form> en index.html. Mientras tanto, redirige
    // a la página de agradecimiento para simular el flujo completo.
    event.preventDefault();
    window.location.href = form.getAttribute('action') || 'gracias.html';
  });
});
