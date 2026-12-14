# Quản lý Phòng trọ

Webapp quản lý nhà trọ chạy trên **Google Apps Script**, dữ liệu nằm trong **Google Sheets** của chính bạn.
Mỗi lần đẩy code lên nhánh `main`, app **tự phát hành**: GitHub Pages cập nhật trang mở app + bản demo, và Apps Script tự lấy code mới (link `/exec` giữ nguyên).

- App: <https://nhatgiang2004.github.io/phongtro/>
- Bản demo (dữ liệu mẫu, không cần Google — `admin` / `123456`): <https://nhatgiang2004.github.io/phongtro/demo/>

| Thư mục / tệp | Dùng để làm gì |
|---|---|
| `index.html`, `sw.js`, `icon/`, `manifest-phongtro.json` | **Trang mở app** trên GitHub Pages: cài lên điện thoại như ứng dụng, lưu hộ *Ghi nhớ đăng nhập*, tự tải lại khi có phiên bản mới |
| `apps-script/` | **Mã nguồn app** (`Code.gs`, `DuLieuMau.gs`, `Index`, `Styles`, `App`, `appsscript.json`) |
| `apps-script/dev/` | Công cụ dựng bản demo, đóng gói phát hành và kiểm thử |
| `.github/workflows/phat-hanh.yml` | Tự phát hành mỗi lần đẩy code |
| `HUONG_DAN.md` | Hướng dẫn cài đặt và sử dụng đầy đủ |

## Luồng tự động

```
git push (main)
  └─ GitHub Actions “Phát hành”
       ├─ kiểm thử luồng cập nhật, kiểm tra cú pháp Apps Script, dựng demo
       └─ GitHub Pages: index.html · demo/ · gas-bundle.json · version.json
                         │
Apps Script (mỗi 5 phút) ┘ thấy bản mới → chép code → tạo phiên bản → cập nhật bản triển khai web
                                                                         │
Người đang dùng app ─ “Đã có phiên bản mới” → Tải lại ◄─────────────────┘
```

## Thiết lập một lần

1. **GitHub Pages**: *Settings → Pages → Build and deployment → Source: **GitHub Actions***.
2. **Apps Script**: mở Google Sheets → *Tiện ích mở rộng → Apps Script* → dán 6 tệp trong `apps-script/` (tệp HTML đặt tên không có đuôi `.html`; bật *Hiển thị tệp kê khai* để dán `appsscript.json`) → chạy `caiDatBanDau` → *Triển khai → Ứng dụng web* (Thực thi: **Tôi**, Truy cập: **Bất kỳ ai**). Chi tiết: [HUONG_DAN.md](HUONG_DAN.md).
3. **Bật tự động cập nhật**: bật *Google Apps Script API* tại <https://script.google.com/home/usersettings> → trong Apps Script chạy hàm `batTuDongCapNhat` → *Cho phép*.
4. **Link app**: nếu link `/exec` khác, sửa `APP_URL` trong [`index.html`](index.html).
5. **Ghi nhớ đăng nhập + biểu tượng theo logo qua trang GitHub**: trong app vào *Cài đặt → Thương hiệu & màn hình đăng nhập → Trang mở ứng dụng*, nhập `https://nhatgiang2004.github.io` → *Lưu*.

Sau đó chỉ cần sửa code và đẩy lên GitHub. Không sửa trực tiếp trong trình chỉnh sửa Apps Script — lần cập nhật sau sẽ ghi đè.

## Lưu ý khi sửa code

- Trong `App.html` / `Index.html`, Apps Script hiểu `//` và `/*` là chú thích **ngay cả khi nằm trong chuỗi**. Không viết trực tiếp `https://` trong script; dùng `'https:' + '/' + '/...'`. Bước kiểm tra trong `build.js` sẽ báo lỗi nếu vi phạm (GitHub Actions dừng, không phát hành bản lỗi).
- Thêm quyền Google mới → khai báo trong `appsscript.json` (`oauthScopes`) và chạy lại `batTuDongCapNhat` để cấp quyền.

## Kiểm thử trên máy

```bash
cd apps-script
node dev/build.js            # dựng dist/demo.html, dist/test.html + kiểm tra cú pháp kiểu Apps Script
node dev/capnhat_test.js     # luồng tự cập nhật (Apps Script API giả lập)
python3 dev/e2e.py           # giao diện chính (cần Python Playwright + Chrome)
python3 dev/giaodien_test.py # thanh dưới, Menu, phiên bản mới, bộ màu giao diện
python3 dev/tl_test.py       # thanh lý hợp đồng
python3 dev/kylai_test.py    # ký lại hợp đồng
python3 dev/nho_test.py      # ghi nhớ đăng nhập
node dev/release.js ../_site # đóng gói phát hành như GitHub Actions (ghi số phiên bản vào Code.gs — đừng commit thay đổi đó)
```

`dev/gas-mock.js` giả lập SpreadsheetApp, DriveApp, PropertiesService… để toàn bộ app chạy được trong trình duyệt; `dev/seed.js` tạo dữ liệu mẫu.
