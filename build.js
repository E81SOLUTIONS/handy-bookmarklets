// Turns tools/*/code.js into bookmarklets: dist/*.txt, docs/index.html and the table in README.md.
// Usage: node build.js          (no dependencies)
//        node build.js --check  (fails if the generated files are out of date)
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const check = process.argv.includes('--check');
let stale = 0;

const write = (file, text) => {
  const full = path.join(root, file);
  if (fs.existsSync(full) && read(file) === text) return;
  if (check) { console.error('Out of date: ' + file); stale++; return; }
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, text);
};

const bookmarklet = (id) => {
  let code = read('tools', id, 'code.js');
  const use = code.match(/^\/\/ @use (.+)$/m);
  if (use) code = use[1].trim().split(/\s+/).map((lib) => read('lib', lib + '.js')).join('') + code;
  code = code.split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('//')).join('\n');
  new Function(code); // throws on a syntax error
  return 'javascript:' + encodeURI('void(()=>{\n' + code + '\n})()').replace(/#/g, '%23');
};

const tools = fs.readdirSync(path.join(root, 'tools'))
  .map((id) => ({ id, ...JSON.parse(read('tools', id, 'info.json')), href: bookmarklet(id) }))
  .sort((a, b) => a.order - b.order);

for (const tool of tools) write(`dist/${tool.id}.txt`, tool.href + '\n');

const card = (tool) => `      <li class="tool">
        <a class="grab" href="${esc(tool.href)}" data-id="${tool.id}" data-text="name">${esc(tool.name.en)}</a>
        <p data-id="${tool.id}" data-text="description">${esc(tool.description.en)}</p>
        <button type="button" class="copy" data-copy="${tool.id}" data-i18n="copy">Copy code</button>
      </li>`;
const texts = Object.fromEntries(tools.map(({ id, name, description }) => [id, { name, description }]));
let page = read('lib', 'page.html').replace('/*TEXTS*/{}', () => JSON.stringify(texts).replace(/</g, '\\u003c'));
for (const group of ['video', 'page', 'data']) {
  page = page.replace(`<!--${group}-->`, () => tools.filter((x) => x.group === group).map(card).join('\n'));
}
write('docs/index.html', page);

const table = (l, head) => head + '\n|---|---|\n' + tools.map((x) => `| [${x.name[l]}](tools/${x.id}/code.js) | ${x.description[l]} |`).join('\n');
let readme = read('README.md');
for (const [l, head] of [['en', '| Tool | What it does |'], ['pt', '| Ferramenta | O que faz |']]) {
  readme = readme.replace(new RegExp(`(<!-- tools:${l} -->\\n)[\\s\\S]*?(<!-- /tools -->)`), (_, a, b) => a + table(l, head) + '\n' + b);
}
write('README.md', readme);

if (stale) process.exit(1);
console.log(tools.length + ' tools, biggest ' + Math.max(...tools.map((x) => x.href.length)) + ' characters');
