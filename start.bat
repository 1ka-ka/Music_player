@echo off
chcp 65001 >nul

echo.
echo   ========================================
echo     CloudMusic Web Player - 一键启动
echo   ========================================
echo.

cd /d %~dp0

:: ========== 检查 Python ==========
where python >nul 2>&1
if %errorlevel% neq 0 (
    echo   [错误] 未检测到 Python，请先安装 Python 3.10+
    echo   下载地址: https://www.python.org/downloads/
    pause
    exit /b 1
)
echo   [OK] Python 已安装

:: ========== 检查 Node.js ==========
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo   [错误] 未检测到 Node.js，请先安装 Node.js 18+
    echo   下载地址: https://nodejs.org/
    pause
    exit /b 1
)
echo   [OK] Node.js 已安装

:: ========== 检查虚拟环境 ==========
if exist "venv\Scripts\python.exe" (
    if exist "venv\Lib\site-packages\fastapi" (
        echo   [1/4] 虚拟环境和依赖已就绪
        goto :skip_venv
    ) else (
        echo   [1/4] 虚拟环境存在但依赖缺失，重建中...
        rmdir /s /q venv 2>nul
    )
)

echo   [1/4] 创建 Python 虚拟环境...
python -m venv venv
if not exist "venv\Scripts\python.exe" (
    echo   [错误] 虚拟环境创建失败，请检查 Python 安装
    pause
    exit /b 1
)
echo   [OK] 虚拟环境创建成功

:skip_venv

:: ========== 安装后端依赖 ==========
if not exist "venv\Lib\site-packages\fastapi" (
    echo   [2/4] 安装后端依赖（使用清华镜像源）...
    venv\Scripts\python.exe -m pip install --disable-pip-version-check -i https://pypi.tuna.tsinghua.edu.cn/simple -r backend\requirements.txt
    if %errorlevel% neq 0 (
        echo   [警告] 清华源失败，尝试阿里云镜像源...
        venv\Scripts\python.exe -m pip install --disable-pip-version-check -i https://mirrors.aliyun.com/pypi/simple/ -r backend\requirements.txt
    )
    if not exist "venv\Lib\site-packages\fastapi" (
        echo   [错误] 后端依赖安装失败
        pause
        exit /b 1
    )
    echo   [OK] 后端依赖安装完成
) else (
    echo   [2/4] 后端依赖已安装，跳过
)

:: ========== 检查前端依赖 ==========
if not exist "frontend\node_modules" (
    echo   [3/4] 安装前端依赖（首次运行，可能需要几分钟）...
    cd frontend
    call npm install
    cd ..
) else (
    echo   [3/4] 前端依赖已存在
)

:: ========== 检查静态资源 ==========
if not exist "assets\music\song_001.wav" (
    echo   [3.5/4] 生成示例音频和图片资源...
    venv\Scripts\python.exe generate_placeholders.py 2>nul
    venv\Scripts\python.exe generate_audio.py 2>nul
) else (
    echo   [3.5/4] 静态资源已存在
)

:: ========== 启动服务 ==========
echo   [4/4] 启动服务...
echo.

start "CloudMusic Backend" cmd /k "cd /d %~dp0 && venv\Scripts\python.exe -m uvicorn backend.main:app --host 0.0.0.0 --port 8080 --reload"

timeout /t 2 /nobreak >nul

start "CloudMusic Frontend" cmd /k "cd /d %~dp0\frontend && npm run dev"

echo.
echo   ========================================
echo     服务启动成功！
echo.
echo     前端页面: http://localhost:3000
echo     后端 API: http://localhost:8080
echo     API 文档:  http://localhost:8080/docs
echo   ========================================
echo.

echo   正在等待服务就绪，即将打开浏览器...
timeout /t 5 /nobreak >nul

start http://localhost:3000

echo.
echo   按任意键关闭此窗口（服务将继续运行）...
pause >nul
