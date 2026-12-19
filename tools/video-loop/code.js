// @use ui video
const v = mainVideo();
if (!v) { noVideo(); return; }
const time = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const loop = v.__handyLoop;
if (!loop) {
  v.__handyLoop = { start: v.currentTime };
  say(t('Start set at ', 'Início marcado em ', 'Inicio marcado en ') + time(v.currentTime) + '.\n' + t('Click the bookmark again at the end of the part.', 'Clique no favorito de novo no fim do trecho.', 'Haz clic otra vez en el favorito al final del tramo.'));
} else if (!loop.run) {
  if (v.currentTime <= loop.start + 0.3) { say(t('The end must come after the start.', 'O fim precisa vir depois do início.', 'El final debe ir después del inicio.')); return; }
  loop.end = v.currentTime;
  loop.run = () => { if (v.currentTime >= loop.end || v.currentTime < loop.start - 1) v.currentTime = loop.start; };
  v.addEventListener('timeupdate', loop.run);
  v.currentTime = loop.start;
  say(t('Repeating ', 'Repetindo ', 'Repitiendo ') + time(loop.start) + ' – ' + time(loop.end) + '.\n' + t('Click the bookmark again to stop.', 'Clique no favorito de novo para parar.', 'Haz clic otra vez en el favorito para parar.'));
} else {
  v.removeEventListener('timeupdate', loop.run);
  delete v.__handyLoop;
  say(t('Repeat is off.', 'Repetição desligada.', 'Repetición desactivada.'));
}
