# Power Up Island

Web học tiếng Anh cho bé lớp 2 (theo chương trình Power Up 1). Mỗi unit là một đảo, mỗi trạm là một màn game. Nội dung do giáo viên tự soạn, không chép từ sách.

## Chạy thử
```bash
python3 -m http.server 8000     # rồi mở http://localhost:8000
# mở khoá tất cả đảo/trạm để dạy: http://localhost:8000/?teacher=1
```
Đăng lên GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.

## Thiết kế đã chốt
- **Font:** monospace (Space Mono, dự phòng JetBrains Mono, Cascadia Mono, DejaVu Sans Mono). Cả bộ có chữ tiếng Việt có dấu.
- **Màu:** 6 màu tươi (san hô, vàng, mint, xanh trời, tím, hồng); mỗi đảo có 2 màu riêng trong `units.json` (`c1`, `c2`).
- **Đảo 2D/3D:** đổi `"view":"3d"` ↔ `"2d"` trong `data/units.json`.
- **Tách khuôn khỏi nội dung:** thêm unit chỉ cần thêm dữ liệu, không sửa code.
- **Không ghi âm giọng bé**, chỉ lưu sao trong trình duyệt (localStorage).
- Sau mỗi câu luôn hiện đáp án và giải thích tiếng Việt.

## Quy trình theo phase (xong phase nào, kiểm tra rồi mới sang phase sau)
| Phase | Việc | Trạng thái |
|---|---|---|
| 0 | Tạo repo, đẩy code, bật GitHub Pages | `git init && git add . && git commit -m "phase 0" && git push` |
| 1 | Bản đồ đảo, đường mòn, trạm, mở khoá, sao | **Có trong repo** (2 unit) |
| 2 | 5 loại trạm: thẻ từ, nghe chọn, xếp câu, đánh vần, kho báu | **Có trong repo** |
| 3 | To-do, lịch sử giờ làm, khu giáo viên (cần máy chủ: Firebase/Supabase) | Chưa làm |
| 4 | 5 linh vật, skin, cửa hàng, cấp độ | Chưa làm (đã chừa chỗ) |
| 5 | Game nhớ chữ và game mẫu câu nâng cao, ôn lặp lại 1-3-7 ngày | Chưa làm |
| 6 | Phát âm: tự nghe lại mình, phụ huynh chấm 3 mức | Chưa làm |
| 7 | Nạp Unit 3-9 và Hello bằng Prompt B | Chưa làm |

Mỗi phase: tạo nhánh `git checkout -b phase-N`, làm, thử trên laptop của bé, rồi `git merge`.

## Thêm unit mới
Sao chép một khối trong `data/units.json`, đổi `id`, màu, `words` ([từ, nghĩa, emoji]), `patterns` ([câu, nghĩa, mẹo]), `treasure`, `stations` (toạ độ x, y theo %).
