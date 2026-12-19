// @use ui
const typed = prompt(
  t('Phone number, with country code:', 'Número com DDD:', 'Número con código de país:'),
  String(getSelection()).trim().slice(0, 40)
);
if (!typed) return;
let digits = typed.replace(/\D/g, '');
if (/^\s*00/.test(typed)) digits = digits.slice(2);
else if (!/^\s*\(?\+/.test(typed)) {
  // Local number: add the country code for Brazil and the UK
  if (/^pt-br/i.test(navigator.language)) {
    digits = digits.replace(/^0/, '');
    if (digits.length === 10 || digits.length === 11) digits = '55' + digits;
  } else if (/^en-gb/i.test(navigator.language) && digits.startsWith('0')) digits = '44' + digits.slice(1);
}
if (digits.length < 8 || digits.length > 15) { say(t('This does not look like a phone number.', 'Isto não parece um número de telefone.', 'Esto no parece un número de teléfono.')); return; }
open('https://wa.me/' + digits, '_blank', 'noopener');
