/**
 * DỮ LIỆU MẪU & KIỂM TRA HỆ THỐNG
 * ---------------------------------
 * • taoDuLieuMau()   – thêm 2 cơ sở mẫu (tên bắt đầu bằng "[Mẫu]") với đủ dữ liệu cho mọi bảng:
 *                      phòng, khách, hợp đồng, hóa đơn 12 tháng, thu chi, người dùng.
 * • xoaDuLieuMau()   – xóa sạch mọi thứ thuộc các cơ sở "[Mẫu]" và tài khoản *.mau. Dữ liệu thật không bị đụng tới.
 * • kiemTraHeThong() – kiểm tra cấu hình, ghi kết quả ra Nhật ký thực thi.
 * Chạy từ trình chỉnh sửa Apps Script hoặc menu 🏠 Nhà trọ trong Google Sheets.
 */
var MAU = '[Mẫu] ';

function bao_(msg) {
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) {}
  return msg;
}

function taoDuLieuMau() {
  reset_();
  ensureSchema_();
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    if (all_('CoSo').some(function (c) { return c.ten.indexOf(MAU) === 0; }))
      return bao_('Đã có dữ liệu mẫu. Hãy chạy "Xóa dữ liệu mẫu" trước nếu muốn tạo lại.');

    var T = today_(), thisM = T.slice(0, 7), NAY = now_();
    var seed = 11;
    var rnd = function (a, b) { seed = (seed * 9301 + 49297) % 233280; return a + Math.floor(seed / 233280 * (b - a + 1)); };
    var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var minD = function (a, b) { return a < b ? a : b; };
    var NGUOI = 'Dữ liệu mẫu';

    /* ---------- Cơ sở ---------- */
    var cs1 = { id: newId_(), ten: MAU + 'Nhà trọ Hoa Sen', diaChi: '25 Lê Lai, P. Đông Sơn, TP. Thanh Hóa', chuNha: 'Trần Minh Tuấn',
      sdtChu: '0912 345 678', cccdChu: '038085001234', giaDien: 3500, giaNuoc: 18000, cachTinhNuoc: 'khoi', hanThanhToan: 5,
      dichVu: [{ ten: 'Internet', gia: 100000, tinh: 'phong' }, { ten: 'Rác & vệ sinh', gia: 20000, tinh: 'nguoi' }],
      nganHang: 'Vietcombank – STK 0123456789 – TRAN MINH TUAN', taiKhoan: [{ bin: '970436', tenNH: 'Vietcombank', soTK: '0123456789', chuTK: 'TRAN MINH TUAN', chiNhanh: 'Thanh Hóa', macDinh: true }, { bin: '970422', tenNH: 'MB Bank', soTK: '0912345678', chuTK: 'TRAN MINH TUAN', chiNhanh: '', macDinh: false }], dieuKhoan: '', ghiChu: 'Dữ liệu mẫu – xóa bằng menu 🏠 Nhà trọ → Xóa dữ liệu mẫu' };
    var cs2 = { id: newId_(), ten: MAU + 'Trọ SV Ánh Dương', diaChi: '112 Quang Trung, P. Ba Đình, TP. Thanh Hóa', chuNha: 'Trần Minh Tuấn',
      sdtChu: '0912 345 678', cccdChu: '038085001234', giaDien: 3800, giaNuoc: 70000, cachTinhNuoc: 'nguoi', hanThanhToan: 5,
      dichVu: [{ ten: 'Wifi', gia: 50000, tinh: 'nguoi' }], nganHang: 'Techcombank – STK 19034567890123 – TRAN MINH TUAN', taiKhoan: [{ bin: '970407', tenNH: 'Techcombank', soTK: '19034567890123', chuTK: 'TRAN MINH TUAN', chiNhanh: '', macDinh: true }], dieuKhoan: '',
      ghiChu: 'Dữ liệu mẫu – xóa bằng menu 🏠 Nhà trọ → Xóa dữ liệu mẫu' };
    var CS = [cs1, cs2];

    /* ---------- Phòng ---------- */
    var phong = [];
    function mkRooms(cs, tangDen, soPhong, tienTo, gia, dt, sn) {
      var out = [];
      for (var t = 1; t <= tangDen; t++) for (var i = 1; i <= soPhong; i++) {
        var goc = i === soPhong;
        var p = { id: newId_(), coSoId: cs.id, ten: tienTo + t + pad2(i), tang: t, giaThue: goc ? gia + 700000 : gia,
          tienCoc: goc ? gia + 700000 : gia, dienTich: goc ? dt + 8 : dt, soNguoiToiDa: sn, ghiChu: goc ? 'Phòng góc, có ban công' : '' };
        out.push(p); phong.push(p);
      }
      return out;
    }
    var R1 = mkRooms(cs1, 3, 5, '', 2800000, 22, 3);
    var R2 = mkRooms(cs2, 2, 4, 'A', 1800000, 16, 2);

    /* ---------- Khách, hợp đồng ---------- */
    var TEN = ['Nguyễn Văn Hùng', 'Lê Thị Mai', 'Phạm Quốc Bảo', 'Hoàng Thu Trang', 'Vũ Đức Anh', 'Đỗ Thị Hằng', 'Bùi Minh Khoa',
      'Ngô Thanh Tâm', 'Đặng Hữu Phước', 'Trịnh Ngọc Lan', 'Lê Văn Toàn', 'Mai Phương Thảo', 'Phan Gia Huy', 'Cao Thị Hồng',
      'Lý Hoàng Nam', 'Tạ Thu Hà', 'Dương Văn Lực', 'Hồ Bảo Ngọc', 'Kiều Anh Tú', 'Lương Thị Yến', 'Nguyễn Thị Hoa', 'Trần Đức Minh',
      'Phạm Thị Nga', 'Vương Đình Khang', 'Đinh Quang Vinh', 'Châu Mỹ Linh', 'Tô Hoài Phong', 'Lâm Gia Bảo', 'Quách Thị Thu', 'Hà Văn Sơn'];
    var QUE = ['Hoằng Hóa, Thanh Hóa', 'Quảng Xương, Thanh Hóa', 'Nga Sơn, Thanh Hóa', 'Nông Cống, Thanh Hóa', 'Yên Định, Thanh Hóa',
      'Kim Sơn, Ninh Bình', 'Diễn Châu, Nghệ An'];
    var NGHE = ['Công nhân', 'Nhân viên văn phòng', 'Sinh viên', 'Kinh doanh tự do', 'Giáo viên', 'Thợ điện'];
    var khach = [], hopDong = [], hoaDon = [], ki = 0, soHD = {};

    function mkKhach(cs) {
      var ten = TEN[ki % TEN.length], nu = /Thị|Thu|Mai|Lan|Hằng|Hoa|Nga|Yến|Linh|Ngọc|Thảo|Trang|Hà/.test(ten); ki++;
      var k = { id: newId_(), coSoId: cs.id, phongId: '', hopDongId: '', hoTen: ten,
        ngaySinh: (1988 + rnd(0, 14)) + '-' + pad2(rnd(1, 12)) + '-' + pad2(rnd(1, 28)), gioiTinh: nu ? 'Nữ' : 'Nam',
        cccd: '0380' + rnd(90, 99) + '00' + rnd(1000, 9999), ngayCap: '2021-' + pad2(rnd(1, 12)) + '-' + pad2(rnd(1, 28)),
        noiCap: 'Cục CS QLHC về TTXH', queQuan: QUE[rnd(0, QUE.length - 1)], sdt: '09' + rnd(10, 99) + ' ' + rnd(100, 999) + ' ' + rnd(100, 999),
        ngheNghiep: NGHE[rnd(0, NGHE.length - 1)], bienSoXe: rnd(0, 2) ? '36B' + rnd(1, 9) + '-' + rnd(100, 999) + '.' + rnd(10, 99) : '',
        anhTruoc: '', anhSau: '', thuMucId: '', tamTru: false, ngayTamTru: '', trangThai: 'cho', ghiChu: '' };
      khach.push(k);
      return k;
    }
    function maHD(ngay) {
      var y = ngay.slice(0, 4); soHD[y] = (soHD[y] || 0) + 1;
      return 'HĐ' + y + '-' + ('000' + soHD[y]).slice(-3);
    }
    // [chỉ số phòng, bắt đầu cách đây (tháng), thời hạn (tháng), số người, ghi chú đặc biệt]
    var PLAN1 = [[0, 14, 24, 2], [1, 9, 12, 1], [2, 5, 6, 2, 'sap'], [3, 11, 12, 1], [4, 8, 12, 3], [5, 6, 6, 2, 'het'],
      [6, 3, 6, 1, 'sap2'], [7, 12, 24, 2], [9, 4, 12, 2], [10, 7, 12, 1], [12, 2, 12, 2], [13, 10, 12, 1]];
    var PLAN2 = [[0, 9, 12, 2], [1, 5, 12, 2], [2, 8, 12, 1], [4, 3, 6, 2], [5, 6, 12, 2]];
    var thue = [];

    function mkHD(cs, rooms, plan) {
      plan.forEach(function (x, idx) {
        var p = rooms[x[0]], bd = addMonths_(T, -x[1]).slice(0, 8) + '05', kt = addMonths_(bd, x[2]);
        if (x[4] === 'sap') kt = addDays_(T, 12);
        if (x[4] === 'sap2') kt = addDays_(T, 25);
        if (x[4] === 'het') kt = addDays_(T, -4);
        var ks = [];
        for (var j = 0; j < x[3]; j++) ks.push(mkKhach(cs));
        var hd = { id: newId_(), maHD: maHD(bd), coSoId: cs.id, phongId: p.id, daiDienId: ks[0].id,
          khachIds: ks.map(function (k) { return k.id; }).join(','), ngayBatDau: bd, ngayKetThuc: kt,
          giaThue: p.giaThue - (idx === 7 ? 200000 : 0), tienCoc: p.tienCoc, soNguoi: ks.length,
          dienDau: rnd(800, 4000), nuocDau: rnd(100, 500), ngayThanhToan: 5,
          ghiChu: idx === 7 ? 'Khách thuê lâu năm, giảm 200.000đ/tháng' : '', trangThai: 'hieuluc', ngayThanhLy: '', lichSu: [] };
        if (x[4] === 'sap2') hd.lichSu = [{ ngay: addMonths_(T, -1), tu: addMonths_(kt, -3), den: kt, giaCu: hd.giaThue, giaMoi: hd.giaThue, nguoi: NGUOI }];
        hopDong.push(hd);
        ks.forEach(function (k, i) {
          k.phongId = p.id; k.hopDongId = hd.id; k.trangThai = 'dango';
          if ((ki + i) % 4 !== 1) { k.tamTru = true; k.ngayTamTru = minD(addDays_(bd, 7), T); }
        });
        thue.push({ cs: cs, p: p, hd: hd, idx: idx, d: hd.dienDau, n: hd.nuocDau, nguoi: ks.length });
      });
    }
    mkHD(cs1, R1, PLAN1);
    mkHD(cs2, R2, PLAN2);

    /* ---------- Hóa đơn 12 tháng ---------- */
    function mkHoaDon(x, ym, opt) {
      var cs = x.cs, theoNguoi = cs.cachTinhNuoc === 'nguoi';
      var dienCu = x.d, nuocCu = x.n;
      x.d += rnd(70, 170); if (!theoNguoi) x.n += rnd(3, 9);
      var tienDien = (x.d - dienCu) * cs.giaDien;
      var tienNuoc = theoNguoi ? x.nguoi * cs.giaNuoc : (x.n - nuocCu) * cs.giaNuoc;
      var dv = cs.dichVu.map(function (s) { var sl = s.tinh === 'nguoi' ? x.nguoi : 1; return { ten: s.ten, gia: s.gia, sl: sl, tien: s.gia * sl }; });
      var tong = x.hd.giaThue + tienDien + tienNuoc + dv.reduce(function (a, b) { return a + b.tien; }, 0);
      var hanTT = minD(addDays_(endOfMonth_(ym), cs.hanThanhToan), addDays_(T, cs.hanThanhToan));
      var h = { id: newId_(), coSoId: cs.id, phongId: x.p.id, hopDongId: x.hd.id, thang: ym, dienCu: dienCu, dienMoi: x.d,
        nuocCu: nuocCu, nuocMoi: x.n, tienPhong: x.hd.giaThue, tienDien: tienDien, tienNuoc: tienNuoc, dichVu: dv, phuThu: 0,
        giamTru: 0, tongTien: tong, daThu: 0, hanTT: hanTT, ngayThu: '', lichSuThu: [], ghiChu: '', nguoiTao: NGUOI };
      if (opt.hanTT) h.hanTT = opt.hanTT;
      if (opt.thu) {
        var tien = opt.thu === 'nua' ? Math.round(tong / 2 / 1000) * 1000 : tong;
        var ngay = minD(addMonths_(ym + '-01', 1).slice(0, 8) + '0' + rnd(1, 6), T);
        if (opt.ngayThu) ngay = opt.ngayThu;
        h.daThu = tien; h.ngayThu = ngay;
        h.lichSuThu = [{ ngay: ngay, soTien: tien, hinhThuc: rnd(0, 1) ? 'Tiền mặt' : 'Chuyển khoản', ghiChu: '', nguoi: NGUOI }];
      }
      hoaDon.push(h);
      return h;
    }
    thue.forEach(function (x) {
      for (var back = 12; back >= 0; back--) {
        var ym = addMonths_(thisM + '-01', -back).slice(0, 7);
        if (ym < x.hd.ngayBatDau.slice(0, 7)) continue;
        if (back === 0) {
          if (x.idx % 3 === 1) continue;                       // chưa lập hóa đơn tháng này → chấm đỏ
          mkHoaDon(x, ym, x.idx % 3 === 0 ? { thu: 'du', ngayThu: T } : {});
        } else if (back === 1 && x.cs === cs1 && x.idx === 4) mkHoaDon(x, ym, { hanTT: addDays_(T, -6) });              // nợ quá hạn
        else if (back === 1 && x.cs === cs1 && x.idx === 8) mkHoaDon(x, ym, { thu: 'nua', hanTT: addDays_(T, -3) });   // thu một phần
        else mkHoaDon(x, ym, { thu: 'du' });
      }
    });

    /* ---------- Hợp đồng đã thanh lý + khách chờ phòng ---------- */
    var kCu = mkKhach(cs1), pCu = R1[8], bdCu = addMonths_(T, -11).slice(0, 8) + '01', tlCu = addMonths_(T, -2).slice(0, 8) + '28';
    var hdCu = { id: newId_(), maHD: maHD(bdCu), coSoId: cs1.id, phongId: pCu.id, daiDienId: kCu.id, khachIds: kCu.id, ngayBatDau: bdCu,
      ngayKetThuc: addMonths_(bdCu, 12), giaThue: pCu.giaThue, tienCoc: pCu.tienCoc, soNguoi: 1, dienDau: 500, nuocDau: 50, ngayThanhToan: 5,
      ghiChu: '', trangThai: 'thanhly', ngayThanhLy: tlCu, lichSu: [] };
    hopDong.push(hdCu);
    kCu.hopDongId = hdCu.id; kCu.trangThai = 'daroi'; kCu.tamTru = true; kCu.ngayTamTru = addDays_(bdCu, 5);
    var xCu = { cs: cs1, p: pCu, hd: hdCu, idx: 99, d: 500, n: 50, nguoi: 1 };
    for (var b = 11; b >= 3; b--) mkHoaDon(xCu, addMonths_(thisM + '-01', -b).slice(0, 7), { thu: 'du' });
    // Hồ sơ thanh lý: một hồ sơ đã hoàn cọc, một hồ sơ còn chờ hoàn cọc
    var thanhLy = [];
    thanhLy.push({ id: newId_(), coSoId: cs1.id, hopDongId: hdCu.id, phongId: pCu.id, maHD: hdCu.maHD, daiDienId: kCu.id, khachIds: kCu.id, ngay: tlCu,
      lyDo: 'Khách chấm dứt trước hạn', dienCuoi: xCu.d + 60, nuocCuoi: xCu.n + 3, tinhTrang: 'Phòng sạch sẽ, đủ chìa khóa. Rèm cửa rách nhẹ.',
      tienCoc: hdCu.tienCoc, khauTru: [{ ten: 'Tiền điện nước kỳ cuối (60 kWh, 3 m³)', soTien: 60 * cs1.giaDien + 3 * cs1.giaNuoc, loai: 'khac' }, { ten: 'Thay rèm cửa', soTien: 250000, loai: 'khac' }],
      tongKhauTru: 60 * cs1.giaDien + 3 * cs1.giaNuoc + 250000, hoanTra: hdCu.tienCoc - (60 * cs1.giaDien + 3 * cs1.giaNuoc + 250000), trangThaiHoan: 'da', ngayHoan: tlCu,
      hinhThucHoan: 'Chuyển khoản', tepKy: '', ghiSo: false, ghiChu: 'Khách báo trước 30 ngày.', nguoiTao: NGUOI });
    var kCu2 = mkKhach(cs2), pCu2 = R2[3], bdCu2 = addMonths_(T, -8).slice(0, 8) + '10', tlCu2 = addDays_(T, -6);
    var hdCu2 = { id: newId_(), maHD: maHD(bdCu2), coSoId: cs2.id, phongId: pCu2.id, daiDienId: kCu2.id, khachIds: kCu2.id, ngayBatDau: bdCu2,
      ngayKetThuc: addMonths_(bdCu2, 6), giaThue: pCu2.giaThue, tienCoc: pCu2.tienCoc, soNguoi: 1, dienDau: 300, nuocDau: 0, ngayThanhToan: 5,
      ghiChu: '', trangThai: 'thanhly', ngayThanhLy: tlCu2, lichSu: [] };
    hopDong.push(hdCu2);
    kCu2.hopDongId = hdCu2.id; kCu2.trangThai = 'daroi'; kCu2.tamTru = true; kCu2.ngayTamTru = addDays_(bdCu2, 3);
    thanhLy.push({ id: newId_(), coSoId: cs2.id, hopDongId: hdCu2.id, phongId: pCu2.id, maHD: hdCu2.maHD, daiDienId: kCu2.id, khachIds: kCu2.id, ngay: tlCu2,
      lyDo: 'Hết hạn hợp đồng', dienCuoi: 1180, nuocCuoi: 0, tinhTrang: 'Bàn giao đủ chìa khóa, phòng bình thường.', tienCoc: hdCu2.tienCoc,
      khauTru: [{ ten: 'Tiền điện kỳ cuối (45 kWh)', soTien: 45 * cs2.giaDien, loai: 'khac' }], tongKhauTru: 45 * cs2.giaDien, hoanTra: hdCu2.tienCoc - 45 * cs2.giaDien,
      trangThaiHoan: 'chua', ngayHoan: '', hinhThucHoan: '', tepKy: '', ghiSo: false, ghiChu: 'Hẹn hoàn cọc khi khách gửi số tài khoản.', nguoiTao: NGUOI });
    var kCho = mkKhach(cs1); kCho.ghiChu = 'Hẹn vào ở đầu tháng sau';

    /* ---------- Thu chi 12 tháng ---------- */
    var thuChi = [];
    function tc(cs, loai, dm, tien, ngay, gc) {
      thuChi.push({ id: newId_(), coSoId: cs.id, loai: loai, danhMuc: dm, soTien: tien, ngay: minD(ngay, T), ghiChu: gc || '', nguoiTao: NGUOI });
    }
    for (var m = 11; m >= 0; m--) {
      var ym = addMonths_(thisM + '-01', -m).slice(0, 7), d = function (n) { return ym + '-' + pad2(n); };
      [[cs1, 15, 660000, 4500000, 300000], [cs2, 8, 440000, 2500000, 150000]].forEach(function (c) {
        tc(c[0], 'thu', 'Phí giữ xe', c[1] * 50000 + rnd(0, 4) * 50000, d(5), 'Thu phí gửi xe tháng ' + (+ym.slice(5)));
        tc(c[0], 'chi', 'Lương nhân viên', c[3], d(1), 'Lương quản lý');
        tc(c[0], 'chi', 'Internet', c[2], d(10), 'Cước cáp quang');
        tc(c[0], 'chi', 'Vệ sinh – rác', c[4], d(15), '');
        if (rnd(0, 2) === 0) tc(c[0], 'chi', 'Sửa chữa', rnd(3, 25) * 50000, d(rnd(8, 25)),
          ['Thay vòi sen', 'Sửa bình nóng lạnh', 'Thay bóng đèn hành lang', 'Sơn lại cửa', 'Thông tắc cống'][rnd(0, 4)]);
        if (m % 6 === 0) tc(c[0], 'chi', 'Mua sắm thiết bị', rnd(10, 40) * 100000, d(20), 'Mua quạt trần, rèm cửa');
        if (m % 3 === 0) tc(c[0], 'thu', 'Phí giặt sấy', rnd(5, 15) * 20000, d(28), '');
      });
    }

    /* ---------- Người dùng ---------- */
    var users = [], ghiChuTK = [];
    var co = function (ten) { return all_('NguoiDung').some(function (u) { return u.tenDangNhap === ten; }); };
    function mkUser(ten, hoTen, vaiTro, coSoIds) {
      if (co(ten)) return;
      var salt = newId_();
      users.push({ tenDangNhap: ten, hoTen: hoTen, vaiTro: vaiTro, coSoIds: coSoIds, matKhau: hash_('123456', salt), salt: salt, hoatDong: true });
      ghiChuTK.push(ten + ' / 123456 (' + (vaiTro === 'admin' ? 'Quản trị' : vaiTro === 'quanly' ? 'Quản lý' : 'Nhân viên') + ')');
    }
    if (!all_('NguoiDung').some(function (u) { return u.vaiTro === 'admin'; })) mkUser('admin', 'Quản trị', 'admin', '*');
    mkUser('nhanvien.mau', 'Lê Văn Bình (mẫu)', 'nhanvien', cs1.id);
    mkUser('quanly.mau', 'Phạm Thị Duyên (mẫu)', 'quanly', cs1.id + ',' + cs2.id);

    /* ---------- Ghi vào Google Sheets (mỗi bảng một lần) ---------- */
    insertMany_('CoSo', CS);
    insertMany_('Phong', phong);
    insertMany_('KhachThue', khach);
    insertMany_('HopDong', hopDong);
    insertMany_('HoaDon', hoaDon);
    insertMany_('ThuChi', thuChi);
    insertMany_('ThanhLy', thanhLy);
    insertMany_('NguoiDung', users);
    SpreadsheetApp.flush();

    return bao_('Đã tạo dữ liệu mẫu:\n' +
      '• 2 cơ sở, ' + phong.length + ' phòng, ' + khach.length + ' khách, ' + hopDong.length + ' hợp đồng, ' + thanhLy.length + ' hồ sơ thanh lý\n' +
      '• ' + hoaDon.length + ' hóa đơn (12 tháng), ' + thuChi.length + ' khoản thu chi\n' +
      (ghiChuTK.length ? '• Tài khoản: ' + ghiChuTK.join('; ') + '\n' : '') +
      'Mở webapp và tải lại trang để xem. Xóa bằng menu 🏠 Nhà trọ → Xóa dữ liệu mẫu.');
  } finally { lock.releaseLock(); }
}

/** Giữ lại các dòng thỏa điều kiện, ghi lại bảng một lần (nhanh hơn xóa từng dòng). */
function locBang_(name, giuLai) {
  var t = tbl_(name), sh = t.sh, last = sh.getLastRow();
  var keep = t.rows.filter(giuLai), bo = t.rows.length - keep.length;
  if (!bo) return 0;
  if (last > 1) sh.getRange(2, 1, last - 1, t.head.length).clearContent();
  if (keep.length) sh.getRange(2, 1, keep.length, t.head.length).setValues(keep.map(function (o) { return o._raw; }));
  return bo;
}

function xoaDuLieuMau() {
  reset_();
  ensureSchema_();
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var ids = all_('CoSo').filter(function (c) { return c.ten.indexOf(MAU) === 0; }).map(function (c) { return c.id; });
    var khongMau = function (o) { return ids.indexOf(o.coSoId) < 0; };
    var n = 0;
    ['Phong', 'KhachThue', 'HopDong', 'HoaDon', 'ThuChi', 'ThanhLy'].forEach(function (b) { n += locBang_(b, khongMau); });
    n += locBang_('CoSo', function (c) { return ids.indexOf(c.id) < 0; });
    n += locBang_('NguoiDung', function (u) { return !/\.mau$/.test(u.tenDangNhap); });
    SpreadsheetApp.flush();
    return bao_(ids.length || n ? 'Đã xóa ' + ids.length + ' cơ sở mẫu và ' + n + ' dòng dữ liệu mẫu. Dữ liệu thật giữ nguyên.'
      : 'Không có dữ liệu mẫu nào để xóa.');
  } finally { lock.releaseLock(); }
}

/** Kiểm tra cấu hình — xem kết quả trong Nhật ký thực thi hoặc hộp thoại. */
function kiemTraHeThong() {
  var dong = [], ok = function (d, m) { dong.push((d ? '✅ ' : '❌ ') + m); };
  try {
    reset_();
    var ss = ss_();
    ok(true, 'Bảng tính: ' + ss.getName());
    var thieu = Object.keys(SCHEMA).filter(function (n) { return !ss.getSheetByName(n); });
    ok(!thieu.length, thieu.length ? 'Thiếu trang tính: ' + thieu.join(', ') + ' (chạy Cài đặt ban đầu)' : 'Đủ ' + Object.keys(SCHEMA).length + ' trang tính');
    Object.keys(SCHEMA).forEach(function (n) { if (ss.getSheetByName(n)) dong.push('   · ' + n + ': ' + all_(n).length + ' dòng'); });
    var p = PropertiesService.getScriptProperties();
    ok(!!p.getProperty('SETUP_CODE'), 'Mã kích hoạt: ' + (p.getProperty('SETUP_CODE') || 'chưa có'));
    var ad = all_('NguoiDung').filter(function (u) { return u.vaiTro === 'admin'; });
    ok(ad.length > 0, ad.length ? 'Tài khoản quản trị: ' + ad.map(function (u) { return u.tenDangNhap; }).join(', ') : 'Chưa có tài khoản quản trị — mở webapp để tạo');
    try { rootFolder_(); ok(true, 'Google Drive: truy cập được'); } catch (e) { ok(false, 'Google Drive: ' + e.message); }
    try { var u = ScriptApp.getService().getUrl(); ok(!!u, 'Webapp: ' + (u || 'chưa triển khai')); } catch (e) { ok(false, 'Webapp: chưa triển khai'); }
    var t0 = Date.now(); getSetupState(); ok(true, 'Máy chủ phản hồi trong ' + (Date.now() - t0) + ' ms');
  } catch (e) { ok(false, 'Lỗi: ' + e.message); }
  return bao_(dong.join('\n'));
}
