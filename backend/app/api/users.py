"""
用户注册/登录 API
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import bcrypt
import logging

from ..database import get_db
from ..models import User
from ..schemas import UserRegister, UserLogin, TokenResponse, UserInfo
from ..auth import create_access_token, get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/users", tags=["用户认证"])


def hash_password(password: str) -> str:
    """使用 bcrypt 哈希密码"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def verify_password(plain: str, hashed: str) -> bool:
    """验证密码"""
    return bcrypt.checkpw(plain.encode('utf-8'), hashed.encode('utf-8'))


@router.post("/register", response_model=TokenResponse, summary="注册")
def register(body: UserRegister, db: Session = Depends(get_db)):
    """
    用户注册

    - **username**: 用户名（2-50字符，唯一）
    - **password**: 密码（至少6位）

    注册成功后直接返回 JWT token，免去二次登录。
    """
    # 检查用户名是否已存在
    existing = db.query(User).filter(User.username == body.username).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="用户名已被使用，请换一个"
        )

    user = User(
        username=body.username,
        password_hash=hash_password(body.password)
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.username)
    logger.info(f"新用户注册: {user.username} (id={user.id})")

    return TokenResponse(
        access_token=token,
        username=user.username,
        user_id=user.id
    )


@router.post("/login", response_model=TokenResponse, summary="登录")
def login(body: UserLogin, db: Session = Depends(get_db)):
    """
    用户登录，返回 JWT token
    """
    user = db.query(User).filter(User.username == body.username).first()
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名或密码错误"
        )

    token = create_access_token(user.id, user.username)
    logger.info(f"用户登录: {user.username} (id={user.id})")

    return TokenResponse(
        access_token=token,
        username=user.username,
        user_id=user.id
    )


@router.get("/me", response_model=UserInfo, summary="获取当前用户信息")
def get_me(current_user: User = Depends(get_current_user)):
    """
    获取当前登录用户的信息（需要 Bearer token）
    """
    return UserInfo(**current_user.to_dict())
