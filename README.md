# Những Đêm Đông — Trang đọc truyện

Trang web đọc truyện đơn giản cho Page “Những Đêm Đông”.
Truyện dài “Mùa Đông Của Hạ”, mỗi tối 20h30 một tập, đọc miễn phí.

## Các file

- `index.html` — file hiển thị ở ngoài, trang chính
- `style.css` — giao diện (nền xanh đậm, chữ trắng, điểm vàng)
- `app.js` — đọc mục lục rồi tải file truyện khi cần, không chứa nội dung truyện
- `stories.json` — mục lục thôi: tên truyện + danh sách tập (số tập, tên tập, ngày, link Facebook), không có nội dung truyện
- `stories/` — thư mục riêng chứa các truyện, mỗi truyện 1 thư mục riêng
  - `stories/mua-dong-cua-ha.json` — mục lục của truyện “Mùa Đông Của Hạ” (tên, mô tả, danh sách tập + link tới file từng tập)
  - `stories/mua-dong-cua-ha/tap-1.json`, `tap-2.json`, `tap-3.json` — mỗi tập 1 file riêng, trong đó tập đó có `paragraphs` riêng, không gom chung 1 cục
  - Mỗi tập có link riêng để copy gửi cho người khác, dạng `?story=mua-dong-cua-ha&tap=1`, nút “Copy link tập này” có sẵn trong trang đọc
- `.nojekyll` — để GitHub Pages không bỏ qua file

## Thêm tập mới / thêm truyện mới

Thêm một tập mới: tạo 1 file mới trong thư mục truyện, ví dụ `stories/mua-dong-cua-ha/tap-4.json`, rồi thêm một mục mới vào cuối danh sách `episodes` trong file `stories/mua-dong-cua-ha.json` và trong `stories.json`:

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

Rồi thêm mục tương tự (không có `paragraphs`) vào danh sách `episodes` trong `stories.json` để trang chủ hiện tập đó.

Muốn tập chưa đăng thì để `"status": "coming_soon"` và `"paragraphs": []`,
trang sẽ hiện “Sắp ra” và chưa cho đọc.

Thêm một truyện khác: tạo 1 file mới trong `stories/`, ví dụ `stories/ten-truyen-moi.json`,
với `id`, `title`, `description` và `episodes` như trên, rồi thêm 1 mục vào `stories.json`
trỏ tới file đó qua trường `"file"`.

Lưu ý: giữ nguyên cấu trúc, đừng đổi tên các trường.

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
