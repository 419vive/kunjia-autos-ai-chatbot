#!/usr/bin/env bash
# 把一張庫存實拍做成透明 PNG，給展車跑道用。
# 使用免費開源的 rembg，在自己的電腦跑，不上傳、不需要 API 金鑰。
# 第一次：pip install "rembg[cpu]"
# 用法：bash scripts/remove-runway-background.sh 原圖.jpg client/public/runway/40.png
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "用法：bash scripts/remove-runway-background.sh 原圖.jpg client/public/runway/車輛id.png"
  echo "完成後，在 shared/carRunway.ts 的 RUNWAY_CUTOUTS 加上這台車的 id。"
  exit 1
fi

app_root="$(cd "$(dirname "$0")/.." && pwd)"
dest_dir="$app_root/client/public/runway"
case "$2" in
  *..*)
    echo "輸出路徑不能包含 .."
    exit 1
    ;;
esac
if [[ "$2" = /* ]]; then
  candidate="$2"
else
  candidate="$(pwd)/$2"
fi
canonical="$(python3 -c 'import os,sys; print(os.path.realpath(sys.argv[1]))' "$candidate")"
case "$canonical" in
  "$dest_dir"/*) ;;
  *)
    echo "輸出必須在 $dest_dir"
    exit 1
    ;;
esac
if ! command -v rembg >/dev/null 2>&1; then
  echo "找不到 rembg。請先執行：pip install \"rembg[cpu]\""
  echo "這是免費開源程式，模型會下載到你自己的電腦。"
  exit 1
fi

mkdir -p "$(dirname "$canonical")"
rembg i "$1" "$canonical"
echo "完成：$canonical"
echo "下一步：在 shared/carRunway.ts 加上 \"車輛id\": \"/runway/車輛id.png\""
