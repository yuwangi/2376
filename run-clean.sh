#!/usr/bin/env bash
set -e

# ⚠️  警告：此脚本会删除所有数据卷（含数据库记录和上传文件）！
# ⚠️  WARNING: This script removes ALL Docker volumes (database + uploads data)!
# ⚠️  仅在需要完整重建环境时使用，生产环境请勿轻易执行！
echo "⚠️  警告：即将删除所有数据并重建容器..."
echo "   数据库记录、上传照片均将被 清空 ！"
echo ""
read -p "确认继续？输入 yes 继续：" confirm
if [ "$confirm" != "yes" ]; then
  echo "已取消。"
  exit 0
fi

echo "🧹 清空数据卷并重建"
docker compose down -v && docker compose up --build -d
