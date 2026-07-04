/* ============================================================
   HAFENRATTEN.DE — main.js
   Nav, Lightbox, Scroll-Reveal, Newsletter
   ============================================================ */

/* Brevo-Formular "Hafenratten Späher" — Double-Opt-in aktiv in Brevo konfiguriert. */
const BREVO_ACTION_URL = 'https://7e61d3b0.sibforms.com/serve/MUIFACzP8GKvJzt28IOyH12Ym_BeWZ-MrHSj2kNUgw9XTpftoc1W8kZKSoIQjBheT4_MKnrtdWARZ09LNd7bQ6R0mMcLEkyp-D9jXdhV5uAy56PoKIEnDxGIfwy_wtF7BsVvVe6mVw_eCJVfNwU6a_4r1vVgU1-5jUbbue_jjOs8o0omU2tIKjxQ-TgCwd6_9DuQ_u2mw2OEBCTyLg==';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --- Nav: scrolled state + Scroll-Hint ausblenden --- */
const nav = document.querySelector('nav');
const scrollHint = document.querySelector('.hero-scroll');

function onScroll() {
  nav.classList.toggle('scrolled', window.scrollY > 40);
  if (scrollHint) scrollHint.classList.toggle('hidden', window.scrollY > 200);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* --- Nav: aktiver Abschnitt --- */
const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
const sectionIds = ['figuren', 'welt', 'buch', 'newsletter'];
const sectionMap = {};
navLinks.forEach(link => {
  const id = link.getAttribute('href').slice(1);
  if (sectionIds.includes(id)) sectionMap[id] = link;
});

const activeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    const link = sectionMap[entry.target.id];
    if (!link) return;
    if (entry.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sectionIds.forEach(id => {
  const el = document.getElementById(id);
  if (el) activeObserver.observe(el);
});

/* --- Mobile Hamburger --- */
const burger = document.querySelector('.nav-burger');
const navList = document.querySelector('.nav-links');

function closeMenu() {
  if (!burger) return;
  burger.setAttribute('aria-expanded', 'false');
  navList.classList.remove('open');
  document.body.classList.remove('nav-locked');
}

if (burger) {
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    navList.classList.toggle('open', !open);
    document.body.classList.toggle('nav-locked', !open);
  });
  navList.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
}

/* --- Lightbox --- */
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbClose = document.querySelector('.lb-close');
let lbTrigger = null;

function openLightbox(src, alt, trigger) {
  lbTrigger = trigger || null;
  lbImg.src = src;
  lbImg.alt = alt || 'Vergrößerte Ansicht';
  lightbox.classList.add('open');
  document.body.classList.add('nav-locked');
  lbClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.classList.remove('nav-locked');
  if (lbTrigger && lbTrigger.focus) lbTrigger.focus();
  lbTrigger = null;
}

document.querySelectorAll('[data-lightbox]').forEach(el => {
  el.setAttribute('tabindex', '0');
  el.setAttribute('role', 'button');

  function activate() {
    const img = el.tagName === 'IMG' ? el : el.querySelector('img');
    if (img) openLightbox(img.src, img.alt, el);
  }

  el.addEventListener('click', activate);
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activate();
    }
  });
});

lightbox.addEventListener('click', closeLightbox);
lbClose.addEventListener('click', e => { e.stopPropagation(); closeLightbox(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeLightbox();
    closeMenu();
  }
});

/* --- Scroll-Reveal --- */
if (!prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
}

/* --- Newsletter --- */
const form = document.getElementById('spaeher-form');
const formStatus = document.getElementById('form-status');

if (form) {
  form.addEventListener('submit', async e => {
    e.preventDefault();

    // Honeypot: Bots füllen das unsichtbare Feld aus
    if (form.querySelector('#hp-field').value) return;

    const email = form.querySelector('#spaeher-email').value.trim();
    if (!email) return;

    if (!BREVO_ACTION_URL) {
      formStatus.innerHTML = 'Fast geschafft! Wir haben dir eine Bestätigungsmail geschickt.<br><small>Nicht da? Schau im <strong>Spam-Ordner</strong> nach.</small>';
      form.reset();
      return;
    }

    try {
      const data = new FormData(form);
      const res = await fetch(BREVO_ACTION_URL, { method: 'POST', body: data, mode: 'no-cors' });
      formStatus.innerHTML = 'Fast geschafft! Wir haben dir eine Bestätigungsmail geschickt.<br><small>Nicht da? Schau im <strong>Spam-Ordner</strong> nach.</small>';
      form.reset();
    } catch (err) {
      formStatus.textContent = 'Das hat nicht geklappt. Versuch es später noch einmal.';
    }
  });
}
