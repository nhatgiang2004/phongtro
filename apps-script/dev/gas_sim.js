// Mô phỏng cách Apps Script xử lý tệp HTML: xóa thô mọi /* ... */ và mọi // tới hết dòng, rồi kiểm tra JS còn đúng cú pháp.
const fs = require('fs');
let fail = 0;
for (const f of process.argv.slice(2)) {
  const s = fs.readFileSync(f, 'utf8');
  [...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, k) => {
    const js = m[1].replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    try { new Function(js.replace(/<\?!?=[\s\S]*?\?>/g, "[]")); } catch (e) { fail++; console.error('LỖI ' + f + ' script#' + k + ': ' + e.message); }
  });
}
console.log(fail ? 'GAS-SIM FAIL' : 'GAS-SIM OK');
process.exitCode = fail ? 1 : 0;
