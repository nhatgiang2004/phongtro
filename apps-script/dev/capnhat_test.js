// Kiểm thử luồng tự cập nhật từ GitHub với UrlFetchApp/Apps Script API giả lập.
const fs = require('fs'), path = require('path'), vm = require('vm');
const code = fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8');
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + m); };

function moiTruong(bundle, opts = {}) {
  const props = {}, cache = {}, calls = [], triggers = [];
  const res = (code, body) => ({ getResponseCode: () => code, getContentText: () => typeof body === 'string' ? body : JSON.stringify(body) });
  const ctx = {
    console: { log() {}, error() {} }, JSON, Date, Math, Object, Array, String, Number, Error, RegExp,
    PropertiesService: { getScriptProperties: () => ({
      getProperty: k => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = String(v); }, deleteProperty: k => { delete props[k]; },
      getProperties: () => Object.assign({}, props) }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) },
    SpreadsheetApp: { getUi: () => { throw new Error('no ui'); } },
    ScriptApp: {
      getScriptId: () => 'SID', getOAuthToken: () => 'TOK', getService: () => ({ getUrl: () => 'https://script.google.com/macros/s/X/exec' }),
      getProjectTriggers: () => triggers.slice(), deleteTrigger: t => triggers.splice(triggers.indexOf(t), 1),
      newTrigger: fn => ({ timeBased: () => ({ everyMinutes: m => ({ create: () => triggers.push({ getHandlerFunction: () => fn, m }) }) }) })
    },
    UrlFetchApp: { fetch: (url, o = {}) => {
      const m = (o.method || 'get').toLowerCase(); calls.push(m + ' ' + url.replace(/\?t=\d+/, ''));
      if (url.startsWith('https://nhatgiang2004.github.io/phongtro/gas-bundle.json')) return opts.bundle404 ? res(404, 'no') : res(200, bundle);
      if (opts.apiOff) return res(403, { error: { message: 'Apps Script API has not been used in project 123 before or it is disabled.' } });
      if (url.endsWith('/content') && m === 'put') { ctx.__content = JSON.parse(o.payload); return res(200, {}); }
      if (url.endsWith('/versions') && m === 'post') return res(200, { versionNumber: 7 });
      if (url.endsWith('/deployments') && m === 'get') return res(200, { deployments: [
        { deploymentId: 'HEAD', deploymentConfig: { scriptId: 'SID' } },
        { deploymentId: 'WEB1', deploymentConfig: { scriptId: 'SID', versionNumber: 6 }, entryPoints: [{ entryPointType: 'WEB_APP' }] },
        { deploymentId: 'LIB', deploymentConfig: { scriptId: 'SID', versionNumber: 3 }, entryPoints: [{ entryPointType: 'EXECUTION_API' }] }] });
      if (/\/deployments\/WEB1$/.test(url) && m === 'put') { ctx.__dep = JSON.parse(o.payload); return res(200, {}); }
      return res(400, { error: { message: 'unexpected ' + m + ' ' + url } });
    } }
  };
  vm.createContext(ctx); vm.runInContext(code, ctx);
  return { ctx, props, calls, triggers };
}
const goi = (build, extra = {}) => Object.assign({ app: 'quan-ly-nha-tro', version: 'v' + build, build, commit: 'abc1234', time: '2026-12-08T09:00:00Z', notes: ['Thêm bộ màu'],
  files: ['Code:SERVER_JS', 'DuLieuMau:SERVER_JS', 'Index:HTML', 'Styles:HTML', 'App:HTML', 'appsscript:JSON'].map(x => ({ name: x.split(':')[0], type: x.split(':')[1], source: '/*' + x + '*/' })) }, extra);

// 1. Tự động cập nhật khi có bản mới
let E = moiTruong(goi(1000));
E.props.UPD_AUTO = '1';
E.ctx.tuDongCapNhat();
ok(E.ctx.__content && E.ctx.__content.files.length === 6, 'chép đủ 6 tệp vào dự án');
ok(E.ctx.__dep && E.ctx.__dep.deploymentConfig.versionNumber === 7 && E.ctx.__dep.deploymentConfig.manifestFileName === 'appsscript', 'bản triển khai web chuyển sang phiên bản mới');
ok(!E.calls.some(c => /deployments\/(HEAD|LIB)/.test(c)), 'không đụng bản HEAD và bản không phải web');
ok(E.props.UPD_DONE === '1000' && JSON.parse(E.props.UPD_LOG).ok, 'ghi nhận đã cập nhật');
ok(JSON.parse(E.props.UPD_NOTES_1000).notes[0] === 'Thêm bộ màu', 'lưu ghi chú phiên bản');
// 2. Không cập nhật lại cùng bản
const n = E.calls.length; E.ctx.tuDongCapNhat();
ok(!E.calls.slice(n).some(c => c.startsWith('put')), 'không cập nhật lại cùng phiên bản');
// 3. Tắt tự động thì không làm gì
E = moiTruong(goi(2000)); E.ctx.tuDongCapNhat(); ok(E.calls.length === 0, 'tắt tự động: không gọi mạng');
// 4. Gói sai định dạng / thiếu tệp
E = moiTruong(goi(3000, { files: [{ name: 'Code', type: 'SERVER_JS', source: '' }] })); E.props.UPD_AUTO = '1'; E.ctx.tuDongCapNhat();
ok(!E.ctx.__content && /thiếu tệp/.test(JSON.parse(E.props.UPD_LOG).msg), 'gói thiếu tệp: từ chối, ghi lỗi');
E = moiTruong(goi(3000, { app: 'khac' })); E.props.UPD_AUTO = '1'; E.ctx.tuDongCapNhat();
ok(!E.ctx.__content, 'gói của app khác: từ chối');
// 5. Chưa bật Apps Script API
E = moiTruong(goi(4000), { apiOff: true }); E.props.UPD_AUTO = '1'; E.ctx.tuDongCapNhat();
ok(/usersettings/.test(JSON.parse(E.props.UPD_LOG).msg), 'API chưa bật: báo cách bật');
// 6. Bật tự động: tạo lịch 5 phút + cập nhật ngay
E = moiTruong(goi(5000)); E.ctx.batTuDongCapNhat();
ok(E.triggers.length === 1 && E.triggers[0].m === 5 && E.props.UPD_AUTO === '1', 'bật: tạo lịch mỗi 5 phút');
ok(E.props.UPD_DONE === '5000', 'bật: cập nhật ngay bản mới');
E.ctx.batTuDongCapNhat(); ok(E.triggers.length === 1, 'bật lại không tạo lịch trùng');
E.ctx.tatTuDongCapNhat(); ok(E.triggers.length === 0 && E.props.UPD_AUTO === '0', 'tắt: xóa lịch');
// 7. Bản đang chạy mới hơn gói (APP_BUILD lớn) thì không hạ cấp
E = moiTruong(goi(10)); E.ctx.APP_BUILD = 999; vm.runInContext('APP_BUILD = 999', E.ctx); E.props.UPD_AUTO = '1'; E.ctx.tuDongCapNhat();
ok(!E.ctx.__content, 'không hạ cấp về bản cũ hơn');
// 8. phienBan công khai
E = moiTruong(goi(1)); const pb = E.ctx.phienBan(); ok(pb.v === vm.runInContext('PHIEN_BAN[0].v', E.ctx) && pb.b && pb.muc.length && pb.ds.length, 'phienBan trả phiên bản đang chạy + nhật ký');
const vj = JSON.parse(E.ctx.verJs_()); ok(vj.u.includes('/exec') && !E.ctx.verJs_().includes('//'), 'verJs_ không chứa “//”');
console.log(`${pass} đạt, ${fail} lỗi`); process.exit(fail ? 1 : 0);
