"""
数据库连接模块
使用 SQLAlchemy 创建异步/同步数据库引擎和会话工厂
提供 get_db 依赖注入函数供 FastAPI 路由使用
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from backend.config import DATABASE_URL

# 创建同步数据库引擎，启用连接池和中文编码
engine = create_engine(
    DATABASE_URL,
    pool_size=10,
    max_overflow=20,
    pool_recycle=3600,
    echo=False,
)

# 创建会话工厂，每个请求获取独立会话
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 声明式基类，所有 Model 继承此类
Base = declarative_base()


def get_db():
    """
    FastAPI 依赖注入：获取数据库会话
    请求结束后自动关闭会话，确保连接释放
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
