// @use ui
const tables = [...document.querySelectorAll('table')].filter((x) => x.rows.length > 1 && !x.querySelector('table') && x.offsetParent);
if (!tables.length) { say(t('No table found on this page.', 'Nenhuma tabela encontrada nesta página.', 'No hay ninguna tabla en esta página.')); return; }
// Excel expects ; where the decimal mark is a comma
const sep = (1.5).toLocaleString().includes(',') ? ';' : ',';
const cell = (text) => {
  let s = text.replace(/\s+/g, ' ').trim();
  // A page must not be able to plant a formula in your spreadsheet
  if (/^[=@]/.test(s) || (/^[+-]./.test(s) && !/^[+-]?[\d.,\s]+%?$/.test(s))) s = "'" + s;
  return s.includes(sep) || s.includes('"') ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const save = (table) => {
  const grid = [];
  [...table.rows].forEach((row, r) => {
    grid[r] ||= [];
    let c = 0;
    for (const td of row.cells) {
      while (grid[r][c] !== undefined) c++;
      const down = Math.min(td.rowSpan || 1, table.rows.length - r);
      for (let y = 0; y < down; y++) for (let x = 0; x < td.colSpan; x++) (grid[r + y] ||= [])[c + x] = x || y ? '' : cell(td.innerText);
      c += td.colSpan;
    }
  });
  const csv = '\ufeff' + grid.map((r) => Array.from(r, (v) => v ?? '').join(sep)).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = (document.title.replace(/[\\/:*?"<>|\s]+/g, ' ').trim().slice(0, 80) || 'table') + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  say(t('Table saved: ', 'Tabela salva: ', 'Tabla guardada: ') + grid.length + t(' rows.', ' linhas.', ' filas.'));
};
if (tables.length === 1) { save(tables[0]); return; }
const marks = tables.map((x) => x.style.outline);
const stop = () => {
  tables.forEach((x, i) => { x.style.outline = marks[i]; });
  document.removeEventListener('click', pick, true);
  document.removeEventListener('keydown', esc, true);
};
const pick = (e) => {
  e.preventDefault();
  e.stopPropagation();
  stop();
  closeBox();
  const table = tables.find((x) => x.contains(e.target));
  if (table) save(table);
};
const esc = (e) => { if (e.key === 'Escape') { stop(); closeBox(); } };
tables.forEach((x) => { x.style.outline = '3px solid #22c55e'; });
document.addEventListener('click', pick, true);
document.addEventListener('keydown', esc, true);
say(t('Click the table you want. Esc cancels.', 'Clique na tabela que você quer. Esc cancela.', 'Haz clic en la tabla que quieres. Esc cancela.'), 8000);
