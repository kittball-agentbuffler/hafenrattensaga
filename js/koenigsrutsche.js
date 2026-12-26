// Film auf der Seite der Königsrutsche: stumme Schleife, spielt nur, solange sie zu sehen ist
const film = document.querySelector('.rutsche-film');
if (film) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) film.controls = true;
  else new IntersectionObserver(e => {
    if (e[0].isIntersecting) { film.preload = 'auto'; film.play().catch(() => { film.controls = true; }); }
    else film.pause();
  }, { threshold: 0.25 }).observe(film);
}
