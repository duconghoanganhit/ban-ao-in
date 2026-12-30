# Bán Áo In

Web tĩnh (HTML + CSS + JS thuần, không cần build) gồm 2 phần:

- **Trang chủ (`/`)** — Cửa hàng áo thun POD đơn giản, nhanh, thân thiện người Việt (tham khảo bố cục Casetify):
  - Lọc mẫu theo chủ đề, xem áo đổi màu và **in thêm tên/tên tỉnh trực tiếp trên áo**.
  - **Tự thiết kế áo**: nhập 2 dòng chữ, chọn font tiếng Việt, màu chữ, màu áo, tải ảnh riêng.
  - **Gợi ý size theo chiều cao / cân nặng**, tự nhớ cho lần chọn sau.
  - **Giỏ hàng & thanh trượt freeship**, đặt hàng COD / chuyển khoản (kiểm tra SĐT Việt Nam), hiện ngày nhận dự kiến, nút **Chat Zalo** kèm copy sẵn nội dung đơn.
  - Lưu giỏ và thông tin khách trên trình duyệt.
- **Trang kế hoạch (`/ke-hoach/`)** — Bảng tính tiền lời/lỗ (gồm cả COD hoàn), lộ trình 30 ngày, con người, tâm lý mua hàng, phễu thử thách mua hàng và checklist.

## Cấu hình nhanh (trong `shop.js`)

Mở đầu file `shop.js` và sửa `CONFIG`:

- `shopName`: tên shop
- `phone`, `zalo`: hotline và số Zalo nhận đơn
- `freeshipFrom`, `shipFee`, `studioPrice`: mức freeship, phí ship, giá áo tự thiết kế
- `orderWebhook`: *(tùy chọn)* dán URL Google Apps Script (Web App) để đơn tự ghi về Google Sheets; để trống thì khách đặt xong vẫn có mã đơn và copy gửi qua Zalo.

Danh sách sản phẩm ở mảng `PRODUCTS` trong `shop.js`. Ảnh hero đã nén WebP trong `assets/`.

## Chạy thử

```bash
python3 -m http.server 8080
# Trang bán hàng: http://localhost:8080/
# Trang kế hoạch: http://localhost:8080/ke-hoach/
```

## Đưa lên mạng miễn phí (GitHub Pages)

Vào **Settings → Pages** → Source: `Deploy from a branch` → chọn `main` / `/ (root)` → **Save**.
Web sẽ chạy ở `https://<tên-tài-khoản>.github.io/ban-ao-in/` (và trang kế hoạch ở `/ban-ao-in/ke-hoach/`).
