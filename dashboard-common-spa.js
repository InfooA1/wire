window.AppViews = window.AppViews || {};

const SUPABASE_URL = "https://rjiyfdllgmwbrcdpwydd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_fPO3MmJEPo-uww8NnP1BSA_gVxm1ojd";
const TABLE_KEYS = "kunci_akses";
const TABLE_SETTINGS = "pengaturan_sistem";

const DEFAULT_ANDROID_URL = "https://contoh-link-ceb.com";
const DEFAULT_IOS_URL = "sebs://raw.githubusercontent.com/clabackff-art/InfooA1/main/iphone.seb";
const WA_CHANNEL_URL = "https://whatsapp.com/channel/0029Vb8g5Li4o7qSpSYOmX0X";
const LOGIN_PAGE = "index.html";
const DEFAULT_THEME_COLOR = "#a855f7";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

window.AppState = {
  timerInterval: null,
  currentKey: "",
  keyData: null,
  keyVisible: false,
  totalDurationMs: 12 * 3600 * 1000,
  currentPlatform: "android",
  currentTab: "home",
  settings: {
    android_maintenance: false,
    ios_maintenance: false,
    theme_color: DEFAULT_THEME_COLOR,
    brand_name: "INFO A1",
    brand_logo_text: "A1",
    brand_logo_url: "",
    android_icon_url: "",
    android_name: "CEB - CBT Exam Browser",
    android_bio: "Platform aktif: Android (CEB)",
    android_url: DEFAULT_ANDROID_URL,
    ios_icon_url: "",
    ios_name: "SEB - Safe Exam Browser",
    ios_bio: "Platform aktif: iOS / iPhone (.seb)",
    ios_url: DEFAULT_IOS_URL,
    notifications: [],
  },
};

const SEB_LOGO_SVG = `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="46" fill="#2563eb" stroke="#38bdf8" stroke-width="5"/>
    <path d="M22 36 C34 20, 62 18, 72 34 C60 40, 56 54, 68 68 C52 78, 30 72, 24 54 Z" fill="#f97316"/>
    <circle cx="48" cy="48" r="10" fill="#111827"/>
    <path d="M42 54 L54 54 L58 72 L38 72 Z" fill="#111827"/>
  </svg>
`;

const CEB_LOGO_SVG = `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 8 L86 22 V48 C86 71 69 86 50 93 C31 86 14 71 14 48 V22 L50 8 Z" fill="none" stroke="#0369a1" stroke-width="9"/>
    <path d="M62 43 A16 16 0 1 0 62 61" fill="none" stroke="#0369a1" stroke-width="9" stroke-linecap="round"/>
    <polygon points="56,30 68,40 53,42" fill="#0369a1"/>
  </svg>
`;

const WRENCH_SVG = `
  <svg viewBox="0 0 24 24" fill="#fbbf24">
    <path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/>
  </svg>
`;

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function adjustHex(hex, amount) {
  const clean = (hex || DEFAULT_THEME_COLOR).replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amount));
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function hexToRgba(hex, alpha) {
  const clean = (hex || DEFAULT_THEME_COLOR).replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(168,85,247,${alpha})`;
  const num = parseInt(clean, 16);
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
}

function applyThemeAndBrand() {
  const s = window.AppState.settings;
  const hex = /^#[0-9a-fA-F]{6}$/.test(s.theme_color) ? s.theme_color : DEFAULT_THEME_COLOR;
  const root = document.documentElement.style;
  root.setProperty("--accent", hex);
  root.setProperty("--accent-light", adjustHex(hex, 28));
  root.setProperty("--accent-dark", adjustHex(hex, -28));
  root.setProperty("--accent-soft", hexToRgba(hex, 0.16));
  root.setProperty("--accent-glow", hexToRgba(hex, 0.45));

  const badge = document.getElementById("brandBadge");
  if (badge) {
    if (s.brand_logo_url) {
      badge.innerHTML = `<img src="${escapeHtml(s.brand_logo_url)}" alt="logo" />`;
    } else {
      badge.textContent = s.brand_logo_text || "A1";
    }
  }
  const brandNameEl = document.getElementById("brandName");
  if (brandNameEl) brandNameEl.textContent = s.brand_name || "INFO A1";
}

function buildPanelHtml(platform) {
  const s = window.AppState.settings;
  const isIos = platform === "ios";
  const isMaint = isIos ? s.ios_maintenance : s.android_maintenance;
  const title = isIos ? (s.ios_name || "SEB - Safe Exam Browser") : (s.android_name || "CEB - CBT Exam Browser");
  const bio = isIos ? (s.ios_bio || "Platform aktif: iOS / iPhone (.seb)") : (s.android_bio || "Platform aktif: Android (CEB)");
  const iconUrl = isIos ? s.ios_icon_url : s.android_icon_url;

  if (isMaint) {
    return `
      <div class="chamfer-card">
        <div class="card-inner">
          <div class="platform-header">
            <div class="platform-logo-box maint-box">${WRENCH_SVG}</div>
            <div>
              <div class="platform-info-title">${escapeHtml(title)}</div>
              <div class="platform-info-sub">Sedang dalam perbaikan oleh admin.</div>
            </div>
          </div>
          <div class="chamfer-btn maint-badge">UNDER MAINTENANCE</div>
          <div class="panel-note">Silakan cek kembali beberapa saat lagi atau pantau Saluran WA.</div>
        </div>
      </div>
    `;
  }

  const logoHtml = iconUrl
    ? `<img src="${escapeHtml(iconUrl)}" alt="icon" />`
    : (isIos ? SEB_LOGO_SVG : CEB_LOGO_SVG);

  return `
    <div class="chamfer-card">
      <div class="card-inner">
        <div class="platform-header">
          <div class="platform-logo-box ${iconUrl ? "has-img" : ""}">${logoHtml}</div>
          <div>
            <div class="platform-info-title">${escapeHtml(title)}</div>
            <div class="platform-info-sub">${escapeHtml(bio)}</div>
          </div>
        </div>
        <button type="button" class="chamfer-btn primary-btn" onclick="${isIos ? "openIosLink()" : "openAndroidLink()"}">
          ${isIos ? "LOGIN" : "ANDROID"}
        </button>
        <div class="panel-note">
          ${isIos ? "Pastikan aplikasi Safe Exam Browser (SEB) sudah terpasang & status key ACTIVE." : "Pastikan aplikasi CEB - CBT Exam Browser sudah terpasang & status key ACTIVE."}
        </div>
      </div>
    </div>
  `;
}

function renderPanels() {
  const s = window.AppState.settings;
  const plat = window.AppState.currentPlatform;
  const html = buildPanelHtml(plat);

  const homeSlot = document.getElementById("home-panel-slot");
  const panelSlot = document.getElementById("panel-tab-slot");
  if (homeSlot) homeSlot.innerHTML = html;
  if (panelSlot) panelSlot.innerHTML = html;

  const cAnd = document.getElementById("choice-android");
  const cIos = document.getElementById("choice-ios");

  if (cAnd) {
    const andMaint = !!s.android_maintenance;
    cAnd.disabled = andMaint;
    cAnd.className = `choice-card ${andMaint ? "locked" : ""} ${plat === "android" ? "selected" : ""}`;
    document.getElementById("choice-android-icon").textContent = andMaint ? "🔒" : (plat === "android" ? "✓" : "");
    document.getElementById("choice-android-sub").textContent = andMaint ? "UNDER MAINTENANCE" : (s.android_name || "CEB - CBT EXAM BROWSER");
  }

  if (cIos) {
    const iosMaint = !!s.ios_maintenance;
    cIos.disabled = iosMaint;
    cIos.className = `choice-card ${iosMaint ? "locked" : ""} ${plat === "ios" ? "selected" : ""}`;
    document.getElementById("choice-ios-icon").textContent = iosMaint ? "🔒" : (plat === "ios" ? "✓" : "");
    document.getElementById("choice-ios-sub").textContent = iosMaint ? "UNDER MAINTENANCE" : (s.ios_name || "SEB - SAFE EXAM BROWSER");
  }
}

function setPlatform(platform) {
  const s = window.AppState.settings;
  if (platform === "android" && s.android_maintenance) return;
  if (platform === "ios" && s.ios_maintenance) return;
  window.AppState.currentPlatform = platform;
  localStorage.setItem("selected_platform", platform);
  if (window.AppState.currentKey) localStorage.setItem("platform_selected_for_key", window.AppState.currentKey);
  document.getElementById("platformModal").classList.remove("show");
  renderPanels();
}

function openPlatformModal(allowClose) {
  document.getElementById("modalCloseBtn").style.display = allowClose ? "block" : "none";
  renderPanels();
  document.getElementById("platformModal").classList.add("show");
}

function closePlatformModal() {
  document.getElementById("platformModal").classList.remove("show");
}

function selectFromModal(platform) {
  setPlatform(platform);
}

function updateNotifUI() {
  const list = Array.isArray(window.AppState.settings.notifications) ? window.AppState.settings.notifications : [];
  const seenCount = parseInt(localStorage.getItem("infoa1_notif_seen_count") || "0", 10);
  const unread = Math.max(0, list.length - seenCount);
  const badge = document.getElementById("notifBadge");
  if (badge) {
    if (unread > 0) {
      badge.textContent = unread > 9 ? "9+" : String(unread);
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }
  }

  const container = document.getElementById("notifModalList");
  if (!container) return;
  if (list.length === 0) {
    container.innerHTML = `<div class="modal-sub" style="text-align:center;padding:14px 0;">Belum ada notifikasi.</div>`;
    return;
  }
  container.innerHTML = list.map(n => `
    <div class="notif-card">
      <div class="notif-card-title">${escapeHtml(n.title || "INFO A1")}</div>
      <div class="notif-card-time">${escapeHtml(n.time || "")}</div>
      <div class="notif-card-msg">${escapeHtml(n.message || "")}</div>
    </div>
  `).join("");
}

function openNotifModal() {
  const list = Array.isArray(window.AppState.settings.notifications) ? window.AppState.settings.notifications : [];
  localStorage.setItem("infoa1_notif_seen_count", String(list.length));
  updateNotifUI();
  document.getElementById("notifModal").classList.add("show");
}

function closeNotifModal() {
  document.getElementById("notifModal").classList.remove("show");
}

function toggleKeyVisibility() {
  window.AppState.keyVisible = !window.AppState.keyVisible;
  const el = document.getElementById("active-key-display");
  if (el) el.textContent = window.AppState.keyVisible ? window.AppState.currentKey : "••••••••••";
}

function copyKey() {
  if (!window.AppState.currentKey) return;
  navigator.clipboard.writeText(window.AppState.currentKey).then(() => {
    const btn = document.getElementById("copyKeyBtn");
    if (btn) {
      btn.textContent = "TERSALIN";
      setTimeout(() => (btn.textContent = "SALIN"), 1500);
    }
  });
}

function openAndroidLink() {
  if (window.AppState.settings.android_maintenance) return;
  window.location.href = window.AppState.settings.android_url || DEFAULT_ANDROID_URL;
}

function openIosLink() {
  if (window.AppState.settings.ios_maintenance) return;
  window.location.href = window.AppState.settings.ios_url || DEFAULT_IOS_URL;
}

function openWaChannel() {
  window.location.href = WA_CHANNEL_URL;
}

function logoutUser() {
  localStorage.removeItem("user_key");
  localStorage.removeItem("selected_platform");
  localStorage.removeItem("platform_selected_for_key");
  window.location.replace(LOGIN_PAGE);
}

function startCountdown(expiredAtIso, typeLabel) {
  if (window.AppState.timerInterval) clearInterval(window.AppState.timerInterval);
  const targetTime = new Date(expiredAtIso).getTime();

  let totalDurationMs = 24 * 3600 * 1000;
  if (typeLabel && typeLabel.includes("6")) totalDurationMs = 6 * 3600 * 1000;
  else if (typeLabel && typeLabel.includes("12")) totalDurationMs = 12 * 3600 * 1000;
  else if (typeLabel && typeLabel.includes("3")) totalDurationMs = 3 * 24 * 3600 * 1000;
  else if (typeLabel && typeLabel.includes("7")) totalDurationMs = 7 * 24 * 3600 * 1000;
  window.AppState.totalDurationMs = totalDurationMs;

  const pad = (n) => String(n).padStart(2, "0");

  function update() {
    const diff = targetTime - Date.now();
    if (isNaN(diff) || diff <= 0) {
      clearInterval(window.AppState.timerInterval);
      logoutUser();
      return;
    }
    const hEl = document.getElementById("t-h");
    const jEl = document.getElementById("t-j");
    const mEl = document.getElementById("t-m");
    const dEl = document.getElementById("t-d");
    const segs = document.querySelectorAll("#seg-bar .seg");
    if (!hEl || !jEl || !mEl || !dEl) return;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    hEl.textContent = pad(days);
    jEl.textContent = pad(hours);
    mEl.textContent = pad(mins);
    dEl.textContent = pad(secs);

    if (segs.length) {
      const ratio = Math.min(1, Math.max(0, diff / window.AppState.totalDurationMs));
      const filledCount = Math.round(ratio * segs.length);
      segs.forEach((el, idx) => el.classList.toggle("filled", idx < filledCount));
    }
  }

  update();
  window.AppState.timerInterval = setInterval(update, 1000);
}

function detectDeviceName() {
  const ua = navigator.userAgent;
  let os = "Device";
  if (/iPhone|iPad|iPod/i.test(ua)) os = "iPhone";
  else if (/Android/i.test(ua)) os = "Android";
  let browser = "Browser";
  if (/Chrome/i.test(ua) && !/Edg/i.test(ua)) browser = "Chrome";
  else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = "Safari";
  else if (/Firefox/i.test(ua)) browser = "Firefox";
  return `${browser} · ${os}`;
}

function switchTab(tab) {
  const view = window.AppViews[tab];
  const mainContainer = document.getElementById("spa-view-container");
  if (!view || !mainContainer) return;

  window.AppState.currentTab = tab;
  document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));
  const navBtn = document.getElementById(`nav-${tab}`);
  if (navBtn) navBtn.classList.add("active");

  view.render(mainContainer);
}

async function loadDashboardData() {
  const userKey = localStorage.getItem("user_key");
  if (!userKey) {
    logoutUser();
    return;
  }

  window.AppState.currentKey = userKey;

  try {
    const [keyRes, settRes] = await Promise.all([
      supabaseClient
        .from(TABLE_KEYS)
        .select("expired_at, type_kunci, aktif, device_id")
        .eq("Kode_kunci", userKey)
        .maybeSingle(),
      supabaseClient
        .from(TABLE_SETTINGS)
        .select("*")
        .eq("id", 1)
        .maybeSingle()
    ]);

    if (keyRes.error || !keyRes.data || !keyRes.data.aktif || !keyRes.data.expired_at) {
      logoutUser();
      return;
    }

    window.AppState.keyData = keyRes.data;

    if (settRes.data) {
      window.AppState.settings = {
        ...window.AppState.settings,
        ...settRes.data,
        android_maintenance: Boolean(settRes.data.android_maintenance),
        ios_maintenance: Boolean(settRes.data.ios_maintenance),
        notifications: Array.isArray(settRes.data.notifications) ? settRes.data.notifications : [],
      };
    }

    applyThemeAndBrand();
    updateNotifUI();

    const savedPlatform = localStorage.getItem("selected_platform");
    const selectedForKey = localStorage.getItem("platform_selected_for_key");
    if ((savedPlatform === "android" || savedPlatform === "ios") && selectedForKey === userKey) {
      window.AppState.currentPlatform = savedPlatform;
      switchTab(window.AppState.currentTab || "home");
    } else {
      switchTab(window.AppState.currentTab || "home");
      openPlatformModal(false);
    }

    document.getElementById("loading-screen").style.display = "none";
  } catch (err) {
    document.getElementById("loading-text").textContent = "Koneksi lambat/gagal. Silakan muat ulang halaman.";
  }
}

function syncData() {
  document.getElementById("loading-screen").style.display = "flex";
  document.getElementById("loading-text").textContent = "Menyinkronkan data...";
  loadDashboardData();
}

// Anti copy
document.addEventListener("copy", (e) => {
  const copyBtn = document.getElementById("copyKeyBtn");
  if (!copyBtn || e.target !== copyBtn) e.preventDefault();
});

loadDashboardData();
