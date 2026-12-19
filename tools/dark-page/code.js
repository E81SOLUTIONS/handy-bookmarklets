const KEY = '__handyDark';
const others = document.adoptedStyleSheets.filter((s) => s !== window[KEY]);
if (window[KEY]) {
  document.adoptedStyleSheets = others;
  delete window[KEY];
  return;
}
const sheet = new CSSStyleSheet();
sheet.replaceSync(`
  html { background: #fff !important; filter: invert(.92) hue-rotate(180deg) !important; }
  img, video, canvas, iframe, embed, object, [style*="background-image"] { filter: invert(1) hue-rotate(180deg) !important; }
  [style*="background-image"] :is(img, video, canvas, iframe) { filter: none !important; }
`);
window[KEY] = sheet;
document.adoptedStyleSheets = [...others, sheet];
