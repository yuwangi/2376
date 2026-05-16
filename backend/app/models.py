"""
数据库模型定义
"""
from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base


class User(Base):
    """
    用户模型
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(50), unique=True, nullable=False, index=True, comment="用户名")
    password_hash = Column(String(200), nullable=False, comment="密码哈希")
    created_at = Column(DateTime, default=datetime.now, comment="注册时间")

    # 关联照片
    photos = relationship("Photo", back_populates="uploader")

    def to_dict(self):
        return {
            "id": self.id,
            "username": self.username,
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M:%S") if self.created_at else None
        }


class Photo(Base):
    """
    照片模型
    """
    __tablename__ = "photos"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(100), nullable=False, comment="照片标题")
    description = Column(Text, nullable=True, comment="照片描述")
    file_path = Column(String(500), nullable=False, comment="文件存储路径")
    file_name = Column(String(200), nullable=False, comment="文件名")
    file_size = Column(Integer, nullable=False, comment="文件大小(字节)")
    upload_time = Column(DateTime, default=datetime.now, comment="上传时间")
    uploader_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True, comment="上传者用户ID")

    # 关联用户
    uploader = relationship("User", back_populates="photos")

    def to_dict(self):
        """转换为字典格式"""
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "file_path": self.file_path,
            "file_name": self.file_name,
            "file_size": self.file_size,
            "upload_time": self.upload_time.strftime("%Y-%m-%d %H:%M:%S") if self.upload_time else None,
            "uploader_id": self.uploader_id,
            "uploader_name": self.uploader.username if self.uploader else None
        }
