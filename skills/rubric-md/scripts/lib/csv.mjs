// A small CSV reader: quotes, doubled quotes, line breaks inside quotes,
// and a comma or semicolon delimiter (spreadsheets in many countries use ";").

/** Parse CSV text into { delimiter, header, rows } where rows are arrays of strings. */
export function parseCsv(text) {
  const src = String(text).replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const firstLine = src.split('\n').find((l) => l.trim()) || '';
  const delimiter = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';
  const records = [];
  let row = [];
  let cell = '';
  let quoted = false;
  let seen = false;
  const endCell = () => {
    row.push(cell);
    cell = '';
  };
  const endRow = () => {
    endCell();
    if (seen || row.some((c) => c.trim())) records.push(row);
    row = [];
    seen = false;
  };
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === '') {
      quoted = true;
      seen = true;
    } else if (c === delimiter) {
      endCell();
      seen = true;
    } else if (c === '\n') endRow();
    else cell += c;
  }
  if (quoted) throw new Error('a quoted value is not closed');
  if (cell !== '' || row.length) endRow();
  const [header = [], ...rows] = records.filter((r) => r.some((c) => c.trim()));
  return { delimiter, header: header.map((h) => h.trim()), rows };
}
