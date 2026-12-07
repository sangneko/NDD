# Những Đêm Đông — Trang đọc truyện

Trang web đọc truyện đơn giản cho Page “Những Đêm Đông”.
Truyện dài “Mùa Đông Của Hạ”, mỗi tối 20h30 một tập, đọc miễn phí.

## Các file

- `index.html` — trang chính
- `style.css` — giao diện (nền xanh đậm, chữ trắng, điểm vàng)
- `app.js` — đọc `stories.json` rồi hiển thị, không chứa nội dung truyện
- `stories.json` — **toàn bộ nội dung truyện nằm ở đây, chỉ 1 file này thôi**
- `.nojekyll` — để GitHub Pages không bỏ qua file

## Thêm tập mới / thêm truyện mới

Chỉ sửa `stories.json`, không cần sửa file nào khác.

Thêm một tập mới vào cuối danh sách `episodes` của truyện đó:

```json
{
  "number": 4,
  "title": "Tên tập mới",
  "date": "2026-12-08",
  "facebook_url": "https://www.facebook.com/...",
  "status": "published",
  "paragraphs": [
    "Đoạn 1 của tập mới.",
    "Đoạn 2 của tập mới."
  ]
}
```

Muốn tập chưa đăng thì để `"status": "coming_soon"` và `"paragraphs": []`,
trang sẽ hiện “Sắp ra” và chưa cho đọc.

Thêm một truyện khác thì thêm một mục mới vào danh sách `stories`,
với `id` riêng, `title`, `description` và `episodes` như trên.

Lưu ý: giữ nguyên cấu trúc, đừng đổi tên các trường trong `stories.json`.

## Bật GitHub Pages

1. Đẩy toàn bộ file trong thư mục này lên repo GitHub.
2. Trên GitHub, vào Settings → Pages.
3. Ở mục Build and deployment, chọn Source là “Deploy from a branch”,
   Branch chọn `main`, thư mục chọn `/ (root)`, rồi bấm Save.
4. Đợi vài phút, trang sẽ chạy ở địa chỉ dạng
   `https://<tên-tài-khoản>.github.io/<tên-repo>/`.

## Chống copy

Trang tắt bôi đen, chuột phải, copy/cắt và một số phím tắt trên phần
nội dung truyện. Đây chỉ là biện pháp chống sao chép cơ bản, không chặn
được mọi cách.
