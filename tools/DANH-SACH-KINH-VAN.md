# DANH SÁCH TOÀN BỘ KINH VĂN PHÁP LUÂN ĐẠI PHÁP (Tiếng Việt)

Nguồn chính thức: https://vi.falundafa.org/falun-dafa-books.html

---

## 1. SÁCH CHÍNH

| # | Tên sách | Đọc online | PDF |
|---|----------|-----------|-----|
| 1 | **Chuyển Pháp Luân** (sách chính, 9 bài giảng + Luận Ngữ) | vn.falundafa.org/book/zfl_2024_html/index.html | vn.falundafa.org/book/zfl_vn_2024.pdf |
| 2 | **Pháp Luân Công** (sách nhập môn) | vi.falundafa.org/book/flg_html/index.html | - |
| 3 | **Chuyển Pháp Luân (Quyển II)** | vi.falundafa.org/book/zfl2_hv_html/index.html | - |
| 4 | **Chuyển Pháp Luân Pháp Giải** | - | vn.falundafa.org/book/phap_giai_2025.pdf |
| 5 | **Pháp Luân Đại Pháp Nghĩa Giải** | vi.falundafa.org/book/nghia_giai_html/index.html | - |
| 6 | **Đại Viên Mãn Pháp** | vi.falundafa.org/book/dymf_html/index.html | - |

## 2. TINH TẤN YẾU CHỈ (Yếu Chỉ Tu Luyện)

| # | Tên sách | Đọc online |
|---|----------|-----------|
| 7 | **Tinh Tấn Yếu Chỉ** | vi.falundafa.org/book/jjyz_html/index.html |
| 8 | **Tinh Tấn Yếu Chỉ II** | vi.falundafa.org/book/jjyz2_html/index.html |
| 9 | **Tinh Tấn Yếu Chỉ III** | vi.falundafa.org/book/jjyz3_html/index.html |

## 3. HỒNG NGÂM (Thơ)

| # | Tên sách | Đọc online | PDF |
|---|----------|-----------|-----|
| 10 | **Hồng Ngâm** | vi.falundafa.org/book/hongyin_html/index.html | vi.falundafa.org/book/HongYin_2024.pdf |
| 11 | **Hồng Ngâm II** | vi.falundafa.org/book/hongyin2_html/index.html | vi.falundafa.org/book/hongyin2_2024-01-03.pdf |
| 12 | **Hồng Ngâm III** | vi.falundafa.org/book/hongyin3_html/index.html | vi.falundafa.org/book/hongyin3-vn-t1.pdf |
| 13 | **Hồng Ngâm IV** | vi.falundafa.org/book/hongyin4_html/index.html | - |

## 4. GIẢNG PHÁP TẠI CÁC NƠI

| # | Tên sách | Đọc online |
|---|----------|-----------|
| 14 | **Giảng Pháp tại các nơi I** | vi.falundafa.org/book/gpcn1_html/index.html |
| 15 | **Giảng Pháp tại các nơi II** | vi.falundafa.org/book/gpcn2_html/index.html |
| 16 | **Giảng Pháp tại các nơi III** | vi.falundafa.org/book/gpcn3_html/index.html |
| 17 | **Giảng Pháp tại các nơi IV** | vi.falundafa.org/book/gpcn4_html/index.html |
| 18 | **Giảng Pháp tại các nơi V** | vi.falundafa.org/book/gpcn5_html/index.html |
| 19 | **Giảng Pháp tại các nơi VI** | vi.falundafa.org/book/gpcn6_html/index.html |
| 20 | **Giảng Pháp tại các nơi VII** | vi.falundafa.org/book/gpcn7_html/index.html |
| 21 | **Giảng Pháp tại các nơi VIII** | vi.falundafa.org/book/gpcn8_html/index.html |
| 22 | **Giảng Pháp tại các nơi IX** | vi.falundafa.org/book/gpcn9_html/index.html |
| 23 | **Giảng Pháp tại các nơi X** | vi.falundafa.org/book/gpcn10_html/index.html |
| 24 | **Giảng Pháp tại các nơi XI** | vi.falundafa.org/book/gpcn11_html/index.html |

## 5. CÁC BÀI GIẢNG PHÁP KHÁC

| # | Tên | Link |
|---|-----|------|
| 25 | **Đạo Hàng** | vi.falundafa.org/book/daohang_html/index.html |

## 6. KINH VĂN MỚI (Bài viết gần đây)

Trang tổng hợp kinh văn mới: vi.falundafa.org/falun-dafa-recent-writings.html

---

## HƯỚNG DẪN TẢI VÀ CHUYỂN ĐỔI

### Cách 1: Tự động (Khuyến nghị)

```bash
cd plc-app
node tools/download-scriptures.js
```

Script sẽ:
1. Tải mục lục từng sách
2. Tải nội dung từng chương
3. Chuyển HTML sang text thuần
4. Lưu vào `data/scriptures.json` (cho app)
5. Lưu vào `data/md/*.md` (file markdown riêng)

### Cách 2: Thủ công

1. Mở từng link ở bảng trên trong trình duyệt
2. Copy toàn bộ nội dung (Ctrl+A → Ctrl+C)
3. Paste vào file text
4. Lưu thành file .md trong thư mục `data/md/`
5. Chạy script chuyển đổi:

```bash
node tools/convert-md-to-json.js
```

### Cách 3: Tải PDF rồi chuyển

1. Tải PDF từ các link ở cột PDF
2. Dùng tool chuyển PDF sang text (ví dụ: pdf2text, Adobe Acrobat)
3. Chỉnh sửa và lưu vào thư mục `data/md/`

---

**Lưu ý:** Tất cả kinh văn đều được phân phối miễn phí bởi Pháp Luân Đại Pháp.
Nguồn chính thức: vi.falundafa.org và vn.falundafa.org
