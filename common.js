/**
 * أدوات مشتركة بين صفحة المشتري (index.html) وصفحة الإدارة (admin.html)
 */
(function () {
  const THEME_KEY = "pharmacy_theme";
  const CART_KEY = "pharmacy_cart";
  const LOCAL_ORDERS_KEY = "pharmacy_demo_orders";

  const ICONS = {
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    pill: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,
    wind: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 9.5 9.5 3 12l6.5 2.5L12 21l2.5-6.5L21 12l-6.5-2.5L12 3Z"/></svg>`,
    baby: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M9.5 15a3.5 3.5 0 0 0 5 0"/><path d="M12 3c-1.5 1.5-1 3.5 1 3.5"/></svg>`,
    cross: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    cart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h2.7l2.2 11a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.9-1.5l1.5-6.6H6.2"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
    phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>`,
    mapPin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
    whatsapp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/></svg>`,
    truck: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17h4V5H2v12h3"/><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
    minus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14"/></svg>`,
    rx: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19V5h5.5a3.5 3.5 0 0 1 0 7H5"/><path d="m10 12 9 8m0-7-7 7"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z"/></svg>`,
    arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m6 6-6-6 6-6"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5m5 5H9"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5m-5 5V3"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    package: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 9.4 7.5 4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>`,
    wallet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    const trimmed = String(url ?? "").trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("./") || trimmed.startsWith("/") || /^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return "";
  }

  function getProductImage(product) {
    const direct = safeUrl(product && product.image_url);
    if (direct) return direct;
    const map = window.CATEGORY_DEFAULT_IMAGES || {};
    return map[product && product.category] || "./assets/cat_painkillers.jpg";
  }

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {}
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  function applyTheme(theme) {
    const normalized = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", normalized);
    try {
      localStorage.setItem(THEME_KEY, normalized);
    } catch (_) {}
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", normalized === "dark" ? "التبديل للوضع الفاتح" : "التبديل للوضع الليلي");
      btn.setAttribute("title", normalized === "dark" ? "الوضع الفاتح" : "الوضع الليلي");
      btn.innerHTML = normalized === "dark" ? ICONS.sun : ICONS.moon;
    });
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(current === "dark" ? "light" : "dark");
  }

  function formatPrice(amount) {
    const cfg = window.PHARMACY_CONFIG || {};
    const currency = cfg.currency || "ج.م";
    const num = Number(amount || 0);
    const formatted = Number.isInteger(num) ? num.toString() : num.toFixed(2).replace(/\.00$/, "");
    return `${formatted} ${currency}`;
  }

  function getEffectivePrice(product) {
    const price = Number(product.price || 0);
    const disc = product.discount_price !== null && product.discount_price !== undefined && product.discount_price !== ""
      ? Number(product.discount_price)
      : null;
    if (disc !== null && !Number.isNaN(disc) && disc >= 0 && disc < price) {
      return disc;
    }
    return price;
  }

  function getDiscountPercent(product) {
    const price = Number(product.price || 0);
    const eff = getEffectivePrice(product);
    if (price > 0 && eff < price) {
      return Math.round(((price - eff) / price) * 100);
    }
    return 0;
  }

  function parseMinutes(hhmm) {
    const [h, m] = String(hhmm || "0:0").split(":").map((n) => parseInt(n, 10));
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  }

  function getOpenStatus() {
    const cfg = window.PHARMACY_CONFIG || {};
    const sched = cfg.schedule || {};
    if (sched.is24Hours) {
      return { isOpen: true, label: "مفتوحة الآن", detail: "خدمة 24 ساعة" };
    }
    const tz = sched.timezone || "Africa/Cairo";
    const now = new Date();
    let weekday = now.getDay();
    let hours = now.getHours();
    let minutes = now.getMinutes();

    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(now);
      const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      for (const p of parts) {
        if (p.type === "weekday" && dayMap[p.value] !== undefined) weekday = dayMap[p.value];
        if (p.type === "hour") hours = parseInt(p.value, 10) % 24;
        if (p.type === "minute") minutes = parseInt(p.value, 10);
      }
    } catch (_) {}

    const days = sched.days || {};
    const today = days[weekday];
    const nowMin = hours * 60 + minutes;

    if (today && today.open && today.close) {
      const openMin = parseMinutes(today.open);
      const closeMin = parseMinutes(today.close);
      if (closeMin >= openMin) {
        if (nowMin >= openMin && nowMin <= closeMin) {
          return { isOpen: true, label: "مفتوحة الآن", detail: `حتى ${today.close}` };
        }
        return { isOpen: false, label: "مغلقة الآن", detail: `تفتح ${today.open}` };
      } else {
        // وردية ليلية تمتد بعد منتصف الليل
        if (nowMin >= openMin || nowMin <= closeMin) {
          return { isOpen: true, label: "مفتوحة الآن", detail: `حتى ${today.close}` };
        }
        return { isOpen: false, label: "مغلقة الآن", detail: `تفتح ${today.open}` };
      }
    }

    // التحقق من وجود وردية ليلية بدأت أمس
    const prevDay = days[(weekday + 6) % 7];
    if (prevDay && prevDay.open && prevDay.close) {
      const pOpen = parseMinutes(prevDay.open);
      const pClose = parseMinutes(prevDay.close);
      if (pClose < pOpen && nowMin <= pClose) {
        return { isOpen: true, label: "مفتوحة الآن", detail: `حتى ${prevDay.close}` };
      }
    }

    return { isOpen: false, label: "مغلقة الآن", detail: "خارج مواعيد العمل" };
  }

  function cleanWhatsappNumber(raw) {
    const digits = String(raw || "").replace(/[^\d]/g, "");
    return digits.length >= 8 ? digits : "";
  }

  function buildWhatsAppUrl(message, customNumber) {
    const cfg = window.PHARMACY_CONFIG || {};
    const num = cleanWhatsappNumber(customNumber !== undefined ? customNumber : cfg.whatsappNumber);
    const encoded = encodeURIComponent(String(message || ""));
    if (!num) return `https://wa.me/?text=${encoded}`;
    return `https://wa.me/${num}?text=${encoded}`;
  }

  function isServiceRoleKey(key) {
    try {
      const parts = String(key || "").split(".");
      if (parts.length !== 3) return false;
      const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const json = JSON.parse(atob(b64));
      return json && json.role === "service_role";
    } catch (_) {
      return false;
    }
  }

  let _sbClient = undefined;
  let _sbWarning = "";

  function getSupabaseClient() {
    if (_sbClient !== undefined) return _sbClient;
    const cfg = (window.PHARMACY_CONFIG && window.PHARMACY_CONFIG.supabase) || {};
    const url = String(cfg.url || "").trim();
    const anonKey = String(cfg.anonKey || "").trim();

    if (!url || !anonKey) {
      _sbClient = null;
      _sbWarning = "";
      return null;
    }

    if (isServiceRoleKey(anonKey)) {
      _sbClient = null;
      _sbWarning = "تحذير أمني: تم اكتشاف مفتاح سري (service_role) في config.js! احذفه فوراً وضع مفتاح anon العام فقط.";
      console.error(_sbWarning);
      return null;
    }

    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      _sbClient = null;
      _sbWarning = "تعذّر تحميل مكتبة Supabase. تأكد من الاتصال بالإنترنت.";
      return null;
    }

    try {
      _sbClient = window.supabase.createClient(url, anonKey);
      _sbWarning = "";
      return _sbClient;
    } catch (err) {
      _sbClient = null;
      _sbWarning = "رابط Supabase أو المفتاح العام غير صحيح في ملف config.js.";
      console.error(err);
      return null;
    }
  }

  function getSupabaseWarning() {
    return _sbWarning;
  }

  function generateOrderCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "PH-";
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  function showToast(message, type = "success") {
    let container = document.getElementById("toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span class="toast-icon">${type === "error" ? ICONS.alert : ICONS.check}</span><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("is-visible"));
    setTimeout(() => {
      toast.classList.remove("is-visible");
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  function loadCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (_) {}
  }

  function loadLocalOrders() {
    try {
      const parsed = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveLocalOrder(order) {
    const list = loadLocalOrders();
    list.unshift(order);
    try {
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(list.slice(0, 50)));
    } catch (_) {}
  }

  function getFreeDeliveryDisplay() {
    const cfg = window.PHARMACY_CONFIG || {};
    const threshold = Number(cfg.freeDeliveryThreshold || 0);
    if (threshold > 0) {
      return formatPrice(threshold);
    }
    return cfg.freeDeliveryPlaceholderText || "[المبلغ]";
  }

  // تطبيق الثيم فوراً لتفادي وميض الألوان
  applyTheme(getSavedTheme());

  window.PharmacyApp = {
    ICONS,
    THEME_KEY,
    CART_KEY,
    escapeHtml,
    safeUrl,
    getProductImage,
    getSavedTheme,
    applyTheme,
    toggleTheme,
    formatPrice,
    getEffectivePrice,
    getDiscountPercent,
    getOpenStatus,
    cleanWhatsappNumber,
    buildWhatsAppUrl,
    getSupabaseClient,
    getSupabaseWarning,
    generateOrderCode,
    showToast,
    loadCart,
    saveCart,
    loadLocalOrders,
    saveLocalOrder,
    getFreeDeliveryDisplay,
  };
})();
