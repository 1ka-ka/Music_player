@echo off
chcp 65001 >nul
echo ============================================
echo   CloudMusic Web Player - 启动脚本
echo ============================================
echo.

echo [1/2] 启动后端服务...
start "CloudMusic Backend" cmd /k "cd /d %~dp0 && venv\Scripts\activate && uvicorn backend.main:app --host 0.0.0.0 --port 8080 --reload"

echo [2/2] 启动前端开发服务器...
start "CloudMusic Frontend" cmd /k "cd /d %~dp0\frontend && npm run dev"

echo.
echo 后端服务: http://localhost:8080
echo 前端页面: http://localhost:3000
echo API 文档: http://localhost:8080/docs
echo.
echo 按任意键退出此窗口（服务将继续运行）...
pause >nul
