// Ghép Index.html + Styles + App + Code.gs + bộ giả lập thành 1 file HTML chạy độc lập để kiểm thử / demo.
const fs = require('fs'), path = require('path');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const code = R('Code.gs') + '\n' + R('DuLieuMau.gs');
const names = [...code.matchAll(/^function\s+([A-Za-z0-9_]+)\s*\(/gm)].map(m => m[1]);
const gas = `const GAS = (function(){\n${code}\nreturn {${names.join(',')}};\n})();`;
function build(out, { seed, demo, key }) {
  let html = R('Index.html');
  const pre = [`<script>window.__MOCK_KEY=${JSON.stringify(key)};</script>`, `<script>${R('dev/gas-mock.js')}</script>`, `<script>${gas}</script>`];
  pre.push(`<script>window.__NHUNG = JSON.parse(GAS.nhungJs_()); window.__VER = JSON.parse(GAS.verJs_());</script>`);
  if (seed) pre.push(`<script>${R('dev/seed.js')}</script>`);
  if (demo) pre.push(`<script>
    new MutationObserver(()=>{const u=document.getElementById('l-u');if(u&&!u.dataset.demo){u.dataset.demo=1;if(!u.value)u.value='admin';document.getElementById('l-p').value='123456';
      const n=document.createElement('div');n.className='hint';n.style.marginBottom='12px';
      n.innerHTML='<b>Bản demo</b> chạy dữ liệu mẫu ngay trong trình duyệt. Tài khoản: <b>admin</b> / <b>123456</b> (hoặc <b>nhanvien</b>, <b>quanly</b> cùng mật khẩu). <a href="#" onclick="__mockReset();location.reload();return false">Khôi phục dữ liệu mẫu</a>';
      document.getElementById('fl').before(n);}}).observe(document.documentElement,{childList:true,subtree:true});</script>`);
  html = html.replace('<script>window.__NHUNG = <?!= nhungJs_() ?>; window.__VER = <?!= verJs_() ?>;</script>', '')
    .replace("<?!= include('Styles'); ?>", () => R('Styles.html'))
    .replace("<?!= include('App'); ?>", () => pre.join('\n') + '\n' + R('App.html'))
    .replace('<head>', '<head><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Quản Lý Nhà Trọ</title>');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('built', out, (html.length / 1024).toFixed(0) + 'KB', names.length + ' functions');
}
const D = path.join(__dirname, '..', 'dist');
build(path.join(D, 'test.html'), { seed: false, demo: false, key: 'nhatro_test' });
build(path.join(D, 'demo.html'), { seed: true, demo: true, key: 'nhatro_demo_v1' });
// Bản đăng dạng artifact: bỏ các thẻ khung trang (khung do nền tảng tự thêm)
{
  let h = fs.readFileSync(path.join(D, 'demo.html'), 'utf8');
  h = h.replace(/<!DOCTYPE html>\s*/i, '').replace(/<html[^>]*>/i, '').replace(/<\/html>/i, '')
    .replace(/<head>/i, '').replace(/<\/head>/i, '').replace(/<body>/i, '').replace(/<\/body>/i, '')
    .replace(/<base target="_top">/, '').replace(/<meta name="viewport"[^>]*>/, '').replace(/<title>[^<]*<\/title>/, '')
    .replace('Khôi phục dữ liệu mẫu</a>', 'Khôi phục dữ liệu mẫu</a><br><small>Trong bản xem trước này không in hoặc tải tệp được; bản cài trên Google Apps Script có đủ In hợp đồng, In phiếu thu và Xuất Excel.</small>');
  h = '<title>Quản Lý Nhà Trọ</title>\n' + h;
  fs.writeFileSync(path.join(D, 'artifact.html'), h);
  console.log('built artifact.html');
}
// Chặn lỗi Apps Script: trong tệp HTML, '//' bị hiểu là chú thích kể cả khi nằm trong chuỗi → cấm '//' trong <script>
for (const f of ['App.html', 'Index.html']) {
  const s = R(f);
  [...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach(m => m[1].split('\n').forEach(l => {
    if (l.includes('//')) { console.error('LỖI: còn "//" trong <script> của ' + f + ': ' + l.trim()); process.exitCode = 1; }
  }));
}
require('child_process').execFileSync('node', [path.join(__dirname, 'gas_sim.js'), path.join(__dirname, '..', 'App.html'), path.join(__dirname, '..', 'Index.html')], { stdio: 'inherit' });
