/**
 * WhatsApp 截圖高清防糊前端影像強化引擎（100% 瀏覽器本機 Canvas 離線運算）
 *
 * 與 Windows 桌面版保持一致的核心防糊策略：
 * 1. 智慧跨過 WhatsApp HD 門檻（長邊 >= 2200px 且總像素 >= 2.2MP），同時控制在安全上限（<= 3840px 及 iOS Safari 記憶體安全線 <= 14.5MP）。
 * 2. 文字／介面模式使用整數倍點對點放大（imageSmoothingEnabled = false），保留 1px 銳利字體筆畫抵抗 JPEG 4:2:0 壓縮。
 * 3. 照片／混合模式使用高品質插值 + 輕量 3×3 銳化濾鏡。
 * 4. 細長截圖自動依邊緣背景中位色補邊，避免 WhatsApp 過度壓縮短邊。
 */

const EXTREME_ASPECT_THRESHOLD = 3.2;
const TARGET_PADDED_ASPECT = 2.8;
const MAX_INT_SCALE = 6;
// iOS Safari 單一 Canvas 上限約 16.7M 像素，保留安全餘裕避免手機閃退
const MAX_TOTAL_PIXELS = 14_500_000;

/**
 * 將任意圖片繪製到純白底 Canvas 上（避免透明區在 WhatsApp 轉 JPEG 時變黑底）。
 */
function flattenToOpaqueCanvas(source) {
  const w = source.naturalWidth || source.videoWidth || source.width;
  const h = source.naturalHeight || source.videoHeight || source.height;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);
  return c;
}

/**
 * 取樣圖片四邊像素的中位數顏色（深色模式自動補深色、淺色模式自動補淺色）。
 */
function sampleBorderColor(canvas) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const data = ctx.getImageData(0, 0, w, h).data;
  const rs = [];
  const gs = [];
  const bs = [];

  const stepX = Math.max(1, Math.floor(w / 40));
  const stepY = Math.max(1, Math.floor(h / 40));

  const pushPx = (x, y) => {
    const idx = (y * w + x) * 4;
    rs.push(data[idx]);
    gs.push(data[idx + 1]);
    bs.push(data[idx + 2]);
  };

  for (let x = 0; x < w; x += stepX) {
    pushPx(x, 0);
    pushPx(x, h - 1);
  }
  for (let y = 0; y < h; y += stepY) {
    pushPx(0, y);
    pushPx(w - 1, y);
  }

  if (rs.length === 0) return "rgb(255, 255, 255)";
  rs.sort((a, b) => a - b);
  gs.sort((a, b) => a - b);
  bs.sort((a, b) => a - b);
  const mid = Math.floor(rs.length / 2);
  return `rgb(${rs[mid]}, ${gs[mid]}, ${bs[mid]})`;
}

/**
 * 細長截圖自動補邊。
 */
function padExtremeAspect(canvas) {
  const w = canvas.width;
  const h = canvas.height;
  if (w <= 0 || h <= 0) return { canvas, padded: false };

  const aspect = Math.max(w / h, h / w);
  if (aspect <= EXTREME_ASPECT_THRESHOLD) {
    return { canvas, padded: false };
  }

  const bg = sampleBorderColor(canvas);
  let targetW = w;
  let targetH = h;
  let dx = 0;
  let dy = 0;

  if (w > h) {
    targetH = Math.ceil(w / TARGET_PADDED_ASPECT);
    dy = Math.floor((targetH - h) / 2);
  } else {
    targetW = Math.ceil(h / TARGET_PADDED_ASPECT);
    dx = Math.floor((targetW - w) / 2);
  }

  const out = document.createElement("canvas");
  out.width = targetW;
  out.height = targetH;
  const ctx = out.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(canvas, dx, dy);
  return { canvas: out, padded: true };
}

/**
 * 計算在不超過 maxEdge 與 iOS 安全像素上限下的最大整數倍率。
 */
function chooseIntegerScale(w, h, cfg) {
  const longEdge = Math.max(w, h);
  if (longEdge >= cfg.maxEdge) return 1;

  const maxByEdge = Math.floor(cfg.maxEdge / longEdge);
  const maxByArea = Math.floor(Math.sqrt(MAX_TOTAL_PIXELS / Math.max(1, w * h)));
  const maxAllowed = Math.min(MAX_INT_SCALE, maxByEdge, maxByArea);
  if (maxAllowed <= 1) return 1;

  for (let k = 2; k <= maxAllowed; k++) {
    const newLong = longEdge * k;
    const newPixels = w * k * (h * k);
    if (newLong >= cfg.minHdEdge && newPixels >= cfg.minHdPixels) {
      return k;
    }
  }
  return maxAllowed;
}

/**
 * 計算照片／混合模式的連續縮放倍率。
 */
function chooseSmoothScale(w, h, cfg) {
  const longEdge = Math.max(w, h);
  const pixels = w * h;
  const maxByEdge = cfg.maxEdge / longEdge;
  const maxByArea = Math.sqrt(MAX_TOTAL_PIXELS / Math.max(1, pixels));
  const hardMax = Math.min(4.0, maxByEdge, maxByArea);

  if (longEdge >= cfg.maxEdge || hardMax <= 1.0) return 1.0;

  if (longEdge >= cfg.minHdEdge && pixels >= cfg.minHdPixels) {
    return Math.min(1.5, hardMax);
  }

  const scaleEdge = cfg.minHdEdge / longEdge;
  const scaleArea = Math.sqrt(cfg.minHdPixels / Math.max(1, pixels));
  const desired = Math.max(2.0, scaleEdge, scaleArea);
  return Math.max(1.0, Math.min(desired, hardMax));
}

/**
 * 輕量 3×3 銳化濾鏡（Unsharp 效果，避免過度白邊與雜訊）。
 */
function applyGentleSharpen(canvas, amount = 0.42) {
  const w = canvas.width;
  const h = canvas.height;
  if (w < 3 || h < 3) return;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const imgData = ctx.getImageData(0, 0, w, h);
  const src = imgData.data;
  const out = new Uint8ClampedArray(src);
  const rowStride = w * 4;
  const threshold = 4;

  for (let y = 1; y < h - 1; y++) {
    let idx = (y * w + 1) * 4;
    for (let x = 1; x < w - 1; x++) {
      for (let c = 0; c < 3; c++) {
        const center = src[idx + c];
        const avg =
          (src[idx - 4 + c] +
            src[idx + 4 + c] +
            src[idx - rowStride + c] +
            src[idx + rowStride + c]) *
          0.25;
        const diff = center - avg;
        if (Math.abs(diff) > threshold) {
          out[idx + c] = center + diff * amount;
        }
      }
      idx += 4;
    }
  }

  imgData.data.set(out);
  ctx.putImageData(imgData, 0, 0);
}

/**
 * 將 Canvas 轉為無損 PNG Blob。
 */
function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("無法輸出 PNG 圖片（可能是裝置記憶體不足）"));
      },
      "image/png"
    );
  });
}

/**
 * 主入口：對載入的圖片執行防糊高清強化。
 * @param {HTMLImageElement | HTMLCanvasElement} sourceImg
 * @param {{ enhanceMode: 'crisp'|'smooth', maxEdge: number, padExtremeAspect: boolean }} options
 */
export async function enhanceImage(sourceImg, options = {}) {
  const cfg = {
    enhanceMode: options.enhanceMode === "smooth" ? "smooth" : "crisp",
    maxEdge: Math.max(2000, Math.min(3960, Number(options.maxEdge) || 3840)),
    minHdEdge: 2200,
    minHdPixels: 2_200_000,
    padExtremeAspect: options.padExtremeAspect !== false,
  };

  const t0 = performance.now();
  const baseCanvas = flattenToOpaqueCanvas(sourceImg);
  const origW = baseCanvas.width;
  const origH = baseCanvas.height;

  let workCanvas = baseCanvas;
  let padded = false;
  if (cfg.padExtremeAspect) {
    const res = padExtremeAspect(workCanvas);
    workCanvas = res.canvas;
    padded = res.padded;
  }

  const w = workCanvas.width;
  const h = workCanvas.height;
  let outCanvas = document.createElement("canvas");
  let scaleUsed = 1.0;
  let noteKey = "hd_ready";
  let noteParams = {};

  if (cfg.enhanceMode === "crisp") {
    const k = chooseIntegerScale(w, h, cfg);
    if (k > 1) {
      outCanvas.width = w * k;
      outCanvas.height = h * k;
      const ctx = outCanvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(workCanvas, 0, 0, outCanvas.width, outCanvas.height);
      scaleUsed = k;
      noteKey = "crisp_int";
      noteParams = { k };
    } else if (Math.max(w, h) < cfg.minHdEdge) {
      const s = Math.min(
        cfg.maxEdge / Math.max(w, h),
        Math.sqrt(MAX_TOTAL_PIXELS / Math.max(1, w * h)),
        2.0
      );
      outCanvas.width = Math.round(w * s);
      outCanvas.height = Math.round(h * s);
      const ctx = outCanvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(workCanvas, 0, 0, outCanvas.width, outCanvas.height);
      applyGentleSharpen(outCanvas, 0.35);
      scaleUsed = s;
      noteKey = "hd_fill";
      noteParams = { s: s.toFixed(2) };
    } else {
      outCanvas = workCanvas;
      scaleUsed = 1.0;
      noteKey = "hd_ready";
    }
  } else {
    const s = chooseSmoothScale(w, h, cfg);
    if (s > 1.02) {
      outCanvas.width = Math.round(w * s);
      outCanvas.height = Math.round(h * s);
      const ctx = outCanvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(workCanvas, 0, 0, outCanvas.width, outCanvas.height);
      applyGentleSharpen(outCanvas, 0.45);
      scaleUsed = s;
      noteKey = "smooth_sharp";
      noteParams = { s: s.toFixed(2) };
    } else {
      outCanvas = workCanvas;
      applyGentleSharpen(outCanvas, 0.28);
      scaleUsed = 1.0;
      noteKey = "light_sharp";
    }
  }

  const blob = await canvasToPngBlob(outCanvas);
  const elapsedMs = Math.round(performance.now() - t0);

  return {
    blob,
    canvas: outCanvas,
    origSize: [origW, origH],
    newSize: [outCanvas.width, outCanvas.height],
    scaleFactor: scaleUsed,
    padded,
    noteKey,
    noteParams,
    elapsedMs,
    reachedHd: Math.max(outCanvas.width, outCanvas.height) >= 1800 && outCanvas.width * outCanvas.height >= 1_800_000,
  };
}

/**
 * 產生一張小型模擬報表截圖（560×300），讓初次訪客免找圖片就能立即測試高清效果。
 */
export function createDemoScreenshotCanvas() {
  const c = document.createElement("canvas");
  c.width = 560;
  c.height = 300;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 560, 300);

  // 標題列
  ctx.fillStyle = "#0F766E";
  ctx.fillRect(0, 0, 560, 44);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 16px 'Microsoft JhengHei', sans-serif";
  ctx.fillText("Q4 專案報價明細（模擬小截圖 560×300）", 16, 28);

  // 表格表頭
  ctx.fillStyle = "#F1F5F9";
  ctx.fillRect(16, 60, 528, 30);
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 1;
  ctx.strokeRect(16.5, 60.5, 527, 180);

  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 12px 'Microsoft JhengHei', sans-serif";
  ctx.fillText("項目名稱", 28, 80);
  ctx.fillText("規格 / 備註", 190, 80);
  ctx.fillText("數量", 370, 80);
  ctx.fillText("小計 (HKD)", 445, 80);

  const rows = [
    ["UI 設計與切版", "含手機響應式 + 深淺色主題", "1 式", "$12,800"],
    ["後端 API 串接", "含權限驗證與自動化測試", "2 週", "$18,500"],
    ["雲端部署與網域", "Cloudflare Pages + SSL", "1 年", "$1,200"],
    ["緊急維護支援", "紅字提醒：請於週五前確認", "含", "免費"],
  ];

  ctx.font = "12px 'Microsoft JhengHei', sans-serif";
  rows.forEach((r, idx) => {
    const y = 90 + idx * 36;
    ctx.beginPath();
    ctx.moveTo(16, y + 0.5);
    ctx.lineTo(544, y + 0.5);
    ctx.stroke();

    ctx.fillStyle = "#1E293B";
    ctx.fillText(r[0], 28, y + 23);
    ctx.fillStyle = idx === 3 ? "#DC2626" : "#475569";
    ctx.fillText(r[1], 190, y + 23);
    ctx.fillStyle = "#1E293B";
    ctx.fillText(r[2], 370, y + 23);
    ctx.fillStyle = idx === 3 ? "#15803D" : "#0F172A";
    ctx.fillText(r[3], 445, y + 23);
  });

  ctx.fillStyle = "#64748B";
  ctx.font = "11px monospace";
  ctx.fillText("REF: WA-HD-2026-0049  |  STATUS: CONFIRMED  |  1px fine text test", 16, 272);
  return c;
}
