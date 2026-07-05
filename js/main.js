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
const sectionIds = ['hoeren', 'figuren', 'welt', 'buch', 'newsletter'];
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

/* --- Sehen & Hören: Trailer (Zwei-Klick, youtube-nocookie) --- */
/* Solange die ID leer ist, zeigt die Fassade "Trailer folgt in Kürze". */
const TRAILER_VIDEO_ID = 'CMFE63MIDLk';

const trailerFacade = document.getElementById('trailer-facade');

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function svgIcon(pathD, className) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  if (className) svg.setAttribute('class', className);
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', pathD);
  svg.appendChild(path);
  return svg;
}

const ICON_PLAY = 'M8 5v14l11-7z';
const ICON_PAUSE = 'M6 5h4v14H6zM14 5h4v14h-4z';

if (trailerFacade) {
  // Poster: nutzt trailer-poster.jpg falls vorhanden, sonst bleibt der dunkle Platzhalter
  const poster = el('div', 'trailer-poster');
  poster.setAttribute('aria-hidden', 'true');
  const posterImg = el('img');
  posterImg.alt = '';
  posterImg.loading = 'lazy';
  posterImg.addEventListener('error', () => poster.removeChild(posterImg));
  posterImg.src = 'assets/img/trailer-poster.jpg';
  poster.appendChild(posterImg);
  trailerFacade.appendChild(poster);

  if (!TRAILER_VIDEO_ID) {
    const overlay = el('div', 'trailer-overlay');
    overlay.appendChild(el('span', 'trailer-name', 'Die Hafenratten von Tharvos'));
    overlay.appendChild(el('span', 'trailer-soon-label', 'Trailer folgt in Kürze'));
    trailerFacade.appendChild(overlay);
  } else {
    const startBtn = el('button', 'trailer-start');
    startBtn.type = 'button';
    startBtn.setAttribute('aria-label', 'Trailer abspielen. Es wird eine Verbindung zu YouTube hergestellt.');
    startBtn.appendChild(el('span', 'trailer-name', 'Die Hafenratten von Tharvos'));
    const ring = el('span', 'trailer-play-ring');
    ring.appendChild(svgIcon(ICON_PLAY));
    startBtn.appendChild(ring);
    startBtn.appendChild(el('span', 'trailer-sub', 'Trailer ansehen'));
    startBtn.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + TRAILER_VIDEO_ID + '?autoplay=1&rel=0';
      iframe.title = 'Trailer: Die Hafenratten von Tharvos';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
      iframe.allowFullscreen = true;
      trailerFacade.replaceChildren(iframe);
    });
    trailerFacade.appendChild(startBtn);
  }
}

/* --- Sehen & Hören: Stimmen aus Tharvos --- */
const STIMMEN = [
  { titel: 'Yara - Über den Dächern',
    satz: 'Wer Yara sucht, schaut besser nach oben.',
    bild: 'assets/img/yara.jpg',
    datei: 'assets/audio/stimme-yara.mp3', dauer: '2:44' },
  { titel: 'Tsu - Die Beste der Ratten',
    satz: 'Sie liest, was andere längst vergessen wollten.',
    bild: 'assets/img/tsu.jpg',
    datei: 'assets/audio/stimme-tsu.mp3', dauer: '2:23' },
  { titel: 'Panjim Faro - Der Schmuggler',
    satz: 'Jeder Hafen kennt seinen Namen. Keiner kennt seine Ladung.',
    bild: 'assets/img/panjim.jpg',
    datei: 'assets/audio/stimme-panjim.mp3', dauer: '2:02' },
  { titel: 'Brukk - Der Wächter der Klippen',
    satz: 'Man hört ihn, lange bevor man ihn sieht.',
    bild: 'assets/img/brukk.jpg', // liegt noch nicht im Repo -> Siegel-Fallback via error-Handler
    datei: 'assets/audio/stimme-brukk.mp3', dauer: '2:21' }
];

const stimmenList = document.getElementById('stimmen-list');

if (stimmenList) {
  const audio = new Audio();
  audio.preload = 'none';
  let aktuelleStimme = -1;
  const rows = [];

  function fmtZeit(sek) {
    if (!isFinite(sek)) return '0:00';
    sek = Math.max(0, Math.floor(sek));
    return Math.floor(sek / 60) + ':' + String(sek % 60).padStart(2, '0');
  }

  STIMMEN.forEach((stimme, i) => {
    const li = el('li', 'stimme');

    const btn = el('button', 'stimme-play');
    btn.type = 'button';
    btn.setAttribute('aria-label', stimme.titel + ' abspielen');

    const bild = el('img');
    bild.alt = ''; // dekorativ, Titel steht daneben als Text
    bild.loading = 'lazy';
    bild.addEventListener('error', () => {
      bild.src = 'assets/img/logo-siegel.png';
      bild.classList.add('stimme-siegel');
    }, { once: true });
    bild.src = stimme.bild;
    btn.appendChild(bild);

    const icon = el('span', 'stimme-play-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.appendChild(svgIcon(ICON_PLAY, 'icon-play'));
    btn.appendChild(icon);

    const info = el('div', 'stimme-info');
    info.appendChild(el('div', 'stimme-titel', stimme.titel));
    info.appendChild(el('div', 'stimme-satz', '„' + stimme.satz + '“'));

    const controls = el('div', 'stimme-controls');
    const progress = el('input', 'stimme-progress');
    progress.type = 'range';
    progress.min = '0';
    progress.max = '100';
    progress.value = '0';
    progress.step = '0.1';
    progress.disabled = true;
    progress.setAttribute('aria-label', 'Abspielposition: ' + stimme.titel);
    controls.appendChild(progress);

    const zeit = el('span', 'stimme-zeit', '0:00 / ' + stimme.dauer);
    controls.appendChild(zeit);
    info.appendChild(controls);

    li.appendChild(btn);
    li.appendChild(info);
    stimmenList.appendChild(li);

    rows.push({ li, btn, icon, progress, zeit });

    btn.addEventListener('click', () => {
      if (aktuelleStimme === i) {
        if (audio.paused) audio.play();
        else audio.pause();
        return;
      }
      starteStimme(i);
    });

    progress.addEventListener('input', () => {
      if (aktuelleStimme !== i || !isFinite(audio.duration)) return;
      audio.currentTime = (progress.value / 100) * audio.duration;
    });
  });

  function setzeIcon(row, spielt) {
    row.icon.replaceChildren(svgIcon(spielt ? ICON_PAUSE : ICON_PLAY, spielt ? 'icon-pause' : 'icon-play'));
    const stimme = STIMMEN[rows.indexOf(row)];
    row.btn.setAttribute('aria-label', stimme.titel + (spielt ? ' pausieren' : ' abspielen'));
  }

  function starteStimme(i) {
    // es spielt immer nur eine Stimme: die eine Audio-Instanz wechselt die Quelle
    if (aktuelleStimme >= 0) {
      const alt = rows[aktuelleStimme];
      alt.li.classList.remove('playing');
      setzeIcon(alt, false);
      alt.progress.disabled = true;
      alt.progress.value = '0';
      alt.progress.style.setProperty('--fortschritt', '0%');
      alt.zeit.textContent = '0:00 / ' + STIMMEN[aktuelleStimme].dauer;
    }
    aktuelleStimme = i;
    audio.src = STIMMEN[i].datei;
    audio.play();
    rows[i].progress.disabled = false;

    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: STIMMEN[i].titel,
        artist: 'Stimmen aus Tharvos',
        album: 'Die Hafenratten von Tharvos',
        artwork: [{ src: new URL(STIMMEN[i].bild, location.href).href, sizes: '512x512', type: 'image/jpeg' }]
      });
      navigator.mediaSession.setActionHandler('play', () => audio.play());
      navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    }
  }

  audio.addEventListener('play', () => {
    if (aktuelleStimme < 0) return;
    rows[aktuelleStimme].li.classList.add('playing');
    setzeIcon(rows[aktuelleStimme], true);
  });

  audio.addEventListener('pause', () => {
    if (aktuelleStimme < 0) return;
    rows[aktuelleStimme].li.classList.remove('playing');
    setzeIcon(rows[aktuelleStimme], false);
  });

  audio.addEventListener('timeupdate', () => {
    if (aktuelleStimme < 0) return;
    const row = rows[aktuelleStimme];
    const dauer = isFinite(audio.duration) ? audio.duration : 0;
    const prozent = dauer ? (audio.currentTime / dauer) * 100 : 0;
    row.progress.value = String(prozent);
    row.progress.style.setProperty('--fortschritt', prozent + '%');
    row.zeit.textContent = fmtZeit(audio.currentTime) + ' / ' + (dauer ? fmtZeit(dauer) : STIMMEN[aktuelleStimme].dauer);
  });

  audio.addEventListener('ended', () => {
    if (aktuelleStimme < 0) return;
    const row = rows[aktuelleStimme];
    row.progress.value = '0';
    row.progress.style.setProperty('--fortschritt', '0%');
    row.zeit.textContent = '0:00 / ' + STIMMEN[aktuelleStimme].dauer;
  });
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
