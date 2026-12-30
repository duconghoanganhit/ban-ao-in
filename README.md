# Bán Áo In — Kế hoạch shop áo POD 30 ngày

Web tĩnh một trang (HTML + CSS + JS thuần, không cần build) gồm 5 phần:

1. **Tiền**: máy tính lời/lỗ theo giá bán, giá xưởng, ship, ngân sách ads, CPC, tỉ lệ chuyển đổi, tỉ lệ hoàn COD.
2. **Thời gian**: lộ trình 30 ngày + vòng đời một đơn hàng.
3. **Con người**: vai trò, số giờ/tuần, khi nào nên thuê người, chân dung khách hàng.
4. **Tâm lý**: 6 động lực mua hàng và cách áp dụng.
5. **Thử thách mua hàng**: mô phỏng 1.000 khách đi qua phễu, bật/tắt rào cản, đưa tỉ lệ chuyển đổi sang phần Tiền.

## Chạy thử

```bash
python3 -m http.server 8080
# mở http://localhost:8080
```

## Đưa lên mạng miễn phí (GitHub Pages)

Settings → Pages → Source: `Deploy from a branch` → chọn `main` / `root` → Save.
Web sẽ có ở `https://<tên-tài-khoản>.github.io/ban-ao-in/`.

## Chỉnh số liệu

- Giá trị mặc định của thanh trượt: thuộc tính `value` trong `index.html`.
- Danh sách rào cản và mức ảnh hưởng: mảng `FRICTIONS` trong `app.js`.
- Checklist: mảng `TODOS` trong `app.js`.
