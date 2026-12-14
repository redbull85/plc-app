#!/bin/bash
# ============================================================
# Script tải kinh văn Pháp Luân Đại Pháp bằng curl
# Chạy: bash tools/download-manual.sh
# ============================================================

set -e
OUTDIR="data/raw_html"
mkdir -p "$OUTDIR"

echo "════════════════════════════════════════════════"
echo "  TẢI KINH VĂN PHÁP LUÂN ĐẠI PHÁP"
echo "════════════════════════════════════════════════"

# Hàm tải 1 sách
download_book() {
  local name="$1"
  local url="$2"
  echo ""
  echo "📖 Đang tải: $name"
  echo "   URL: $url"
  curl -sL "$url" -o "$OUTDIR/$name.html" && echo "   ✅ OK" || echo "   ❌ Lỗi"
  sleep 1
}

# ===== SÁCH CHÍNH =====
download_book "chuyen-phap-luan" "https://vn.falundafa.org/book/zfl_2024_html/index.html"
download_book "phap-luan-cong" "https://vi.falundafa.org/book/flg_html/index.html"
download_book "chuyen-phap-luan-2" "https://vi.falundafa.org/book/zfl2_hv_html/index.html"
download_book "dai-vien-man-phap" "https://vi.falundafa.org/book/dymf_html/index.html"
download_book "nghia-giai" "https://vi.falundafa.org/book/nghia_giai_html/index.html"

# ===== TINH TẤN YẾU CHỈ =====
download_book "tinh-tan-yeu-chi" "https://vi.falundafa.org/book/jjyz_html/index.html"
download_book "tinh-tan-yeu-chi-2" "https://vi.falundafa.org/book/jjyz2_html/index.html"
download_book "tinh-tan-yeu-chi-3" "https://vi.falundafa.org/book/jjyz3_html/index.html"

# ===== HỒNG NGÂM =====
download_book "hong-ngam" "https://vi.falundafa.org/book/hongyin_html/index.html"
download_book "hong-ngam-2" "https://vi.falundafa.org/book/hongyin2_html/index.html"
download_book "hong-ngam-3" "https://vi.falundafa.org/book/hongyin3_html/index.html"
download_book "hong-ngam-4" "https://vi.falundafa.org/book/hongyin4_html/index.html"

# ===== GIẢNG PHÁP TẠI CÁC NƠI =====
for i in $(seq 1 11); do
  download_book "giang-phap-$i" "https://vi.falundafa.org/book/gpcn${i}_html/index.html"
done

# ===== ĐẠO HÀNG =====
download_book "dao-hang" "https://vi.falundafa.org/book/daohang_html/index.html"

echo ""
echo "════════════════════════════════════════════════"
echo "  Đã tải xong! Các file HTML nằm trong: $OUTDIR/"
echo ""
echo "  Tiếp theo chạy: node tools/download-scriptures.js"
echo "  để chuyển sang scriptures.json"
echo "════════════════════════════════════════════════"
