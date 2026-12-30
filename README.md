# Bán Áo In — Shop POD 0 đồng tại TP. Thủ Đức

Web tĩnh (HTML + CSS + JS thuần, không database, không cần build) gồm 2 trang:

- **Trang chủ (`/`)** — Cửa hàng áo thun POD từ 1 chiếc & công cụ tạo mẫu gửi khách:
  - 8 mẫu sát ngách ra đơn nhanh (Tiệc & Nhóm, Thể thao/Pickleball, Thú cưng, Nghề nghiệp, Quê hương, Gia đình, Sinh viên, Câu chữ) + Tự thiết kế chữ/ảnh.
  - **Tải ảnh mẫu (PNG) 1 chạm** & **Copy link có sẵn tên khách** (`?m=...&t=...&c=...` hoặc `?studio=1&...`).
  - Tự tính giảm combo nhóm (**2–4 áo −20k/áo + Freeship**, **≥5 áo −40k/áo + Freeship**), cọc 50% + COD hoặc CK 100% (−15k), hiện mã **VietQR** & copy đơn mở Zalo.
  - Không dùng đánh giá ảo; thay bằng **4 bước đặt áo minh bạch** (chụp ảnh áo thật trước khi giao).
- **Trung tâm vận hành (`/ke-hoach/`)** — Tính dòng tiền 0 đồng (kiểm tra tiền cọc đủ trả xưởng), danh sách 4 xưởng in từ 1 áo tại TP.HCM/Thủ Đức, kho kịch bản Copy-dán, **Sổ đơn mini** (`localStorage` + xuất file CSV mở Excel), lộ trình mở rộng & checklist 7 ngày.

## Chỉ cần sửa 3 chỗ trong `CONFIG` (`shop.js`)

Mở đầu file [shop.js](shop.js) và sửa `CONFIG`:

1. `phone` và `zalo`: số Zalo/hotline thật của bạn.
2. `bank`: `{ id: "MB", account: "SO_TK", name: "TEN CHU TK" }` để web tự hiện mã VietQR nhận cọc 50%.
3. Giá/ship nếu cần đổi theo báo giá chính thức của xưởng (`shipFee`, `studioPrice`, `PRODUCTS`).

## Chạy thử tại máy

```bash
python3 -m http.server 8080
# Cửa hàng & tạo mẫu PNG: http://localhost:8080/
# Trung tâm vận hành 0đ: http://localhost:8080/ke-hoach/
```

## Đưa lên mạng miễn phí (GitHub Pages)

Vào **Settings → Pages** → Source: `Deploy from a branch` → chọn `main` / `/ (root)` → **Save**.
- Cửa hàng: `https://<tên-tài-khoản>.github.io/ban-ao-in/`
- Trung tâm vận hành: `https://<tên-tài-khoản>.github.io/ban-ao-in/ke-hoach/`
