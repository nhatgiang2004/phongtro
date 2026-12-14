# Quản Lý Nhà Trọ — Hướng dẫn cài đặt

Webapp chạy trên **Google Apps Script**, dữ liệu nằm trong **Google Sheets của chính bạn**, ảnh căn cước lưu trong **Google Drive của bạn**. Không cần máy chủ, không tốn phí, dùng được trên điện thoại qua trình duyệt.

## Các tệp

| Tệp | Loại trong Apps Script | Nội dung |
|---|---|---|
| `Code.gs` | Script (.gs) | Phần máy chủ: dữ liệu, phân quyền, Drive, báo cáo, xuất Excel |
| `DuLieuMau.gs` | Script (.gs) | Tạo / xóa dữ liệu mẫu, kiểm tra hệ thống |
| `Index.html` | HTML | Khung trang |
| `Styles.html` | HTML | Giao diện (CSS) |
| `App.html` | HTML | Toàn bộ chức năng phía trình duyệt |
| `index.html` (thư mục gốc repo) | (không dán vào Apps Script) | Trang mở app đặt trên GitHub Pages, lưu hộ ghi nhớ đăng nhập |
| `appsscript.json` | Tệp kê khai | Múi giờ Việt Nam, cấu hình webapp, quyền cần thiết (cả quyền tự cập nhật) |

## Cài đặt (khoảng 10 phút)

1. **Tạo Google Sheets mới** tại <https://sheets.new>, đặt tên, ví dụ “Dữ liệu nhà trọ”.
2. Trong bảng tính: **Tiện ích mở rộng → Apps Script**.
3. Trong trình chỉnh sửa Apps Script:
   - Mở tệp `Code.gs` có sẵn, xóa hết, dán nội dung `Code.gs`.
   - Bấm **＋ → Tập lệnh**, đặt tên **`DuLieuMau`**, dán nội dung `DuLieuMau.gs`.
   - Bấm **＋ → HTML**, đặt tên **`Index`** (không gõ đuôi .html), dán nội dung `Index.html`. Làm tương tự cho **`Styles`** và **`App`**. Tên phải đúng chính xác, phân biệt hoa thường.
   - **Cài đặt dự án** (biểu tượng bánh răng) → bật **“Hiển thị tệp kê khai appsscript.json”** → quay lại, mở `appsscript.json`, thay bằng nội dung tệp kèm theo.
4. Chọn hàm **`caiDatBanDau`** trên thanh công cụ → bấm **Chạy** → cấp quyền (Google sẽ cảnh báo “ứng dụng chưa được xác minh” vì đây là script của chính bạn: bấm *Nâng cao → Đi tới… (không an toàn) → Cho phép*).
   Xem **Nhật ký thực thi**: ghi lại **MÃ KÍCH HOẠT** 6 số. (Lần sau cũng có thể lấy lại trong Google Sheets: menu **🏠 Nhà trọ → Cài đặt ban đầu**.)
5. **Triển khai → Tùy chọn triển khai mới** → loại **Ứng dụng web**:
   - *Thực thi dưới dạng*: **Tôi**
   - *Người có quyền truy cập*: **Bất kỳ ai**
   - Bấm **Triển khai**, sao chép **URL ứng dụng web** (dạng `https://script.google.com/macros/s/…/exec`).
6. Mở URL trên điện thoại/máy tính → nhập mã kích hoạt → tạo tài khoản quản trị. Xong!

> 📱 Trên điện thoại: mở link bằng Chrome/Safari → **Thêm vào màn hình chính** để dùng như ứng dụng.

## Dữ liệu mẫu

Muốn xem thử webapp có đủ dữ liệu trước khi nhập thật: trong Google Sheets chọn menu **🏠 Nhà trọ → Tạo dữ liệu mẫu** (hoặc chạy hàm `taoDuLieuMau` trong Apps Script), rồi tải lại webapp.

- Thêm 2 cơ sở tên bắt đầu bằng **[Mẫu]**: 23 phòng, khoảng 30 khách, 18 hợp đồng (có hợp đồng sắp hết hạn, đã hết hạn, đã thanh lý), hóa đơn 12 tháng (có phòng nợ quá hạn, thu một phần, chưa lập hóa đơn), sổ thu chi 12 tháng.
- Tạo 2 tài khoản thử: `nhanvien.mau` và `quanly.mau`, mật khẩu `123456`. Nếu chưa có quản trị, tạo thêm `admin` / `123456` (nhớ đổi mật khẩu).
- Xóa sạch bằng **🏠 Nhà trọ → Xóa dữ liệu mẫu**: chỉ xóa cơ sở [Mẫu] và tài khoản *.mau, dữ liệu thật giữ nguyên.

## Tên ứng dụng & logo công ty

Vào **Cài đặt → Thương hiệu & màn hình đăng nhập** (chỉ tài khoản Quản trị):

- **Tên ứng dụng** và **dòng mô tả / tên công ty** không còn sửa trong Cài đặt; app giữ nguyên tên đang lưu. Muốn đổi: Apps Script → **Cài đặt dự án** (bánh răng) → **Thuộc tính tập lệnh** → sửa `BR_TEN` (tên ứng dụng) và `BR_KH` (tên công ty) → tải lại app.
- **Link logo**: dán link ảnh trực tiếp (.png, .jpg, .svg) hoặc link chia sẻ Google Drive (dạng `https://drive.google.com/file/d/…/view`). Logo nằm trên Drive của chính bạn thì **không cần chia sẻ công khai**, webapp tự đọc qua máy chủ. Bấm **Xem trước** để kiểm tra.
- **Hình nền màn hình đăng nhập (máy tính)**: dán link ảnh, **mỗi dòng một ảnh** (tối đa 20; ảnh Google Drive cần chia sẻ “Bất kỳ ai có đường liên kết”). Chọn cách hiển thị:
  - **Mỗi tuần 1 mẫu** (mặc định): đổi vào thứ Hai hằng tuần, lần lượt từng ảnh rồi quay vòng. Ô xem trước ghi rõ ảnh nào dùng tuần nào (“Tuần này”, “Tuần 52 · 21/12–27/12”…).
  - **Cố định ảnh đầu** hoặc **Ngẫu nhiên** mỗi lần mở.
  - **Độ tối lớp phủ** (0–70%) giúp chữ dễ đọc trên ảnh sáng. Bấm **Xem thử màn hình đăng nhập** trước khi **Lưu**.
  - Ảnh phủ kín màn hình phía sau khung đăng nhập trên máy tính; điện thoại giữ nền màu chủ đạo. Để trống để dùng nền màu chủ đạo.
- Logo cũng được in ở đầu phiếu thu. Nếu link logo là ảnh .png hoặc .ico trực tiếp, nó còn được dùng làm biểu tượng tab trình duyệt.

## Bộ màu giao diện

*Cài đặt → Bộ màu giao diện* (mọi tài khoản):

- Chọn 1 trong 7 bộ màu: **Xanh dương** (mặc định), **Xanh lá**, **Cam**, **Tím**, **Đỏ Bưu điện**, **Xanh ngọc**, **Than chì** — hoặc **Tự phối** (màu chủ đạo, màu nhấn, kiểu thanh menu bên, tông nền).
- Màu chủ đạo áp dụng cho toàn bộ ứng dụng: thanh menu, thanh trên cùng (điện thoại), nút bấm, mục đang chọn, màn hình đăng nhập.
- Bấm là **áp dụng ngay và lưu trên thiết bị này** — mỗi người có thể chọn màu riêng trên máy mình. *Dùng mặc định hệ thống* để bỏ màu riêng.
- Tài khoản Quản trị có thêm **Đặt làm mặc định cho mọi người**: bộ màu dùng cho máy chưa chọn màu riêng và cho màn hình đăng nhập.

## Sửa nội dung hợp đồng (mẫu)

Nội dung hợp đồng được sửa **một nơi duy nhất là bản mẫu** của từng cơ sở: *Hợp đồng → Sửa mẫu hợp đồng* hoặc *Cài đặt → Mẫu hợp đồng* (Quản lý trở lên).

- Trình soạn thảo có in đậm, nghiêng, gạch chân, tiêu đề, căn lề, danh sách, hoàn tác.
- Các ô màu là **trường tự điền** (tên khách, CCCD, số phòng, giá thuê, giá thuê bằng chữ, ngày bắt đầu…), khi in sẽ thay bằng thông tin thật của từng hợp đồng. Chèn thêm bằng ô *Chèn trường tự điền*.
- Mọi hợp đồng của cơ sở (kể cả hợp đồng đã lập) đều in theo mẫu mới nhất. *Khôi phục mẫu mặc định* để quay lại mẫu gốc.
- Danh sách điều khoản (*Cài đặt → Điều khoản hợp đồng*) được chèn vào mẫu qua trường *Danh sách điều khoản*.

## Tài khoản nhận tiền & mã QR chuyển khoản

*Cài đặt → Thông tin & giá cơ sở → Tài khoản nhận tiền* (Quản lý trở lên):

- Chọn **ngân hàng** trong danh sách, nhập **số tài khoản** và **chủ tài khoản** (tự đổi sang chữ in hoa không dấu đúng như trên ngân hàng), chi nhánh nếu muốn. Tối đa 5 tài khoản, chọn 1 tài khoản **Mặc định**. Ô bên trái hiện mã QR để quét thử.
- Bật **Hiện mã QR chuyển khoản (VietQR)**: hóa đơn, phiếu thu/thông báo tiền phòng in ra và màn hình *Thu tiền → Chuyển khoản* sẽ có mã QR kèm sẵn số tiền còn nợ và nội dung (ví dụ `P101 T11.2026`). Khách quét bằng bất kỳ ứng dụng ngân hàng nào.
- Nội dung *Gửi Zalo* tự kèm ngân hàng, số tài khoản và nội dung chuyển khoản. Hợp đồng in tài khoản mặc định ở trường *Tài khoản nhận tiền*.
- Mã QR được tạo bởi dịch vụ công khai img.vietqr.io (cần mạng). Nếu trước đây bạn nhập tài khoản dạng chữ, webapp vẫn dùng dòng chữ cũ cho tới khi bạn nhập lại theo ngân hàng.

## Thanh lý hợp đồng & hồ sơ thanh lý

**Thanh lý** (nút *Thanh lý* ở hợp đồng hoặc trong cửa sổ phòng — Quản lý trở lên):

1. Chọn ngày trả phòng, lý do; nhập **chỉ số điện nước bàn giao** → tiền điện nước kỳ cuối tự tính.
2. Ghi tình trạng phòng & tài sản.
3. **Khấu trừ vào tiền cọc**: các hóa đơn còn nợ được liệt kê sẵn; thêm khoản khác (vệ sinh, hư hỏng, mất chìa khóa…). Hệ thống tính **số tiền hoàn trả** hoặc **số khách cần trả thêm**.
4. Chọn đã hoàn cọc ngay hay *chưa hoàn, theo dõi trong hồ sơ*.
5. **Ghi nhận vào sổ sách** (mặc định bật): tiền cọc được cấn trừ tối đa bằng số cọc — trả nợ hóa đơn tháng cũ trước (ghi là đã thu bằng *Trừ tiền cọc*), sau đó đến các khoản khác (ghi vào *Thu chi*, danh mục *Khấu trừ cọc khi thanh lý*). Phần vượt cọc vẫn để nợ, thu tiếp ở mục Thu tiền.
6. Bấm **Thanh lý & in biên bản**. Phòng chuyển về trống, khách chuyển *đã rời*.

**Mẫu biên bản thanh lý**: *Hợp đồng → Sửa mẫu thanh lý* (hoặc *Cài đặt → Mẫu văn bản*). Sửa như mẫu hợp đồng, có các trường tự điền riêng: ngày thanh lý, chỉ số bàn giao, tình trạng phòng, **bảng khấu trừ**, số tiền hoàn trả, kết quả quyết toán…

**Hồ sơ thanh lý**: mục **Hồ sơ thanh lý** trên thanh menu bên trái (điện thoại: nút *Thêm* ở thanh dưới). Số đỏ cạnh menu là số hồ sơ chờ hoàn cọc hoặc chưa có hồ sơ. Nút **Thanh lý hợp đồng** ở đầu trang để chọn hợp đồng cần thanh lý.

- Tổng quan: số hồ sơ, tổng cọc đã quyết toán, **số tiền chờ hoàn cọc**, số hồ sơ thiếu biên bản đã ký.
- Lọc: chờ hoàn cọc, đã hoàn, thiếu biên bản đã ký, chưa có hồ sơ; tìm theo mã HĐ, phòng, tên khách.
- Mở **Chi tiết** để: xác nhận **đã hoàn cọc** (ngày, hình thức), **tải ảnh/PDF biên bản có chữ ký** (lưu riêng tư trên Drive trong thư mục của khách) hoặc dán link, sửa tình trạng/ghi chú, in lại biên bản.
- Hợp đồng đã thanh lý trước khi có tính năng này hiện *Chưa có hồ sơ* → bấm **Lập hồ sơ** để bổ sung (không đổi trạng thái phòng, mặc định không ghi sổ).

**Ký lại hợp đồng (khách cũ quay lại thuê)**: trong *Hồ sơ thanh lý*, bấm **Ký lại HĐ** ở dòng hồ sơ (hoặc nút *Ký lại hợp đồng* trong Chi tiết):

- Biểu mẫu lập hợp đồng điền sẵn: khách cũ (đúng người đứng tên), **phòng cũ** nếu đang trống (nếu không, chọn phòng khác), chỉ số điện nước nhận phòng lấy theo chỉ số bàn giao lúc thanh lý, có link **Dùng giá cũ**.
- Nếu hồ sơ cũ còn **tiền cọc chờ hoàn**, có ô **Dùng tiền cọc chưa hoàn làm tiền cọc** (Quản lý trở lên): khách chỉ nộp thêm phần chênh; hồ sơ cũ tự chuyển sang *đã hoàn – chuyển sang cọc HĐ mới*. Tiền cọc mới phải lớn hơn hoặc bằng số cọc cũ chưa hoàn.
- Hợp đồng mới được liên kết với hợp đồng cũ: nhãn **Khách quay lại** ở danh sách hợp đồng, nhãn **Đã ký lại HĐ…** và mục *Khách đã quay lại thuê* trong hồ sơ thanh lý; bộ lọc **Khách đã quay lại**.

## Phân tích doanh thu

*Báo cáo → Phân tích doanh thu* (Quản lý trở lên), chọn năm và cơ sở hoặc tất cả cơ sở:

- Doanh thu phát sinh, thực thu và **so với cùng kỳ năm trước**, tỷ lệ thu tiền, doanh thu bình quân mỗi phòng mỗi tháng, nợ tồn đọng.
- Cơ cấu doanh thu theo tháng (tiền phòng, điện, nước, dịch vụ, khác) và tỷ trọng cả năm.
- Tỷ lệ thu tiền từng tháng, xếp hạng doanh thu theo phòng, tuổi nợ (chưa đến hạn, 1–30, 31–60, trên 60 ngày), tỷ lệ tiền mặt / chuyển khoản.
- Rê chuột (hoặc chạm) vào cột, điểm trên biểu đồ để xem số tiền. *Xuất Excel* có thêm 2 trang: *Phan tich doanh thu* và *Doanh thu theo phong*.

## Bắt đầu sử dụng

1. **Tạo cơ sở** → vào **Cài đặt** điền chủ nhà, giá điện/nước, dịch vụ (internet, rác…), số tài khoản nhận tiền, điều khoản hợp đồng.
2. **Sơ đồ phòng → Tạo hàng loạt**: ví dụ tầng 1→4, mỗi tầng 6 phòng = 101…406 trong một lần bấm.
3. Bấm vào phòng trống → **Lập hợp đồng** (giá thuê và tiền cọc tự điền) → thêm khách → **In hợp đồng**.
4. **Khách thuê** → mở khách → chụp/tải ảnh CCCD 2 mặt (hoặc dán link có sẵn). Tích chọn nhiều khách → **Đánh dấu đã ĐK tạm trú**.
5. Đầu/cuối tháng: **Thu tiền** → nhập chỉ số điện nước mới → **Lưu chỉ số & tính tiền** → **Thu tiền** → **In phiếu thu** hoặc **Gửi Zalo** (sao chép nội dung).
6. **Thu chi**: ghi phí giữ xe, sửa chữa, internet, lương…
7. **Báo cáo**: lãi lỗ 12 tháng, tỷ lệ lấp đầy, **Xuất Excel** gửi kế toán.
8. **Cài đặt → Người dùng**: tạo tài khoản cho quản lý/nhân viên, giao đúng cơ sở.

## Đăng nhập & dùng trên điện thoại

- **Hiện/ẩn mật khẩu**: bấm biểu tượng 👁 ở ô mật khẩu (có ở màn hình đăng nhập, tạo tài khoản quản trị và Đổi mật khẩu).
- **Ghi nhớ đăng nhập** (mặc định bật): giữ đăng nhập **30 ngày** trên thiết bị đó và nhớ sẵn tên đăng nhập. **Bỏ chọn** khi dùng máy chung: phiên chỉ còn trong tab đang mở, đóng tab là phải đăng nhập lại, và tự hết hạn sau **12 giờ**. Bấm **Đăng xuất** để xóa phiên ngay.
- Trên điện thoại:
  - Giao diện điện thoại dùng chữ đậm, biểu tượng có màu riêng cho từng mục; thanh trên cùng mang màu chủ đạo.
  - **Thanh trên cùng** hiện tên app và cơ sở đang xem — chạm vào tên cơ sở để đổi; nút ⟳ để tải lại dữ liệu; chạm ảnh đại diện để mở menu tài khoản.
  - **Thanh dưới (dock)**: mặc định Sơ đồ · Thu tiền · Khách · Hợp đồng · **Menu**. Con số đỏ là việc cần xử lý. Các mục còn lại nằm trong **Menu**; khi đang mở một mục trong Menu, nút Menu hiện tên mục đó.
  - **Tùy chỉnh thanh dưới**: Menu → *Tùy chỉnh thanh dưới* → chọn 2–4 mục hay dùng → **Lưu** (lưu riêng trên từng điện thoại).
  - Nút **＋** nổi phía trên thanh dưới — *Thao tác nhanh*: Thu tiền (chọn nhanh phòng chưa thu), Ghi chỉ số, Thêm khách, Lập hợp đồng, Thanh lý HĐ, Ghi thu chi, Thêm phòng, Tạo phòng hàng loạt (chỉ hiện thao tác bạn có quyền).
  - **Menu** còn có: Cài ứng dụng lên điện thoại, Tùy chỉnh thanh dưới, Đổi mật khẩu, Mở Google Sheets, Đăng xuất và số phiên bản đang chạy.

## Cài ứng dụng lên điện thoại (biểu tượng ở màn hình chính)

Mở app qua trang GitHub (`https://nhatgiang2004.github.io/phongtro/`) rồi vào **Menu → Cài ứng dụng lên điện thoại**:

- **Android (Chrome)**: bấm **Cài đặt** trong hộp hướng dẫn → xác nhận. Biểu tượng *Phòng trọ* xuất hiện như ứng dụng thật (mở toàn màn hình, không thanh địa chỉ).
- **iPhone/iPad (Safari)**: bấm **Chia sẻ** → **Thêm vào MH chính** → **Thêm** (Apple không cho trang web tự cài, hộp hướng dẫn chỉ đúng nút cần bấm). Nếu đang mở trong Zalo/Facebook, chọn *Mở bằng trình duyệt* trước.
- Sau khi cài, đăng nhập một lần từ biểu tượng đó (tích *Ghi nhớ đăng nhập*).
- **Biểu tượng lấy theo logo** khai báo ở *Cài đặt → Thương hiệu*: trang GitHub nhận tên + logo từ app, vẽ biểu tượng vuông nền trắng dùng cho tab trình duyệt, iPhone “Thêm vào MH chính” và Android “Cài đặt ứng dụng”. Đổi logo xong, mở app một lần rồi cài (lại) biểu tượng. Chưa có logo thì dùng biểu tượng ngôi nhà trong thư mục `icon/`.
- Mở thẳng link /exec (không qua trang GitHub): biểu tượng tab dùng logo nếu là link ảnh .png/.ico trực tiếp hoặc ảnh Google Drive đã chia sẻ công khai.

## Phiên bản mới

- Màn hình đăng nhập (dưới nút Đăng nhập) luôn hiện **số phiên bản đang chạy** và nút **Có gì mới**.
- Hoạt động cả khi cập nhật tự động từ GitHub lẫn khi dán code tay. App kiểm tra mỗi 2 phút, khi mở lại app, và cả ở màn hình đăng nhập.
- **Quan trọng:** khi dán code tay phải vào **Triển khai → Quản lý các bản triển khai → ✏️ → Phiên bản mới** (giữ nguyên link). Nếu chọn *Triển khai mới* thì sinh ra link /exec khác: máy đang mở link cũ sẽ không nhận được thông báo, và phải sửa lại `APP_URL` trong `index.html`.
- Khi có bản mới được triển khai, người đang mở app thấy thông báo **Đã có phiên bản mới** kèm các điểm thay đổi, bấm **Tải lại** để dùng ngay (app tự kiểm tra mỗi 4 phút và mỗi lần mở lại màn hình). Nút Menu có chấm đỏ cho tới khi tải lại.
- Mỗi phiên bản chỉ báo **một lần cho mỗi tài khoản** (dùng chung trên mọi máy, trình duyệt): đang mở app lúc có bản mới thì hiện khung **Đã có phiên bản mới**; mở app sau khi đã cập nhật thì hiện **Ứng dụng vừa được cập nhật** liệt kê các thay đổi. Xem lại bất cứ lúc nào: **Menu → Có gì mới** (điện thoại) hoặc bấm tên mình ở góc dưới thanh menu → **Có gì mới** (máy tính).
- Tài khoản Quản trị: **Cài đặt → Phiên bản & cập nhật** xem bản đang chạy, bản mới nhất trên GitHub, nhật ký lần cập nhật gần nhất; bật/tắt **Tự động cập nhật**, bấm **Cập nhật ngay**.

## Mở app qua trang riêng (GitHub Pages…) mà vẫn ghi nhớ đăng nhập

Khi app được nhúng vào trang khác bằng khung (iframe), Safari/iPhone và Chrome (khi chặn cookie bên thứ ba) không cho khung giữ dữ liệu, nên “Ghi nhớ đăng nhập” mất sau khi tắt app. Cách khắc phục:

1. Cập nhật code app (Code.gs, Index, App) và triển khai **Phiên bản mới**.
2. Trong app: **Cài đặt → Thương hiệu & màn hình đăng nhập → Trang mở ứng dụng**, dán địa chỉ trang của bạn (vd. `https://tencuaban.github.io`) → **Lưu**. Chỉ trang có trong danh sách này mới được lưu hộ phiên đăng nhập.
3. Thay tệp trang trên GitHub (vd. `hotel.html`) bằng **`index.html`** của repo này (giữ nguyên tên tệp cũ của bạn để icon màn hình chính không đổi); sửa `APP_URL` nếu link /exec khác.
4. Mở lại trang, đăng nhập một lần có tích **Ghi nhớ đăng nhập**. Trên iPhone đã “Thêm vào màn hình chính” thì mở từ icon đó để đăng nhập (icon có bộ nhớ riêng với Safari).

Phiên đăng nhập được lưu trong bộ nhớ của trang github.io trên máy bạn, không gửi đi đâu khác. Đăng xuất sẽ xóa ở cả hai nơi.

## Ý nghĩa màu trên sơ đồ phòng

- **Xám, viền đứt** – phòng trống
- **Xanh** – đang thuê, bình thường
- **Cam** – quá hạn: có hóa đơn quá hạn chưa thu, hoặc hợp đồng đã hết hạn chưa gia hạn/thanh lý
- **Chấm đỏ** – phòng đang thuê chưa thu đủ tiền tháng hiện tại (kể cả chưa lập hóa đơn)

## Phân quyền

| Thao tác | Quản trị | Quản lý | Nhân viên |
|---|:-:|:-:|:-:|
| Xem sơ đồ, khách, hợp đồng, ghi chỉ số, thu tiền, in | ✓ | ✓ (cơ sở được giao) | ✓ (cơ sở được giao) |
| Lập / gia hạn hợp đồng, tạm trú, giấy tờ | ✓ | ✓ | ✓ |
| Sửa giá, phòng, thanh lý, xóa, thu chi, báo cáo, xuất Excel | ✓ | ✓ | – |
| Tạo/xóa cơ sở, quản lý người dùng | ✓ | – | – |

Quyền được kiểm tra ở phía máy chủ, không chỉ ẩn nút.

## Dữ liệu & bảo mật

- Mỗi bảng là một trang tính: `CoSo`, `Phong`, `KhachThue`, `HopDong`, `HoaDon`, `ThuChi`, `NguoiDung`. Có thể xem/lọc trực tiếp trong Sheets; **không đổi tên dòng tiêu đề** (dòng 1). Muốn thêm cột riêng thì thêm ở cuối, webapp vẫn giữ nguyên.
- Ảnh giấy tờ nằm trong thư mục **“Quản Lý Nhà Trọ - Giấy tờ khách / Tên cơ sở / Tên khách – CCCD”** trên Drive của bạn, **không chia sẻ cho ai**. Nhân viên chỉ xem được qua webapp sau khi đăng nhập.
- Mật khẩu được băm (SHA-256 + salt), phiên đăng nhập 30 ngày khi “Ghi nhớ đăng nhập”, 12 giờ (chỉ trong tab) khi không ghi nhớ; sai 8 lần khóa tạm 10 phút.
- Sao lưu: trong Google Sheets chọn **Tệp → Tạo bản sao** định kỳ.

## Tự động cập nhật từ GitHub

Code nằm ở repo `nhatgiang2004/phongtro`. Mỗi lần code được đẩy lên nhánh `main`:

1. **GitHub Actions** (*Phát hành*) kiểm tra cú pháp, dựng bản demo và đăng lên GitHub Pages: trang mở app, `demo/`, và gói mã Apps Script `gas-bundle.json` (đánh số phiên bản theo ngày giờ, ví dụ `2026.12.08-1642`).
2. **Apps Script** tự kiểm tra gói đó mỗi 5 phút; có bản mới là tự chép code vào dự án, tạo phiên bản mới và chuyển bản triển khai web sang phiên bản đó — **link /exec giữ nguyên**, dữ liệu giữ nguyên.
3. Người đang mở app thấy thông báo **Đã có phiên bản mới** → **Tải lại**.

**Thiết lập một lần:**

1. GitHub → repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Dán code trong thư mục `apps-script/` vào Apps Script **một lần cuối** (đủ 6 tệp, nhớ cả `appsscript.json`) → **Triển khai → Quản lý các bản triển khai → ✏️ → Phiên bản mới**.
3. Mở <https://script.google.com/home/usersettings> → bật **Google Apps Script API**.
4. Trong Apps Script chọn hàm **`batTuDongCapNhat`** → **Chạy** → **Cho phép** (quyền sửa dự án & bản triển khai của chính bạn). Hoặc trong Google Sheets: menu **🏠 Nhà trọ → Bật tự động cập nhật từ GitHub**.

Từ đó không cần dán code nữa. Cập nhật tay vẫn được: menu **🏠 Nhà trọ → Cập nhật từ GitHub ngay**, hoặc **Cài đặt → Phiên bản & cập nhật → Cập nhật ngay**. Tắt: bỏ chọn *Tự động cập nhật* hoặc chạy `tatTuDongCapNhat`.

> Lưu ý: tự động cập nhật **thay toàn bộ tệp** trong dự án Apps Script bằng các tệp trong `apps-script/` của repo. Muốn sửa code, sửa trên GitHub (không sửa trực tiếp trong Apps Script, vì lần cập nhật sau sẽ ghi đè). Nếu bản mới thêm quyền mới, chạy lại `batTuDongCapNhat` để cấp quyền.

**Cập nhật tay (khi chưa bật tự động):** dán code mới vào các tệp → **Triển khai → Quản lý các bản triển khai → ✏️ Chỉnh sửa → Phiên bản: Phiên bản mới → Triển khai**. URL giữ nguyên, dữ liệu giữ nguyên.

## Khi webapp không mở được

- Webapp sẽ hiện màn hình **“Chưa mở được ứng dụng”** kèm nguyên nhân. Nếu đứng ở “Đang tải…” quá 45 giây cũng sẽ hiện màn hình này.
- Chạy **🏠 Nhà trọ → Kiểm tra hệ thống** để xem cấu hình (đủ trang tính, mã kích hoạt, tài khoản quản trị, Drive, link webapp).
- Lỗi phía máy chủ xem ở Apps Script → **Lần thực thi** (biểu tượng ☰ bên trái).
- Đăng nhập nhiều tài khoản Google trên cùng trình duyệt hay làm Apps Script không phản hồi: mở link bằng **cửa sổ ẩn danh** để thử.
- Mỗi lần sửa code phải **Triển khai → Quản lý các bản triển khai → ✏️ → Phiên bản mới**, nếu không link /exec vẫn chạy bản cũ.

## Câu hỏi thường gặp

- **Quên mật khẩu admin?** Mở trang tính `NguoiDung`, xóa dòng admin của bạn khi không còn admin nào khác → mở webapp sẽ hiện lại màn hình tạo quản trị (cần mã kích hoạt).
- **Tính nước theo người?** Cài đặt → Cách tính nước → *Theo đầu người*. Khi đó màn hình ghi chỉ số chỉ còn cột điện.
- **Tháng đầu vào ở giữa tháng?** Sau khi lập hóa đơn, mở hóa đơn → nhập **Giảm trừ** số tiền tương ứng.
- **Hóa đơn nhập nhầm chỉ số?** Nhập lại chỉ số và bấm lưu — hóa đơn được cập nhật, số tiền đã thu giữ nguyên.
