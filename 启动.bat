@echo off
chcp 65001 >nul
title A股盘后复盘工具

echo.
echo ========================================
echo     A股盘后复盘工具
echo ========================================
echo.

REM 获取当前脚本所在目录
set "SCRIPT_DIR=%~dp0"

REM 检查Python是否安装
where python >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到Python
    echo.
    echo 请先安装Python 3.x:
    echo https://www.python.org/downloads/
    echo.
    echo 安装时请勾选 "Add Python to PATH"
    echo.
    pause
    exit /b 1
)

echo [√] Python已安装
python --version
echo.

REM 设置端口
set PORT=8899

REM 切换到脚本目录
cd /d "%SCRIPT_DIR%"

echo [√] 正在启动服务器...
echo.
echo ========================================
echo     服务器启动说明
echo ========================================
echo.
echo 访问地址: http://localhost:%PORT%
echo.
echo 提示:
echo   - 将打开两个窗口
echo   - 一个是服务器（请勿关闭）
echo   - 一个是浏览器（可以正常使用）
echo   - 关闭服务器窗口即可停止服务
echo.
echo ========================================
echo.

REM 等待1秒
timeout /t 1 /nobreak >nul

REM 自动打开浏览器
start http://localhost:%PORT%

REM 启动Python服务器（会保持窗口打开）
echo [√] 浏览器已打开，正在启动服务器...
echo.
python server.py

pause
