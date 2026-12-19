// @use ui video
const KEY = '__handySpeed';
if (document.getElementById(BOX) && window[KEY]) { closeBox(); return; }
if (!videos().length) { noVideo(); return; }
const apply = (rate) => {
  window[KEY] = rate;
  for (const v of videos()) v.playbackRate = rate;
};
if (!window[KEY]) {
  // Keep the chosen speed when the site loads the next video
  document.addEventListener('playing', (e) => { if (e.target.tagName === 'VIDEO') e.target.playbackRate = window[KEY]; }, true);
}
const now = window[KEY] || mainVideo().playbackRate;
window[KEY] = now;
box((card) => {
  const title = document.createElement('div');
  const show = (rate) => { title.textContent = t('Video speed', 'Velocidade do vídeo', 'Velocidad del video') + ': ' + rate + 'x'; };
  title.style.cssText = 'margin:0 3px 6px;font-weight:600';
  show(now);
  card.append(title);
  for (const rate of [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4]) {
    card.append(button(rate + 'x', () => { apply(rate); show(rate); }));
  }
  card.append(button(t('Close', 'Fechar', 'Cerrar'), closeBox));
});
