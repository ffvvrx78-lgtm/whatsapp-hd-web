import { createDemoScreenshotCanvas, enhanceImage } from "./enhancer.js";

const STORAGE_KEY = "wa_hd_web_prefs_v1";
const SHARE_CACHE = "wa-hd-shared-image-v1";
const SHARE_KEY = "./__shared_image__";

const I18N = {
  zh: {
    appTitle: "WhatsApp 截圖高清防糊工具",
    appSubtitle: "100% 本機離線處理・圖片絕不上傳伺服器",
    btnInstall: "📲 安裝 App",
    tabMain: "⚡ 高清強化",
    tabNotes: "📌 注意事項與安裝",
    tipBannerTitle: "💡 高清不糊關鍵提醒",
    tipBanner1:
      "<strong>局部截圖請直接截好範圍</strong>：Windows 按 <code>Win + Shift + S</code>、Mac 按 <code>Cmd + Ctrl + Shift + 4</code>、手機直接截圖裁好再選取。",
    tipBanner2:
      "<strong>⚠️ 請勿使用 WhatsApp 內建裁切／畫筆／加字</strong>：否則 WhatsApp 會重新壓縮變糊；貼上或分享時請確認點亮右上角 <strong>HD</strong>。",
    dropTitle: "點此選擇截圖（相簿／檔案）",
    dropSub: "手機點擊選最新截圖・電腦可直接拖曳圖片或按 Ctrl+V 貼上",
    btnPick: "📷 選擇截圖",
    btnPaste: "📋 貼上剪貼簿",
    btnDemo: "✨ 測試範例圖",
    settingsTitle: "強化設定",
    modeLabel: "畫質強化模式",
    modeCrisp: "文字／介面（整數倍無模糊・推薦）",
    modeSmooth: "照片／混合（高清插值＋銳化）",
    maxEdgeLabel: "目標最大邊長",
    edge3840: "3840 px（推薦，完美觸發 HD）",
    edge3200: "3200 px（平衡畫質與檔案大小）",
    edge2600: "2600 px（體積更小、傳送更快）",
    padLabel: "細長截圖自動依背景色補邊（防止長條／單行截圖被 WhatsApp 壓糊）",
    resultTitle: "強化結果",
    statOrig: "原圖尺寸",
    statNew: "強化後尺寸",
    btnShare: "📱 分享到 WhatsApp",
    btnCopy: "📋 複製高清圖片",
    btnDownload: "⬇ 下載高清 PNG",
    previewHint: "強化後預覽（可切換 100% 原始像素檢視清晰度）",
    btnZoomIn: "🔍 放大 100% 細節",
    btnZoomOut: "🖼 恢復適合螢幕",
    hdReached: "✓ 已達 WhatsApp HD 門檻",
    hdSmall: "已最大化強化",
    note1Title: "⚠️ 重要：切勿使用 WhatsApp 內建裁切／畫筆／加字",
    note1Body1:
      "只要在 WhatsApp 貼圖預覽裡動到內建裁切（或塗鴉／打字），即使經過本工具強化仍會變糊：因為 WhatsApp 編輯器會把圖片重新渲染壓縮，且裁小後容易掉出 HD 門檻。",
    note1Win: "<strong>Windows 局部截圖</strong>：直接按 <code>Win + Shift + S</code> 框選範圍 → 直接貼上送出。",
    note1Mac: "<strong>Mac 局部截圖到剪貼簿</strong>：按 <code>Command + Control + Shift + 4</code> 框選範圍 → 直接貼上。",
    note1Phone: "<strong>手機局部截圖</strong>：在系統截圖畫面先裁好範圍存檔，再選進本工具強化後一鍵分享到 WhatsApp。",
    note2Title: "💡 必開設定：讓 WhatsApp 預設以 HD 高畫質傳送",
    note2Body:
      "打開 WhatsApp 的 <strong>【設定 → 儲存空間與數據 → 媒體上傳畫質】</strong>，選擇 <strong>「HD 高畫質」</strong>；或在每次傳送預覽時點亮右上角 <strong>HD</strong> 按鈕。",
    note2Doc:
      "若偶爾需要 100% 完全零壓縮（極細報表／設計稿），可點「下載高清 PNG」，再於 WhatsApp 選擇「附加 → 文件」傳送該圖片檔。",
    note3Title: "📲 把本工具加入手機主畫面（免下載、可離線像 App 一樣用）",
    note3Ios: "<strong>iPhone（Safari）</strong>：點底部中央的「分享（方框向上箭頭）」按鈕 → 往下滑點 <strong>「加入主畫面」</strong>。",
    note3Android:
      "<strong>Android（Chrome）</strong>：點右上角「⋮」選單 → <strong>「安裝應用程式」</strong>（安裝後還可直接從 Android 系統截圖分享選單一鍵開啟本工具！）。",
    note4Title: "🔒 100% 離線本機處理・隱私安全保證",
    note4Body:
      "所有影像放大、補邊與銳化皆在你的手機或電腦瀏覽器內（HTML5 Canvas）即時完成，<strong>完全不需要後端伺服器、不會上傳任何截圖</strong>，加入主畫面後即使開飛航模式也能照常使用。",
    pcCardTitle: "💻 常用 Windows 電腦？免費下載電腦全自動版",
    pcCardDesc:
      "常駐右下角系統匣，按 <code>Win + Shift + S</code> 截圖後 0.2 秒自動強化剪貼簿，直接進 WhatsApp 按 <code>Ctrl + V</code>！免安裝 Python、100% 離線開源。",
    pcBtnExe: "⬇ 下載 Windows 版 (.exe)",
    pcBtnGithub: "GitHub 說明與原始碼",
    toastDone: "已完成高清強化！直接分享或複製貼上到 WhatsApp 吧",
    toastCopied: "已複製高清 PNG 到剪貼簿！切到 WhatsApp 按 Ctrl+V 即可",
    toastCopyFail: "目前瀏覽器不支援直接寫入圖片剪貼簿，請點「分享」或「下載 PNG」",
    toastShareUnsupported: "此裝置瀏覽器不支援直接檔案分享，已改用「複製」或「下載 PNG」",
    toastPasteEmpty: "剪貼簿裡目前沒有圖片，請先截圖複製後再試",
    toastPasteDeny: "無法讀取剪貼簿，請直接按 Ctrl+V（Cmd+V）或點「選擇截圖」",
    toastDownloaded: "已下載高清 PNG！",
    toastSharedLoaded: "已接收分享截圖並完成高清強化！",
    noteMap: {
      crisp_int: ({ k }) => `文字無模糊 ${k}× 放大`,
      hd_fill: ({ s }) => `高清補齊 ${s}×`,
      hd_ready: () => "原圖已達 HD 規格",
      smooth_sharp: ({ s }) => `高清插值 ${s}× + 銳化`,
      light_sharp: () => "原圖微銳化",
    },
    paddedTag: "（已依背景色補邊）",
  },
  en: {
    appTitle: "WhatsApp HD Screenshot Fixer",
    appSubtitle: "100% Offline On-Device • Zero Uploads",
    btnInstall: "📲 Install App",
    tabMain: "⚡ Enhance",
    tabNotes: "📌 Tips & Install",
    tipBannerTitle: "💡 Key Tips for Razor-Sharp Screenshots",
    tipBanner1:
      "<strong>Crop BEFORE sending</strong>: Windows <code>Win + Shift + S</code>, Mac <code>Cmd + Ctrl + Shift + 4</code>, or crop on your phone first.",
    tipBanner2:
      "<strong>⚠️ Avoid WhatsApp's built-in crop / draw / text editor</strong> — it re-compresses and blurs images. Always tap <strong>HD</strong> before sending.",
    dropTitle: "Tap to Select Screenshot (Photos / Files)",
    dropSub: "Mobile: pick latest screenshot • Desktop: drag & drop or press Ctrl+V",
    btnPick: "📷 Choose Image",
    btnPaste: "📋 Paste Clipboard",
    btnDemo: "✨ Try Demo",
    settingsTitle: "Enhancement Settings",
    modeLabel: "Enhancement Mode",
    modeCrisp: "Text / UI (Integer Pixel-Sharp • Recommended)",
    modeSmooth: "Photo / Mixed (Smooth Upscale + Sharpen)",
    maxEdgeLabel: "Target Max Edge",
    edge3840: "3840 px (Recommended • Triggers HD)",
    edge3200: "3200 px (Balanced Quality & Size)",
    edge2600: "2600 px (Smaller & Faster)",
    padLabel: "Auto-pad extreme long/wide screenshots to prevent WhatsApp crushing",
    resultTitle: "Enhanced Output",
    statOrig: "Original",
    statNew: "Enhanced",
    btnShare: "📱 Share to WhatsApp",
    btnCopy: "📋 Copy HD Image",
    btnDownload: "⬇ Download PNG",
    previewHint: "Preview (toggle 100% actual pixels to inspect sharpness)",
    btnZoomIn: "🔍 Zoom 100%",
    btnZoomOut: "🖼 Fit Screen",
    hdReached: "✓ Meets WhatsApp HD Threshold",
    hdSmall: "Maximized Clarity",
    note1Title: "⚠️ Do NOT Use WhatsApp's Built-In Crop / Draw / Text",
    note1Body1:
      "Using WhatsApp's in-app crop or markup re-renders the canvas and drops small crops below WhatsApp's HD threshold, making text blurry again.",
    note1Win: "<strong>Windows partial screenshot</strong>: Press <code>Win + Shift + S</code> to capture only the area you need.",
    note1Mac: "<strong>Mac partial screenshot to clipboard</strong>: Press <code>Command + Control + Shift + 4</code>.",
    note1Phone: "<strong>Mobile</strong>: Crop in your system screenshot preview first, then enhance here and share to WhatsApp.",
    note2Title: "💡 Turn On Default HD Uploads in WhatsApp",
    note2Body:
      "Open WhatsApp <strong>Settings → Storage and data → Media upload quality → HD quality</strong>, or tap the <strong>HD</strong> button on the preview screen.",
    note2Doc:
      "Need 100% zero compression? Tap Download PNG and send it via WhatsApp Attach → Document.",
    note3Title: "📲 Add to Phone Home Screen (Works Like a Native Offline App)",
    note3Ios: "<strong>iPhone (Safari)</strong>: Tap the Share button at the bottom → <strong>Add to Home Screen</strong>.",
    note3Android:
      "<strong>Android (Chrome)</strong>: Tap ⋮ menu → <strong>Install app</strong> (also adds this tool directly to Android's system Share Sheet!).",
    note4Title: "🔒 100% Offline & Private",
    note4Body:
      "All processing runs locally inside your browser using HTML5 Canvas. <strong>Your screenshots never leave your device.</strong>",
    pcCardTitle: "💻 On Windows PC? Get the Free Auto Desktop App",
    pcCardDesc:
      "Runs silently in the system tray — take a <code>Win + Shift + S</code> screenshot and it auto-enhances your clipboard in 0.2s for instant <code>Ctrl + V</code> into WhatsApp. Portable .exe, 100% offline & open source.",
    pcBtnExe: "⬇ Download Windows (.exe)",
    pcBtnGithub: "GitHub & Source Code",
    toastDone: "HD enhancement ready! Share or copy directly to WhatsApp.",
    toastCopied: "Copied HD PNG to clipboard! Press Ctrl+V in WhatsApp.",
    toastCopyFail: "Clipboard image copy not supported here — use Share or Download PNG.",
    toastShareUnsupported: "Direct file share isn't supported on this browser — use Copy or Download PNG.",
    toastPasteEmpty: "No image found in clipboard. Take a screenshot first.",
    toastPasteDeny: "Clipboard access blocked — press Ctrl+V directly or click Choose Image.",
    toastDownloaded: "HD PNG downloaded!",
    toastSharedLoaded: "Received shared screenshot and enhanced!",
    noteMap: {
      crisp_int: ({ k }) => `Pixel-Sharp ${k}×`,
      hd_fill: ({ s }) => `HD Fill ${s}×`,
      hd_ready: () => "Already HD Ready",
      smooth_sharp: ({ s }) => `Smooth ${s}× + Sharpen`,
      light_sharp: () => "Subtle Sharpen",
    },
    paddedTag: " (Auto-padded)",
  },
};

const state = {
  lang: "zh",
  enhanceMode: "crisp",
  maxEdge: 3840,
  padExtremeAspect: true,
  sourceImage: null,
  sourceName: "screenshot",
  lastResult: null,
  previewUrl: null,
  zoom100: false,
  deferredInstallPrompt: null,
};

const $ = (id) => document.getElementById(id);

function loadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    if (raw.lang === "en" || raw.lang === "zh") state.lang = raw.lang;
    if (raw.enhanceMode === "crisp" || raw.enhanceMode === "smooth") state.enhanceMode = raw.enhanceMode;
    if ([3840, 3200, 2600].includes(Number(raw.maxEdge))) state.maxEdge = Number(raw.maxEdge);
    if (typeof raw.padExtremeAspect === "boolean") state.padExtremeAspect = raw.padExtremeAspect;
  } catch (_e) {
    // 忽略儲存區錯誤
  }
}

function savePrefs() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        lang: state.lang,
        enhanceMode: state.enhanceMode,
        maxEdge: state.maxEdge,
        padExtremeAspect: state.padExtremeAspect,
      })
    );
  } catch (_e) {
    // 忽略儲存區錯誤
  }
}

let toastTimer = null;
function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function applyI18n() {
  const dict = I18N[state.lang];
  document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : "en";
  $("btnLang").textContent = state.lang === "zh" ? "EN" : "繁中";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) {
      if (dict[key].includes("<")) el.innerHTML = dict[key];
      else el.textContent = dict[key];
    }
  });

  $("btnZoomToggle").textContent = state.zoom100 ? dict.btnZoomOut : dict.btnZoomIn;
  if (state.lastResult) renderResultStats(state.lastResult);
}

function syncControlsFromState() {
  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === state.enhanceMode);
  });
  $("selectMaxEdge").value = String(state.maxEdge);
  $("chkPad").checked = state.padExtremeAspect;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function renderResultStats(res) {
  const dict = I18N[state.lang];
  $("statOrigVal").textContent = `${res.origSize[0]} × ${res.origSize[1]}`;
  $("statNewVal").textContent = `${res.newSize[0]} × ${res.newSize[1]}`;

  const badge = $("hdBadge");
  if (res.reachedHd) {
    badge.textContent = dict.hdReached;
    badge.className = "badge badge-hd";
  } else {
    badge.textContent = dict.hdSmall;
    badge.className = "badge badge-std";
  }

  const noteFn = dict.noteMap[res.noteKey];
  const noteText = (noteFn ? noteFn(res.noteParams) : "") + (res.padded ? dict.paddedTag : "");
  $("statMeta").textContent = `${noteText}  •  PNG ${formatBytes(res.blob.size)}  •  ${res.elapsedMs}ms`;
}

async function processCurrentImage(silent = false) {
  if (!state.sourceImage) return;

  try {
    const res = await enhanceImage(state.sourceImage, {
      enhanceMode: state.enhanceMode,
      maxEdge: state.maxEdge,
      padExtremeAspect: state.padExtremeAspect,
    });

    state.lastResult = res;
    if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
    state.previewUrl = URL.createObjectURL(res.blob);

    $("previewImg").src = state.previewUrl;
    $("previewImg").style.imageRendering = state.enhanceMode === "crisp" ? "pixelated" : "auto";
    renderResultStats(res);
    $("resultCard").classList.remove("hidden");

    if (!silent) {
      showToast(I18N[state.lang].toastDone);
      $("resultCard").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  } catch (err) {
    showToast(`Error: ${err.message || err}`);
  }
}

function loadBlobAsImage(blob, name = "screenshot", silentToast = false) {
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = async () => {
    URL.revokeObjectURL(url);
    state.sourceImage = img;
    state.sourceName = (name || "screenshot").replace(/\.[^.]+$/, "");
    await processCurrentImage(silentToast);
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    showToast("無法讀取此圖片檔案");
  };
  img.src = url;
}

function buildOutputFile() {
  if (!state.lastResult) return null;
  const ts = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
  const filename = `${state.sourceName}_HD_${ts}.png`;
  return new File([state.lastResult.blob], filename, { type: "image/png" });
}

async function handleShare() {
  const file = buildOutputFile();
  if (!file) return;

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: I18N[state.lang].appTitle,
      });
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }

  showToast(I18N[state.lang].toastShareUnsupported);
}

async function handleCopy() {
  if (!state.lastResult) return;
  try {
    if (!navigator.clipboard || typeof ClipboardItem === "undefined") {
      throw new Error("unsupported");
    }
    await navigator.clipboard.write([new ClipboardItem({ "image/png": state.lastResult.blob })]);
    showToast(I18N[state.lang].toastCopied);
  } catch (_err) {
    showToast(I18N[state.lang].toastCopyFail);
  }
}

function handleDownload() {
  const file = buildOutputFile();
  if (!file) return;
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(I18N[state.lang].toastDownloaded);
}

async function handlePasteButton() {
  try {
    if (!navigator.clipboard || !navigator.clipboard.read) {
      showToast(I18N[state.lang].toastPasteDeny);
      return;
    }
    const items = await navigator.clipboard.read();
    for (const item of items) {
      const imgType = item.types.find((t) => t.startsWith("image/"));
      if (imgType) {
        const blob = await item.getType(imgType);
        loadBlobAsImage(blob, "clipboard");
        return;
      }
    }
    showToast(I18N[state.lang].toastPasteEmpty);
  } catch (_err) {
    showToast(I18N[state.lang].toastPasteDeny);
  }
}

async function checkIncomingSharedImage() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("shared") !== "1" || !("caches" in window)) return;
  try {
    const cache = await caches.open(SHARE_CACHE);
    const resp = await cache.match(SHARE_KEY);
    if (resp) {
      const blob = await resp.blob();
      const rawName = decodeURIComponent(resp.headers.get("X-Filename") || "shared.png");
      await cache.delete(SHARE_KEY);
      history.replaceState({}, "", "./index.html");
      loadBlobAsImage(blob, rawName, true);
      showToast(I18N[state.lang].toastSharedLoaded);
    }
  } catch (_err) {
    // 忽略快取讀取錯誤
  }
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  const isSecure = window.location.protocol === "https:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
  if (!isSecure) return;
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

function bindEvents() {
  // 分頁切換
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      document.querySelectorAll(".tab").forEach((t) => {
        const active = t.dataset.tab === target;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      document.querySelectorAll(".tab-panel").forEach((p) => {
        p.classList.toggle("active", p.id === `panel-${target}`);
      });
    });
  });

  // 語言切換
  $("btnLang").addEventListener("click", () => {
    state.lang = state.lang === "zh" ? "en" : "zh";
    savePrefs();
    applyI18n();
  });

  // 選檔與拖曳
  const fileInput = $("fileInput");
  const dropZone = $("dropZone");

  $("btnPickFile").addEventListener("click", (e) => {
    e.stopPropagation();
    fileInput.click();
  });

  $("btnPasteClip").addEventListener("click", (e) => {
    e.stopPropagation();
    handlePasteButton();
  });

  $("btnDemo").addEventListener("click", async (e) => {
    e.stopPropagation();
    state.sourceImage = createDemoScreenshotCanvas();
    state.sourceName = "demo_table";
    await processCurrentImage(false);
  });

  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (file) loadBlobAsImage(file, file.name);
    fileInput.value = "";
  });

  ["dragenter", "dragover"].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropZone.classList.add("dragover");
    });
  });
  ["dragleave", "drop"].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
    });
  });
  dropZone.addEventListener("drop", (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      loadBlobAsImage(file, file.name);
    }
  });

  // 全域 Ctrl+V / Cmd+V 貼上圖片
  window.addEventListener("paste", (e) => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const item of items) {
      if (item.type && item.type.startsWith("image/")) {
        const blob = item.getAsFile();
        if (blob) {
          e.preventDefault();
          loadBlobAsImage(blob, "pasted_screenshot");
          return;
        }
      }
    }
  });

  // 強化參數即時重算
  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.enhanceMode = btn.dataset.mode;
      savePrefs();
      syncControlsFromState();
      if (state.sourceImage) processCurrentImage(true);
    });
  });

  $("selectMaxEdge").addEventListener("change", (e) => {
    state.maxEdge = Number(e.target.value) || 3840;
    savePrefs();
    if (state.sourceImage) processCurrentImage(true);
  });

  $("chkPad").addEventListener("change", (e) => {
    state.padExtremeAspect = Boolean(e.target.checked);
    savePrefs();
    if (state.sourceImage) processCurrentImage(true);
  });

  // 結果區操作
  $("btnShare").addEventListener("click", handleShare);
  $("btnCopy").addEventListener("click", handleCopy);
  $("btnDownload").addEventListener("click", handleDownload);

  $("btnZoomToggle").addEventListener("click", () => {
    state.zoom100 = !state.zoom100;
    $("previewWrap").classList.toggle("zoom-100", state.zoom100);
    $("btnZoomToggle").classList.toggle("active", state.zoom100);
    $("btnZoomToggle").textContent = state.zoom100
      ? I18N[state.lang].btnZoomOut
      : I18N[state.lang].btnZoomIn;
  });

  // PWA 安裝提示
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    $("btnInstallPwa").classList.remove("hidden");
  });

  $("btnInstallPwa").addEventListener("click", async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    try {
      await state.deferredInstallPrompt.userChoice;
    } catch (_e) {
      // 忽略取消
    }
    state.deferredInstallPrompt = null;
    $("btnInstallPwa").classList.add("hidden");
  });
}

// 初始化
loadPrefs();
syncControlsFromState();
applyI18n();
bindEvents();
registerServiceWorker();
checkIncomingSharedImage();
