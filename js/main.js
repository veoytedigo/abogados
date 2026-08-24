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
