@echo off
chcp 65001 >nul
echo ============================================
echo   CloudMusic Web Player - 构建脚本
echo ============================================
echo.

echo [1/3] 安装后端依赖...
cd /d %~dp0
call venv\Scripts\activate
pip install -r backend\requirements.txt

echo.
echo [2/3] 安装前端依赖...
cd frontend
call npm install

echo.
echo [3/3] 构建前端生产版本...
call npm run build

echo.
echo ============================================
echo   构建完成！
echo   运行 start.bat 启动服务
echo ============================================
pause
