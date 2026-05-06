"""
CloudMusic Web Player 后端服务入口
基于 FastAPI 框架，提供音乐播放器所需的全部 REST API

启动方式：
    uvicorn backend.main:app --host 0.0.0.0 --port 8080 --reload
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from backend.config import CORS_ORIGINS, MUSIC_DIR, COVERS_DIR, AVATARS_DIR, BASE_DIR
from backend.routers import song, artist, album, playlist, search, recommend

# 创建 FastAPI 应用实例
app = FastAPI(
    title="CloudMusic API",
    description="基于 FastAPI 的在线音乐播放器后端服务",
    version="1.0.0",
)

# 配置 CORS 中间件，允许前端开发服务器跨域访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册所有 API 路由
app.include_router(recommend.router)
app.include_router(song.router)
app.include_router(artist.router)
app.include_router(album.router)
app.include_router(playlist.router)
app.include_router(search.router)

# 挂载静态文件目录：音频、封面、头像
# 确保目录存在后再挂载
for directory, route in [
    (MUSIC_DIR, "/music"),
    (COVERS_DIR, "/covers"),
    (AVATARS_DIR, "/avatars"),
]:
    directory.mkdir(parents=True, exist_ok=True)
    app.mount(route, StaticFiles(directory=str(directory)), name=route.lstrip("/"))

# 挂载前端构建产物（生产模式）
frontend_dist = BASE_DIR / "frontend" / "dist"
if frontend_dist.exists():
    app.mount("/", StaticFiles(directory=str(frontend_dist), html=True), name="frontend")


@app.get("/api/v1/health")
def health_check():
    """健康检查接口，用于确认服务是否正常运行"""
    return {"code": 200, "message": "ok", "data": {"status": "running"}}
