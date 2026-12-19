@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================================
echo   WhatsApp 截圖高清防糊工具 — 手機／網頁版 PWA 本機預覽
echo ============================================================
echo.
echo   電腦瀏覽器請開：http://localhost:8765
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
    for /f "tokens=1" %%b in ("%%a") do echo   同 Wi-Fi 手機可測試：http://%%b:8765
)
echo.
echo   提示：要啟用手機「加入主畫面」與「一鍵分享到 WhatsApp」，
echo   請將整個資料夾部署到免費 HTTPS（GitHub Pages / Cloudflare Pages / Netlify）。
echo   按 Ctrl+C 可關閉本機預覽伺服器。
echo ============================================================
start "" http://localhost:8765
python -m http.server 8765 --bind 0.0.0.0
