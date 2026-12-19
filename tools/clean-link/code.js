// @use ui copy
const url = new URL(location.href);
const host = url.hostname.replace(/^www\./, '');
const junk = /^(utm_.*|fbclid|gclid|gbraid|wbraid|dclid|msclkid|yclid|ttclid|twclid|igsh|igshid|mc_cid|mc_eid|_hsenc|_hsmi|mkt_tok|srsltid|vero_id|ref_src|ref_url)$/i;
const byHost = /(^|\.)(youtube\.com|youtu\.be|spotify\.com)$/.test(host) ? /^(si|feature|pp)$/ : null;
let removed = 0;
for (const name of new Set(url.searchParams.keys())) {
  if (junk.test(name) || byHost?.test(name)) { url.searchParams.delete(name); removed++; }
}
const item = /(^|\.)amazon\.[a-z.]+$/.test(host) && url.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/);
let clean = removed ? url.href : location.href;
if (item) { clean = url.origin + '/dp/' + item[1]; }
copy(clean, t('Clean link copied:', 'Link limpo copiado:', 'Enlace limpio copiado:') + '\n' + clean);
