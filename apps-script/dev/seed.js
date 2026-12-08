/* Tạo dữ liệu mẫu cho bản demo (chỉ chạy khi kho giả lập còn trống). */
(function () {
  if (Object.keys(__mockDB().sheets).length) return;
  const fmt = d => Utilities.formatDate(d, 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
  const today = fmt(new Date());
  const P3 = s => s.split('-').map(Number);
  const addM = (s, n) => { const a = P3(s); let m = a[1] - 1 + n, y = a[0] + Math.floor(m / 12); m = ((m % 12) + 12) % 12; const dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(a[2], dim))).toISOString().slice(0, 10); };
  const addD = (s, n) => { const a = P3(s); return new Date(Date.UTC(a[0], a[1] - 1, a[2] + n)).toISOString().slice(0, 10); };
  let seed = 7; const rnd = (a, b) => { seed = (seed * 9301 + 49297) % 233280; return a + Math.floor(seed / 233280 * (b - a + 1)); };

  const code = GAS.caiDatBanDau();
  const t = GAS.setupAdmin({ maKichHoat: code, hoTen: 'Trần Minh Tuấn', tenDangNhap: 'admin', matKhau: '123456' }).token;
  // Thương hiệu mẫu: logo lưu trên Drive (giả lập), dán bằng link chia sẻ
  try {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#0f6e5a'; g.beginPath(); g.roundRect(8, 8, 240, 240, 56); g.fill();
    g.fillStyle = '#f2b544'; g.beginPath(); g.moveTo(128, 58); g.lineTo(204, 122); g.lineTo(52, 122); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(74, 122, 108, 78);
    g.fillStyle = '#0f6e5a'; g.fillRect(114, 150, 28, 50);
    g.fillStyle = '#ffffff'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center';
    const bytes = Utilities.base64Decode(c.toDataURL('image/png').split(',')[1]);
    const f = DriveApp.createFolder('Logo').createFile(Utilities.newBlob(bytes, 'image/png', 'logo.png'));
    GAS.luuThuongHieu(t, { ten: 'Hoa Sen Home', khauHieu: 'Công ty TNHH Quản lý Nhà trọ Hoa Sen', mau: '#0f6e5a',
      logo: 'https:' + '/' + '/drive.google.com/file/d/' + f.getId() + '/view?usp=sharing' });
  } catch (e) { console.warn(e); }
  const cs1 = GAS.luuCoSo(t, { ten: 'Nhà trọ Hoa Sen', diaChi: '25 Lê Lai, P. Đông Sơn, TP. Thanh Hóa', chuNha: 'Trần Minh Tuấn', sdtChu: '0912 345 678',
    cccdChu: '038085001234', taiKhoan: [{ bin: '970436', soTK: '0123456789', chuTK: 'TRAN MINH TUAN', chiNhanh: 'Thanh Hóa', macDinh: true }, { bin: '970422', soTK: '0912345678', chuTK: 'TRAN MINH TUAN', macDinh: false }], giaDien: 3500, giaNuoc: 18000, cachTinhNuoc: 'khoi', hanThanhToan: 5,
    dichVu: [{ ten: 'Internet', gia: 100000, tinh: 'phong' }, { ten: 'Rác & vệ sinh', gia: 20000, tinh: 'nguoi' }] });
  const cs2 = GAS.luuCoSo(t, { ten: 'Trọ SV Ánh Dương', diaChi: '112 Quang Trung, P. Ba Đình, TP. Thanh Hóa', chuNha: 'Trần Minh Tuấn', sdtChu: '0912 345 678',
    giaDien: 3800, giaNuoc: 70000, cachTinhNuoc: 'nguoi', hanThanhToan: 5, dichVu: [{ ten: 'Wifi', gia: 50000, tinh: 'nguoi' }] });
  const r1 = GAS.taoPhongHangLoat(t, cs1.id, { tangTu: 1, tangDen: 3, soPhong: 5, batDau: 1, giaThue: 2800000, tienCoc: 2800000, dienTich: 22, soNguoiToiDa: 3 }).phong;
  r1.forEach((p, i) => { if (i % 5 === 4) GAS.luuPhong(t, Object.assign({}, p, { giaThue: 3500000, tienCoc: 3500000, dienTich: 30, ghiChu: 'Phòng góc, có ban công' })); });
  const r2 = GAS.taoPhongHangLoat(t, cs2.id, { tangTu: 1, tangDen: 2, soPhong: 4, batDau: 1, tienTo: 'A', giaThue: 1800000, tienCoc: 1800000, dienTich: 16, soNguoiToiDa: 2 }).phong;

  const ten = ['Nguyễn Văn Hùng', 'Lê Thị Mai', 'Phạm Quốc Bảo', 'Hoàng Thu Trang', 'Vũ Đức Anh', 'Đỗ Thị Hằng', 'Bùi Minh Khoa', 'Ngô Thanh Tâm', 'Đặng Hữu Phước',
    'Trịnh Ngọc Lan', 'Lê Văn Toàn', 'Mai Phương Thảo', 'Phan Gia Huy', 'Cao Thị Hồng', 'Lý Hoàng Nam', 'Tạ Thu Hà', 'Dương Văn Lực', 'Hồ Bảo Ngọc', 'Kiều Anh Tú', 'Lương Thị Yến',
    'Nguyễn Thị Hoa', 'Trần Đức Minh', 'Phạm Thị Nga'];
  const que = ['Hoằng Hóa, Thanh Hóa', 'Quảng Xương, Thanh Hóa', 'Nga Sơn, Thanh Hóa', 'Nông Cống, Thanh Hóa', 'Yên Định, Thanh Hóa', 'Kim Sơn, Ninh Bình', 'Diễn Châu, Nghệ An'];
  let ki = 0;
  const newKhach = coSoId => {
    const n = ten[ki % ten.length]; ki++;
    return GAS.luuKhach(t, { coSoId, hoTen: n, sdt: '09' + rnd(10, 99) + ' ' + rnd(100, 999) + ' ' + rnd(100, 999), cccd: '0380' + rnd(90, 99) + '00' + rnd(1000, 9999),
      ngaySinh: (1988 + rnd(0, 14)) + '-0' + rnd(1, 9) + '-1' + rnd(0, 9), gioiTinh: rnd(0, 1) ? 'Nam' : 'Nữ', queQuan: que[rnd(0, que.length - 1)],
      ngayCap: '2021-0' + rnd(1, 9) + '-1' + rnd(0, 9), noiCap: 'Cục CS QLHC về TTXH', ngheNghiep: ['Công nhân', 'Nhân viên văn phòng', 'Sinh viên', 'Kinh doanh tự do'][rnd(0, 3)] }).khach;
  };
  // [phòng index, tháng trước bắt đầu, thời hạn tháng, số người]
  const plan1 = [[0, 14, 24, 2], [1, 9, 12, 1], [2, 5, 6, 2], [3, 11, 12, 1], [4, 8, 12, 3], [5, 6, 6, 2], [6, 3, 6, 1], [7, 12, 24, 2],
    [9, 4, 12, 2], [10, 7, 12, 1], [12, 2, 12, 2], [13, 10, 12, 1]];
  const meters = {};
  const mk = (cs, rooms, plan) => plan.map(([ri, back, dur, n], i) => {
    const p = rooms[ri], bd = addM(today, -back).slice(0, 8) + '05';
    let kt = addM(bd, dur);
    if (i === 2) kt = addD(today, 12);   // sắp hết hạn
    if (i === 5) kt = addD(today, -4);   // đã hết hạn chưa xử lý
    if (i === 6) kt = addD(today, 25);
    const ks = []; for (let j = 0; j < n; j++) ks.push(newKhach(cs.id).id);
    const dd = rnd(800, 4000), nd = rnd(100, 500);
    meters[p.id] = { d: dd, n: nd };
    const hd = GAS.taoHopDong(t, { phongId: p.id, khachIds: ks, daiDienId: ks[0], ngayBatDau: bd, ngayKetThuc: kt, giaThue: p.giaThue + (i === 7 ? -200000 : 0),
      tienCoc: p.tienCoc, dienDau: dd, nuocDau: nd, ngayThanhToan: 5 });
    return { p, hd, bd, ks };
  });
  const c1 = mk(cs1, r1, plan1);
  const c2 = mk(cs2, r2, [[0, 9, 12, 2], [1, 5, 12, 2], [2, 8, 12, 1], [4, 3, 6, 2], [5, 6, 12, 2]]);

  // Tạm trú: phần lớn đã đăng ký
  const allK = [].concat(...c1.map(x => x.ks), ...c2.map(x => x.ks));
  GAS.danhDauTamTru(t, allK.filter((_, i) => i % 4 !== 1), true, addD(today, -40));

  // Hóa đơn & thu tiền 12 tháng gần nhất
  const thisM = today.slice(0, 7);
  const bill = (cs, list, cur) => list.forEach((x, idx) => {
    for (let back = 12; back >= 0; back--) {
      const ym = addM(thisM + '-01', -back).slice(0, 7);
      if (ym < x.bd.slice(0, 7)) continue;
      if (back === 0 && idx % 3 === 1) continue; // một số phòng chưa lập HĐ tháng này
      const m = meters[x.p.id]; m.d += rnd(70, 170); m.n += rnd(3, 9);
      const r = GAS.lapHoaDon(t, cs.id, ym, [{ phongId: x.p.id, dienMoi: m.d, nuocMoi: m.n }]);
      const h = r.hoaDon[0]; if (!h) continue;
      const ngayThu = addM(ym + '-01', 1).slice(0, 8) + '0' + rnd(1, 6);
      if (back === 0) { if (idx % 3 === 0) GAS.thuTien(t, h.id, { soTien: h.tongTien, ngay: today, hinhThuc: 'Chuyển khoản' }); }
      else if (back === 1 && idx === 4) { GAS.suaHoaDon(t, h.id, { hanTT: addD(today, -6) }); }           // nợ quá hạn
      else if (back === 1 && idx === 8) { GAS.thuTien(t, h.id, { soTien: Math.round(h.tongTien / 2 / 1000) * 1000, ngay: ngayThu > today ? today : ngayThu, hinhThuc: 'Tiền mặt' }); GAS.suaHoaDon(t, h.id, { hanTT: addD(today, -3) }); }
      else GAS.thuTien(t, h.id, { soTien: h.tongTien, ngay: ngayThu > today ? today : ngayThu, hinhThuc: rnd(0, 1) ? 'Tiền mặt' : 'Chuyển khoản' });
    }
  });
  bill(cs1, c1); bill(cs2, c2);

  // Một hợp đồng đã thanh lý (phòng 109 → trống)
  const old = GAS.luuKhach(t, { coSoId: cs1.id, hoTen: 'Vương Đình Khang', sdt: '0987 111 222' }).khach;
  const hdOld = GAS.taoHopDong(t, { phongId: r1[8].id, khachIds: [old.id], ngayBatDau: addM(today, -11).slice(0, 8) + '01', ngayKetThuc: addM(today, 1), giaThue: 2800000, tienCoc: 2800000, dienDau: 500, nuocDau: 50 });
  GAS.thanhLyHopDong(t, hdOld.id, { ngay: addM(today, -2).slice(0, 8) + '28', lyDo: 'Khách chấm dứt trước hạn', dienCuoi: 560, nuocCuoi: 53,
    tinhTrang: 'Phòng sạch sẽ, đủ 2 chìa khóa. Rèm cửa rách nhẹ.', khauTru: [{ ten: 'Tiền điện nước kỳ cuối (60 kWh, 3 m³)', soTien: 264000, loai: 'khac' }, { ten: 'Thay rèm cửa', soTien: 250000, loai: 'khac' }],
    ghiSo: false, daHoan: true, hinhThucHoan: 'Chuyển khoản', ghiChu: 'Khách báo trước 30 ngày.' });
  // Hồ sơ thanh lý còn chờ hoàn cọc (phòng 112 không có — dùng phòng A104 của cơ sở 2)
  const old2 = GAS.luuKhach(t, { coSoId: cs2.id, hoTen: 'Châu Mỹ Linh', sdt: '0935 222 333', cccd: '038199002211' }).khach;
  const hdOld2 = GAS.taoHopDong(t, { phongId: r2[3].id, khachIds: [old2.id], ngayBatDau: addM(today, -8).slice(0, 8) + '10', ngayKetThuc: addM(addM(today, -8).slice(0, 8) + '10', 6), giaThue: 1800000, tienCoc: 1800000, dienDau: 300, nuocDau: 0 });
  GAS.thanhLyHopDong(t, hdOld2.id, { ngay: addD(today, -6), lyDo: 'Hết hạn hợp đồng', dienCuoi: 1180, tinhTrang: 'Bàn giao đủ chìa khóa, phòng bình thường.',
    khauTru: [{ ten: 'Tiền điện kỳ cuối (45 kWh)', soTien: 171000, loai: 'khac' }], ghiSo: false, daHoan: false, ghiChu: 'Hẹn hoàn cọc khi khách gửi số tài khoản.' });
  GAS.luuKhach(t, { coSoId: cs1.id, hoTen: 'Đinh Quang Vinh', sdt: '0976 543 210', cccd: '038099004321', queQuan: 'Thọ Xuân, Thanh Hóa' });

  // Thu chi
  for (let back = 11; back >= 0; back--) {
    const ym = addM(thisM + '-01', -back).slice(0, 7), d = n => { const x = ym + '-' + String(n).padStart(2, '0'); return x > today ? today : x; };
    [[cs1, 15], [cs2, 8]].forEach(([cs, n]) => {
      GAS.luuThuChi(t, { coSoId: cs.id, loai: 'thu', danhMuc: 'Phí giữ xe', soTien: n * 50000 + rnd(0, 4) * 50000, ngay: d(5), ghiChu: '' });
      GAS.luuThuChi(t, { coSoId: cs.id, loai: 'chi', danhMuc: 'Internet', soTien: cs === cs1 ? 660000 : 440000, ngay: d(10), ghiChu: 'Cước cáp quang' });
      GAS.luuThuChi(t, { coSoId: cs.id, loai: 'chi', danhMuc: 'Lương nhân viên', soTien: cs === cs1 ? 4500000 : 2500000, ngay: d(1), ghiChu: 'Lương quản lý' });
      if (rnd(0, 2) === 0) GAS.luuThuChi(t, { coSoId: cs.id, loai: 'chi', danhMuc: 'Sửa chữa', soTien: rnd(3, 25) * 50000, ngay: d(rnd(8, 25)), ghiChu: ['Thay vòi sen', 'Sửa bình nóng lạnh', 'Thay bóng đèn hành lang', 'Sơn lại cửa'][rnd(0, 3)] });
      GAS.luuThuChi(t, { coSoId: cs.id, loai: 'chi', danhMuc: 'Vệ sinh – rác', soTien: cs === cs1 ? 300000 : 150000, ngay: d(15), ghiChu: '' });
    });
  }
  GAS.luuNguoiDung(t, { hoTen: 'Lê Văn Bình', tenDangNhap: 'nhanvien', vaiTro: 'nhanvien', matKhau: '123456', coSoIds: [cs1.id], hoatDong: true });
  GAS.luuNguoiDung(t, { hoTen: 'Phạm Thị Duyên', tenDangNhap: 'quanly', vaiTro: 'quanly', matKhau: '123456', coSoIds: [cs2.id], hoatDong: true });

  // Ảnh căn cước mẫu cho 1 khách
  try {
    const card = (side) => {
      const c = document.createElement('canvas'); c.width = 640; c.height = 400; const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 640, 400); gr.addColorStop(0, side ? '#dfeee6' : '#e9f1fb'); gr.addColorStop(1, side ? '#c7e2d4' : '#cfe0f5');
      g.fillStyle = gr; g.fillRect(0, 0, 640, 400); g.fillStyle = '#16302b'; g.font = 'bold 26px sans-serif';
      g.fillText(side ? 'MẶT SAU – ẢNH MẪU' : 'CĂN CƯỚC – ẢNH MẪU', 40, 60);
      g.font = '20px sans-serif'; g.fillText('Dữ liệu minh họa cho bản demo', 40, 100);
      if (!side) { g.fillStyle = '#9fb3c8'; g.fillRect(40, 140, 150, 190); g.fillStyle = '#16302b'; g.fillText('Họ tên: Nguyễn Văn Hùng', 220, 180); g.fillText('Số: 038095001234', 220, 220); }
      else { g.fillStyle = '#16302b'; for (let i = 0; i < 3; i++) g.fillRect(40, 300 + i * 24, 560, 10); }
      return c.toDataURL('image/jpeg', 0.8);
    };
    const k0 = c1[0].ks[0];
    GAS.taiGiayTo(t, k0, 'truoc', card(0)); GAS.taiGiayTo(t, k0, 'sau', card(1));
    GAS.ganLinkGiayTo(t, c1[0].ks[1], 'truoc', 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz012345/view');
  } catch (e) { console.warn(e); }
  GAS.logout(t);
  __mockPersist();
})();
