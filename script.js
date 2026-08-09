/* =========================================================
   GANESH REDDY MANDA — PORTFOLIO
   Vanilla JS: navigation, scroll effects, form validation
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileMenu();
  initActiveNav();
  initScrollReveal();
  initBackToTop();
  initContactForm();
  initFooterYear();
  initProjectCarousels();
});

/* ---------- Sticky header shadow on scroll ---------- */
function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const toggleScrolled = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };

  toggleScrolled();
  window.addEventListener('scroll', toggleScrolled, { passive: true });
}

/* ---------- Mobile hamburger menu ---------- */
function initMobileMenu() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (!toggle || !menu) return;

  const closeMenu = () => {
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-open');
  };

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close menu after a nav link is clicked (mobile)
  menu.querySelectorAll('[data-nav]').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

/* ---------- Highlight active nav link on scroll ---------- */
function initActiveNav() {
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!('IntersectionObserver' in window) || sections.length === 0) return;

  const setActive = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ---------- Scroll reveal animation ---------- */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (items.length === 0) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((item) => observer.observe(item));
}

/* ---------- Back-to-top button ---------- */
function initBackToTop() {
  const button = document.getElementById('backToTop');
  if (!button) return;

  const toggleVisibility = () => {
    button.classList.toggle('is-visible', window.scrollY > 480);
  };

  toggleVisibility();
  window.addEventListener('scroll', toggleVisibility, { passive: true });

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------- Contact form validation (frontend only, mailto fallback) ---------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    name: {
      input: document.getElementById('name'),
      error: document.getElementById('nameError'),
      validate: (value) => (value.trim().length >= 2 ? '' : 'Please enter your name.'),
    },
    email: {
      input: document.getElementById('email'),
      error: document.getElementById('emailError'),
      validate: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Please enter a valid email address.'),
    },
    message: {
      input: document.getElementById('message'),
      error: document.getElementById('messageError'),
      validate: (value) => (value.trim().length >= 10 ? '' : 'Message should be at least 10 characters.'),
    },
  };

  const note = document.getElementById('formNote');

  const validateField = (key) => {
    const { input, error, validate } = fields[key];
    const message = validate(input.value);
    input.closest('.form-group').classList.toggle('has-error', Boolean(message));
    error.textContent = message;
    return !message;
  };

  Object.keys(fields).forEach((key) => {
    fields[key].input.addEventListener('blur', () => validateField(key));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    note.textContent = '';

    const results = Object.keys(fields).map((key) => validateField(key));
    const isValid = results.every(Boolean);

    if (!isValid) {
      note.style.color = '#D9534F';
      note.textContent = 'Please fix the highlighted fields before sending.';
      return;
    }

    // No backend is connected to this form. Open the user's email client
    // pre-filled with the message as a fallback, since this is a static site.
    const name = fields.name.input.value.trim();
    const email = fields.email.input.value.trim();
    const message = fields.message.input.value.trim();

    const subject = encodeURIComponent(`Portfolio contact from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:mandaganeshreddy2005@gmail.com?subject=${subject}&body=${body}`;

    note.style.color = 'var(--success)';
    note.textContent = 'Opening your email client to send this message…';
    form.reset();
  });
}

/* ---------- Footer copyright year ---------- */
function initFooterYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ---------- Project card photo carousels ---------- */
/* Each project card can hold multiple screenshots (.slide elements).
   Missing files are pruned automatically: if only one photo loads, the
   arrows/dots are hidden; if none load, the two-letter placeholder shows. */
function initProjectCarousels() {
  document.querySelectorAll('[data-carousel]').forEach((media) => {
    const prevBtn = media.querySelector('.carousel__arrow--prev');
    const nextBtn = media.querySelector('.carousel__arrow--next');

    // Pair each slide with its matching dot so removing a broken photo
    // removes the right dot too.
    let pairs = Array.from(media.querySelectorAll('.slide')).map((img, i) => ({
      img,
      dot: media.querySelectorAll('.carousel__dot')[i] || null,
    }));

    let current = 0;

    const refreshControls = () => {
      media.classList.toggle('project-card__media--single', pairs.length <= 1);
      if (pairs.length === 0) {
        media.classList.add('project-card__media--fallback');
      }
    };

    const showSlide = (index) => {
      if (pairs.length === 0) return;
      current = (index + pairs.length) % pairs.length;
      pairs.forEach((pair, i) => {
        pair.img.classList.toggle('is-active', i === current);
        if (pair.dot) {
          pair.dot.classList.toggle('is-active', i === current);
          pair.dot.setAttribute('aria-selected', i === current ? 'true' : 'false');
        }
      });
    };

    pairs.forEach((pair) => {
      pair.img.addEventListener('error', () => {
        pair.img.remove();
        if (pair.dot) pair.dot.remove();
        pairs = pairs.filter((p) => p !== pair);
        refreshControls();
        showSlide(0);
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(current + 1));
    pairs.forEach((pair, i) => {
      if (pair.dot) pair.dot.addEventListener('click', () => showSlide(i));
    });

    refreshControls();
  });
}
