// @use ui
const picked = String(getSelection()).trim();
const text = picked || document.body.innerText.trim();
const words = (text.match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu) || []).length;
const n = (x) => x.toLocaleString();
const minutes = Math.max(1, Math.round(words / 220));
say([
  picked ? t('Selected text', 'Texto selecionado', 'Texto seleccionado') : t('Whole page', 'Página inteira', 'Página completa'),
  t('Words: ', 'Palavras: ', 'Palabras: ') + n(words),
  t('Characters: ', 'Caracteres: ', 'Caracteres: ') + n([...text].length),
  t('Reading time: ', 'Tempo de leitura: ', 'Tiempo de lectura: ') + n(minutes) + ' min'
].join('\n'), 8000);
