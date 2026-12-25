/* Seite für Späher: Player für die Folgen, die sie vorab hören.
   Ohne JavaScript bleibt der Player des Browsers stehen. */
const ICON = {
  play: 'M8 5v14l11-7z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  zurueck: 'M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z',
};
const zeit = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const el = (tag, klasse, text) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (text) e.textContent = text; return e; };
function icon(d) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  svg.appendChild(p);
  return svg;
}

const alle = [...document.querySelectorAll('.voraus-folge audio')];

document.querySelectorAll('.voraus-folge').forEach(folge => {
  const ton = folge.querySelector('audio');
  const name = folge.dataset.folge;
  const kapitel = [...folge.querySelectorAll('.voraus-kapitel button')];
  const dauer = () => (isFinite(ton.duration) ? ton.duration : +ton.dataset.laenge);
  let ziehen = false, sprung = null;

  const steuer = el('div', 'voraus-steuer');
  const knopf = el('button', 'hoer-leiste-knopf');
  knopf.type = 'button';
  knopf.appendChild(icon(ICON.play));
  const zurueck = el('button', 'hoer-zurueck');
  zurueck.type = 'button';
  zurueck.title = '15 Sekunden zurück';
  zurueck.setAttribute('aria-label', '15 Sekunden zurück');
  zurueck.append(icon(ICON.zurueck), el('span', 'hoer-zurueck-zahl', '15'));
  const lauf = el('input', 'stimme-progress hoer-lauf');
  lauf.type = 'range'; lauf.min = 0; lauf.max = 1000; lauf.value = 0;
  lauf.setAttribute('aria-label', 'Abspielposition von ' + name);
  const uhr = el('span', 'hoer-zeit');
  steuer.append(knopf, zurueck, lauf, uhr);
  const meldung = el('p', 'voraus-meldung');
  meldung.setAttribute('role', 'status');
  ton.controls = false;
  ton.after(steuer, meldung);
  folge.querySelector('.voraus-kapitel').hidden = false;

  function zeige(t) {
    const anteil = Math.min(1, t / dauer());
    lauf.value = Math.round(anteil * 1000);
    lauf.style.setProperty('--fortschritt', (anteil * 100).toFixed(2) + '%');
    lauf.setAttribute('aria-valuetext', zeit(t) + ' von ' + zeit(dauer()));
    uhr.textContent = zeit(t) + ' / ' + zeit(dauer());
    let aktiv = -1;
    kapitel.forEach((k, i) => { if (t >= +k.dataset.ab - 0.5) aktiv = i; });
    kapitel.forEach((k, i) => { if (i === aktiv) k.setAttribute('aria-current', 'true'); else k.removeAttribute('aria-current'); });
  }
  function zeigeKnopf() {
    const spielt = !ton.paused;
    knopf.querySelector('path').setAttribute('d', spielt ? ICON.pause : ICON.play);
    knopf.setAttribute('aria-label', name + (spielt ? ' pausieren' : ' abspielen'));
    folge.classList.toggle('spielt', spielt);
  }
  /* Vor dem ersten Abspielen ist noch nichts geladen: Ziel merken und setzen, sobald die Länge bekannt ist */
  function springe(t) {
    if (ton.readyState > 0) ton.currentTime = t; else sprung = t;
    zeige(t);
  }
  function spiele() {
    meldung.textContent = '';
    ton.play().catch(e => { if (e.name !== 'AbortError') fehler(); });
  }
  function fehler() { meldung.textContent = 'Die Folge lässt sich gerade nicht laden. Versucht es gleich noch einmal.'; }

  knopf.addEventListener('click', () => { if (ton.paused) spiele(); else ton.pause(); });
  zurueck.addEventListener('click', () => springe(Math.max(0, (sprung ?? ton.currentTime) - 15)));
  kapitel.forEach(k => k.addEventListener('click', () => { springe(+k.dataset.ab); spiele(); }));
  lauf.addEventListener('input', () => { ziehen = true; zeige(lauf.value / 1000 * dauer()); });
  lauf.addEventListener('change', () => { ziehen = false; springe(lauf.value / 1000 * dauer()); });

  ton.addEventListener('loadedmetadata', () => { if (sprung !== null) { ton.currentTime = sprung; sprung = null; } });
  ton.addEventListener('timeupdate', () => { if (!ziehen && sprung === null) zeige(ton.currentTime); });
  ton.addEventListener('play', () => {
    alle.forEach(a => { if (a !== ton) a.pause(); });
    zeigeKnopf();
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: name,
      artist: 'Die Hafenratten von Tharvos · Hörspiel',
      artwork: [{ src: '../assets/img/logo-siegel.png', sizes: '324x432', type: 'image/png' }],
    });
    navigator.mediaSession.setActionHandler('play', spiele);
    navigator.mediaSession.setActionHandler('pause', () => ton.pause());
    navigator.mediaSession.setActionHandler('seekbackward', d => springe(Math.max(0, ton.currentTime - (d.seekOffset || 15))));
    navigator.mediaSession.setActionHandler('seekforward', d => springe(Math.min(dauer(), ton.currentTime + (d.seekOffset || 15))));
  });
  ton.addEventListener('pause', zeigeKnopf);
  ton.addEventListener('ended', () => { zeigeKnopf(); springe(0); });
  ton.addEventListener('error', fehler);

  zeige(0);
  zeigeKnopf();
});
