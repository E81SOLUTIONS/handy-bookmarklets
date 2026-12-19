// @use ui
const voice = window.speechSynthesis;
if (!voice) { say(t('This browser cannot read aloud.', 'Este navegador não lê em voz alta.', 'Este navegador no puede leer en voz alta.')); return; }
if (voice.speaking || voice.pending) { voice.cancel(); closeBox(); return; }
const picked = String(getSelection()).trim();
const text = picked || (document.querySelector('article, main, [role="main"]') || document.body).innerText.trim();
if (!text) { say(t('No text to read.', 'Nenhum texto para ler.', 'No hay texto para leer.')); return; }
// Short pieces: long ones are cut off by some browsers
const parts = text.split(/(?<=[.!?])\s+|\n+/).flatMap((s) => s.match(/\S[^]{0,199}(?=\s|$)|\S{1,200}/g) || []);
for (const part of parts) {
  const u = new SpeechSynthesisUtterance(part);
  u.lang = document.documentElement.lang || navigator.language;
  voice.speak(u);
}
say(t('Reading aloud.', 'Lendo em voz alta.', 'Leyendo en voz alta.') + '\n' + t('Click the bookmark again to stop.', 'Clique no favorito de novo para parar.', 'Haz clic otra vez en el favorito para parar.'));
