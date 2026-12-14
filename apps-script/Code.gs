/**
 * QUẢN LÝ NHÀ TRỌ — Web app chạy trên Google Apps Script
 * --------------------------------------------------------
 * • Dữ liệu nằm trong Google Sheets gắn với dự án này (mỗi bảng là một trang tính).
 * • Ảnh giấy tờ của khách lưu trong Google Drive của chủ tài khoản, mỗi khách một thư mục riêng,
 *   không chia sẻ cho ai (chỉ xem được qua webapp sau khi đăng nhập).
 * • Đăng nhập bằng tài khoản riêng của webapp, phân quyền: admin / quanly / nhanvien theo từng cơ sở.
 *
 * Hàm có dấu "_" ở cuối là hàm nội bộ (trình duyệt không gọi được).
 */

var APP_NAME = 'Quản Lý Nhà Trọ';
var APP_VERSION = 'dev'; // GitHub Actions tự điền khi phát hành (vd. 2026.12.08-1530)
var APP_BUILD = 0;       // thời điểm phát hành (ms) — dùng để so sánh phiên bản
/** Nhật ký phiên bản — mục đầu tiên là bản đang chạy. Hiện trong “Có gì mới” và thông báo phiên bản mới. */
var PHIEN_BAN = [
  { v: '2026.12.14.6', ngay: '14/12/2026', muc: [
    'Màn hình đăng nhập hiện số phiên bản và nút Có gì mới',
    'Thông báo cập nhật hiện chắc chắn hơn: kiểm tra mỗi 2 phút, khi mở lại app, và cả ở màn hình đăng nhập'] },
  { v: '2026.12.14.5', ngay: '14/12/2026', muc: [
    'Cài đặt → Thương hiệu & màn hình đăng nhập: bỏ 2 ô Tên ứng dụng và Dòng mô tả / tên công ty'] },
  { v: '2026.12.14.4', ngay: '14/12/2026', muc: [
    'Màn hình đăng nhập có hình nền: bỏ logo, tên app và tên công ty trên hình nền, chỉ còn ảnh và khung đăng nhập'] },
  { v: '2026.12.14.3', ngay: '14/12/2026', muc: [
    'Mở app nhanh hơn: chỉ một màn hình chờ, dữ liệu phòng tải cùng lúc khi mở (trước đây phải chờ 2 lần)'] },
  { v: '2026.12.14.2', ngay: '14/12/2026', muc: [
    'Sửa lỗi thông báo phiên bản mới hiện 2 lần: giờ mỗi phiên bản chỉ báo một lần cho mỗi tài khoản, dùng chung trên mọi máy'] },
  { v: '2026.12.14', ngay: '14/12/2026', muc: [
    'Hình nền màn hình đăng nhập trên máy tính: dán link ảnh, tự đổi mẫu mỗi tuần',
    'Màn hình đăng nhập thiết kế mới',
    'Bộ màu giao diện mới (Xanh dương, Xanh lá, Cam, Tím, Đỏ Bưu điện, Xanh ngọc, Than chì) — mỗi người tự chọn trên máy mình',
    'Điện thoại: chữ đậm hơn, biểu tượng có màu',
    'Biểu tượng app trên màn hình chính lấy theo logo công ty',
    'Thông báo khi có phiên bản mới và mục “Có gì mới”'] },
  { v: '2026.12.08', ngay: '08/12/2026', muc: [
    'Tự động cập nhật code từ GitHub',
    'Thanh dưới điện thoại tùy chỉnh 2–4 mục, phần còn lại trong Menu',
    'Cài ứng dụng lên điện thoại từ Menu'] },
  { v: '2026.11.18', ngay: '18/11/2026', muc: [
    'Hiện/ẩn mật khẩu, ghi nhớ đăng nhập 30 ngày',
    'Tiêu đề trang cố định khi cuộn',
    'Giao diện điện thoại mới'] }
];
var TZ = 'Asia/Ho_Chi_Minh';
var ROOT_FOLDER_NAME = 'Quản Lý Nhà Trọ - Giấy tờ khách';
var SESSION_DAYS = 30;      // “Ghi nhớ đăng nhập”
var SESSION_HOURS_TAM = 12; // không ghi nhớ: phiên tạm

/* ======================= CẤU TRÚC DỮ LIỆU ======================= */
// s = chữ, n = số, b = đúng/sai, j = JSON
var SCHEMA = {
  CoSo: { id: 's', ten: 's', diaChi: 's', chuNha: 's', sdtChu: 's', cccdChu: 's', giaDien: 'n', giaNuoc: 'n',
    cachTinhNuoc: 's', dichVu: 'j', hanThanhToan: 'n', nganHang: 's', taiKhoan: 'j', anQR: 'b', dieuKhoan: 's', mauHopDong: 's', mauThanhLy: 's', ghiChu: 's', ngayTao: 's' },
  Phong: { id: 's', coSoId: 's', ten: 's', tang: 'n', giaThue: 'n', tienCoc: 'n', dienTich: 'n', soNguoiToiDa: 'n',
    ghiChu: 's', ngayTao: 's' },
  KhachThue: { id: 's', coSoId: 's', phongId: 's', hopDongId: 's', hoTen: 's', ngaySinh: 's', gioiTinh: 's', cccd: 's',
    ngayCap: 's', noiCap: 's', queQuan: 's', sdt: 's', ngheNghiep: 's', bienSoXe: 's', anhTruoc: 's', anhSau: 's',
    thuMucId: 's', tamTru: 'b', ngayTamTru: 's', trangThai: 's', ghiChu: 's', ngayTao: 's' },
  HopDong: { id: 's', maHD: 's', coSoId: 's', phongId: 's', daiDienId: 's', khachIds: 's', ngayBatDau: 's',
    ngayKetThuc: 's', giaThue: 'n', tienCoc: 'n', soNguoi: 'n', dienDau: 'n', nuocDau: 'n', ngayThanhToan: 'n',
    ghiChu: 's', trangThai: 's', ngayThanhLy: 's', lichSu: 'j', noiDung: 's', hdCu: 's', cocChuyen: 'n', ngayTao: 's' },
  HoaDon: { id: 's', coSoId: 's', phongId: 's', hopDongId: 's', thang: 's', dienCu: 'n', dienMoi: 'n', nuocCu: 'n',
    nuocMoi: 'n', tienPhong: 'n', tienDien: 'n', tienNuoc: 'n', dichVu: 'j', phuThu: 'n', giamTru: 'n', tongTien: 'n',
    daThu: 'n', hanTT: 's', ngayThu: 's', lichSuThu: 'j', ghiChu: 's', nguoiTao: 's', ngayTao: 's' },
  ThanhLy: { id: 's', coSoId: 's', hopDongId: 's', phongId: 's', maHD: 's', daiDienId: 's', khachIds: 's', ngay: 's', lyDo: 's',
    dienCuoi: 'n', nuocCuoi: 'n', tinhTrang: 's', tienCoc: 'n', khauTru: 'j', tongKhauTru: 'n', hoanTra: 'n', trangThaiHoan: 's',
    ngayHoan: 's', hinhThucHoan: 's', tepKy: 's', ghiSo: 'b', ghiChu: 's', nguoiTao: 's', ngayTao: 's' },
  ThuChi: { id: 's', coSoId: 's', loai: 's', danhMuc: 's', soTien: 'n', ngay: 's', ghiChu: 's', nguoiTao: 's', ngayTao: 's' },
  NguoiDung: { id: 's', tenDangNhap: 's', hoTen: 's', vaiTro: 's', coSoIds: 's', matKhau: 's', salt: 's', hoatDong: 'b',
    ngayTao: 's' }
};
var LEVEL = { nhanvien: 1, quanly: 2, admin: 3 };

/* ======================= WEB APP ======================= */
function doGet() {
  var br = {};
  try { br = PropertiesService.getScriptProperties().getProperties(); } catch (e) {}
  var out = HtmlService.createTemplateFromFile('Index').evaluate()
    .setTitle(br.BR_TEN || APP_NAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  // Biểu tượng tab: Google chỉ nhận ảnh PNG/ICO qua link trực tiếp
  if (br.BR_LOGO) {
    var fav = /^https:[^?#]+\.(png|ico)(\?.*)?$/i.test(br.BR_LOGO) ? br.BR_LOGO : '', did = driveId_(br.BR_LOGO);
    if (!fav && did) fav = 'https:' + '//lh3.googleusercontent.com/d/' + did + '=s192-rw#.png';
    if (fav) { try { out.setFaviconUrl(fav); } catch (e) {} }
  }
  return out;
}
function include(name) { return HtmlService.createHtmlOutputFromFile(name).getContent(); }

/** Chạy một lần trong trình chỉnh sửa (hoặc từ menu trong Google Sheets) để tạo bảng và lấy mã kích hoạt. */
function caiDatBanDau() {
  reset_();
  ensureSchema_();
  var p = PropertiesService.getScriptProperties();
  var code = p.getProperty('SETUP_CODE');
  if (!code) { code = String(Math.floor(100000 + Math.random() * 900000)); p.setProperty('SETUP_CODE', code); }
  var msg = 'Đã tạo xong các trang tính.\nMÃ KÍCH HOẠT tài khoản quản trị: ' + code;
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) {}
  return code;
}
function onOpen() {
  try {
    SpreadsheetApp.getUi().createMenu('🏠 Nhà trọ')
      .addItem('Cài đặt ban đầu / Lấy mã kích hoạt', 'caiDatBanDau')
      .addSeparator()
      .addItem('Tạo dữ liệu mẫu', 'taoDuLieuMau')
      .addItem('Xóa dữ liệu mẫu', 'xoaDuLieuMau')
      .addSeparator()
      .addItem('Kiểm tra hệ thống', 'kiemTraHeThong')
      .addSeparator()
      .addItem('Bật tự động cập nhật từ GitHub', 'batTuDongCapNhat')
      .addItem('Cập nhật từ GitHub ngay', 'capNhatNgay')
      .addItem('Tắt tự động cập nhật', 'tatTuDongCapNhat')
      .addToUi();
  } catch (e) {}
}

/* ======================= TRUY CẬP GOOGLE SHEETS ======================= */
var _ss = null, _t = {};
function reset_() { _ss = null; _t = {}; }

function ss_() {
  if (_ss) return _ss;
  var p = PropertiesService.getScriptProperties();
  var id = p.getProperty('SS_ID');
  if (id) { try { _ss = SpreadsheetApp.openById(id); return _ss; } catch (e) {} }
  var a = SpreadsheetApp.getActiveSpreadsheet();
  if (!a) throw new Error('Dự án chưa gắn với Google Sheets. Hãy mở Apps Script từ menu Tiện ích mở rộng của bảng tính.');
  p.setProperty('SS_ID', a.getId());
  _ss = a;
  return a;
}
function fmtOf_(ty) { return ty === 'n' ? '#,##0' : (ty === 'b' || !ty) ? 'General' : '@'; }

function sheet_(name) {
  var ss = ss_();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    var keys = Object.keys(SCHEMA[name]);
    sh.getRange(1, 1, 1, keys.length).setValues([keys]).setFontWeight('bold').setBackground('#dcebe4');
    sh.setFrozenRows(1);
    var rows = Math.max(sh.getMaxRows() - 1, 1), fm = keys.map(function (k) { return fmtOf_(SCHEMA[name][k]); }), all = [];
    for (var i = 0; i < rows; i++) all.push(fm);
    sh.getRange(2, 1, rows, keys.length).setNumberFormats(all);
  }
  return sh;
}
function ensureSchema_() {
  var ss = ss_();
  Object.keys(SCHEMA).forEach(function (n) { tbl_(n); });
  var s1 = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1');
  if (s1 && s1.getLastRow() === 0 && ss.getSheets().length > 1) { try { ss.deleteSheet(s1); } catch (e) {} }
}

function tbl_(name) {
  if (_t[name]) return _t[name];
  var sh = sheet_(name), cols = SCHEMA[name];
  var lastC = Math.max(sh.getLastColumn(), 1);
  var head = sh.getRange(1, 1, 1, lastC).getValues()[0].map(function (x) { return String(x).trim(); });
  var missing = Object.keys(cols).filter(function (k) { return head.indexOf(k) < 0; });
  if (missing.length) {
    if (head.length === 1 && head[0] === '') head = [];
    sh.getRange(1, head.length + 1, 1, missing.length).setValues([missing]).setFontWeight('bold');
    head = head.concat(missing);
  }
  var last = sh.getLastRow(), rows = [];
  var vals = last > 1 ? sh.getRange(2, 1, last - 1, head.length).getValues() : [];
  vals.forEach(function (r, i) {
    var o = {};
    Object.keys(cols).forEach(function (k) { o[k] = fromCell_(r[head.indexOf(k)], cols[k]); });
    if (o.id) { o._row = i + 2; o._raw = r; rows.push(o); }
  });
  _t[name] = { name: name, sh: sh, head: head, cols: cols, rows: rows,
    fmt: head.map(function (h) { return fmtOf_(cols[h]); }) };
  return _t[name];
}
function fromCell_(v, ty) {
  if (ty === 'n') return Number(v) || 0;
  if (ty === 'b') return v === true || v === 'TRUE' || v === 'true' || v === 1;
  if (ty === 'j') { if (v === '' || v == null) return null; try { return JSON.parse(v); } catch (e) { return null; } }
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
  return v == null ? '' : String(v);
}
function toCell_(v, ty) {
  if (ty === 'n') return Number(v) || 0;
  if (ty === 'b') return !!v;
  if (ty === 'j') return v == null ? '' : JSON.stringify(v);
  return v == null ? '' : String(v);
}
function rowFor_(t, o, raw) {
  return t.head.map(function (h, i) { return t.cols[h] ? toCell_(o[h], t.cols[h]) : (raw ? raw[i] : ''); });
}
function all_(name) { return tbl_(name).rows; }
function find_(name, id) {
  if (!id) return null;
  var r = tbl_(name).rows;
  for (var i = 0; i < r.length; i++) if (r[i].id === id) return r[i];
  return null;
}
function newId_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 12); }
function ensureRows_(sh, upTo) {
  var max = sh.getMaxRows();
  if (upTo > max) sh.insertRowsAfter(max, upTo - max);
}
function insertMany_(name, objs) {
  if (!objs.length) return [];
  var t = tbl_(name), r0 = t.sh.getLastRow() + 1;
  var rows = objs.map(function (o) {
    o.id = o.id || newId_();
    if (t.cols.ngayTao && !o.ngayTao) o.ngayTao = now_();
    Object.keys(t.cols).forEach(function (k) { if (o[k] === undefined) o[k] = fromCell_('', t.cols[k]); });
    return rowFor_(t, o);
  });
  ensureRows_(t.sh, r0 + rows.length - 1);
  t.sh.getRange(r0, 1, rows.length, t.head.length)
    .setNumberFormats(rows.map(function () { return t.fmt; })).setValues(rows);
  objs.forEach(function (o, i) { o._row = r0 + i; o._raw = rows[i]; t.rows.push(o); });
  return objs;
}
function insert_(name, o) { return insertMany_(name, [o])[0]; }
function update_(name, id, patch) {
  var t = tbl_(name), o = find_(name, id);
  if (!o) throw new Error('Không tìm thấy dữ liệu (' + name + ')');
  Object.keys(patch).forEach(function (k) { if (t.cols[k] && k !== 'id') o[k] = patch[k]; });
  var row = rowFor_(t, o, o._raw);
  t.sh.getRange(o._row, 1, 1, t.head.length).setNumberFormats([t.fmt]).setValues([row]);
  o._raw = row;
  return o;
}
function remove_(name, id) {
  var t = tbl_(name), o = find_(name, id);
  if (!o) return;
  t.sh.deleteRow(o._row);
  t.rows = t.rows.filter(function (x) { return x !== o; });
  t.rows.forEach(function (x) { if (x._row > o._row) x._row--; });
}
function pub_(o) {
  if (!o) return null;
  var r = {};
  Object.keys(o).forEach(function (k) { if (k.charAt(0) !== '_') r[k] = o[k]; });
  return r;
}
function pick_(src, keys) {
  var r = {};
  keys.forEach(function (k) { if (src[k] !== undefined) r[k] = src[k]; });
  return r;
}

/* ======================= NGÀY THÁNG ======================= */
function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function now_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'); }
function ymd_(s) { var a = String(s).split('-'); return [+a[0], +a[1], +(a[2] || 1)]; }
function iso_(d) { return d.toISOString().slice(0, 10); }
function addDays_(s, n) { var a = ymd_(s); return iso_(new Date(Date.UTC(a[0], a[1] - 1, a[2] + n))); }
function addMonths_(s, n) {
  var a = ymd_(s), m = a[1] - 1 + n, y = a[0] + Math.floor(m / 12); m = ((m % 12) + 12) % 12;
  var dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return iso_(new Date(Date.UTC(y, m, Math.min(a[2], dim))));
}
function endOfMonth_(ym) { var a = ymd_(ym); return iso_(new Date(Date.UTC(a[0], a[1], 0))); }
function isDate_(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }

/* ======================= ĐĂNG NHẬP & PHÂN QUYỀN ======================= */
function hash_(pw, salt) {
  var h = salt + '|' + pw;
  for (var i = 0; i < 40; i++) {
    var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h + '|' + salt, Utilities.Charset.UTF_8);
    h = b.map(function (x) { var v = (x + 256) % 256; return (v < 16 ? '0' : '') + v.toString(16); }).join('');
  }
  return h;
}
function pubUser_(u) {
  return { id: u.id, tenDangNhap: u.tenDangNhap, hoTen: u.hoTen, vaiTro: u.vaiTro,
    coSoIds: u.vaiTro === 'admin' ? '*' : u.coSoIds, hoatDong: u.hoatDong };
}
function createSession_(userId, nho) {
  var p = PropertiesService.getScriptProperties();
  var all = p.getProperties(), nowMs = Date.now();
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('ss_') === 0) { try { if (JSON.parse(all[k]).e < nowMs) p.deleteProperty(k); } catch (e) { p.deleteProperty(k); } }
  });
  var token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  p.setProperty('ss_' + token, JSON.stringify({ u: userId, e: nowMs + (nho === false ? SESSION_HOURS_TAM * 36e5 : SESSION_DAYS * 864e5) }));
  CacheService.getScriptCache().put('ss_' + token, userId, 21600);
  return token;
}
function auth_(token) {
  reset_();
  if (!token) throw new Error('AUTH: Vui lòng đăng nhập');
  var cache = CacheService.getScriptCache(), uid = cache.get('ss_' + token);
  if (!uid) {
    var p = PropertiesService.getScriptProperties(), raw = p.getProperty('ss_' + token);
    if (!raw) throw new Error('AUTH: Phiên đăng nhập đã hết hạn');
    var s = JSON.parse(raw);
    if (s.e < Date.now()) { p.deleteProperty('ss_' + token); throw new Error('AUTH: Phiên đăng nhập đã hết hạn'); }
    uid = s.u;
    cache.put('ss_' + token, uid, 21600);
  }
  var u = find_('NguoiDung', uid);
  if (!u || !u.hoatDong) throw new Error('AUTH: Tài khoản đã bị khóa hoặc không tồn tại');
  return u;
}
function coSoIdsOf_(u) {
  if (u.vaiTro === 'admin' || u.coSoIds === '*') return all_('CoSo').map(function (c) { return c.id; });
  return String(u.coSoIds || '').split(',').map(function (s) { return s.trim(); }).filter(String);
}
function checkCoSo_(u, id) {
  if (!id || coSoIdsOf_(u).indexOf(id) < 0) throw new Error('Bạn không có quyền với cơ sở này');
}
function need_(u, level) {
  if ((LEVEL[u.vaiTro] || 0) < LEVEL[level]) throw new Error('Tài khoản của bạn không có quyền thực hiện thao tác này');
}
/** Bọc mọi hàm công khai: xác thực, kiểm tra quyền, khóa ghi, trả về dữ liệu sạch. */
function run_(token, level, fn, write) {
  var u = auth_(token);
  need_(u, level);
  var res;
  if (write) {
    var lock = LockService.getScriptLock();
    lock.waitLock(25000);
    try { reset_(); u = auth_(token); res = fn(u); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
  } else res = fn(u);
  return res === undefined ? null : JSON.parse(JSON.stringify(res));
}

function getSetupState() {
  reset_();
  ensureSchema_();
  var p = PropertiesService.getScriptProperties();
  return { canSetup: all_('NguoiDung').length === 0, needCode: !p.getProperty('SETUP_CODE'), appName: APP_NAME, brand: thuongHieu_() };
}
function setupAdmin(d) {
  reset_();
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    ensureSchema_();
    if (all_('NguoiDung').length) throw new Error('Đã có tài khoản quản trị, vui lòng đăng nhập');
    var code = PropertiesService.getScriptProperties().getProperty('SETUP_CODE');
    if (!code) throw new Error('Chủ webapp cần chạy hàm caiDatBanDau trong Apps Script để lấy mã kích hoạt');
    if (String(d.maKichHoat || '').trim() !== code) throw new Error('Mã kích hoạt không đúng');
    var ten = String(d.tenDangNhap || '').trim().toLowerCase();
    if (!/^[a-z0-9_.]{3,30}$/.test(ten)) throw new Error('Tên đăng nhập 3–30 ký tự, chỉ gồm chữ không dấu, số, dấu chấm, gạch dưới');
    if (String(d.matKhau || '').length < 6) throw new Error('Mật khẩu tối thiểu 6 ký tự');
    var salt = newId_();
    insert_('NguoiDung', { tenDangNhap: ten, hoTen: d.hoTen || 'Quản trị', vaiTro: 'admin', coSoIds: '*',
      matKhau: hash_(d.matKhau, salt), salt: salt, hoatDong: true });
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return login(d.tenDangNhap, d.matKhau, true);
}
/** nho = true: phiên 30 ngày (Ghi nhớ đăng nhập); false: phiên tạm 12 giờ. */
function login(tenDangNhap, matKhau, nho) {
  reset_();
  var ten = String(tenDangNhap || '').trim().toLowerCase();
  var cache = CacheService.getScriptCache(), key = 'fail_' + ten;
  var fails = Number(cache.get(key) || 0);
  if (fails >= 8) throw new Error('Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 10 phút.');
  var u = all_('NguoiDung').filter(function (x) { return x.tenDangNhap === ten; })[0];
  if (!u || hash_(String(matKhau || ''), u.salt) !== u.matKhau) {
    cache.put(key, String(fails + 1), 600);
    throw new Error('Sai tên đăng nhập hoặc mật khẩu');
  }
  if (!u.hoatDong) throw new Error('Tài khoản đã bị khóa');
  cache.remove(key);
  return { token: createSession_(u.id, nho !== false), user: pubUser_(u), nho: nho !== false };
}
function logout(token) {
  try {
    PropertiesService.getScriptProperties().deleteProperty('ss_' + token);
    CacheService.getScriptCache().remove('ss_' + token);
  } catch (e) {}
  return true;
}
function doiMatKhau(token, cu, moi) {
  return run_(token, 'nhanvien', function (u) {
    if (hash_(String(cu || ''), u.salt) !== u.matKhau) throw new Error('Mật khẩu hiện tại không đúng');
    if (String(moi || '').length < 6) throw new Error('Mật khẩu mới tối thiểu 6 ký tự');
    var salt = newId_();
    update_('NguoiDung', u.id, { matKhau: hash_(moi, salt), salt: salt });
    return true;
  }, true);
}

/* ======================= KHỞI ĐỘNG & TẢI DỮ LIỆU ======================= */
/** Mở app: trả luôn dữ liệu cơ sở đang xem (csId) để chỉ cần MỘT lần gọi máy chủ lúc khởi động. */
function khoiDong(token, csId) {
  return run_(token, 'nhanvien', function (u) {
    var ids = coSoIdsOf_(u), cs = ids.indexOf(csId) >= 0 ? csId : '';
    var dsCs = all_('CoSo').filter(function (c) { return ids.indexOf(c.id) >= 0; });
    if (!cs && dsCs.length) cs = dsCs[0].id;
    var d = null; if (cs) { try { d = duLieuCoSo_(u, cs); } catch (e) { d = null; } }
    return {
      d: d, csId: cs,
      user: pubUser_(u),
      coSo: all_('CoSo').filter(function (c) { return ids.indexOf(c.id) >= 0; }).map(pub_),
      homNay: today_(),
      ssUrl: u.vaiTro === 'admin' ? ss_().getUrl() : '',
      brand: thuongHieu_(),
      nganHangDS: NGAN_HANG,
      verSeen: PropertiesService.getScriptProperties().getProperty('vs_' + u.id) || ''
    };
  });
}
/** Ghi nhận người dùng đã được báo phiên bản này (đồng bộ giữa các máy, để chỉ báo một lần). */
function daXemPhienBan(token, b) {
  return run_(token, 'nhanvien', function (u) {
    PropertiesService.getScriptProperties().setProperty('vs_' + u.id, String(b || '').slice(0, 40));
    return true;
  });
}
function taiDuLieuCoSo(token, coSoId) {
  return run_(token, 'nhanvien', function (u) { return duLieuCoSo_(u, coSoId); });
}
function duLieuCoSo_(u, coSoId) {
  {
    checkCoSo_(u, coSoId);
    var cutoff = addMonths_(today_().slice(0, 7) + '-01', -14).slice(0, 7);
    var of = function (r) { return r.coSoId === coSoId; };
    return {
      coSo: pub_(find_('CoSo', coSoId)),
      phong: all_('Phong').filter(of).map(pub_),
      khach: all_('KhachThue').filter(of).map(pub_),
      hopDong: all_('HopDong').filter(of).map(pubHD_),
      thanhLy: all_('ThanhLy').filter(of).map(pub_),
      hoaDon: all_('HoaDon').filter(function (h) {
        return h.coSoId === coSoId && (h.thang >= cutoff || h.daThu < h.tongTien);
      }).map(pub_),
      thuChi: LEVEL[u.vaiTro] >= 2 ? all_('ThuChi').filter(function (x) {
        return x.coSoId === coSoId && x.ngay.slice(0, 7) >= cutoff;
      }).map(pub_) : [],
      homNay: today_()
    };
  }
}

/* ======================= THƯƠNG HIỆU (tên ứng dụng, logo, màu) ======================= */
var MAU_MAC_DINH = '#0b5cad'; // Xanh dương (mặc định)
/** Đổi link logo thành nguồn ảnh hiển thị được. Logo trên Google Drive (kể cả không chia sẻ) được đọc qua máy chủ. */
function logoSrc_(link) {
  link = String(link || '').trim();
  if (!link) return '';
  if (/^data:image\//i.test(link)) return link;
  var laDrive = /(drive|docs)\.google\.com|googleusercontent\.com\/d\//i.test(link) || /^[-\w]{25,}$/.test(link);
  var id = laDrive ? driveId_(link) : '';
  if (!id) return link;
  var cache = CacheService.getScriptCache(), key = 'logo_' + id, hit = cache.get(key);
  if (hit) return hit;
  try {
    var f = DriveApp.getFileById(id), blob = f.getBlob(), mime = blob.getContentType();
    if (!/^image\//.test(mime)) throw new Error('not image');
    if (f.getSize() > 3e6) throw new Error('too big');
    var src = 'data:' + mime + ';base64,' + Utilities.base64Encode(blob.getBytes());
    if (src.length < 95000) cache.put(key, src, 21600);
    return src;
  } catch (e) {
    return 'https:' + '/' + '/lh3.googleusercontent.com/d/' + id;
  }
}
/** Trang web được phép nhúng app (vd. GitHub Pages) để lưu “Ghi nhớ đăng nhập” hộ. */
function chuanGoc_(x) {
  var m = String(x || '').trim().match(/^(https?):\/\/([^\/?#\s]+)/i);
  if (!m) return '';
  var goc = m[1].toLowerCase() + '://' + m[2].toLowerCase();
  if (m[1].toLowerCase() === 'http' && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(goc)) return '';
  return /^https?:\/\/[a-z0-9.-]+(:\d+)?$/.test(goc) ? goc : '';
}
function nhungDS_(v) {
  if (v == null) v = PropertiesService.getScriptProperties().getProperty('BR_NHUNG') || '';
  var out = [];
  String(v).split(/[\s,;]+/).forEach(function (x) { var g = chuanGoc_(x); if (g && out.indexOf(g) < 0) out.push(g); });
  return out.slice(0, 5);
}
/** Dùng trong Index.html: in ra mảng JS, thoát dấu “/” để Apps Script không hiểu nhầm là chú thích. */
function nhungJs_() {
  try { return JSON.stringify(nhungDS_()).replace(/\//g, '\\/').replace(/</g, '\\u003c'); } catch (e) { return '[]'; }
}
function thuongHieu_() {
  var p = PropertiesService.getScriptProperties().getProperties();
  return { ten: p.BR_TEN || APP_NAME, khauHieu: p.BR_KH || '', logo: p.BR_LOGO || '', mau: p.BR_MAU || MAU_MAC_DINH,
    logoSrc: logoSrc_(p.BR_LOGO), nhung: nhungDS_(p.BR_NHUNG || ''), theme: boMau_(p.BR_THEME, p.BR_MAU), nen: nenDN_(p.BR_NEN) };
}
/** Hình nền màn hình đăng nhập (máy tính): danh sách ảnh, cách đổi (cố định / mỗi tuần / ngẫu nhiên), độ tối lớp phủ. */
function chuanAnhNen_(x) {
  x = String(x || '').trim(); if (!x) return '';
  var laDrive = /(drive|docs)\.google\.com/i.test(x), id = laDrive ? driveId_(x) : '';
  if (id) return 'https:' + '//lh3.googleusercontent.com/d/' + id + '=w2400';
  return /^https:\/\/[^\s"'<>()]+$/i.test(x) ? x : '';
}
function nenDN_(json) {
  var t = {}; try { t = JSON.parse(json || '{}') || {}; } catch (e) {}
  var goc = (Array.isArray(t.ds) ? t.ds : []).filter(function (x) { return chuanAnhNen_(x); }).slice(0, 20);
  var ds = goc.map(chuanAnhNen_);
  return { ds: ds, goc: goc, kieu: ['tuan', 'codinh', 'ngaunhien'].indexOf(t.kieu) >= 0 ? t.kieu : 'tuan',
    toi: Math.max(0, Math.min(70, t.toi == null || t.toi === '' ? 25 : Number(t.toi) || 0)), mo: Math.max(0, Math.min(20, Number(t.mo) || 0)) };
}
/** Bộ màu giao diện: màu chủ đạo, màu nhấn, kiểu thanh bên, tông nền. */
function boMau_(json, mau) {
  var t = {}; try { t = JSON.parse(json || '{}') || {}; } catch (e) {}
  if (!t.brand && String(mau || '').toLowerCase() === '#0f6e5a') mau = ''; // màu mặc định cũ → dùng mặc định mới
  var hex = function (x, d) { return /^#[0-9a-f]{6}$/i.test(x || '') ? String(x).toLowerCase() : d; };
  return { preset: String(t.preset || '').slice(0, 30), brand: hex(t.brand, hex(mau, MAU_MAC_DINH)), acc: hex(t.acc, '#f5a623'),
    side: ['dark', 'brand', 'light'].indexOf(t.side) >= 0 ? t.side : 'dark',
    nen: ['mat', 'am', 'xam', 'mau'].indexOf(t.nen) >= 0 ? t.nen : 'mat' };
}
/** Công khai (không cần đăng nhập) — dùng cho màn hình đăng nhập. */
function layThuongHieu() { return thuongHieu_(); }
function xemTruocLogo(token, link) {
  return run_(token, 'admin', function () { return logoSrc_(link); });
}
function luuThuongHieu(token, d) {
  return run_(token, 'admin', function () {
    var p0 = PropertiesService.getScriptProperties();
    if (d.ten == null) d.ten = p0.getProperty('BR_TEN') || APP_NAME;      // Cài đặt không còn ô tên → giữ tên đang lưu
    if (d.khauHieu == null) d.khauHieu = p0.getProperty('BR_KH') || '';
    var ten = String(d.ten || '').trim(), kh = String(d.khauHieu || '').trim(), logo = String(d.logo || '').trim(), mau = String(d.mau || '').trim();
    if (!ten) throw new Error('Vui lòng nhập tên ứng dụng');
    if (ten.length > 60) throw new Error('Tên ứng dụng tối đa 60 ký tự');
    if (kh.length > 120) throw new Error('Dòng mô tả tối đa 120 ký tự');
    if (logo && !/^https?:/i.test(logo) && !/^data:image\//i.test(logo) && !driveId_(logo)) throw new Error('Link logo phải bắt đầu bằng https');
    if (logo.length > 8000) throw new Error('Link logo quá dài. Hãy dùng link Google Drive hoặc link ảnh trực tiếp.');
    if (mau && !/^#[0-9a-f]{6}$/i.test(mau)) throw new Error('Màu không hợp lệ');
    var p = PropertiesService.getScriptProperties();
    if (d.nhung != null) {
      var bad = String(d.nhung).split(/[\s,;]+/).filter(function (x) { return x && !chuanGoc_(x); });
      if (bad.length) throw new Error('Địa chỉ trang nhúng không hợp lệ: ' + bad[0] + ' (cần dạng https://ten.github.io)');
      p.setProperty('BR_NHUNG', nhungDS_(d.nhung).join('\n'));
    }
    if (d.nen) {
      var ds = String(d.nen.ds || '').split(/\s*\n\s*|\s+(?=https?:)/).map(function (x) { return x.trim(); }).filter(String);
      var hong = ds.filter(function (x) { return !chuanAnhNen_(x); });
      if (hong.length) throw new Error('Link hình nền không hợp lệ: ' + hong[0].slice(0, 80) + ' (cần link https hoặc link Google Drive)');
      if (ds.length > 20) throw new Error('Tối đa 20 hình nền');
      p.setProperty('BR_NEN', JSON.stringify({ ds: ds, kieu: d.nen.kieu, toi: d.nen.toi, mo: d.nen.mo }));
    }
    if (d.theme) {
      var th = boMau_(JSON.stringify(d.theme), mau);
      p.setProperty('BR_THEME', JSON.stringify(th)); mau = th.brand;
    }
    p.setProperty('BR_TEN', ten); p.setProperty('BR_KH', kh); p.setProperty('BR_LOGO', logo); p.setProperty('BR_MAU', mau || MAU_MAC_DINH);
    var id = driveId_(logo); if (id) CacheService.getScriptCache().remove('logo_' + id);
    return thuongHieu_();
  }, true);
}

/** Quản trị: đặt bộ màu mặc định cho mọi người (mỗi người vẫn có thể chọn riêng trên máy mình). */
function luuBoMauMacDinh(token, t) {
  return run_(token, 'admin', function () {
    var p = PropertiesService.getScriptProperties(), th = boMau_(JSON.stringify(t || {}), p.getProperty('BR_MAU'));
    p.setProperty('BR_THEME', JSON.stringify(th)); p.setProperty('BR_MAU', th.brand);
    return thuongHieu_();
  }, true);
}

/* ======================= CƠ SỞ ======================= */
var COSO_FIELDS = ['ten', 'diaChi', 'chuNha', 'sdtChu', 'cccdChu', 'giaDien', 'giaNuoc', 'cachTinhNuoc', 'dichVu',
  'hanThanhToan', 'nganHang', 'taiKhoan', 'anQR', 'dieuKhoan', 'ghiChu'];
/** Ngân hàng & mã BIN (theo danh sách của Ngân hàng Nhà nước) — dùng để tạo mã VietQR. */
var NGAN_HANG = [['970436', 'Vietcombank'], ['970415', 'VietinBank'], ['970418', 'BIDV'], ['970405', 'Agribank'], ['970407', 'Techcombank'],
  ['970422', 'MB Bank'], ['970416', 'ACB'], ['970432', 'VPBank'], ['970423', 'TPBank'], ['970403', 'Sacombank'], ['970437', 'HDBank'],
  ['970441', 'VIB'], ['970443', 'SHB'], ['970431', 'Eximbank'], ['970426', 'MSB'], ['970440', 'SeABank'], ['970448', 'OCB'],
  ['970449', 'LPBank'], ['970428', 'Nam A Bank'], ['970409', 'Bac A Bank'], ['970412', 'PVcomBank'], ['970425', 'ABBANK'],
  ['970452', 'Kienlongbank'], ['970427', 'VietABank'], ['970438', 'BaoViet Bank'], ['970454', 'BVBank (Bản Việt)'], ['970419', 'NCB'],
  ['970429', 'SCB'], ['970400', 'Saigonbank'], ['970430', 'PG Bank'], ['970433', 'VietBank'], ['970406', 'DongA Bank'], ['970408', 'GPBank'],
  ['970414', 'OceanBank'], ['970444', 'CB Bank'], ['970446', 'Co-opBank'], ['970421', 'VRB'], ['970424', 'Shinhan Bank'],
  ['970457', 'Woori Bank'], ['970439', 'Public Bank'], ['970442', 'Hong Leong Bank'], ['970458', 'UOB'], ['970459', 'CIMB'],
  ['970410', 'Standard Chartered'], ['970434', 'Indovina Bank']];
function tenNH_(bin) { for (var i = 0; i < NGAN_HANG.length; i++) if (NGAN_HANG[i][0] === bin) return NGAN_HANG[i][1]; return ''; }
function boDau_(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}
/** Kiểm tra danh sách tài khoản nhận tiền; trả về [danh sách sạch, chuỗi hiển thị của tài khoản mặc định]. */
function chuanTaiKhoan_(ds) {
  var out = [];
  (ds || []).forEach(function (t) {
    if (!t) return;
    var bin = String(t.bin || '').trim(), so = String(t.soTK || '').replace(/\s+/g, ''), chu = boDau_(t.chuTK).toUpperCase().replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
    if (!bin && !so && !chu) return;
    if (!tenNH_(bin)) throw new Error('Vui lòng chọn ngân hàng cho tài khoản ' + (so || ''));
    if (!/^[0-9A-Za-z]{4,30}$/.test(so)) throw new Error('Số tài khoản không hợp lệ: ' + (so || '(trống)') + ' (chỉ gồm chữ số/chữ cái, 4–30 ký tự)');
    if (!chu) throw new Error('Vui lòng nhập tên chủ tài khoản cho STK ' + so);
    out.push({ bin: bin, tenNH: tenNH_(bin), soTK: so, chuTK: chu, chiNhanh: String(t.chiNhanh || '').trim().slice(0, 80), macDinh: !!t.macDinh });
  });
  if (out.length > 5) throw new Error('Tối đa 5 tài khoản nhận tiền');
  if (out.length && !out.some(function (t) { return t.macDinh; })) out[0].macDinh = true;
  var seen = false; out.forEach(function (t) { if (t.macDinh) { if (seen) t.macDinh = false; seen = true; } });
  var md = out.filter(function (t) { return t.macDinh; })[0];
  return [out, md ? md.tenNH + ' – STK ' + md.soTK + ' – ' + md.chuTK : ''];
}
function luuCoSo(token, d) {
  return run_(token, d.id ? 'quanly' : 'admin', function (u) {
    if (!String(d.ten || '').trim()) throw new Error('Vui lòng nhập tên cơ sở');
    var data = pick_(d, COSO_FIELDS);
    if (data.dichVu) data.dichVu = (data.dichVu || []).filter(function (x) { return x && String(x.ten || '').trim(); })
      .map(function (x) { return { ten: String(x.ten).trim(), gia: Number(x.gia) || 0, tinh: x.tinh === 'nguoi' ? 'nguoi' : 'phong' }; });
    if (data.cachTinhNuoc && ['khoi', 'nguoi'].indexOf(data.cachTinhNuoc) < 0) data.cachTinhNuoc = 'khoi';
    if (data.taiKhoan !== undefined) {
      var tk = chuanTaiKhoan_(data.taiKhoan), cu = d.id ? find_('CoSo', d.id) : null;
      data.taiKhoan = tk[0];
      // Chưa từng nhập tài khoản theo ngân hàng: giữ nguyên dòng chữ cũ
      if (tk[0].length || (cu && (cu.taiKhoan || []).length)) data.nganHang = tk[1]; else delete data.nganHang;
    }
    if (data.anQR !== undefined) data.anQR = !!data.anQR;
    if (d.id) { checkCoSo_(u, d.id); return pub_(update_('CoSo', d.id, data)); }
    var base = { giaDien: 3500, giaNuoc: 20000, cachTinhNuoc: 'khoi', hanThanhToan: 5,
      dichVu: [{ ten: 'Internet', gia: 100000, tinh: 'phong' }, { ten: 'Rác & vệ sinh', gia: 20000, tinh: 'nguoi' }] };
    Object.keys(data).forEach(function (k) { base[k] = data[k]; });
    return pub_(insert_('CoSo', base));
  }, true);
}
function xoaCoSo(token, id) {
  return run_(token, 'admin', function () {
    if (all_('Phong').some(function (p) { return p.coSoId === id; })) throw new Error('Cơ sở còn phòng — hãy xóa hết phòng trước');
    remove_('CoSo', id);
    return true;
  }, true);
}

/* ======================= PHÒNG ======================= */
function activeHD_(phongId) {
  return all_('HopDong').filter(function (h) { return h.phongId === phongId && h.trangThai === 'hieuluc'; })[0] || null;
}
function luuPhong(token, d) {
  return run_(token, 'quanly', function (u) {
    var data = pick_(d, ['ten', 'tang', 'giaThue', 'tienCoc', 'dienTich', 'soNguoiToiDa', 'ghiChu']);
    if (!String(data.ten || '').trim()) throw new Error('Vui lòng nhập tên phòng');
    data.ten = String(data.ten).trim();
    var coSoId = d.id ? (find_('Phong', d.id) || {}).coSoId : d.coSoId;
    checkCoSo_(u, coSoId);
    var trung = all_('Phong').some(function (p) { return p.coSoId === coSoId && p.id !== d.id && p.ten.toLowerCase() === data.ten.toLowerCase(); });
    if (trung) throw new Error('Đã có phòng tên "' + data.ten + '" trong cơ sở này');
    if (d.id) return pub_(update_('Phong', d.id, data));
    data.coSoId = coSoId;
    return pub_(insert_('Phong', data));
  }, true);
}
/** Tạo nhanh phòng theo tầng: tầng 1→3, mỗi tầng 5 phòng → 101..105, 201..205, 301..305 */
function taoPhongHangLoat(token, coSoId, o) {
  return run_(token, 'quanly', function (u) {
    checkCoSo_(u, coSoId);
    var tu = parseInt(o.tangTu, 10), den = parseInt(o.tangDen, 10), n = parseInt(o.soPhong, 10), bd = parseInt(o.batDau, 10) || 1;
    if (!(tu >= 0) || !(den >= tu) || !(n >= 1)) throw new Error('Số tầng hoặc số phòng không hợp lệ');
    if ((den - tu + 1) * n > 300) throw new Error('Tối đa 300 phòng mỗi lần tạo');
    var ton = {};
    all_('Phong').forEach(function (p) { if (p.coSoId === coSoId) ton[p.ten.toLowerCase()] = 1; });
    var moi = [], boQua = [];
    for (var t = tu; t <= den; t++) {
      for (var i = 0; i < n; i++) {
        var so = bd + i, ten = (o.tienTo || '') + (t === 0 ? 'G' : t) + (so < 10 ? '0' + so : so);
        if (ton[ten.toLowerCase()]) { boQua.push(ten); continue; }
        moi.push({ coSoId: coSoId, ten: ten, tang: t, giaThue: Number(o.giaThue) || 0, tienCoc: Number(o.tienCoc) || 0,
          dienTich: Number(o.dienTich) || 0, soNguoiToiDa: Number(o.soNguoiToiDa) || 0, ghiChu: '' });
      }
    }
    insertMany_('Phong', moi);
    return { phong: moi.map(pub_), boQua: boQua };
  }, true);
}
function xoaPhong(token, id) {
  return run_(token, 'quanly', function (u) {
    var p = find_('Phong', id); if (!p) return true;
    checkCoSo_(u, p.coSoId);
    if (activeHD_(id)) throw new Error('Phòng đang có hợp đồng, không thể xóa');
    remove_('Phong', id);
    return true;
  }, true);
}

/* ======================= KHÁCH THUÊ ======================= */
var KHACH_FIELDS = ['hoTen', 'ngaySinh', 'gioiTinh', 'cccd', 'ngayCap', 'noiCap', 'queQuan', 'sdt', 'ngheNghiep',
  'bienSoXe', 'ghiChu'];
function detachKhach_(k, trangThaiMoi) {
  var hd = find_('HopDong', k.hopDongId);
  if (hd && hd.trangThai === 'hieuluc') {
    var ids = String(hd.khachIds || '').split(',').filter(function (x) { return x && x !== k.id; });
    update_('HopDong', hd.id, { khachIds: ids.join(','), soNguoi: ids.length,
      daiDienId: hd.daiDienId === k.id ? (ids[0] || '') : hd.daiDienId });
  }
  update_('KhachThue', k.id, { phongId: '', trangThai: trangThaiMoi });
}
function attachKhach_(k, phongId) {
  var hd = activeHD_(phongId);
  if (!hd) throw new Error('Phòng này chưa có hợp đồng. Hãy lập hợp đồng trước khi thêm người ở.');
  var ids = String(hd.khachIds || '').split(',').filter(String);
  if (ids.indexOf(k.id) < 0) ids.push(k.id);
  update_('HopDong', hd.id, { khachIds: ids.join(','), soNguoi: ids.length, daiDienId: hd.daiDienId || k.id });
  update_('KhachThue', k.id, { coSoId: hd.coSoId, phongId: phongId, hopDongId: hd.id, trangThai: 'dango' });
}
function luuKhach(token, d) {
  return run_(token, 'nhanvien', function (u) {
    var data = pick_(d, KHACH_FIELDS);
    if ((!d.id || 'hoTen' in data) && !String(data.hoTen || '').trim()) throw new Error('Vui lòng nhập họ tên khách');
    var k;
    if (d.id) {
      k = find_('KhachThue', d.id); if (!k) throw new Error('Không tìm thấy khách');
      checkCoSo_(u, k.coSoId);
      k = update_('KhachThue', d.id, data);
    } else {
      checkCoSo_(u, d.coSoId);
      data.coSoId = d.coSoId; data.trangThai = 'cho'; data.tamTru = false;
      k = insert_('KhachThue', data);
    }
    if (d.phongId !== undefined) {
      var moi = d.phongId || '', cu = k.trangThai === 'dango' ? k.phongId : '';
      if (moi !== cu) {
        if (moi) { var p = find_('Phong', moi); if (!p) throw new Error('Không tìm thấy phòng'); checkCoSo_(u, p.coSoId); }
        if (cu) detachKhach_(k, moi ? 'dango' : 'daroi');
        if (moi) attachKhach_(k, moi);
      }
    }
    if (d.trangThai === 'cho' && k.trangThai === 'daroi') update_('KhachThue', k.id, { trangThai: 'cho' });
    return { khach: pub_(find_('KhachThue', k.id)), hopDong: all_('HopDong').filter(function (h) { return h.coSoId === k.coSoId; }).map(pubHD_) };
  }, true);
}
function xoaKhach(token, id) {
  return run_(token, 'quanly', function (u) {
    var k = find_('KhachThue', id); if (!k) return true;
    checkCoSo_(u, k.coSoId);
    if (k.trangThai === 'dango') detachKhach_(k, 'daroi');
    if (k.thuMucId) { try { DriveApp.getFolderById(k.thuMucId).setTrashed(true); } catch (e) {} }
    remove_('KhachThue', id);
    return true;
  }, true);
}
function danhDauTamTru(token, ids, daDangKy, ngay) {
  return run_(token, 'nhanvien', function (u) {
    var n = 0, d = isDate_(ngay) ? ngay : today_();
    (ids || []).forEach(function (id) {
      var k = find_('KhachThue', id); if (!k) return;
      checkCoSo_(u, k.coSoId);
      update_('KhachThue', id, { tamTru: !!daDangKy, ngayTamTru: daDangKy ? d : '' }); n++;
    });
    return n;
  }, true);
}

/* --------- Giấy tờ trên Google Drive (riêng tư) --------- */
function rootFolder_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('ROOT_FOLDER');
  if (id) { try { var f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) {} }
  var nf = DriveApp.createFolder(ROOT_FOLDER_NAME);
  p.setProperty('ROOT_FOLDER', nf.getId());
  return nf;
}
function khachFolder_(k) {
  if (k.thuMucId) { try { var f = DriveApp.getFolderById(k.thuMucId); if (!f.isTrashed()) return f; } catch (e) {} }
  var cs = find_('CoSo', k.coSoId), root = rootFolder_(), csName = cs ? cs.ten : 'Khác';
  var it = root.getFoldersByName(csName), parent = it.hasNext() ? it.next() : root.createFolder(csName);
  var folder = parent.createFolder((k.hoTen || 'Khách') + ' - ' + (k.cccd || k.id));
  update_('KhachThue', k.id, { thuMucId: folder.getId() });
  return folder;
}
function driveId_(v) {
  v = String(v || '').trim();
  if (!v) return '';
  if (/^[-\w]{20,}$/.test(v)) return v;
  var m = v.match(/\/d\/([-\w]{20,})/) || v.match(/[?&]id=([-\w]{20,})/);
  return m ? m[1] : '';
}
function matField_(mat) { if (mat !== 'truoc' && mat !== 'sau') throw new Error('Mặt giấy tờ không hợp lệ'); return mat === 'truoc' ? 'anhTruoc' : 'anhSau'; }
function taiGiayTo(token, khachId, mat, dataUrl) {
  return run_(token, 'nhanvien', function (u) {
    var k = find_('KhachThue', khachId); if (!k) throw new Error('Không tìm thấy khách');
    checkCoSo_(u, k.coSoId);
    var field = matField_(mat);
    var m = String(dataUrl || '').match(/^data:([\w\/+.-]+);base64,(.+)$/);
    if (!m) throw new Error('Tệp ảnh không hợp lệ');
    if (m[2].length > 14e6) throw new Error('Ảnh quá lớn (tối đa ~10MB)');
    var ext = m[1] === 'application/pdf' ? '.pdf' : m[1] === 'image/png' ? '.png' : '.jpg';
    var folder = khachFolder_(k);
    var blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1],
      'CCCD mat ' + (mat === 'truoc' ? 'truoc' : 'sau') + ' - ' + (k.hoTen || '') + ext);
    var file = folder.createFile(blob);
    var old = driveId_(k[field]);
    if (old) { try { var of = DriveApp.getFileById(old); if (of.getParents().hasNext() && of.getParents().next().getId() === folder.getId()) of.setTrashed(true); } catch (e) {} }
    var p = {}; p[field] = file.getId();
    return pub_(update_('KhachThue', k.id, p));
  }, true);
}
function ganLinkGiayTo(token, khachId, mat, link) {
  return run_(token, 'nhanvien', function (u) {
    var k = find_('KhachThue', khachId); if (!k) throw new Error('Không tìm thấy khách');
    checkCoSo_(u, k.coSoId);
    link = String(link || '').trim();
    if (link && !/^https?:\/\//i.test(link) && !driveId_(link)) throw new Error('Link không hợp lệ (cần bắt đầu bằng https://)');
    var p = {}; p[matField_(mat)] = link;
    return pub_(update_('KhachThue', k.id, p));
  }, true);
}
function xemGiayTo(token, khachId, mat) {
  return run_(token, 'nhanvien', function (u) {
    var k = find_('KhachThue', khachId); if (!k) throw new Error('Không tìm thấy khách');
    checkCoSo_(u, k.coSoId);
    var v = k[matField_(mat)]; if (!v) return null;
    var id = driveId_(v);
    if (id) {
      try {
        var f = DriveApp.getFileById(id), blob = f.getBlob(), mime = blob.getContentType();
        if (/^image\//.test(mime) && f.getSize() < 8e6) return { dataUrl: 'data:' + mime + ';base64,' + Utilities.base64Encode(blob.getBytes()), ten: f.getName() };
        return { url: f.getUrl(), ten: f.getName() };
      } catch (e) {}
    }
    return /^https?:/i.test(v) ? { url: v } : null;
  });
}

/* ======================= HỢP ĐỒNG ======================= */
function maHD_(ngay) {
  var y = String(ngay || today_()).slice(0, 4), pre = 'HĐ' + y + '-', max = 0;
  all_('HopDong').forEach(function (h) { if (h.maHD.indexOf(pre) === 0) max = Math.max(max, parseInt(h.maHD.slice(pre.length), 10) || 0); });
  return pre + ('000' + (max + 1)).slice(-3);
}
function taoHopDong(token, d) {
  return run_(token, 'nhanvien', function (u) {
    var p = find_('Phong', d.phongId);
    if (!p) throw new Error('Không tìm thấy phòng');
    checkCoSo_(u, p.coSoId);
    if (activeHD_(p.id)) throw new Error('Phòng ' + p.ten + ' đang có hợp đồng hiệu lực');
    var ids = (d.khachIds || []).filter(String);
    if (!ids.length) throw new Error('Hợp đồng cần ít nhất một khách thuê');
    ids.forEach(function (id) {
      var k = find_('KhachThue', id);
      if (!k) throw new Error('Không tìm thấy khách thuê');
      if (k.trangThai === 'dango' && k.phongId && k.phongId !== p.id) throw new Error(k.hoTen + ' đang ở phòng khác');
    });
    if (!isDate_(d.ngayBatDau) || !isDate_(d.ngayKetThuc) || d.ngayKetThuc <= d.ngayBatDau) throw new Error('Ngày bắt đầu/kết thúc không hợp lệ');
    // Ký lại hợp đồng cho khách cũ quay lại (liên kết với hợp đồng đã thanh lý)
    var cu = null, tlCu = null, coc = Number(d.tienCoc) || 0, chuyen = 0;
    if (d.hdCu) {
      cu = find_('HopDong', d.hdCu);
      if (!cu || cu.coSoId !== p.coSoId || cu.trangThai !== 'thanhly') throw new Error('Hợp đồng cũ không hợp lệ để ký lại');
      tlCu = all_('ThanhLy').filter(function (t) { return t.hopDongId === cu.id; })[0] || null;
      if (d.chuyenCoc) {
        need_(u, 'quanly');
        if (!tlCu || tlCu.trangThaiHoan !== 'chua' || !(tlCu.hoanTra > 0)) throw new Error('Hợp đồng cũ không còn tiền cọc chờ hoàn để chuyển');
        if (tlCu.hoanTra > coc) throw new Error('Tiền cọc chưa hoàn (' + tlCu.hoanTra + 'đ) lớn hơn tiền cọc mới. Hãy tăng tiền cọc mới hoặc hoàn phần chênh cho khách trước.');
        chuyen = tlCu.hoanTra;
      }
    }
    var hd = insert_('HopDong', {
      maHD: maHD_(d.ngayBatDau), coSoId: p.coSoId, phongId: p.id,
      daiDienId: ids.indexOf(d.daiDienId) >= 0 ? d.daiDienId : ids[0], khachIds: ids.join(','),
      ngayBatDau: d.ngayBatDau, ngayKetThuc: d.ngayKetThuc, giaThue: Number(d.giaThue) || 0, tienCoc: Number(d.tienCoc) || 0,
      soNguoi: ids.length, dienDau: Number(d.dienDau) || 0, nuocDau: Number(d.nuocDau) || 0,
      ngayThanhToan: Math.min(28, Math.max(1, parseInt(d.ngayThanhToan, 10) || 5)), ghiChu: d.ghiChu || '',
      trangThai: 'hieuluc', ngayThanhLy: '', lichSu: [], hdCu: cu ? cu.id : '', cocChuyen: chuyen
    });
    ids.forEach(function (id) { update_('KhachThue', id, { coSoId: p.coSoId, phongId: p.id, hopDongId: hd.id, trangThai: 'dango' }); });
    if (chuyen) update_('ThanhLy', tlCu.id, { trangThaiHoan: 'da', ngayHoan: d.ngayBatDau, hinhThucHoan: 'Chuyển sang cọc ' + hd.maHD });
    return pubHD_(hd);
  }, true);
}
function suaHopDong(token, id, d) {
  return run_(token, 'quanly', function (u) {
    var hd = find_('HopDong', id); if (!hd) throw new Error('Không tìm thấy hợp đồng');
    checkCoSo_(u, hd.coSoId);
    var data = pick_(d, ['ngayBatDau', 'ngayKetThuc', 'giaThue', 'tienCoc', 'dienDau', 'nuocDau', 'ngayThanhToan', 'ghiChu', 'daiDienId']);
    var bd = data.ngayBatDau || hd.ngayBatDau, kt = data.ngayKetThuc || hd.ngayKetThuc;
    if (!isDate_(bd) || !isDate_(kt) || kt <= bd) throw new Error('Ngày bắt đầu/kết thúc không hợp lệ');
    return pubHD_(update_('HopDong', id, data));
  }, true);
}
function giaHanHopDong(token, id, d) {
  return run_(token, 'nhanvien', function (u) {
    var hd = find_('HopDong', id); if (!hd) throw new Error('Không tìm thấy hợp đồng');
    checkCoSo_(u, hd.coSoId);
    if (hd.trangThai !== 'hieuluc') throw new Error('Hợp đồng đã thanh lý');
    if (!isDate_(d.ngayKetThuc) || d.ngayKetThuc <= hd.ngayBatDau) throw new Error('Ngày kết thúc mới không hợp lệ');
    var gia = d.giaThue ? Number(d.giaThue) : hd.giaThue;
    var ls = (hd.lichSu || []).concat([{ ngay: today_(), tu: hd.ngayKetThuc, den: d.ngayKetThuc, giaCu: hd.giaThue, giaMoi: gia, nguoi: u.hoTen }]);
    return pubHD_(update_('HopDong', id, { ngayKetThuc: d.ngayKetThuc, giaThue: gia, lichSu: ls }));
  }, true);
}
/**
 * Thanh lý hợp đồng & lập hồ sơ thanh lý.
 * d: { ngay, lyDo, dienCuoi, nuocCuoi, tinhTrang, khauTru:[{ten, soTien, loai:'no'|'khac', hoaDonId}], ghiSo, daHoan, hinhThucHoan, ghiChu }
 * - Hợp đồng còn hiệu lực: chuyển sang thanh lý, khách chuyển "đã rời".
 * - Hợp đồng đã thanh lý trước đây (chưa có hồ sơ): chỉ bổ sung hồ sơ.
 * - ghiSo: khoản "nợ hóa đơn" được ghi là đã thu bằng tiền cọc; khoản khấu trừ khác ghi vào Thu chi.
 */
var LY_DO_TL = ['Hết hạn hợp đồng', 'Khách chấm dứt trước hạn', 'Chủ nhà chấm dứt', 'Thỏa thuận hai bên', 'Khác'];
function thanhLyHopDong(token, id, d) {
  return run_(token, 'quanly', function (u) {
    d = d || {};
    var hd = find_('HopDong', id); if (!hd) throw new Error('Không tìm thấy hợp đồng');
    checkCoSo_(u, hd.coSoId);
    if (all_('ThanhLy').some(function (t) { return t.hopDongId === id; })) throw new Error('Hợp đồng này đã có hồ sơ thanh lý');
    var boSung = hd.trangThai === 'thanhly';
    var ngay = isDate_(d.ngay) ? d.ngay : (boSung && hd.ngayThanhLy) || today_();
    if (ngay < hd.ngayBatDau) throw new Error('Ngày thanh lý trước ngày bắt đầu hợp đồng');
    var p = find_('Phong', hd.phongId) || {};
    var khau = [], tong = 0;
    (d.khauTru || []).forEach(function (x) {
      var tien = Math.round(Number(x && x.soTien) || 0), ten = String(x && x.ten || '').trim().slice(0, 120);
      if (tien <= 0 || !ten) return;
      var item = { ten: ten, soTien: tien, loai: x.loai === 'no' ? 'no' : 'khac' };
      if (item.loai === 'no') {
        var h = find_('HoaDon', x.hoaDonId);
        if (!h || h.phongId !== hd.phongId) throw new Error('Hóa đơn nợ không hợp lệ: ' + ten);
        var no = h.tongTien - h.daThu; if (no <= 0) return;
        item.soTien = Math.min(tien, no); item.hoaDonId = h.id;
      }
      khau.push(item); tong += item.soTien;
    });
    var hoan = hd.tienCoc - tong, ghiSo = !!d.ghiSo;
    // Phân bổ tiền cọc: nợ hóa đơn (tháng cũ trước) rồi đến các khoản khác; phần vượt cọc khách trả sau
    khau.sort(function (a, b) {
      if (a.loai !== b.loai) return a.loai === 'no' ? -1 : 1;
      return a.loai === 'no' ? ((find_('HoaDon', a.hoaDonId) || {}).thang < (find_('HoaDon', b.hoaDonId) || {}).thang ? -1 : 1) : 0;
    });
    var conCoc = hd.tienCoc;
    khau.forEach(function (x) { x.truCoc = Math.min(x.soTien, Math.max(0, conCoc)); conCoc -= x.truCoc; });
    if (ghiSo) {
      khau.forEach(function (x) {
        if (x.truCoc <= 0) return;
        if (x.loai === 'no') {
          var h = find_('HoaDon', x.hoaDonId);
          var ls = (h.lichSuThu || []).concat([{ ngay: ngay, soTien: x.truCoc, hinhThuc: 'Trừ tiền cọc', ghiChu: 'Thanh lý ' + hd.maHD, nguoi: u.hoTen }]);
          update_('HoaDon', h.id, { daThu: h.daThu + x.truCoc, ngayThu: ngay, lichSuThu: ls });
        } else {
          insert_('ThuChi', { coSoId: hd.coSoId, loai: 'thu', danhMuc: 'Khấu trừ cọc khi thanh lý', soTien: x.truCoc, ngay: ngay,
            ghiChu: 'P.' + (p.ten || '') + ' – ' + x.ten + ' (' + hd.maHD + ')', nguoiTao: u.hoTen });
        }
      });
    }
    var daHoan = hoan > 0 && !!d.daHoan;
    var tl = insert_('ThanhLy', { coSoId: hd.coSoId, hopDongId: id, phongId: hd.phongId, maHD: hd.maHD, daiDienId: hd.daiDienId, khachIds: hd.khachIds,
      ngay: ngay, lyDo: LY_DO_TL.indexOf(d.lyDo) >= 0 ? d.lyDo : 'Khác', dienCuoi: Number(d.dienCuoi) || 0, nuocCuoi: Number(d.nuocCuoi) || 0,
      tinhTrang: String(d.tinhTrang || '').slice(0, 2000), tienCoc: hd.tienCoc, khauTru: khau, tongKhauTru: tong, hoanTra: hoan,
      trangThaiHoan: hoan <= 0 ? 'khongcan' : daHoan ? 'da' : 'chua', ngayHoan: daHoan ? ngay : '', hinhThucHoan: daHoan ? (d.hinhThucHoan || 'Tiền mặt') : '',
      tepKy: '', ghiSo: ghiSo, ghiChu: String(d.ghiChu || '').slice(0, 2000), nguoiTao: u.hoTen });
    if (!boSung) {
      update_('HopDong', id, { trangThai: 'thanhly', ngayThanhLy: ngay });
      all_('KhachThue').forEach(function (k) {
        if (k.hopDongId === id && k.trangThai === 'dango') update_('KhachThue', k.id, { trangThai: 'daroi', phongId: '' });
      });
    }
    return pub_(tl);
  }, true);
}
/** Cập nhật hồ sơ thanh lý: tình trạng, ghi chú, lý do, hoàn cọc. */
function capNhatThanhLy(token, id, d) {
  return run_(token, 'quanly', function (u) {
    var tl = find_('ThanhLy', id); if (!tl) throw new Error('Không tìm thấy hồ sơ thanh lý');
    checkCoSo_(u, tl.coSoId);
    var p = {};
    if (d.tinhTrang !== undefined) p.tinhTrang = String(d.tinhTrang || '').slice(0, 2000);
    if (d.ghiChu !== undefined) p.ghiChu = String(d.ghiChu || '').slice(0, 2000);
    if (d.lyDo !== undefined && LY_DO_TL.indexOf(d.lyDo) >= 0) p.lyDo = d.lyDo;
    if (d.hoan !== undefined && tl.hoanTra > 0) {
      if (d.hoan) {
        p.trangThaiHoan = 'da'; p.ngayHoan = isDate_(d.ngayHoan) ? d.ngayHoan : today_(); p.hinhThucHoan = d.hinhThucHoan || 'Tiền mặt';
      } else { p.trangThaiHoan = 'chua'; p.ngayHoan = ''; p.hinhThucHoan = ''; }
    }
    return pub_(update_('ThanhLy', id, p));
  }, true);
}
function thuMucThanhLy_(tl) {
  var k = find_('KhachThue', tl.daiDienId);
  if (k) return khachFolder_(k);
  var root = rootFolder_(), it = root.getFoldersByName('Biên bản thanh lý');
  return it.hasNext() ? it.next() : root.createFolder('Biên bản thanh lý');
}
/** Đính kèm biên bản đã ký: tải ảnh/PDF lên Drive (riêng tư) hoặc dán link. */
function ganTepThanhLy(token, id, dataUrl, link) {
  return run_(token, 'nhanvien', function (u) {
    var tl = find_('ThanhLy', id); if (!tl) throw new Error('Không tìm thấy hồ sơ thanh lý');
    checkCoSo_(u, tl.coSoId);
    var v = '';
    if (dataUrl) {
      var m = String(dataUrl).match(/^data:([\w\/+.-]+);base64,(.+)$/);
      if (!m) throw new Error('Tệp không hợp lệ');
      if (m[2].length > 14e6) throw new Error('Tệp quá lớn (tối đa ~10MB)');
      var ext = m[1] === 'application/pdf' ? '.pdf' : m[1] === 'image/png' ? '.png' : '.jpg';
      var f = thuMucThanhLy_(tl).createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], 'Bien ban thanh ly ' + tl.maHD + ext));
      var old = driveId_(tl.tepKy);
      if (old) { try { DriveApp.getFileById(old).setTrashed(true); } catch (e) {} }
      v = f.getId();
    } else {
      v = String(link || '').trim();
      if (v && !/^https?:/i.test(v)) throw new Error('Link cần bắt đầu bằng https');
    }
    return pub_(update_('ThanhLy', id, { tepKy: v }));
  }, true);
}
function xemTepThanhLy(token, id) {
  return run_(token, 'nhanvien', function (u) {
    var tl = find_('ThanhLy', id); if (!tl) throw new Error('Không tìm thấy hồ sơ thanh lý');
    checkCoSo_(u, tl.coSoId);
    var v = tl.tepKy; if (!v) return null;
    var fid = /^https?:/i.test(v) && !/(drive|docs)\.google\.com/i.test(v) ? '' : driveId_(v);
    if (fid) {
      try {
        var f = DriveApp.getFileById(fid), blob = f.getBlob(), mime = blob.getContentType();
        if (/^image\//.test(mime) && f.getSize() < 8e6) return { dataUrl: 'data:' + mime + ';base64,' + Utilities.base64Encode(blob.getBytes()), ten: f.getName() };
        return { url: f.getUrl(), ten: f.getName() };
      } catch (e) {}
    }
    return /^https?:/i.test(v) ? { url: v } : null;
  });
}
function xoaHopDong(token, id) {
  return run_(token, 'quanly', function (u) {
    var hd = find_('HopDong', id); if (!hd) return true;
    checkCoSo_(u, hd.coSoId);
    if (all_('HoaDon').some(function (h) { return h.hopDongId === id; })) throw new Error('Hợp đồng đã có hóa đơn — hãy dùng Thanh lý thay vì xóa');
    if (all_('ThanhLy').some(function (t) { return t.hopDongId === id; })) throw new Error('Hợp đồng đã có hồ sơ thanh lý, không thể xóa');
    all_('KhachThue').forEach(function (k) {
      if (k.hopDongId === id) update_('KhachThue', k.id, { trangThai: k.trangThai === 'dango' ? 'cho' : k.trangThai, phongId: '', hopDongId: '' });
    });
    remove_('HopDong', id);
    return true;
  }, true);
}

/* --------- Nội dung hợp đồng: mẫu theo cơ sở & bản sửa riêng từng hợp đồng --------- */
/** Hợp đồng gửi về trình duyệt: không kèm toàn văn (tải riêng khi cần) để dữ liệu nhẹ. */
function pubHD_(h) {
  var o = pub_(h);
  if (!o) return o;
  o.coNoiDung = !!o.noiDung;
  delete o.noiDung;
  return o;
}
/** Làm sạch HTML do người dùng soạn: bỏ script, style, iframe, sự kiện on*, link javascript. */
function sachHtml_(html) {
  html = String(html || '');
  if (html.length > 45000) throw new Error('Nội dung quá dài (tối đa khoảng 45.000 ký tự)');
  return html
    .replace(/<\s*(script|style|iframe|object|embed|link|meta)[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|style|iframe|object|embed|link|meta)[^>]*>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');
}
function luuMauThanhLy(token, coSoId, html) {
  return run_(token, 'quanly', function (u) {
    checkCoSo_(u, coSoId);
    return pub_(update_('CoSo', coSoId, { mauThanhLy: sachHtml_(html) }));
  }, true);
}
function luuMauHopDong(token, coSoId, html) {
  return run_(token, 'quanly', function (u) {
    checkCoSo_(u, coSoId);
    return pub_(update_('CoSo', coSoId, { mauHopDong: sachHtml_(html) }));
  }, true);
}

/* ======================= HÓA ĐƠN & THU TIỀN ======================= */
function hoaDonTruoc_(phongId, thang) {
  var best = null;
  all_('HoaDon').forEach(function (h) { if (h.phongId === phongId && h.thang < thang && (!best || h.thang > best.thang)) best = h; });
  return best;
}
function soNguoi_(hd) {
  var n = all_('KhachThue').filter(function (k) { return k.hopDongId === hd.id && k.trangThai === 'dango'; }).length;
  return Math.max(1, n || hd.soNguoi || 1);
}
/** Ghi chỉ số điện nước và lập (hoặc cập nhật) hóa đơn tháng cho nhiều phòng. */
function lapHoaDon(token, coSoId, thang, ds) {
  return run_(token, 'nhanvien', function (u) {
    checkCoSo_(u, coSoId);
    if (!/^\d{4}-\d{2}$/.test(thang)) throw new Error('Tháng không hợp lệ');
    var cs = find_('CoSo', coSoId), res = [], loi = [];
    var theoNguoi = cs.cachTinhNuoc === 'nguoi';
    (ds || []).forEach(function (x) {
      var p = find_('Phong', x.phongId);
      if (!p || p.coSoId !== coSoId) return;
      var hd = activeHD_(p.id);
      if (!hd) { loi.push(p.ten + ': chưa có hợp đồng'); return; }
      if (x.dienMoi === '' || x.dienMoi == null) return;
      var cu = all_('HoaDon').filter(function (h) { return h.phongId === p.id && h.thang === thang; })[0];
      var truoc = hoaDonTruoc_(p.id, thang);
      var has = function (v) { return v !== '' && v != null; };
      var dienCu = has(x.dienCu) ? Number(x.dienCu) : cu ? cu.dienCu : truoc ? truoc.dienMoi : hd.dienDau;
      var nuocCu = has(x.nuocCu) ? Number(x.nuocCu) : cu ? cu.nuocCu : truoc ? truoc.nuocMoi : hd.nuocDau;
      var dienMoi = Number(x.dienMoi), nuocMoi = theoNguoi ? nuocCu : (has(x.nuocMoi) ? Number(x.nuocMoi) : nuocCu);
      if (dienMoi < dienCu) { loi.push(p.ten + ': chỉ số điện mới nhỏ hơn chỉ số cũ'); return; }
      if (nuocMoi < nuocCu) { loi.push(p.ten + ': chỉ số nước mới nhỏ hơn chỉ số cũ'); return; }
      var n = soNguoi_(hd);
      var tienDien = Math.round((dienMoi - dienCu) * cs.giaDien);
      var tienNuoc = Math.round(theoNguoi ? n * cs.giaNuoc : (nuocMoi - nuocCu) * cs.giaNuoc);
      var dv = (cs.dichVu || []).map(function (s) { var sl = s.tinh === 'nguoi' ? n : 1; return { ten: s.ten, gia: s.gia, sl: sl, tien: s.gia * sl }; });
      var phuThu = has(x.phuThu) ? Number(x.phuThu) : cu ? cu.phuThu : 0;
      var giamTru = has(x.giamTru) ? Number(x.giamTru) : cu ? cu.giamTru : 0;
      var tienPhong = cu && !x.capNhatGia ? cu.tienPhong : hd.giaThue;
      var tong = tienPhong + tienDien + tienNuoc + dv.reduce(function (a, b) { return a + b.tien; }, 0) + phuThu - giamTru;
      var data = { coSoId: coSoId, phongId: p.id, hopDongId: hd.id, thang: thang, dienCu: dienCu, dienMoi: dienMoi,
        nuocCu: nuocCu, nuocMoi: nuocMoi, tienPhong: tienPhong, tienDien: tienDien, tienNuoc: tienNuoc, dichVu: dv,
        phuThu: phuThu, giamTru: giamTru, tongTien: Math.max(0, tong), ghiChu: x.ghiChu != null ? x.ghiChu : (cu ? cu.ghiChu : '') };
      if (cu) res.push(pub_(update_('HoaDon', cu.id, data)));
      else {
        data.daThu = 0; data.lichSuThu = []; data.ngayThu = ''; data.nguoiTao = u.hoTen;
        data.hanTT = addDays_(today_(), cs.hanThanhToan || 5);
        res.push(pub_(insert_('HoaDon', data)));
      }
    });
    return { hoaDon: res, loi: loi };
  }, true);
}
function suaHoaDon(token, id, d) {
  return run_(token, 'nhanvien', function (u) {
    var h = find_('HoaDon', id); if (!h) throw new Error('Không tìm thấy hóa đơn');
    checkCoSo_(u, h.coSoId);
    var phuThu = d.phuThu != null ? Number(d.phuThu) || 0 : h.phuThu, giamTru = d.giamTru != null ? Number(d.giamTru) || 0 : h.giamTru;
    var tong = h.tienPhong + h.tienDien + h.tienNuoc + (h.dichVu || []).reduce(function (a, b) { return a + b.tien; }, 0) + phuThu - giamTru;
    return pub_(update_('HoaDon', id, { phuThu: phuThu, giamTru: giamTru, tongTien: Math.max(0, tong),
      ghiChu: d.ghiChu != null ? d.ghiChu : h.ghiChu, hanTT: isDate_(d.hanTT) ? d.hanTT : h.hanTT }));
  }, true);
}
function thuTien(token, id, d) {
  return run_(token, 'nhanvien', function (u) {
    var h = find_('HoaDon', id); if (!h) throw new Error('Không tìm thấy hóa đơn');
    checkCoSo_(u, h.coSoId);
    var tien = Math.round(Number(d.soTien) || 0), con = h.tongTien - h.daThu;
    if (tien <= 0) throw new Error('Số tiền thu phải lớn hơn 0');
    if (tien > con) throw new Error('Số tiền thu vượt quá số còn nợ (' + con + ')');
    var ngay = isDate_(d.ngay) ? d.ngay : today_();
    var ls = (h.lichSuThu || []).concat([{ ngay: ngay, soTien: tien, hinhThuc: d.hinhThuc || 'Tiền mặt', ghiChu: d.ghiChu || '', nguoi: u.hoTen }]);
    return pub_(update_('HoaDon', id, { daThu: h.daThu + tien, ngayThu: ngay, lichSuThu: ls }));
  }, true);
}
function xoaHoaDon(token, id) {
  return run_(token, 'quanly', function (u) {
    var h = find_('HoaDon', id); if (!h) return true;
    checkCoSo_(u, h.coSoId);
    remove_('HoaDon', id);
    return true;
  }, true);
}

/* ======================= THU CHI ======================= */
function luuThuChi(token, d) {
  return run_(token, 'quanly', function (u) {
    var data = pick_(d, ['loai', 'danhMuc', 'soTien', 'ngay', 'ghiChu']);
    if (['thu', 'chi'].indexOf(data.loai) < 0) throw new Error('Loại phải là thu hoặc chi');
    if (!(Number(data.soTien) > 0)) throw new Error('Số tiền phải lớn hơn 0');
    if (!isDate_(data.ngay)) throw new Error('Ngày không hợp lệ');
    if (!String(data.danhMuc || '').trim()) throw new Error('Vui lòng chọn danh mục');
    if (d.id) {
      var o = find_('ThuChi', d.id); if (!o) throw new Error('Không tìm thấy khoản thu chi');
      checkCoSo_(u, o.coSoId);
      return pub_(update_('ThuChi', d.id, data));
    }
    checkCoSo_(u, d.coSoId);
    data.coSoId = d.coSoId; data.nguoiTao = u.hoTen;
    return pub_(insert_('ThuChi', data));
  }, true);
}
function xoaThuChi(token, id) {
  return run_(token, 'quanly', function (u) {
    var o = find_('ThuChi', id); if (!o) return true;
    checkCoSo_(u, o.coSoId);
    remove_('ThuChi', id);
    return true;
  }, true);
}

/* ======================= BÁO CÁO ======================= */
function baoCao_(ids, nam) {
  nam = String(nam);
  var homNay = today_(), thangNay = homNay.slice(0, 7);
  var thang = [];
  for (var i = 1; i <= 12; i++) {
    var ym = nam + '-' + (i < 10 ? '0' : '') + i;
    thang.push({ thang: ym, thuPhong: 0, thuKhac: 0, chi: 0, lai: 0, phongThue: null, tongPhong: 0, tyLe: null });
  }
  var inIds = function (r) { return ids.indexOf(r.coSoId) >= 0; };
  var csTen = {}; all_('CoSo').forEach(function (c) { csTen[c.id] = c.ten; });
  var phongTen = {}; all_('Phong').forEach(function (p) { phongTen[p.id] = p.ten; });
  var rooms = all_('Phong').filter(inIds);
  var theoCoSo = {};
  ids.forEach(function (id) { theoCoSo[id] = { coSoId: id, ten: csTen[id] || '', thu: 0, chi: 0, lai: 0, soPhong: 0, dangThue: 0 }; });
  rooms.forEach(function (p) { if (theoCoSo[p.coSoId]) theoCoSo[p.coSoId].soPhong++; });
  var chiTietThu = [], chiTietTC = [], chiDM = {}, thuDM = {};

  all_('HoaDon').filter(inIds).forEach(function (h) {
    (h.lichSuThu || []).forEach(function (t) {
      if (String(t.ngay).slice(0, 4) !== nam) return;
      var m = +String(t.ngay).slice(5, 7) - 1;
      thang[m].thuPhong += t.soTien;
      theoCoSo[h.coSoId].thu += t.soTien;
      chiTietThu.push({ ngay: t.ngay, coSo: csTen[h.coSoId], phong: phongTen[h.phongId] || '', thang: h.thang,
        soTien: t.soTien, hinhThuc: t.hinhThuc, nguoi: t.nguoi });
    });
  });
  all_('ThuChi').filter(inIds).forEach(function (x) {
    if (x.ngay.slice(0, 4) !== nam) return;
    var m = +x.ngay.slice(5, 7) - 1;
    if (x.loai === 'thu') { thang[m].thuKhac += x.soTien; theoCoSo[x.coSoId].thu += x.soTien; thuDM[x.danhMuc] = (thuDM[x.danhMuc] || 0) + x.soTien; }
    else { thang[m].chi += x.soTien; theoCoSo[x.coSoId].chi += x.soTien; chiDM[x.danhMuc] = (chiDM[x.danhMuc] || 0) + x.soTien; }
    chiTietTC.push({ ngay: x.ngay, coSo: csTen[x.coSoId], loai: x.loai === 'thu' ? 'Thu' : 'Chi', danhMuc: x.danhMuc, soTien: x.soTien, ghiChu: x.ghiChu });
  });
  var hds = all_('HopDong').filter(inIds);
  thang.forEach(function (t) {
    t.lai = t.thuPhong + t.thuKhac - t.chi;
    t.tongPhong = rooms.length;
    if (t.thang > thangNay) return;
    var dau = t.thang + '-01', cuoi = endOfMonth_(t.thang), occ = {};
    hds.forEach(function (h) {
      var het = h.trangThai === 'thanhly' ? h.ngayThanhLy : '9999-12-31';
      if (h.ngayBatDau <= cuoi && het >= dau) occ[h.phongId] = 1;
    });
    t.phongThue = Object.keys(occ).length;
    t.tyLe = rooms.length ? Math.round(t.phongThue * 1000 / rooms.length) / 10 : 0;
  });
  hds.forEach(function (h) { if (h.trangThai === 'hieuluc' && theoCoSo[h.coSoId]) theoCoSo[h.coSoId].dangThue++; });
  Object.keys(theoCoSo).forEach(function (k) { theoCoSo[k].lai = theoCoSo[k].thu - theoCoSo[k].chi; });
  chiTietThu.sort(function (a, b) { return a.ngay < b.ngay ? -1 : 1; });
  chiTietTC.sort(function (a, b) { return a.ngay < b.ngay ? -1 : 1; });
  return { nam: nam, thang: thang, theoCoSo: ids.map(function (id) { return theoCoSo[id]; }),
    chiTheoDanhMuc: chiDM, thuTheoDanhMuc: thuDM, chiTietThu: chiTietThu, chiTietThuChi: chiTietTC };
}
/** Phân tích doanh thu: cơ cấu, so cùng kỳ, tỷ lệ thu, theo phòng, tuổi nợ, hình thức thanh toán. */
function phanTich_(ids, nam, bc) {
  nam = String(nam);
  var truoc = String(+nam - 1), homNay = today_(), thangNay = homNay.slice(0, 7);
  var inIds = function (r) { return ids.indexOf(r.coSoId) >= 0; };
  var csTen = {}; all_('CoSo').forEach(function (c) { csTen[c.id] = c.ten; });
  var P = {}; all_('Phong').forEach(function (p) { P[p.id] = p; });
  var T = [], namTruoc = [];
  for (var i = 1; i <= 12; i++) {
    T.push({ thang: nam + '-' + (i < 10 ? '0' : '') + i, phong: 0, dien: 0, nuoc: 0, dv: 0, khac: 0, tong: 0, hoaDon: 0, daThuHD: 0, thucThu: 0 });
    namTruoc.push(0);
  }
  var hinhThuc = {}, theoPhong = {}, tuoiNo = { chuaDenHan: [0, 0], d30: [0, 0], d60: [0, 0], tren60: [0, 0] }, noTon = 0;
  all_('HoaDon').filter(inIds).forEach(function (h) {
    var dv = (h.dichVu || []).reduce(function (a, b) { return a + (Number(b.tien) || 0); }, 0);
    if (h.thang.slice(0, 4) === nam) {
      var t = T[+h.thang.slice(5, 7) - 1];
      t.phong += h.tienPhong; t.dien += h.tienDien; t.nuoc += h.tienNuoc; t.dv += dv; t.khac += (h.phuThu || 0) - (h.giamTru || 0);
      t.hoaDon += h.tongTien; t.daThuHD += h.daThu;
      var r = theoPhong[h.phongId] = theoPhong[h.phongId] || { phongId: h.phongId, ten: (P[h.phongId] || {}).ten || '?', coSo: csTen[h.coSoId] || '',
        dienTich: (P[h.phongId] || {}).dienTich || 0, phatSinh: 0, daThu: 0, soThang: 0 };
      r.phatSinh += h.tongTien; r.daThu += h.daThu; r.soThang++;
    }
    (h.lichSuThu || []).forEach(function (x) {
      var y = String(x.ngay).slice(0, 4), m = +String(x.ngay).slice(5, 7) - 1;
      if (y === nam) { T[m].thucThu += x.soTien; hinhThuc[x.hinhThuc || 'Khác'] = (hinhThuc[x.hinhThuc || 'Khác'] || 0) + x.soTien; }
      else if (y === truoc) namTruoc[m] += x.soTien;
    });
    var no = h.tongTien - h.daThu;
    if (no > 0) {
      noTon += no;
      var tre = h.hanTT ? Math.round((Date.parse(homNay) - Date.parse(h.hanTT)) / 864e5) : 0;
      var k = tre <= 0 ? 'chuaDenHan' : tre <= 30 ? 'd30' : tre <= 60 ? 'd60' : 'tren60';
      tuoiNo[k][0] += no; tuoiNo[k][1]++;
    }
  });
  all_('ThuChi').filter(inIds).forEach(function (x) {
    if (x.loai !== 'thu') return;
    var y = x.ngay.slice(0, 4), m = +x.ngay.slice(5, 7) - 1;
    if (y === nam) { T[m].khac += x.soTien; T[m].thucThu += x.soTien; }
    else if (y === truoc) namTruoc[m] += x.soTien;
  });
  T.forEach(function (t) { t.tong = t.phong + t.dien + t.nuoc + t.dv + t.khac; t.tyLeThu = t.hoaDon ? Math.round(t.daThuHD * 1000 / t.hoaDon) / 10 : null; });
  var sum = function (k) { return T.reduce(function (a, t) { return a + t[k]; }, 0); };
  // So cùng kỳ: năm hiện tại chỉ so tới tháng này
  var den = nam === thangNay.slice(0, 4) ? +thangNay.slice(5, 7) : 12;
  var ckNay = 0, ckTruoc = 0;
  for (var j = 0; j < den; j++) { ckNay += T[j].thucThu; ckTruoc += namTruoc[j]; }
  var phongThang = (bc.thang || []).reduce(function (a, t) { return a + (t.phongThue || 0); }, 0);
  var dsPhong = Object.keys(theoPhong).map(function (k) { return theoPhong[k]; }).sort(function (a, b) { return b.phatSinh - a.phatSinh; });
  return {
    thang: T, namTruoc: namTruoc, denThang: den,
    coCau: { phong: sum('phong'), dien: sum('dien'), nuoc: sum('nuoc'), dv: sum('dv'), khac: sum('khac') },
    tong: { phatSinh: sum('tong'), hoaDon: sum('hoaDon'), daThuHD: sum('daThuHD'), thucThu: sum('thucThu'), cungKyNay: ckNay, cungKyTruoc: ckTruoc,
      tangTruong: ckTruoc ? Math.round((ckNay - ckTruoc) * 1000 / ckTruoc) / 10 : null,
      tyLeThu: sum('hoaDon') ? Math.round(sum('daThuHD') * 1000 / sum('hoaDon')) / 10 : null,
      tbPhongThang: phongThang ? Math.round(sum('hoaDon') / phongThang) : 0, phongThang: phongThang, noTon: noTon },
    theoPhong: dsPhong, tuoiNo: tuoiNo, hinhThuc: hinhThuc
  };
}
function baoCao(token, coSoId, nam) {
  return run_(token, 'quanly', function (u) {
    var ids = coSoId === 'ALL' ? coSoIdsOf_(u) : (checkCoSo_(u, coSoId), [coSoId]);
    var r = baoCao_(ids, nam);
    delete r.chiTietThu; delete r.chiTietThuChi;
    r.phanTich = phanTich_(ids, nam, r);
    return r;
  });
}
/** Xuất báo cáo lãi lỗ ra file Excel (.xlsx) — trả về base64 để trình duyệt tải xuống. */
function xuatExcel(token, coSoId, nam) {
  return run_(token, 'quanly', function (u) {
    var ids = coSoId === 'ALL' ? coSoIdsOf_(u) : (checkCoSo_(u, coSoId), [coSoId]);
    var r = baoCao_(ids, nam);
    var tenCs = coSoId === 'ALL' ? 'Tat ca co so' : (find_('CoSo', coSoId) || {}).ten;
    var tmp = SpreadsheetApp.create('Bao cao ' + tenCs + ' ' + nam);
    var money = function (sh, r0, c0, nr, nc) { if (nr > 0) sh.getRange(r0, c0, nr, nc).setNumberFormat('#,##0'); };
    var head = function (sh, row) { sh.getRange(1, 1, 1, row.length).setValues([row]).setFontWeight('bold').setBackground('#dcebe4'); sh.setFrozenRows(1); };

    var s1 = tmp.getSheets()[0]; s1.setName('Tong hop ' + nam);
    head(s1, ['Tháng', 'Thu tiền phòng', 'Thu khác', 'Tổng thu', 'Chi', 'Lãi / Lỗ', 'Phòng đang thuê', 'Tổng phòng', 'Tỷ lệ lấp đầy (%)']);
    var rows = r.thang.map(function (t) {
      return [t.thang.slice(5) + '/' + nam, t.thuPhong, t.thuKhac, t.thuPhong + t.thuKhac, t.chi, t.lai,
        t.phongThue == null ? '' : t.phongThue, t.tongPhong, t.tyLe == null ? '' : t.tyLe];
    });
    var sum = function (k) { return r.thang.reduce(function (a, t) { return a + t[k]; }, 0); };
    rows.push(['Cả năm', sum('thuPhong'), sum('thuKhac'), sum('thuPhong') + sum('thuKhac'), sum('chi'), sum('lai'), '', '', '']);
    s1.getRange(2, 1, rows.length, 9).setValues(rows);
    money(s1, 2, 2, rows.length, 5);
    s1.getRange(rows.length + 1, 1, 1, 9).setFontWeight('bold');
    if (r.theoCoSo.length > 1) {
      var r0 = rows.length + 4;
      s1.getRange(r0, 1, 1, 6).setValues([['Cơ sở', 'Tổng thu', 'Tổng chi', 'Lãi / Lỗ', 'Số phòng', 'Đang thuê']]).setFontWeight('bold');
      var cs = r.theoCoSo.map(function (c) { return [c.ten, c.thu, c.chi, c.lai, c.soPhong, c.dangThue]; });
      s1.getRange(r0 + 1, 1, cs.length, 6).setValues(cs);
      money(s1, r0 + 1, 2, cs.length, 3);
    }
    var s2 = tmp.insertSheet('Thu tien phong');
    head(s2, ['Ngày thu', 'Cơ sở', 'Phòng', 'Hóa đơn tháng', 'Số tiền', 'Hình thức', 'Người thu']);
    var a2 = r.chiTietThu.map(function (x) { return [x.ngay, x.coSo, x.phong, x.thang, x.soTien, x.hinhThuc, x.nguoi]; });
    if (a2.length) { s2.getRange(2, 1, a2.length, 7).setNumberFormat('@').setValues(a2); money(s2, 2, 5, a2.length, 1); }
    var s3 = tmp.insertSheet('Thu chi');
    head(s3, ['Ngày', 'Cơ sở', 'Loại', 'Danh mục', 'Số tiền', 'Ghi chú']);
    var a3 = r.chiTietThuChi.map(function (x) { return [x.ngay, x.coSo, x.loai, x.danhMuc, x.soTien, x.ghiChu]; });
    if (a3.length) { s3.getRange(2, 1, a3.length, 6).setNumberFormat('@').setValues(a3); money(s3, 2, 5, a3.length, 1); }
    var pt = phanTich_(ids, nam, r);
    var s4 = tmp.insertSheet('Phan tich doanh thu');
    head(s4, ['Tháng', 'Tiền phòng', 'Điện', 'Nước', 'Dịch vụ', 'Khác', 'Tổng phát sinh', 'Hóa đơn đã thu', 'Tỷ lệ thu (%)', 'Thực thu', 'Thực thu năm ' + (+nam - 1)]);
    var a4 = pt.thang.map(function (t, i) { return [t.thang.slice(5) + '/' + nam, t.phong, t.dien, t.nuoc, t.dv, t.khac, t.tong, t.daThuHD, t.tyLeThu == null ? '' : t.tyLeThu, t.thucThu, pt.namTruoc[i]]; });
    var cc = pt.coCau;
    a4.push(['Cả năm', cc.phong, cc.dien, cc.nuoc, cc.dv, cc.khac, pt.tong.phatSinh, pt.tong.daThuHD, pt.tong.tyLeThu == null ? '' : pt.tong.tyLeThu, pt.tong.thucThu,
      pt.namTruoc.reduce(function (a, b) { return a + b; }, 0)]);
    s4.getRange(2, 1, a4.length, 11).setValues(a4); money(s4, 2, 2, a4.length, 7); money(s4, 2, 10, a4.length, 2);
    s4.getRange(a4.length + 1, 1, 1, 11).setFontWeight('bold');
    var s5 = tmp.insertSheet('Doanh thu theo phong');
    head(s5, ['Phòng', 'Cơ sở', 'Số tháng có hóa đơn', 'Phát sinh', 'Đã thu', 'Còn nợ', 'Bình quân / tháng']);
    var a5 = pt.theoPhong.map(function (x) { return [x.ten, x.coSo, x.soThang, x.phatSinh, x.daThu, x.phatSinh - x.daThu, x.soThang ? Math.round(x.phatSinh / x.soThang) : 0]; });
    if (a5.length) { s5.getRange(2, 1, a5.length, 7).setValues(a5); money(s5, 2, 4, a5.length, 4); }
    [s1, s2, s3, s4, s5].forEach(function (s) { try { s.autoResizeColumns(1, 11); } catch (e) {} });
    SpreadsheetApp.flush();
    var blob = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + tmp.getId() + '/export?format=xlsx',
      { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }).getBlob();
    try { DriveApp.getFileById(tmp.getId()).setTrashed(true); } catch (e) {}
    var safe = String(tenCs).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\w]+/g, '_');
    return { ten: 'BaoCao_' + safe + '_' + nam + '.xlsx',
      mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', base64: Utilities.base64Encode(blob.getBytes()) };
  });
}

/* ======================= NGƯỜI DÙNG (ADMIN) ======================= */
function dsNguoiDung(token) {
  return run_(token, 'admin', function () { return all_('NguoiDung').map(pubUser_); });
}
function luuNguoiDung(token, d) {
  return run_(token, 'admin', function (u) {
    var ten = String(d.tenDangNhap || '').trim().toLowerCase();
    if (!/^[a-z0-9_.]{3,30}$/.test(ten)) throw new Error('Tên đăng nhập 3–30 ký tự, chỉ gồm chữ không dấu, số, dấu chấm, gạch dưới');
    if (all_('NguoiDung').some(function (x) { return x.tenDangNhap === ten && x.id !== d.id; })) throw new Error('Tên đăng nhập đã tồn tại');
    if (!LEVEL[d.vaiTro]) throw new Error('Vai trò không hợp lệ');
    var data = { tenDangNhap: ten, hoTen: String(d.hoTen || ten).trim(), vaiTro: d.vaiTro,
      coSoIds: d.vaiTro === 'admin' ? '*' : (d.coSoIds || []).join(','), hoatDong: d.hoatDong !== false };
    if (d.matKhau) {
      if (String(d.matKhau).length < 6) throw new Error('Mật khẩu tối thiểu 6 ký tự');
      data.salt = newId_(); data.matKhau = hash_(d.matKhau, data.salt);
    }
    if (d.id) {
      if (d.id === u.id && (data.vaiTro !== 'admin' || !data.hoatDong)) throw new Error('Không thể tự hạ quyền hoặc khóa chính mình');
      return pubUser_(update_('NguoiDung', d.id, data));
    }
    if (!d.matKhau) throw new Error('Vui lòng đặt mật khẩu cho tài khoản mới');
    return pubUser_(insert_('NguoiDung', data));
  }, true);
}
function xoaNguoiDung(token, id) {
  return run_(token, 'admin', function (u) {
    if (id === u.id) throw new Error('Không thể xóa chính mình');
    remove_('NguoiDung', id);
    return true;
  }, true);
}

/* ======================= PHIÊN BẢN & TỰ ĐỘNG CẬP NHẬT TỪ GITHUB =======================
 * Mỗi lần đẩy code lên GitHub, GitHub Actions đóng gói mã Apps Script thành tệp gas-bundle.json
 * (đăng trên GitHub Pages). Dự án này tự kiểm tra tệp đó mỗi 5 phút, chép mã mới vào chính nó,
 * tạo phiên bản và chuyển bản triển khai web sang phiên bản mới — link /exec giữ nguyên.
 * Cần bật một lần: https://script.google.com/home/usersettings → “Google Apps Script API” = Bật,
 * rồi chạy hàm batTuDongCapNhat (hoặc menu 🏠 Nhà trọ → Bật tự động cập nhật từ GitHub).
 */
var UPD_URL_MAC_DINH = 'https://nhatgiang2004.github.io/phongtro/gas-bundle.json';
var UPD_PHUT = 5;

/** Nhãn phiên bản: số do GitHub Actions ghi, hoặc mục đầu của nhật ký phiên bản. */
function nhanPhienBan_() { return APP_VERSION !== 'dev' ? APP_VERSION : (PHIEN_BAN[0] ? PHIEN_BAN[0].v : 'dev'); }
/** Dấu vân tay bản đang chạy: số phát hành (GitHub) hoặc mã băm giao diện — đổi khi triển khai bản mới, kể cả dán code tay. */
var _dauVanTay = null;
function dauVanTay_() {
  if (APP_BUILD) return String(APP_BUILD);
  if (_dauVanTay) return _dauVanTay;
  try {
    var src = include('App') + include('Styles') + include('Index') + JSON.stringify(PHIEN_BAN);
    _dauVanTay = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, src, Utilities.Charset.UTF_8)
      .map(function (b) { return ((b + 256) % 256).toString(16); }).map(function (h) { return h.length < 2 ? '0' + h : h; }).join('').slice(0, 12);
  } catch (e) { _dauVanTay = nhanPhienBan_(); }
  return _dauVanTay;
}
function verJs_() {
  var u = ''; try { u = ScriptApp.getService().getUrl() || ''; } catch (e) {}
  return JSON.stringify({ v: nhanPhienBan_(), b: dauVanTay_(), u: u }).replace(/\//g, '\\/').replace(/</g, '\\u003c');
}
/** Công khai: trình duyệt hỏi định kỳ để biết đã có bản triển khai mới chưa. */
function phienBan() {
  var p = PropertiesService.getScriptProperties(), muc = (PHIEN_BAN[0] && PHIEN_BAN[0].muc) || [];
  var gh = p.getProperty('UPD_NOTES_' + APP_BUILD);
  if (gh) { try { var g = JSON.parse(gh); if (g.notes && g.notes.length) muc = g.notes; } catch (e) {} }
  return { v: nhanPhienBan_(), b: dauVanTay_(), muc: muc.slice(0, 8), ds: PHIEN_BAN.slice(0, 12) };
}
function updUrl_() { return PropertiesService.getScriptProperties().getProperty('UPD_URL') || UPD_URL_MAC_DINH; }

/** Tải gói mã mới nhất từ GitHub Pages (có bộ nhớ đệm 3 phút). */
function layGoiMoi_(boQuaCache) {
  var c = CacheService.getScriptCache();
  if (!boQuaCache) { var hit = c.get('upd_meta'); if (hit) return JSON.parse(hit); }
  var url = updUrl_(), res = UrlFetchApp.fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now(), { muteHttpExceptions: true, followRedirects: true });
  if (res.getResponseCode() !== 200) throw new Error('Không tải được gói cập nhật (HTTP ' + res.getResponseCode() + '): ' + url);
  var g = JSON.parse(res.getContentText());
  if (!g || g.app !== 'quan-ly-nha-tro' || !Array.isArray(g.files) || !g.build) throw new Error('Gói cập nhật không đúng định dạng');
  var ten = g.files.map(function (f) { return f.name; });
  ['Code', 'Index', 'App', 'appsscript'].forEach(function (n) { if (ten.indexOf(n) < 0) throw new Error('Gói cập nhật thiếu tệp ' + n); });
  g.files.forEach(function (f) { if (['SERVER_JS', 'HTML', 'JSON'].indexOf(f.type) < 0 || typeof f.source !== 'string') throw new Error('Tệp không hợp lệ: ' + f.name); });
  var meta = { version: g.version, build: g.build, commit: g.commit || '', time: g.time || '', notes: (g.notes || []).slice(0, 12) };
  try { c.put('upd_meta', JSON.stringify(meta), 180); } catch (e) {}
  g.meta = meta;
  return g;
}

function goiApi_(method, path, body) {
  var res = UrlFetchApp.fetch('https:' + '//script.googleapis.com/v1/projects/' + ScriptApp.getScriptId() + path, {
    method: method, contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    payload: body ? JSON.stringify(body) : undefined
  });
  var code = res.getResponseCode(), txt = res.getContentText();
  if (code >= 300) {
    var msg = txt; try { msg = JSON.parse(txt).error.message; } catch (e) {}
    if (/has not been used|is disabled|not enabled|usersettings/i.test(msg))
      throw new Error('Chưa bật Google Apps Script API. Mở https://script.google.com/home/usersettings → bật “Google Apps Script API”, đợi 2 phút rồi thử lại.');
    if (code === 403 && /insufficient|scope/i.test(msg))
      throw new Error('Chưa cấp quyền cập nhật. Mở Apps Script, chạy hàm batTuDongCapNhat và bấm Cho phép.');
    throw new Error('Apps Script API lỗi ' + code + ': ' + msg);
  }
  return txt ? JSON.parse(txt) : {};
}

/** Chép mã của gói vào dự án, tạo phiên bản mới và chuyển mọi bản triển khai web sang phiên bản đó. */
function apDungGoi_(g) {
  goiApi_('put', '/content', { files: g.files.map(function (f) { return { name: f.name, type: f.type, source: f.source }; }) });
  var ver = goiApi_('post', '/versions', { description: ('GitHub ' + g.version + ' ' + (g.commit || '')).slice(0, 90) });
  var ds = goiApi_('get', '/deployments').deployments || [], n = 0;
  ds.forEach(function (d) {
    var cfg = d.deploymentConfig || {};
    if (!cfg.versionNumber) return; // bản HEAD (Kiểm tra triển khai) tự chạy mã mới nhất
    var web = (d.entryPoints || []).some(function (e) { return e.entryPointType === 'WEB_APP'; });
    if (!web) return;
    goiApi_('put', '/deployments/' + d.deploymentId, { deploymentConfig: {
      scriptId: ScriptApp.getScriptId(), versionNumber: ver.versionNumber, manifestFileName: 'appsscript',
      description: ('v' + ver.versionNumber + ' · GitHub ' + g.version).slice(0, 90) } });
    n++;
  });
  var p = PropertiesService.getScriptProperties();
  p.setProperty('UPD_DONE', String(g.build));
  p.setProperty('UPD_NOTES_' + g.build, JSON.stringify({ version: g.version, notes: g.meta.notes, time: g.time }).slice(0, 8000));
  p.setProperty('UPD_LOG', JSON.stringify({ t: new Date().toISOString(), ok: true, msg: 'Đã cập nhật lên ' + g.version + ' (phiên bản ' + ver.versionNumber + ', ' + n + ' bản triển khai web)' }));
  CacheService.getScriptCache().remove('upd_meta');
  return { version: g.version, versionNumber: ver.versionNumber, trienKhai: n };
}
function daCoBanMoi_(g) {
  var p = PropertiesService.getScriptProperties();
  var done = Number(p.getProperty('UPD_DONE') || 0);
  return g.build > Math.max(done, APP_BUILD);
}
function ghiLoiCapNhat_(e) {
  PropertiesService.getScriptProperties().setProperty('UPD_LOG', JSON.stringify({ t: new Date().toISOString(), ok: false, msg: String(e && e.message || e).slice(0, 500) }));
}

/** Chạy theo lịch (mỗi 5 phút) khi đã bật tự động cập nhật. */
function tuDongCapNhat() {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('UPD_AUTO') !== '1') return;
  var lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) return;
  try {
    var g = layGoiMoi_(true);
    if (daCoBanMoi_(g)) apDungGoi_(g);
  } catch (e) { ghiLoiCapNhat_(e); console.error(e); }
  finally { lock.releaseLock(); }
}
function datLichCapNhat_(bat) {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'tuDongCapNhat') ScriptApp.deleteTrigger(t); });
  if (bat) ScriptApp.newTrigger('tuDongCapNhat').timeBased().everyMinutes(UPD_PHUT).create();
  PropertiesService.getScriptProperties().setProperty('UPD_AUTO', bat ? '1' : '0');
}
function baoUi_(msg) { console.log(msg); try { SpreadsheetApp.getUi().alert(msg); } catch (e) {} }

/** Chạy một lần trong trình chỉnh sửa Apps Script (hoặc menu 🏠 Nhà trọ) để bật tự động cập nhật. */
function batTuDongCapNhat() {
  try {
    goiApi_('get', '/deployments'); // kiểm tra API đã bật & đã cấp quyền
    datLichCapNhat_(true);
    var g = layGoiMoi_(true), kq = daCoBanMoi_(g) ? apDungGoi_(g) : null;
    baoUi_('Đã bật tự động cập nhật mỗi ' + UPD_PHUT + ' phút từ ' + updUrl_() + '.\n' +
      (kq ? 'Đã cập nhật ngay lên bản ' + kq.version + '.' : 'Đang dùng bản mới nhất (' + g.version + ').'));
  } catch (e) { ghiLoiCapNhat_(e); baoUi_('Chưa bật được: ' + e.message); }
}
function tatTuDongCapNhat() { datLichCapNhat_(false); baoUi_('Đã tắt tự động cập nhật.'); }
function capNhatNgay() {
  try {
    var g = layGoiMoi_(true);
    if (!daCoBanMoi_(g)) return baoUi_('Đang dùng bản mới nhất (' + g.version + ').');
    var kq = apDungGoi_(g);
    baoUi_('Đã cập nhật lên bản ' + kq.version + ' (phiên bản ' + kq.versionNumber + ').');
  } catch (e) { ghiLoiCapNhat_(e); baoUi_('Cập nhật lỗi: ' + e.message); }
}

/** Dành cho màn hình Cài đặt (Quản trị). */
function thongTinCapNhat(token, kiemTra) {
  return run_(token, 'admin', function () {
    var p = PropertiesService.getScriptProperties(), out = {
      ver: APP_VERSION, build: APP_BUILD, url: updUrl_(), tuDong: p.getProperty('UPD_AUTO') === '1',
      log: null, moi: null, loiKiem: '' };
    try { out.log = JSON.parse(p.getProperty('UPD_LOG') || 'null'); } catch (e) {}
    if (kiemTra) {
      try { var g = layGoiMoi_(kiemTra === 'manh'); out.github = g.meta; if (daCoBanMoi_(g)) out.moi = g.meta; }
      catch (e) { out.loiKiem = e.message; }
    }
    return out;
  });
}
function caiDatCapNhat(token, d) {
  return run_(token, 'admin', function () {
    var p = PropertiesService.getScriptProperties();
    if (d.url != null) {
      var u = String(d.url).trim();
      if (u && !/^https:\/\/[^\s]+\.json(\?.*)?$/i.test(u)) throw new Error('Link gói cập nhật phải là https://… .json');
      if (u && u !== UPD_URL_MAC_DINH) p.setProperty('UPD_URL', u); else p.deleteProperty('UPD_URL');
    }
    if (d.tuDong != null) {
      if (d.tuDong) goiApi_('get', '/deployments');
      datLichCapNhat_(!!d.tuDong);
    }
    return true;
  }, true);
}
function capNhatTuGitHub(token) {
  return run_(token, 'admin', function () {
    try {
      var g = layGoiMoi_(true);
      if (!daCoBanMoi_(g)) return { daMoiNhat: true, version: g.version };
      return apDungGoi_(g);
    } catch (e) { ghiLoiCapNhat_(e); throw e; }
  }, true);
}
