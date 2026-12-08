# Quản lý Phòng trọ

Webapp quản lý nhà trọ chạy trên **Google Apps Script**, dữ liệu nằm trong **Google Sheets** của chính bạn. Repo này gồm 3 phần:

| Thư mục / tệp | Dùng để làm gì |
|---|---|
| `index.html`, `icon/`, `manifest-phongtro.json` | **Trang mở app** chạy trên GitHub Pages: có icon “Thêm vào màn hình chính” và lưu hộ *Ghi nhớ đăng nhập* |
| `apps-script/` | **Mã nguồn app** – dán vào Apps Script của Google Sheets (`Code.gs`, `DuLieuMau.gs`, `Index`, `Styles`, `App`, `appsscript.json`) |
| `demo/` | **Bản chạy thử** ngay trên trình duyệt với dữ liệu mẫu (không cần Google) – tài khoản `admin` / `123456` |
| `HUONG_DAN.md` | Hướng dẫn cài đặt và sử dụng đầy đủ |

> GitHub Pages chỉ chạy được trang tĩnh. Phần xử lý dữ liệu luôn chạy trên **Google Apps Script**; trang GitHub chỉ mở app trong khung và giữ đăng nhập.

## Cài đặt nhanh

1. **Apps Script**: mở Google Sheets → *Tiện ích mở rộng → Apps Script* → dán từng tệp trong `apps-script/` (tên tệp HTML không có đuôi `.html`) → chạy `caiDatBanDau` → *Triển khai → Ứng dụng web* (Thực thi: **Tôi**, Truy cập: **Bất kỳ ai**) → sao chép link `/exec`. Chi tiết: [HUONG_DAN.md](HUONG_DAN.md).
2. **Link app**: nếu link `/exec` khác, sửa `APP_URL` trong [`index.html`](index.html).
3. **Bật GitHub Pages**: *Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `/ (root)` → Save*. Sau 1–2 phút trang chạy tại:
   - App: `https://nhatgiang2004.github.io/phongtro/`
   - Bản demo: `https://nhatgiang2004.github.io/phongtro/demo/`
4. **Ghi nhớ đăng nhập**: trong app vào *Cài đặt → Thương hiệu & giao diện → Trang mở ứng dụng*, nhập `https://nhatgiang2004.github.io` → *Lưu thương hiệu*.
5. Trên iPhone: mở trang bằng Safari → *Chia sẻ → Thêm vào MH chính*, rồi đăng nhập từ icon đó (tích *Ghi nhớ đăng nhập*).

## Cập nhật code

Sửa trong `apps-script/` → dán lại vào Apps Script → *Triển khai → Quản lý các bản triển khai → ✏️ → Phiên bản mới → Triển khai* (link `/exec` giữ nguyên).

**Lưu ý khi sửa `App.html` / `Index.html`:** Apps Script hiểu `//` và `/*` là chú thích ngay cả khi nằm trong chuỗi. Không viết trực tiếp `https://` trong script; dùng `'https:' + '/' + '/...'`. Lệnh kiểm tra bên dưới sẽ báo nếu có lỗi này.

## Dành cho người phát triển

```bash
cd apps-script
node dev/build.js          # dựng dist/demo.html, dist/test.html và kiểm tra cú pháp kiểu Apps Script
python3 dev/e2e.py         # kiểm thử giao diện (cần Python Playwright + Chrome)
python3 dev/tl_test.py     # thanh lý hợp đồng
python3 dev/kylai_test.py  # ký lại hợp đồng
python3 dev/nho_test.py    # ghi nhớ đăng nhập
```

`dev/gas-mock.js` giả lập SpreadsheetApp, DriveApp, PropertiesService… để toàn bộ app chạy được trong trình duyệt; `dev/seed.js` tạo dữ liệu mẫu. Sau khi build, chép `dist/demo.html` thành `demo/index.html` để cập nhật bản demo.
