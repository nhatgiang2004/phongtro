// Đóng gói phát hành (chạy trong GitHub Actions):
//  1. Ghi số phiên bản vào Code.gs  2. Kiểm tra cú pháp (kiểu Apps Script) và dựng bản demo
//  3. Tạo thư mục trang web: trang mở app, icon, bản demo, gas-bundle.json (để Apps Script tự cập nhật)
// Dùng: node apps-script/dev/release.js <thư-mục-ra>
const fs = require('fs'), path = require('path'), cp = require('child_process');
const GAS = path.join(__dirname, '..'), ROOT = path.join(GAS, '..'), OUT = path.resolve(process.argv[2] || '_site');
const sh = c => { try { return cp.execSync(c, { cwd: ROOT, encoding: 'utf8' }).trim(); } catch (e) { return ''; } };

const now = new Date(), build = now.getTime();
const vn = new Date(build + 7 * 3600e3).toISOString(); // giờ Việt Nam
const version = vn.slice(0, 10).replace(/-/g, '.') + '-' + vn.slice(11, 16).replace(':', '');
const commit = process.env.GITHUB_SHA || sh('git rev-parse HEAD');
const notes = (process.env.RELEASE_NOTES || sh('git log -1 --pretty=%B')).split('\n').map(s => s.replace(/^[-*•\s]+/, '').trim())
  .filter(s => s && !/^(co-authored-by|claude-session|signed-off-by):/i.test(s)).slice(0, 12);

// 0. Kiểm thử luồng tự cập nhật (trước khi ghi số phiên bản)
cp.execFileSync('node', [path.join(__dirname, 'capnhat_test.js')], { stdio: 'inherit' });

// 1. Ghi phiên bản
const codePath = path.join(GAS, 'Code.gs');
let code = fs.readFileSync(codePath, 'utf8');
if (!/var APP_VERSION = '[^']*';/.test(code) || !/var APP_BUILD = \d+;/.test(code)) throw new Error('Không tìm thấy APP_VERSION / APP_BUILD trong Code.gs');
code = code.replace(/var APP_VERSION = '[^']*';/, `var APP_VERSION = '${version}';`).replace(/var APP_BUILD = \d+;/, `var APP_BUILD = ${build};`);
fs.writeFileSync(codePath, code);

// 2. Kiểm tra cú pháp .gs + dựng demo (build.js tự chạy gas_sim kiểm tra lỗi “//” trong HTML)
const files = fs.readdirSync(GAS).filter(f => /\.(gs|html|json)$/.test(f)).sort();
for (const f of files.filter(f => f.endsWith('.gs'))) new Function(fs.readFileSync(path.join(GAS, f), 'utf8'));
JSON.parse(fs.readFileSync(path.join(GAS, 'appsscript.json'), 'utf8'));
cp.execFileSync('node', [path.join(__dirname, 'build.js')], { stdio: 'inherit' });

// 3. Trang web
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'demo'), { recursive: true });
for (const f of ['index.html', 'sw.js', 'manifest-phongtro.json', '.nojekyll']) if (fs.existsSync(path.join(ROOT, f))) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
fs.cpSync(path.join(ROOT, 'icon'), path.join(OUT, 'icon'), { recursive: true });
fs.copyFileSync(path.join(GAS, 'dist', 'demo.html'), path.join(OUT, 'demo', 'index.html'));

const type = f => f.endsWith('.gs') ? 'SERVER_JS' : f.endsWith('.json') ? 'JSON' : 'HTML';
const bundle = {
  app: 'quan-ly-nha-tro', version, build, commit, time: now.toISOString(), notes,
  files: files.map(f => ({ name: f.replace(/\.(gs|html|json)$/, ''), type: type(f), source: fs.readFileSync(path.join(GAS, f), 'utf8') }))
};
fs.writeFileSync(path.join(OUT, 'gas-bundle.json'), JSON.stringify(bundle));
fs.writeFileSync(path.join(OUT, 'version.json'), JSON.stringify({ version, build, commit, time: bundle.time, notes }, null, 2));
console.log(`Phát hành ${version} (${commit.slice(0, 7)}) — ${files.length} tệp Apps Script → ${OUT}`);
