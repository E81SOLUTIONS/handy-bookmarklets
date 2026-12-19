const lang = (navigator.language || 'en').slice(0, 2);
const t = (en, pt, es) => (lang === 'pt' ? pt : lang === 'es' ? es : en);
const BOX = 'handy-bookmarklet-box';
const closeBox = () => document.getElementById(BOX)?.remove();
const box = (fill, ms) => {
  closeBox();
  const host = document.createElement('div');
  host.id = BOX;
  host.style.cssText = 'all:initial;position:fixed;top:16px;right:16px;z-index:2147483647';
  const card = document.createElement('div');
  card.setAttribute('role', 'status');
  card.style.cssText = 'max-width:320px;padding:12px 14px;border-radius:12px;background:#0b1526;color:#fff;font:14px/1.45 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.4);white-space:pre-line';
  host.attachShadow({ mode: 'open' }).append(card);
  fill(card);
  const full = document.fullscreenElement;
  (full && full.tagName !== 'VIDEO' ? full : document.documentElement).append(host);
  if (ms) setTimeout(() => host.remove(), ms);
};
const say = (text, ms = 4000) => box((card) => { card.textContent = text; }, ms);
const button = (label, run) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.style.cssText = 'min-width:44px;min-height:36px;margin:3px;padding:0 10px;border:0;border-radius:8px;background:#1d3557;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer';
  b.addEventListener('click', run);
  return b;
};
