// Giả lập bộ xử lý của Apps Script: coi '//' (ngoài dấu nháy ' ") là chú thích tới hết dòng; liệt kê mọi '//' không nằm trong chú thích thật.
const fs = require('fs');
const files = process.argv.slice(2);
let bad = 0;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const scripts = [...src.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  let lineBase = 0;
  for (const m of scripts) {
    const before = src.slice(0, m.index).split('\n').length;
    m[1].split('\n').forEach((ln, i) => {
      const t = ln.trim();
      if (t.startsWith('//') || t.startsWith('/*') || t.startsWith('*')) return;
      let q = null;
      for (let j = 0; j < ln.length - 1; j++) {
        const c = ln[j];
        if (c === '\\') { j++; continue; }
        if (q) { if (c === q) q = null; continue; }
        if (c === '"' || c === "'") { q = c; continue; }
        if (c === '/' && ln[j + 1] === '/') { bad++; console.log(f + ':' + (before + i) + ': ' + ln.trim().slice(0, 160)); break; }
      }
    });
  }
}
console.log('found', bad);
