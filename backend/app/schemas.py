"""
Pydantic 数据验证模型
"""
from pydantic import BaseModel, Field, field_validator
from typing import Optional


class PhotoCreate(BaseModel):
    """
    创建照片的请求模型
    """
    title: str = Field(..., min_length=1, max_length=100, description="照片标题")
    description: Optional[str] = Field(None, max_length=500, description="照片描述")

    @field_validator('title')
    @classmethod
    def title_must_not_be_empty(cls, v: str) -> str:
        """验证标题不能为空或只包含空格"""
        if not v or not v.strip():
            raise ValueError('标题不能为空')
        return v.strip()


class PhotoResponse(BaseModel):
    """
    照片响应模型
    """
    id: int
    title: str
    description: Optional[str]
    file_path: str
    file_name: str
    file_size: int
    upload_time: str
    uploader_id: Optional[int] = None
    uploader_name: Optional[str] = None

    class Config:
        from_attributes = True


class MessageResponse(BaseModel):
    """
    通用消息响应
    """
    message: str
    success: bool = True


# ── 用户相关 ──────────────────────────────────────────────

class UserRegister(BaseModel):
    """注册请求"""
    username: str = Field(..., min_length=2, max_length=50, description="用户名（2-50字符）")
    password: str = Field(..., min_length=6, max_length=100, description="密码（至少6位）")

    @field_validator('username')
    @classmethod
    def username_valid(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError('用户名不能为空')
        return v


class UserLogin(BaseModel):
    """登录请求"""
    username: str = Field(..., description="用户名")
    password: str = Field(..., description="密码")


class TokenResponse(BaseModel):
    """登录成功响应"""
    access_token: str
    token_type: str = "Bearer"
    username: str
    user_id: int


class UserInfo(BaseModel):
    """用户信息"""
    id: int
    username: str
    created_at: str
