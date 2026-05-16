"""
照片相关API接口
"""
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
import logging
from pathlib import Path

from ..database import get_db
from ..models import Photo, User
from ..schemas import PhotoResponse, MessageResponse
from ..auth import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/photos", tags=["照片管理"])

# 上传目录配置
UPLOAD_DIR = Path("/app/uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# 允许的文件类型
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


def validate_image(file: UploadFile) -> None:
    """验证上传的图片文件"""
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"不支持的文件类型，仅支持: {', '.join(ALLOWED_EXTENSIONS)}"
        )


@router.post("/", response_model=PhotoResponse, summary="上传照片（需登录）")
async def upload_photo(
    file: UploadFile = File(..., description="照片文件"),
    title: str = Form(..., min_length=1, max_length=100, description="照片标题"),
    description: str = Form(None, max_length=500, description="照片描述"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    上传照片接口（需要登录）

    - **file**: 照片文件（支持jpg、jpeg、png、gif）
    - **title**: 照片标题（必填，1-100字符）
    - **description**: 照片描述（可选，最多500字符）
    """
    try:
        validate_image(file)

        if not title or not title.strip():
            raise HTTPException(status_code=400, detail="标题不能为空")

        file_content = await file.read()
        file_size = len(file_content)

        if file_size > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail=f"文件过大，最大支持 {MAX_FILE_SIZE / 1024 / 1024:.0f}MB"
            )

        file_ext = Path(file.filename).suffix.lower()
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        file_path = UPLOAD_DIR / unique_filename

        with open(file_path, "wb") as f:
            f.write(file_content)

        photo = Photo(
            title=title.strip(),
            description=description.strip() if description else None,
            file_path=f"/uploads/{unique_filename}",
            file_name=file.filename,
            file_size=file_size,
            uploader_id=current_user.id
        )
        db.add(photo)
        db.commit()
        db.refresh(photo)

        logger.info(f"照片上传成功: {photo.id} - {photo.title} (用户: {current_user.username})")
        return PhotoResponse(**photo.to_dict())

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"上传照片失败: {str(e)}")
        raise HTTPException(status_code=500, detail=f"上传失败: {str(e)}")


@router.get("/", response_model=List[PhotoResponse], summary="获取照片列表（需登录）")
def get_photos(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取照片列表（需登录，仅限本人）"""
    try:
        photos = db.query(Photo).filter(Photo.uploader_id == current_user.id).order_by(Photo.upload_time.desc()).offset(skip).limit(limit).all()
        return [PhotoResponse(**photo.to_dict()) for photo in photos]
    except Exception as e:
        logger.error(f"获取照片列表失败: {str(e)}")
        raise HTTPException(status_code=500, detail=f"获取列表失败: {str(e)}")


@router.get("/{photo_id}", response_model=PhotoResponse, summary="获取照片详情（公开）")
def get_photo(photo_id: int, db: Session = Depends(get_db)):
    """获取单张照片详情（无需登录）"""
    photo = db.query(Photo).filter(Photo.id == photo_id).first()
    if not photo:
        raise HTTPException(status_code=404, detail="照片不存在")
    return PhotoResponse(**photo.to_dict())


@router.delete("/{photo_id}", response_model=MessageResponse, summary="删除照片（需登录，仅限本人）")
def delete_photo(
    photo_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    删除照片（需要登录）

    只能删除自己上传的照片，尝试删除他人照片将返回 403。
    """
    try:
        photo = db.query(Photo).filter(Photo.id == photo_id).first()
        if not photo:
            raise HTTPException(status_code=404, detail="照片不存在")

        # 身份校验：只允许上传者本人删除
        if photo.uploader_id and photo.uploader_id != current_user.id:
            logger.warning(
                f"拒绝删除: photo_id={photo_id}, "
                f"uploader_id={photo.uploader_id}, requester_id={current_user.id}"
            )
            raise HTTPException(status_code=403, detail="无权删除他人上传的照片")

        # 删除文件
        file_path = UPLOAD_DIR / Path(photo.file_path).name
        if file_path.exists():
            file_path.unlink()

        db.delete(photo)
        db.commit()

        logger.info(f"照片删除成功: {photo_id} (用户: {current_user.username})")
        return MessageResponse(message="删除成功", success=True)

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"删除照片失败: {str(e)}")
        raise HTTPException(status_code=500, detail=f"删除失败: {str(e)}")
