#!/usr/bin/env bash
set -e

# 普通重启：保留数据卷（数据库记录和上传文件不会丢失）
# 如需清空所有数据重建，请使用 run-clean.sh
echo "🔄 停掉旧容器并重启（保留数据）"
docker compose down && docker compose up --build -d
