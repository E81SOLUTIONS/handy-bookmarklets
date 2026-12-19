const videos = (root = document) => {
  const found = [...root.querySelectorAll('video')];
  for (const el of root.querySelectorAll('*')) if (el.shadowRoot) found.push(...videos(el.shadowRoot));
  for (const frame of root.querySelectorAll('iframe')) {
    try { if (frame.contentDocument) found.push(...videos(frame.contentDocument)); } catch { /* other site */ }
  }
  return found;
};
const area = (v) => v.clientWidth * v.clientHeight;
const mainVideo = () => videos().sort((a, b) => (!b.paused - !a.paused) || area(b) - area(a))[0];
const noVideo = () => say(t('No video found on this page.', 'Nenhum vídeo encontrado nesta página.', 'No hay ningún video en esta página.'));
