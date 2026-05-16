"""
FastAPI 主应用入口
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import logging

from .database import init_db
from .api.photos import router as photos_router
from .api.users import router as users_router

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    logger.info("应用启动中...")
    init_db()
    logger.info("数据库初始化完成")
    yield
    logger.info("应用关闭")


# 创建 FastAPI 应用
app = FastAPI(
    title="照片墙 API",
    description="微信小程序照片墙后端接口",
    version="1.0.0",
    lifespan=lifespan
)

# 配置 CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境应该限制具体域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 挂载静态文件目录
app.mount("/uploads", StaticFiles(directory="/app/uploads"), name="uploads")

# 注册路由
app.include_router(photos_router)
app.include_router(users_router)


@app.get("/", tags=["健康检查"])
def root():
    """根路径"""
    return {"message": "照片墙 API 服务运行中", "status": "ok"}


@app.get("/health", tags=["健康检查"])
def health_check():
    """健康检查接口"""
    return {"status": "healthy"}
