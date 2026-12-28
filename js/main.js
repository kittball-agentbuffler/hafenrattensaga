/* ============================================================
   HAFENRATTEN.DE — main.js
   Nav, Lightbox, Scroll-Reveal, Newsletter
   ============================================================ */

/* Brevo-Formular "Hafenratten Späher" — Double-Opt-in aktiv in Brevo konfiguriert. */
const BREVO_ACTION_URL = 'https://7e61d3b0.sibforms.com/serve/MUIFACzP8GKvJzt28IOyH12Ym_BeWZ-MrHSj2kNUgw9XTpftoc1W8kZKSoIQjBheT4_MKnrtdWARZ09LNd7bQ6R0mMcLEkyp-D9jXdhV5uAy56PoKIEnDxGIfwy_wtF7BsVvVe6mVw_eCJVfNwU6a_4r1vVgU1-5jUbbue_jjOs8o0omU2tIKjxQ-TgCwd6_9DuQ_u2mw2OEBCTyLg==';

/* Im Hero läuft Folge 1 des Hörspiels. Mit an: false spielt das Siegel wieder die alte Hörprobe aus dem Hörbuch. */
const FOLGE1 = { an: true, teile: [
  { titel: 'Der Riss am Himmel', datei: 'assets/audio/folge-01-teil-1.mp3?v=2' },
  { titel: 'Still sein', datei: 'assets/audio/folge-01-teil-2.mp3?v=2' },
  { titel: 'Der Weg zur Gilde', datei: 'assets/audio/folge-01-teil-3.mp3?v=2' },
] };

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Zweisprachig: /en/index.html setzt lang="en" und data-pfad="../" */
const EN = document.documentElement.lang === 'en';
const PFAD = document.documentElement.getAttribute('data-pfad') || '';
const T = EN ? {
  buchtitel: 'The Harbour Rats of Tharvos',
  trailerBald: 'Trailer coming soon',
  trailerStart: 'Play trailer. This connects to YouTube.',
  trailerAnsehen: 'Watch the trailer',
  trailerTitel: 'Trailer: The Harbour Rats of Tharvos',
  abspielen: ' – play', pausieren: ' – pause', position: 'Playback position: ',
  stimmenAlbum: 'Voices from Tharvos',
  gross: 'Enlarged view',
  fastGeschafft: 'Almost done! We have sent you a confirmation email. Click the link in it and episodes 2 and 3 are on their way.<br><small>Not there? Check your <strong>spam folder</strong>.</small>',
  fehler: 'That did not work. Please try again later.',
  hafenAn: 'Turn on harbour sounds', hafenAus: 'Turn off harbour sounds',
  hoerprobeAn: 'Play audio sample: two minutes from Book 1, in German', hoerprobeAus: 'Pause audio sample',
  spielBald: 'Coming soon to your browser',
} : {
  buchtitel: 'Die Hafenratten von Tharvos',
  trailerBald: 'Trailer folgt in Kürze',
  trailerStart: 'Trailer abspielen. Es wird eine Verbindung zu YouTube hergestellt.',
  trailerAnsehen: 'Trailer ansehen',
  trailerTitel: 'Trailer: Die Hafenratten von Tharvos',
  abspielen: ' abspielen', pausieren: ' pausieren', position: 'Abspielposition: ',
  stimmenAlbum: 'Stimmen aus Tharvos',
  gross: 'Vergrößerte Ansicht',
  fastGeschafft: 'Fast geschafft! Wir haben euch eine Bestätigungsmail geschickt. Klickt auf den Link darin, dann kommen Folge 2 und 3.<br><small>Nicht da? Schaut im <strong>Spam-Ordner</strong> nach.</small>',
  fehler: 'Das hat nicht geklappt. Versuch es später noch einmal.',
  hafenAn: 'Hafengeräusche einschalten', hafenAus: 'Hafengeräusche ausschalten',
  hoerprobeAn: 'Hörprobe abspielen: zwei Minuten aus Band 1', hoerprobeAus: 'Hörprobe pausieren',
  spielBald: 'Bald im Browser spielbar',
};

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
const sectionIds = ['hoeren', 'figuren', 'werkstatt', 'welt', 'spiel', 'koenigsrutsche', 'filme', 'buch', 'newsletter'];
const sectionMap = {};
navLinks.forEach(link => {
  const id = link.getAttribute('href').slice(1);
  if (sectionIds.includes(id)) sectionMap[id] = link;
});
sectionMap.koenigsrutsche = sectionMap.spiel; // beide Spiele teilen sich einen Menüpunkt

const activeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('active'));
      sectionMap[entry.target.id]?.classList.add('active'); // Werkstatt und Filme haben keinen Menüpunkt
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
  lbImg.alt = alt || T.gross;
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
  posterImg.src = PFAD + 'assets/img/trailer-poster.jpg';
  poster.appendChild(posterImg);
  trailerFacade.appendChild(poster);

  if (!TRAILER_VIDEO_ID) {
    const overlay = el('div', 'trailer-overlay');
    overlay.appendChild(el('span', 'trailer-name', T.buchtitel));
    overlay.appendChild(el('span', 'trailer-soon-label', T.trailerBald));
    trailerFacade.appendChild(overlay);
  } else {
    const startBtn = el('button', 'trailer-start');
    startBtn.type = 'button';
    startBtn.setAttribute('aria-label', T.trailerStart);
    startBtn.appendChild(el('span', 'trailer-name', T.buchtitel));
    const ring = el('span', 'trailer-play-ring');
    ring.appendChild(svgIcon(ICON_PLAY));
    startBtn.appendChild(ring);
    startBtn.appendChild(el('span', 'trailer-sub', T.trailerAnsehen));
    startBtn.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + TRAILER_VIDEO_ID + '?autoplay=1&rel=0';
      iframe.title = T.trailerTitel;
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
      iframe.allowFullscreen = true;
      trailerFacade.replaceChildren(iframe);
    });
    trailerFacade.appendChild(startBtn);
  }
}

/* --- Sehen & Hören: Stimmen aus Tharvos --- */
const STIMMEN = [
  { titel: EN ? 'Yara - Above the Rooftops' : 'Yara - Über den Dächern',
    satz: EN ? "If you're looking for Yara, better look up." : 'Wer Yara sucht, schaut besser nach oben.',
    bild: 'assets/img/yara.jpg',
    datei: 'assets/audio/stimme-yara.mp3', dauer: '2:44' },
  { titel: EN ? 'Tsu - The Best of the Rats' : 'Tsu - Die Beste der Ratten',
    satz: EN ? 'The fastest and the quietest.' : 'Die schnellste und stillste.',
    bild: 'assets/img/figuren/tsu.webp',
    datei: 'assets/audio/stimme-tsu.mp3', dauer: '2:23' },
  { titel: EN ? 'Panjim Faro - The Smuggler' : 'Panjim Faro - Der Schmuggler',
    satz: EN ? 'Every harbour knows his name. None knows his cargo.' : 'Jeder Hafen kennt seinen Namen. Keiner kennt seine Ladung.',
    bild: 'assets/img/figuren/panjim.webp',
    datei: 'assets/audio/stimme-panjim.mp3', dauer: '2:02' },
  { titel: EN ? 'Brukk - Guardian of the Cliffs' : 'Brukk - Der Wächter der Klippen',
    satz: EN ? 'You hear him long before you see him.' : 'Man hört ihn, lange bevor man ihn sieht.',
    bild: 'assets/img/brukk.jpg',
    datei: 'assets/audio/stimme-brukk.mp3', dauer: '2:21' }
].map(s => ({ ...s, bild: PFAD + s.bild, datei: PFAD + s.datei }));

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
    btn.setAttribute('aria-label', stimme.titel + T.abspielen);

    const bild = el('img');
    bild.alt = ''; // dekorativ, Titel steht daneben als Text
    bild.loading = 'lazy';
    bild.addEventListener('error', () => {
      bild.src = PFAD + 'assets/img/logo-siegel.png';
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
    info.appendChild(el('div', 'stimme-satz', (EN ? '\u201c' : '\u201e') + stimme.satz + (EN ? '\u201d' : '\u201c')));

    const controls = el('div', 'stimme-controls');
    const progress = el('input', 'stimme-progress');
    progress.type = 'range';
    progress.min = '0';
    progress.max = '100';
    progress.value = '0';
    progress.step = '0.1';
    progress.disabled = true;
    progress.setAttribute('aria-label', T.position + stimme.titel);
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
    row.btn.setAttribute('aria-label', stimme.titel + (spielt ? T.pausieren : T.abspielen));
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
        artist: T.stimmenAlbum,
        album: T.buchtitel,
        artwork: [{ src: new URL(STIMMEN[i].bild, location.href).href, sizes: '512x512', type: 'image/jpeg' }]
      });
      navigator.mediaSession.setActionHandler('play', () => audio.play());
      navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    }
  }

  window.addEventListener('hoerprobe-spielt', e => { if (e.detail) audio.pause(); });
  window.addEventListener('szene-startet', () => audio.pause());

  audio.addEventListener('play', () => {
    window.dispatchEvent(new CustomEvent('stimme-startet'));
    window.dispatchEvent(new CustomEvent('stimme-spielt', { detail: true }));
    if (aktuelleStimme < 0) return;
    rows[aktuelleStimme].li.classList.add('playing');
    setzeIcon(rows[aktuelleStimme], true);
  });

  audio.addEventListener('pause', () => {
    window.dispatchEvent(new CustomEvent('stimme-spielt', { detail: false }));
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
      formStatus.innerHTML = T.fastGeschafft;
      form.reset();
      return;
    }

    try {
      const data = new FormData(form);
      const res = await fetch(BREVO_ACTION_URL, { method: 'POST', body: data, mode: 'no-cors' });
      formStatus.innerHTML = T.fastGeschafft;
      form.reset();
    } catch (err) {
      formStatus.textContent = T.fehler;
    }
  });
}

/* ============================================================
   Atmosphäre: kippende Karten, glimmender Mauszeiger
   Alles aus bei prefers-reduced-motion. Kippen und Glimmen nur mit Maus.
   ============================================================ */

/* --- Untertitel der Hörprobe im Kopf: Lage zwischen Schriftzug und Siegel --- */
const heroEl = document.getElementById('hero');
if (heroEl && heroEl.querySelector('.hero-eyebrow')) {
  // Untertitel über dem (dann blassen) Schriftzug: zwischen seiner Oberkante und dem Siegel,
  // damit weder das Siegel noch Feuer und Runde verdeckt werden
  function setzeUntertitel() {
    const titel = heroEl.querySelector('.hero-titel');
    const siegel = heroEl.querySelector('.hoerprobe');
    if (titel && siegel) {
      const o = heroEl.getBoundingClientRect().top;
      const oben = titel.getBoundingClientRect().top - o;
      const unten = siegel.getBoundingClientRect().top - o;
      heroEl.style.setProperty('--untertitel-y', ((oben + unten) / 2).toFixed(1) + 'px');
    }
  }
  setzeUntertitel();
  window.addEventListener('resize', setzeUntertitel, { passive: true });
  window.addEventListener('load', setzeUntertitel);
}

/* --- Karten kippen leicht wie echte Spielkarten (nur mit Maus) --- */
const feineMaus = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (feineMaus && !prefersReducedMotion) {
  document.querySelectorAll('.char-card, .antag-card').forEach(karte => {
    let rahmen = null;
    karte.addEventListener('pointermove', e => {
      if (karte.closest('.faecher-spur') && !karte.classList.contains('vorne')) return;
      const r = karte.getBoundingClientRect();
      const fx = (e.clientX - r.left) / r.width;
      const fy = (e.clientY - r.top) / r.height;
      if (rahmen) cancelAnimationFrame(rahmen);
      rahmen = requestAnimationFrame(() => {
        karte.classList.add('kippt');
        karte.style.transform = `perspective(900px) rotateX(${((0.5 - fy) * 9).toFixed(2)}deg) rotateY(${((fx - 0.5) * 11).toFixed(2)}deg) translateY(-4px)`;
        karte.style.setProperty('--glanz-x', (fx * 100).toFixed(1) + '%');
        karte.style.setProperty('--glanz-y', (fy * 100).toFixed(1) + '%');
      });
    });
    karte.addEventListener('pointerleave', () => {
      if (rahmen) cancelAnimationFrame(rahmen);
      karte.classList.remove('kippt');
      karte.style.transform = '';
    });
  });

  /* --- Mauszeiger glimmt ganz leicht --- */
  const glanz = el('div', 'zeiger-glanz');
  glanz.setAttribute('aria-hidden', 'true');
  document.body.appendChild(glanz);
  let gRahmen = null, gx = 0, gy = 0;
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    gx = e.clientX; gy = e.clientY;
    if (gRahmen) return;
    gRahmen = requestAnimationFrame(() => {
      glanz.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      glanz.classList.add('an');
      gRahmen = null;
    });
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => glanz.classList.remove('an'));
}

/* --- Hafen hören: leise Hafenschleife (Möwen, Wellen, knarrendes Holz), erst auf Klick geladen --- */
const hafenKnopf = document.querySelector('.hafen-ton');
if (hafenKnopf) {
  const HAFEN_DATEI = PFAD + 'assets/audio/hafen-atmo.mp3';
  const ZIEL = 0.55, GEDUCKT = 0.12;
  let ctx = null, gain = null, quelle = null, puffer = null, an = false, geduckt = false;

  async function starteHafen() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') await ctx.resume();
    if (!puffer) {
      const antwort = await fetch(HAFEN_DATEI);
      puffer = await ctx.decodeAudioData(await antwort.arrayBuffer());
    }
    if (!quelle) {
      quelle = ctx.createBufferSource();
      quelle.buffer = puffer;
      quelle.loop = true;
      quelle.connect(gain);
      quelle.start();
    }
    blende(geduckt ? GEDUCKT : ZIEL, 1.5);
  }

  function blende(ziel, sekunden) {
    if (!ctx) return;
    const jetzt = ctx.currentTime;
    gain.gain.cancelScheduledValues(jetzt);
    gain.gain.setValueAtTime(gain.gain.value, jetzt);
    gain.gain.linearRampToValueAtTime(ziel, jetzt + sekunden);
  }

  function setzeZustand(neu) {
    an = neu;
    hafenKnopf.setAttribute('aria-pressed', String(an));
    hafenKnopf.setAttribute('aria-label', an ? T.hafenAus : T.hafenAn);
    hafenKnopf.classList.toggle('an', an);
  }

  hafenKnopf.addEventListener('click', async () => {
    if (!an) {
      setzeZustand(true);
      try { await starteHafen(); } catch (e) { setzeZustand(false); }
    } else {
      setzeZustand(false);
      blende(0, 0.8);
    }
  });

  window.addEventListener('stimme-spielt', e => {
    geduckt = e.detail;
    if (an) blende(geduckt ? GEDUCKT : ZIEL, 0.6);
  });
}

/* --- Spiel-Knopf: wird erst zum Link, wenn das Spiel unter spiel/ liegt --- */
const spielKnopf = document.querySelector('.spiel-aktion .btn');
if (spielKnopf) {
  const ziel = spielKnopf.getAttribute('href');
  fetch(ziel + 'index.html', { method: 'HEAD', cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error('fehlt'); })
    .catch(() => {
      spielKnopf.removeAttribute('href');
      spielKnopf.setAttribute('aria-disabled', 'true');
      spielKnopf.classList.add('bald');
      spielKnopf.textContent = T.spielBald;
    });
}

/* --- Hörprobe am Lagerfeuer: Prolog „Der Riss am Himmel“, 0:00 bis 2:21 aus Band 1 --- */
/* Untertitel wörtlich aus dem Manuskript (V66), Zeitmarken aus der Hörfassung */
const UNTERTITEL = [
  [0.00, 1.95, 'Die Hafenratten von Tharvos', 'The Harbour Rats of Tharvos'],
  [1.98, 6.30, 'Prolog – Der Riss am Himmel', 'Prologue – The Rift in the Sky'],
  [6.40, 11.30, 'Die Vögel verstummten zuerst.', 'The birds fell silent first.'],
  [11.48, 17.10, 'Das Mädchen begriff es mitten im Laufen, denn im Nordwald war Stille eine Warnung.', 'The girl understood it mid-stride, for in the North Wood, silence was a warning.'],
  [17.26, 22.00, 'Vor ihr brachen die elf Alten ihres Dorfes durchs Unterholz, die Meisterin voran,', 'Ahead of her, the eleven elders of her village crashed through the undergrowth, the Mistress in the lead,'],
  [22.16, 26.40, 'und das Mädchen rannte hinterher, die Opferschale gegen die Brust gepresst,', 'and the girl ran after them, the offering bowl pressed to her chest,'],
  [26.48, 28.70, 'weil man ihr nichts Wichtigeres zugetraut hatte.', 'because no one had trusted her with anything more important.'],
  [28.72, 35.00, 'Sie war seit einem Jahr in der Lehre und beherrschte einen einzigen Ton, den Grundton.', 'She had been an apprentice for a year and had mastered a single tone, the ground tone.'],
  [35.20, 39.70, '„Was ist das da oben?“, rief sie über das Knacken der Zweige hinweg.', '“What is that up there?” she called over the cracking of the branches.'],
  [39.84, 42.20, '„Was hat den Himmel kaputt gemacht?“', '“What broke the sky?”'],
  [42.42, 45.10, '„Nicht kaputt“, keuchte die Meisterin.', '“Not broken,” the Mistress panted.'],
  [45.28, 50.40, '„Noch nicht. Es steht im Lied, Kind. Zweite Strophe. Sag sie auf.“', '“Not yet. It is in the song, child. Second verse. Recite it.”'],
  [50.58, 55.40, 'Man lernte die Strophe im ersten Jahr, zwischen Wurzelnamen und Knoten,', 'You learned the verse in your first year, between root names and knots,'],
  [55.48, 57.40, 'und niemand sagte einem, wozu:', 'and nobody told you what for:'],
  [57.44, 63.40, 'Haltet Ton und haltet Stand\nvon hier bis an den Weltenrand.', 'Hold the note and hold your stand\nfrom here to the world’s far strand.'],
  [63.56, 68.60, 'Wer verstummt, den holt die Nacht,\ndie ohne Laut den Hunger bracht.', 'Who falls silent, night shall claim,\nthe soundless night where hunger came.'],
  [68.72, 73.00, 'Dann öffnete sich der Wald, und das Mädchen sah es.', 'Then the forest opened, and the girl saw it.'],
  [73.20, 75.70, 'Über der Lichtung hing ein Riss im Himmel.', 'Above the clearing hung a rift in the sky.'],
  [75.82, 83.10, 'Er begann als haarfeiner Strich hoch über den Baumkronen und glomm an den Rändern dunkelrot.', 'It began as a hair-thin line high above the treetops and glowed dark red at its edges.'],
  [83.26, 86.00, 'Er hing an nichts und gehörte zu nichts,', 'It hung from nothing and belonged to nothing,'],
  [86.14, 90.70, 'ein Schnitt, den jemand von der anderen Seite her durch die Welt gezogen hatte.', 'a cut someone had drawn through the world from the other side.'],
  [90.86, 96.40, 'Während das Mädchen hinaufstarrte, wuchs er mit einem feinen Knistern um eine Handbreit,', 'As the girl stared up, it grew a hand’s breadth with a faint crackle,'],
  [96.50, 102.00, 'so wie der Sprung im Eis eines Sees weiterläuft, wenn man zu weit hinausgegangen ist.', 'the way a crack in the ice of a lake runs on when you have gone out too far.'],
  [102.12, 107.00, 'Und dahinter war es dunkler als jede Nacht, die Sterne und Wolken kennt.', 'And behind it, it was darker than any night that knows stars and clouds.'],
  [107.14, 111.30, 'Dahinter lag eine Schwärze ohne Boden und ohne Ende,', 'Behind it lay a blackness without bottom and without end,'],
  [111.42, 116.80, 'und wer zu lange hineinsah, war sich auf einmal sicher, dass sie zurücksah.', 'and whoever looked into it too long was suddenly certain that it looked back.'],
  [116.98, 120.70, 'Die Elf traten in den Kreis, ohne ein Wort.', 'The Eleven stepped into the circle without a word.'],
  [120.82, 125.20, 'Die Meisterin nahm dem Mädchen die Schale ab und packte sie bei den Schultern.', 'The Mistress took the bowl from the girl and gripped her by the shoulders.'],
  [125.34, 126.80, '„Du bleibst draußen.', '“You stay outside.'],
  [126.98, 130.20, 'Was auch geschieht: Du hältst den Grundton.', 'Whatever happens: you hold the ground tone.'],
  [130.36, 133.00, 'Er ist der Boden, auf dem unser Lied steht.', 'It is the floor our song stands on.'],
  [133.14, 135.90, 'Bricht dein Ton, bricht alles.“', 'If your tone breaks, everything breaks.”'],
  [136.06, 139.40, 'Sie sah das Mädchen an, streng und müde.', 'She looked at the girl, stern and tired.'],
  [139.56, 141.60, '„Und du siehst nicht hin.“', '“And you do not look.”'],
];

if (FOLGE1.an) Object.assign(T, EN
  ? { hoerprobeAn: 'Play episode 1 of the audio drama, in German', hoerprobeAus: 'Pause episode 1' }
  : { hoerprobeAn: 'Folge 1 des Hörspiels abspielen', hoerprobeAus: 'Folge 1 pausieren' });

const hpBox = document.querySelector('.hoerprobe');
const hpKnopf = document.querySelector('.hoerprobe-knopf');
const untertitelEl = document.querySelector('.untertitel');
if (hpKnopf) {
  const hp = new Audio();
  hp.preload = 'none';
  const ring = hpKnopf.querySelector('.hoerprobe-ring circle');
  const symbol = hpKnopf.querySelector('.hoerprobe-symbol path');
  const feuerEl = document.querySelector('.lagerfeuer');
  const UMFANG = 2 * Math.PI * 46;
  ring.style.strokeDasharray = UMFANG;
  ring.style.strokeDashoffset = UMFANG;
  if (FOLGE1.an) {
    const titel = hpKnopf.querySelector('.hoerprobe-titel');
    const sub = hpKnopf.querySelector('.hoerprobe-sub');
    if (titel) titel.textContent = EN ? 'Episode 1' : 'Folge 1 hören';
    if (sub) sub.textContent = EN ? 'Der Riss am Himmel · audio drama in 3 parts' : 'Der Riss am Himmel · Hörspiel in 3 Teilen';
    hpKnopf.setAttribute('aria-label', T.hoerprobeAn);
  }
  let zeile = -1, actx = null, analyser = null, daten = null, schleife = null, pegel = 0;

  function zeige(spielt) {
    hpKnopf.setAttribute('aria-pressed', String(spielt));
    hpKnopf.setAttribute('aria-label', spielt ? T.hoerprobeAus : T.hoerprobeAn);
    hpKnopf.classList.toggle('spielt', spielt);
    symbol.setAttribute('d', spielt ? ICON_PAUSE : ICON_PLAY);
    if (heroEl) heroEl.classList.toggle('hoert', spielt);
  }

  function setzeZeile(t) {
    if (!untertitelEl || FOLGE1.an) return;
    const i = UNTERTITEL.findIndex(z => t >= z[0] && t < z[1]);
    if (i === zeile) return;
    zeile = i;
    if (i < 0) { untertitelEl.classList.remove('an'); return; }
    untertitelEl.textContent = UNTERTITEL[i][EN ? 3 : 2];
    untertitelEl.classList.add('an');
  }

  // Glut zur Stimme: Lautstärke der Erzählung steuert den Feuerschein
  function starteAnalyse() {
    if (actx || prefersReducedMotion || !feuerEl) return;
    // Am Handy nicht: über Web Audio verstummt die lange Folge, sobald der Bildschirm ausgeht
    if (FOLGE1.an && !feineMaus) return;
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      const quelle = actx.createMediaElementSource(hp);
      analyser = actx.createAnalyser();
      analyser.fftSize = 512;
      daten = new Uint8Array(analyser.fftSize);
      quelle.connect(analyser);
      analyser.connect(actx.destination);
    } catch (e) { actx = null; }
  }
  function flackere() {
    if (analyser) {
      analyser.getByteTimeDomainData(daten);
      let summe = 0;
      for (let k = 0; k < daten.length; k++) { const v = (daten[k] - 128) / 128; summe += v * v; }
      const rms = Math.sqrt(summe / daten.length);
      pegel = pegel * 0.95 + Math.min(1, rms * 5) * 0.05; // langsam: Schein schwillt mit der Stimme, ohne zu flackern
      feuerEl.style.setProperty('--stimme', pegel.toFixed(3));
    }
    schleife = requestAnimationFrame(flackere);
  }

  // Folge 1 in drei Teilen: welcher Teil gerade geladen ist
  let teil = 0;
  const teilText = i => (EN ? 'Part ' : 'Teil ') + (i + 1) + (EN ? ' of ' : ' von ') + FOLGE1.teile.length + ' · ' + FOLGE1.teile[i].titel;
  function ladeTeil(i) {
    teil = i;
    hp.src = PFAD + FOLGE1.teile[i].datei;
    const sub = hpKnopf.querySelector('.hoerprobe-sub');
    if (sub) sub.textContent = teilText(i);
    ring.style.strokeDashoffset = UMFANG;
    window.dispatchEvent(new CustomEvent('folge1-teil', { detail: i }));
  }
  async function spieleTeil(i) {
    if (!FOLGE1.an) return;
    if (i !== teil || !hp.src) ladeTeil(i);
    starteAnalyse();
    if (actx && actx.state === 'suspended') await actx.resume();
    hp.play();
  }
  window.addEventListener('folge1-spiele', e => spieleTeil(e.detail));

  hpKnopf.addEventListener('click', async () => {
    if (!hp.src) { if (FOLGE1.an) ladeTeil(0); else hp.src = PFAD + 'assets/audio/hoerprobe-band1.mp3'; }
    starteAnalyse();
    if (actx && actx.state === 'suspended') await actx.resume();
    if (hp.paused) hp.play(); else hp.pause();
  });
  hp.addEventListener('play', () => {
    zeige(true);
    if (hpBox) hpBox.classList.add('gehoert');
    window.dispatchEvent(new CustomEvent('hoerprobe-spielt', { detail: true }));
    window.dispatchEvent(new CustomEvent('stimme-spielt', { detail: true }));
    if (!schleife && feuerEl) flackere();
  });
  hp.addEventListener('pause', () => {
    zeige(false);
    window.dispatchEvent(new CustomEvent('stimme-spielt', { detail: false }));
    if (schleife) { cancelAnimationFrame(schleife); schleife = null; }
    if (feuerEl) feuerEl.style.setProperty('--stimme', '0');
  });
  hp.addEventListener('ended', () => {
    ring.style.strokeDashoffset = UMFANG;
    setzeZeile(-1);
  });
  hp.addEventListener('timeupdate', () => {
    setzeZeile(hp.currentTime);
    if (!isFinite(hp.duration)) return;
    ring.style.strokeDashoffset = UMFANG * (1 - hp.currentTime / hp.duration);
  });
  // Startet eine der Stimmen, macht die Hörprobe Pause
  window.addEventListener('stimme-startet', () => hp.pause());
  window.addEventListener('szene-startet', () => hp.pause());

  /* --- Player für die lange Folge: Suchleiste, Zeit und 15 s zurück direkt am Siegel,
         dazu eine Leiste unten, sobald das Siegel aus dem Bild ist --- */
  if (FOLGE1.an) {
    const zeit = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const ICON_ZURUECK = 'M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z';
    const TXT = EN ? { lauf: 'Playback position', zurueck: 'Back 15 seconds' } : { lauf: 'Abspielposition', zurueck: '15 Sekunden zurück' };
    const laeufe = [], zeiten = [];
    let ziehen = false;

    const zeigeZeit = t => { const d = hp.duration; zeiten.forEach(z => { z.textContent = zeit(t) + ' / ' + (isFinite(d) ? zeit(d) : '–:––'); }); };
    const zeigeLauf = anteil => laeufe.forEach(l => {
      l.value = Math.round(anteil * 1000);
      l.style.setProperty('--fortschritt', (anteil * 100).toFixed(2) + '%');
    });

    function steuerTeile() {
      const zurueck = el('button', 'hoer-zurueck');
      zurueck.type = 'button';
      zurueck.title = TXT.zurueck;
      zurueck.setAttribute('aria-label', TXT.zurueck);
      zurueck.appendChild(svgIcon(ICON_ZURUECK));
      zurueck.appendChild(el('span', 'hoer-zurueck-zahl', '15'));
      zurueck.addEventListener('click', () => { hp.currentTime = Math.max(0, hp.currentTime - 15); });
      const lauf = el('input', 'stimme-progress hoer-lauf');
      lauf.type = 'range'; lauf.min = 0; lauf.max = 1000; lauf.value = 0;
      lauf.setAttribute('aria-label', TXT.lauf);
      lauf.addEventListener('input', () => {
        ziehen = true;
        zeigeLauf(lauf.value / 1000);
        if (isFinite(hp.duration)) zeigeZeit(lauf.value / 1000 * hp.duration);
      });
      lauf.addEventListener('change', () => {
        if (isFinite(hp.duration)) hp.currentTime = lauf.value / 1000 * hp.duration;
        ziehen = false;
      });
      const z = el('span', 'hoer-zeit', '0:00');
      laeufe.push(lauf); zeiten.push(z);
      return [zurueck, lauf, z];
    }

    // am Siegel: erscheint beim ersten Abspielen und bleibt dann stehen
    const steuer = el('div', 'hoerprobe-steuer');
    steuer.append(...steuerTeile());
    if (hpBox) hpBox.appendChild(steuer);

    // Leiste unten
    const leiste = el('div', 'hoer-leiste');
    leiste.hidden = true;
    const lKnopf = el('button', 'hoer-leiste-knopf');
    lKnopf.type = 'button';
    lKnopf.appendChild(svgIcon(ICON_PLAY));
    const lTitel = el('span', 'hoer-leiste-titel', (EN ? 'Episode 1 · ' : 'Folge 1 · ') + teilText(0));
    window.addEventListener('folge1-teil', e => { lTitel.textContent = (EN ? 'Episode 1 · ' : 'Folge 1 · ') + teilText(e.detail); });
    leiste.append(lKnopf, lTitel, ...steuerTeile());
    document.body.appendChild(leiste);
    const lSymbol = lKnopf.querySelector('path');
    lKnopf.addEventListener('click', () => hpKnopf.click());

    let siegelSichtbar = true, begonnen = false;
    const pruefe = () => { leiste.hidden = !(leiste.classList.contains('zu-ende') || (begonnen && !siegelSichtbar)); };
    new IntersectionObserver(e => { siegelSichtbar = e[0].isIntersecting; pruefe(); }).observe(hpKnopf);

    const zeigeLeiste = () => {
      const spielt = !hp.paused;
      lSymbol.setAttribute('d', spielt ? ICON_PAUSE : ICON_PLAY);
      lKnopf.setAttribute('aria-label', spielt ? T.hoerprobeAus : T.hoerprobeAn);
    };
    hp.addEventListener('play', () => { begonnen = true; if (hpBox) hpBox.classList.add('offen'); pruefe(); zeigeLeiste(); });
    hp.addEventListener('pause', zeigeLeiste);
    // Ende eines Teils: weiter mit dem nächsten Teil; nach dem letzten Teil zum Späher
    const ende = el('div', 'hoer-leiste-ende');
    const endeText = el('span', 'hoer-leiste-ende-text');
    const weiterKnopf = el('button', 'folge-knopf');
    weiterKnopf.type = 'button';
    const zumSpaeher = el('a', 'folge-knopf', EN ? 'Become a scout' : 'Späher werden');
    zumSpaeher.href = '#newsletter';
    const zu = el('button', 'hoer-leiste-zu', '×');
    zu.type = 'button';
    zu.setAttribute('aria-label', EN ? 'Close' : 'Schließen');
    ende.append(endeText, weiterKnopf, zumSpaeher, zu);
    leiste.appendChild(ende);
    const schliesseEnde = () => { leiste.classList.remove('zu-ende'); pruefe(); };
    zumSpaeher.addEventListener('click', schliesseEnde);
    zu.addEventListener('click', schliesseEnde);
    weiterKnopf.addEventListener('click', () => { schliesseEnde(); spieleTeil(teil + 1); });
    hp.addEventListener('play', () => leiste.classList.remove('zu-ende'));
    hp.addEventListener('ended', () => {
      begonnen = false; zeigeLauf(0); zeigeZeit(0);
      const letzter = teil >= FOLGE1.teile.length - 1;
      if (letzter) {
        endeText.textContent = EN
          ? 'That was episode 1. Scouts can hear episodes 2 and 3 right away. They are coming soon for everyone else.'
          : 'Das war Folge 1. Späher hören Folge 2 und 3 sofort, für alle anderen kommen sie bald.';
        weiterKnopf.hidden = true;
        zumSpaeher.hidden = false;
      } else {
        const n = FOLGE1.teile[teil + 1];
        endeText.textContent = (EN ? 'End of part ' : 'Ende von Teil ') + (teil + 1) + '. ' + (EN ? 'Next: ' : 'Weiter geht es mit ') + '„' + n.titel + '“.';
        weiterKnopf.textContent = (EN ? 'Play part ' : 'Weiter mit Teil ') + (teil + 2);
        weiterKnopf.hidden = false;
        zumSpaeher.hidden = true;
      }
      leiste.classList.add('zu-ende');
      leiste.hidden = false;
    });
    hp.addEventListener('loadedmetadata', () => zeigeZeit(hp.currentTime));
    hp.addEventListener('timeupdate', () => {
      if (!isFinite(hp.duration) || ziehen) return;
      zeigeLauf(hp.currentTime / hp.duration);
      zeigeZeit(hp.currentTime);
    });

    // Sperrbildschirm und Kopfhörertasten am Handy
    if ('mediaSession' in navigator) {
      hp.addEventListener('play', () => {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: (EN ? 'Episode 1 · ' : 'Folge 1 · ') + teilText(teil),
          artist: EN ? 'The Harbour Rats of Tharvos · audio drama' : 'Die Hafenratten von Tharvos · Hörspiel',
          artwork: [{ src: PFAD + 'assets/img/logo-siegel.png', sizes: '324x432', type: 'image/png' }],
        });
      });
      navigator.mediaSession.setActionHandler('play', () => hp.play());
      navigator.mediaSession.setActionHandler('pause', () => hp.pause());
      navigator.mediaSession.setActionHandler('seekbackward', d => { hp.currentTime = Math.max(0, hp.currentTime - (d.seekOffset || 15)); });
      navigator.mediaSession.setActionHandler('seekforward', d => { hp.currentTime = Math.min(hp.duration || 0, hp.currentTime + (d.seekOffset || 15)); });
    }
  }
}

/* --- Folgenliste: „Jetzt hören“ startet Folge 1 über das Siegel --- */
document.querySelectorAll('[data-folge1-teil]').forEach(k => k.addEventListener('click', () => {
  window.dispatchEvent(new CustomEvent('folge1-spiele', { detail: +k.dataset.folge1Teil }));
}));

/* --- Drei Szenen: Antippen setzt den Film an die Stelle des Standbilds. Es läuft immer nur ein Ton. --- */
const szenenFilme = [];
document.querySelectorAll('.szene-start').forEach(start => start.addEventListener('click', e => {
  e.preventDefault();
  let film = start.nextElementSibling;
  if (!film) {
    film = document.createElement('video');
    film.src = start.href;
    film.controls = true;
    film.playsInline = true;
    film.setAttribute('aria-label', start.getAttribute('aria-label'));
    start.after(film);
    szenenFilme.push(film);
    const meldeTon = an => window.dispatchEvent(new CustomEvent('stimme-spielt', { detail: an }));
    film.addEventListener('play', () => {
      szenenFilme.forEach(f => { if (f !== film) f.pause(); });
      window.dispatchEvent(new CustomEvent('szene-startet'));
    });
    film.addEventListener('playing', () => meldeTon(true));
    film.addEventListener('pause', () => meldeTon(false));
    // Nach dem Ende steht wieder das Standbild da
    film.addEventListener('ended', () => {
      if (document.fullscreenElement === film) document.exitFullscreen();
      film.hidden = true;
      start.hidden = false;
    });
    new IntersectionObserver(b => { if (!b[0].isIntersecting) film.pause(); }).observe(film);
  }
  start.hidden = true;
  film.hidden = false;
  film.play().catch(() => {});
  film.focus({ preventScroll: true });
}));
['stimme-startet', 'hoerprobe-spielt'].forEach(n => window.addEventListener(n, () => szenenFilme.forEach(f => f.pause())));

/* --- Flug über Tharvos und Laterne in der Werkstatt: stumme Schleifen spielen nur, solange sie zu sehen sind --- */
document.querySelectorAll('.flug-video, .magie-film').forEach(film => {
  if (prefersReducedMotion) {
    film.controls = true;
  } else {
    new IntersectionObserver(e => {
      if (e[0].isIntersecting) { film.preload = 'auto'; film.play().catch(() => {}); }
      else film.pause();
    }, { threshold: 0.25 }).observe(film);
  }
});


// Werkstatt: Porträts erst zeigen, wenn die Datei wirklich geladen ist
document.querySelectorAll('.autor img').forEach((img) => {
  const zeigen = () => { if (img.naturalWidth) img.closest('.autor').hidden = false; };
  if (img.complete) zeigen(); else img.addEventListener('load', zeigen);
});

/* --- Figuren: ein Kartenfächer für alle drei Gruppen (Helden, Verborgene Absichten, Gegner).
       Vorn die aktuelle Karte, links und rechts abgedunkelt die Nachbarn. Läuft von selbst: drei Figuren einer
       Gruppe, dann die nächste Gruppe; die Tafel oben zeigt, welche dran ist, ihr Balken füllt sich dabei.
       Tafeln, Wischen, Pfeile, Punkte und Pfeiltasten gehen immer, danach wartet der Lauf eine Weile --- */
const FAECHER_T = EN
  ? { zurueck: 'Previous character', weiter: 'Next character', karte: 'Show card', halt: 'Pause the characters', lauf: 'Let the characters run' }
  : { zurueck: 'Vorige Figur', weiter: 'Nächste Figur', karte: 'Karte zeigen', halt: 'Figuren anhalten', lauf: 'Figuren weiterlaufen lassen' };
(() => {
  const spur = document.querySelector('#figuren .char-grid');
  if (!spur) return;
  const karten = [...spur.children];
  const tafeln = [...document.querySelectorAll('#figuren .gruppe')];
  const gruppen = tafeln.map(t => karten.map((k, i) => (k.dataset.gruppe === t.dataset.gruppe ? i : -1)).filter(i => i >= 0));
  const gruppeVon = i => gruppen.findIndex(g => g.includes(i));
  const balken = tafeln.map(t => t.querySelector('.gruppe-lauf span'));

  karten.forEach(k => k.classList.remove('reveal'));
  spur.classList.add('faecher-spur');
  const faecher = el('div', 'faecher');
  spur.parentNode.insertBefore(faecher, spur);
  faecher.appendChild(spur);

  const pfeil = (klasse, text, icon) => {
    const b = el('button', 'faecher-pfeil ' + klasse);
    b.type = 'button';
    b.setAttribute('aria-label', text);
    b.appendChild(svgIcon(icon));
    faecher.appendChild(b);
    return b;
  };
  const zurueck = pfeil('faecher-zurueck', FAECHER_T.zurueck, 'M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z');
  const weiter = pfeil('faecher-weiter', FAECHER_T.weiter, 'M8.6 16.6 10 18l6-6-6-6-1.4 1.4 4.6 4.6z');
  const punkte = el('div', 'faecher-punkte');
  const punktKnoepfe = karten.map((k, i) => {
    const b = el('button', 'faecher-punkt');
    b.type = 'button';
    const name = k.querySelector('.char-name, .antag-name');
    b.setAttribute('aria-label', FAECHER_T.karte + ': ' + (name ? name.textContent.trim() : i + 1));
    b.addEventListener('click', () => vonHand(i));
    punkte.appendChild(b);
    return b;
  });
  faecher.appendChild(punkte);

  let aktiv = -1, gruppe = -1;
  let ziel = null, zielUhr = 0;   // solange der Fächer selbst rollt, zählen die Karten dazwischen nicht
  const mitte = k => k.offsetLeft + k.offsetWidth / 2;
  let blende = 0;
  function zeige(i, sanft = true) {
    i = (i + karten.length) % karten.length;
    const weit = aktiv >= 0 && Math.abs(i - aktiv) > 2;   // andere Gruppe: überblenden statt an vielen Karten vorbeirollen
    markiere(i);
    const rolle = art => {
      ziel = mitte(karten[aktiv]) - spur.clientWidth / 2;
      clearTimeout(zielUhr);
      zielUhr = setTimeout(() => { ziel = null; }, 1500);
      spur.scrollTo({ left: ziel, behavior: art });
    };
    clearTimeout(blende);
    if (sanft && !prefersReducedMotion && (weit || spur.classList.contains('blendet'))) {
      ziel = -1;
      spur.classList.add('blendet');
      blende = setTimeout(() => { rolle('auto'); spur.classList.remove('blendet'); }, 280);
      return;
    }
    spur.classList.remove('blendet');
    rolle(sanft && !prefersReducedMotion ? 'smooth' : 'auto');
  }
  function markiere(i) {
    if (i === aktiv) return;
    aktiv = i;
    karten.forEach((k, j) => {
      const abstand = Math.abs(j - i);
      k.classList.toggle('vorne', abstand === 0);
      k.classList.toggle('nachbar', abstand === 1);
      k.setAttribute('aria-hidden', abstand === 0 ? 'false' : 'true');
      k.querySelectorAll('[data-lightbox]').forEach(b => b.setAttribute('tabindex', abstand === 0 ? '0' : '-1'));
    });
    punktKnoepfe.forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
    const g = gruppeVon(i);
    if (g === gruppe) return;
    gruppe = g;
    tafeln.forEach((t, j) => t.setAttribute('aria-current', String(j === g)));
    punktKnoepfe.forEach((b, j) => { b.hidden = gruppeVon(j) !== g; });
  }
  // Bilder, die gleich drankommen, schon laden
  const lade = i => { const b = karten[(i + karten.length) % karten.length].querySelector('img'); if (b) b.loading = 'eager'; };

  // welche Karte steht gerade in der Mitte? (nur beim Wischen von Hand)
  let rahmen = null;
  spur.addEventListener('scroll', () => {
    if (ziel !== null) {
      if (Math.abs(spur.scrollLeft - ziel) < 3) ziel = null;
      return;
    }
    if (rahmen) return;
    rahmen = requestAnimationFrame(() => {
      rahmen = null;
      if (ziel !== null) return;
      const m = spur.scrollLeft + spur.clientWidth / 2;
      let best = 0;
      karten.forEach((k, j) => { if (Math.abs(mitte(k) - m) < Math.abs(mitte(karten[best]) - m)) best = j; });
      if (best !== aktiv) { markiere(best); ruhe(best); }
    });
  }, { passive: true });

  /* Selbstlauf */
  const TAKT = 4000, JE_GRUPPE = 3, RUHE = 12000;
  const naechster = gruppen.map(() => 0);   // bei welcher Figur der nächste Durchgang der Gruppe beginnt
  let lauf = 0, start = 0, n = 0, zeit = 0, ruheBis = 0, sichtbar = false, uhr = null, angehalten = false;
  const zeichne = () => balken.forEach((b, j) => {
    b.style.transform = `scaleX(${j === lauf && j === gruppe && Date.now() >= ruheBis ? Math.min(1, (n * TAKT + zeit) / (JE_GRUPPE * TAKT)) : 0})`;
  });
  // nach einem Griff von Hand: warten, dann von dieser Figur aus weiter
  function ruhe(i) {
    ruheBis = Date.now() + RUHE;
    lauf = gruppeVon(i);
    start = gruppen[lauf].indexOf(i);
    n = 0;
    zeit = 0;
    [i - 1, i + 1, i + 2].forEach(lade);
    zeichne();
  }
  function vonHand(i) {
    i = (i + karten.length) % karten.length;
    zeige(i);
    ruhe(i);
  }
  function schritt() {
    const g = gruppen[lauf];
    zeit = 0;
    n += 1;
    if (n >= JE_GRUPPE) {
      naechster[lauf] = (start + JE_GRUPPE) % g.length;
      lauf = (lauf + 1) % gruppen.length;
      start = naechster[lauf];
      n = 0;
    }
    zeige(gruppen[lauf][(start + n) % gruppen[lauf].length]);
    lade(gruppen[lauf][(start + n + 1) % gruppen[lauf].length]);
    const dann = (lauf + 1) % gruppen.length;
    lade(gruppen[dann][naechster[dann]]);
  }
  const grossbild = document.getElementById('lightbox');
  const wartet = () => document.hidden || Date.now() < ruheBis || faecher.querySelector(':focus-visible') || (grossbild && grossbild.classList.contains('open'));
  let letzte = 0;
  const tick = () => {
    const jetzt = Date.now(), dt = Math.min(400, jetzt - letzte);
    letzte = jetzt;
    if (wartet()) return;
    zeit += dt;
    if (zeit >= TAKT) schritt();
    zeichne();
  };
  function schalte() {
    const an = sichtbar && !angehalten && !prefersReducedMotion;
    if (an && !uhr) { letzte = Date.now(); uhr = setInterval(tick, 100); }
    if (!an && uhr) { clearInterval(uhr); uhr = null; }
  }
  new IntersectionObserver(e => {
    sichtbar = e[0].isIntersecting;
    if (sichtbar) { [0, 1, 2].forEach(lade); gruppen.forEach(g => lade(g[0])); }
    schalte();
  }, { threshold: 0.35 }).observe(faecher);
  if (!prefersReducedMotion) {
    const pause = el('button', 'faecher-pause');
    pause.type = 'button';
    const bild = () => {
      pause.replaceChildren(svgIcon(angehalten ? 'M8 5v14l11-7z' : 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z'));
      pause.setAttribute('aria-label', angehalten ? FAECHER_T.lauf : FAECHER_T.halt);
    };
    pause.addEventListener('click', () => { angehalten = !angehalten; ruheBis = 0; bild(); schalte(); });
    bild();
    punkte.appendChild(pause);
  }

  zurueck.addEventListener('click', () => vonHand(aktiv - 1));
  weiter.addEventListener('click', () => vonHand(aktiv + 1));
  tafeln.forEach((t, g) => t.addEventListener('click', () => vonHand(gruppen[g][0])));
  // wer wischt oder die Maus auf der vorderen Karte bewegt, liest gerade
  const griff = () => { ziel = null; ruheBis = Math.max(ruheBis, Date.now() + RUHE); };
  spur.addEventListener('touchstart', griff, { passive: true });
  spur.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) griff(); }, { passive: true });
  spur.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && e.target.closest('.vorne')) ruheBis = Math.max(ruheBis, Date.now() + 2500);
  }, { passive: true });
  // Nachbarkarte anklicken holt sie nach vorn (statt das Bild groß zu öffnen)
  spur.addEventListener('click', e => {
    const k = e.target.closest('.char-card, .antag-card');
    if (!k || k.classList.contains('vorne')) return;
    e.preventDefault();
    e.stopPropagation();
    vonHand(karten.indexOf(k));
  }, true);
  faecher.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); vonHand(aktiv - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); vonHand(aktiv + 1); }
  });
  window.addEventListener('resize', () => zeige(aktiv, false), { passive: true });
  zeige(0, false);
})();


/* Glutfunken: ein paar warme Funken steigen langsam im Dunkel zwischen den Tafeln auf.
   Liegen hinter dem Inhalt (über dem Leder), ruhen bei prefers-reduced-motion und in versteckten Tabs. */
(() => {
  if (prefersReducedMotion) return;
  const c = document.createElement('canvas');
  c.className = 'glut-funken';
  c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  const ctx = c.getContext('2d');
  let w = 0, h = 0;
  const anzahl = window.innerWidth < 700 ? 12 : 26;
  const funken = [];
  const groesse = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const neu = (unten) => ({
    x: Math.random() * w,
    y: unten ? h + Math.random() * 60 : Math.random() * h,
    r: 0.6 + Math.random() * 1.5,
    vy: 0.12 + Math.random() * 0.3,
    vx: (Math.random() - 0.5) * 0.12,
    ph: Math.random() * 6.283,
    a: 0.45 + Math.random() * 0.5,
  });
  groesse();
  window.addEventListener('resize', groesse, { passive: true });
  for (let i = 0; i < anzahl; i++) funken.push(neu(false));
  let t0 = performance.now();
  const lauf = (t) => {
    const dt = Math.min(50, t - t0) / 16.7; t0 = t;
    ctx.clearRect(0, 0, w, h);
    for (const p of funken) {
      p.y -= p.vy * dt; p.ph += 0.02 * dt; p.x += (p.vx + Math.sin(p.ph) * 0.1) * dt;
      if (p.y < -12) Object.assign(p, neu(true));
      const glut = p.a * (0.7 + 0.3 * Math.sin(p.ph * 3));
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
      g.addColorStop(0, `rgba(255, 226, 170, ${glut})`);
      g.addColorStop(0.18, `rgba(255, 180, 90, ${glut * 0.8})`);
      g.addColorStop(0.5, `rgba(255, 130, 40, ${glut * 0.25})`);
      g.addColorStop(1, 'rgba(255, 110, 20, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(lauf);
  };
  requestAnimationFrame(lauf);
})();

/* Lebende Postkarte: das Startbild bewegt sich leise (Feuer, Rauch, Tücher, Lichter).
   Ohne Video, bei reduzierter Bewegung oder Datensparmodus bleibt das Standbild. Spielt nur, solange der Kopf zu sehen ist. */
(() => {
  const kopf = document.getElementById('hero');
  if (!kopf || !kopf.querySelector('.hero-eyebrow') || prefersReducedMotion) return;
  if (navigator.connection && navigator.connection.saveData) return;
  const rahmen = el('div', 'hero-postkarte');
  rahmen.setAttribute('aria-hidden', 'true');
  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  v.src = PFAD + 'assets/video/startbild-postkarte.mp4?v=6';
  rahmen.appendChild(v);
  kopf.insertBefore(rahmen, kopf.firstChild);
  v.addEventListener('playing', () => rahmen.classList.add('laeuft'), { once: true });
  new IntersectionObserver(e => {
    if (e[0].isIntersecting) v.play().catch(() => {}); else v.pause();
  }, { threshold: 0.05 }).observe(rahmen);
})();
