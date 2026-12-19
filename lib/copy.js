const copy = async (text, done) => {
  try {
    await navigator.clipboard.writeText(text);
    say(done);
  } catch {
    prompt(t('Copy with Ctrl+C:', 'Copie com Ctrl+C:', 'Copia con Ctrl+C:'), text);
  }
};
