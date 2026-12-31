/**
 * منطق صفحة المشتري (index.html)
 */
(function () {
  const cfg = window.PHARMACY_CONFIG || {};
  const App = window.PharmacyApp;
  const { ICONS, escapeHtml, formatPrice, getEffectivePrice, getDiscountPercent, getProductImage } = App;

  let allProducts = [];
  let cart = App.loadCart();
  let activeCategory = "الكل";
  let searchQuery = "";
  let sortMode = "default";
  let visibleCount = Number(cfg.initialProductsCount || 6);
  let lastOrderSuccess = null;
  let isUsingSupabase = false;

  // تهيئة الأيقونات الثابتة في الصفحة
  function hydrateStaticIcons() {
    document.querySelectorAll("[data-icon]").forEach((el) => {
      const name = el.getAttribute("data-icon");
      if (ICONS[name]) el.innerHTML = ICONS[name];
    });
  }

  // تعبئة بيانات الصيدلية من config.js
  function hydrateBrandInfo() {
    const pharmacyName = cfg.name || "[اسم الصيدلية]";
    document.title = `${pharmacyName} — صيدلية وتوصيل سريع`;

    document.querySelectorAll("[data-brand-name]").forEach((el) => (el.textContent = pharmacyName));
    document.querySelectorAll("[data-brand-sub]").forEach((el) => {
      el.textContent = cfg.shortDescription || "رعاية دوائية وتوصيل سريع";
    });
    document.querySelectorAll("[data-working-hours]").forEach((el) => {
      el.textContent = cfg.workingHoursText || "[المواعيد]";
    });

    const heroTitle = document.getElementById("heroTitle");
    if (heroTitle && cfg.heroTitle) heroTitle.textContent = cfg.heroTitle;

    const heroSub = document.getElementById("heroSubtitle");
    if (heroSub && cfg.heroSubtitle) heroSub.textContent = cfg.heroSubtitle;

    const freeLabel = App.getFreeDeliveryDisplay();
    const topFree = document.getElementById("topFreeDeliveryText");
    if (topFree) topFree.textContent = `توصيل مجاني للطلبات فوق ${freeLabel}`;
    const heroDelivery = document.getElementById("heroDeliveryNote");
    if (heroDelivery) heroDelivery.textContent = `توصيل مجاني فوق ${freeLabel}`;

    const waHelloUrl = App.buildWhatsAppUrl(`السلام عليكم، أحتاج استفسار أو طلب من ${pharmacyName}`);
    const heroWa = document.getElementById("heroWhatsappBtn");
    if (heroWa) heroWa.href = waHelloUrl;
    const floatingWa = document.getElementById("floatingWaBtn");
    if (floatingWa) floatingWa.href = waHelloUrl;
    const contactWa = document.getElementById("contactWhatsappLink");
    if (contactWa) contactWa.href = waHelloUrl;
    const contactWaLabel = document.getElementById("contactWhatsappLabel");
    if (contactWaLabel) contactWaLabel.textContent = cfg.whatsappNumber || "[رقم الواتساب]";

    const addrEl = document.getElementById("contactAddress");
    if (addrEl) addrEl.textContent = cfg.address || "[العنوان]";

    const mapLink = document.getElementById("contactMapLink");
    if (mapLink && cfg.mapUrl) {
      mapLink.href = App.safeUrl(cfg.mapUrl);
      mapLink.hidden = false;
    }

    const phonesEl = document.getElementById("contactPhones");
    if (phonesEl) {
      const phones = Array.isArray(cfg.phoneNumbers) && cfg.phoneNumbers.length ? cfg.phoneNumbers : ["[الأرقام]"];
      phonesEl.innerHTML = phones
        .map((p) => {
          const digits = String(p).replace(/[^\d+]/g, "");
          if (digits.length >= 6) {
            return `<a href="tel:${escapeHtml(digits)}" dir="ltr" style="text-align:right;font-weight:700;">${escapeHtml(p)}</a>`;
          }
          return `<span>${escapeHtml(p)}</span>`;
        })
        .join("");
    }

    const hoursEl = document.getElementById("contactHours");
    if (hoursEl) hoursEl.textContent = cfg.workingHoursText || "[المواعيد]";

    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    updateOpenStatusBadges();
  }

  function updateOpenStatusBadges() {
    const status = App.getOpenStatus();
    const cls = status.isOpen ? "status-badge status-open" : "status-badge status-closed";
    const text = status.detail ? `${status.label} · ${status.detail}` : status.label;
    ["heroOpenStatus", "contactOpenStatus"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.className = cls;
      el.innerHTML = `<span class="status-dot" aria-hidden="true"></span><span>${escapeHtml(text)}</span>`;
    });
    const menuLabel = document.getElementById("menuOpenLabel");
    if (menuLabel) menuLabel.textContent = `${status.label} · مواعيد العمل`;
  }

  // رسم أزرار الأقسام
  function renderCategories() {
    const container = document.getElementById("categoryChips");
    if (!container) return;
    const categories = Array.isArray(cfg.categories) ? cfg.categories : [];
    container.innerHTML = categories
      .map((cat) => {
        const active = cat.id === activeCategory;
        const icon = ICONS[cat.icon] || ICONS.grid;
        return `
          <button
            type="button"
            role="tab"
            aria-selected="${active ? "true" : "false"}"
            class="category-chip${active ? " is-active" : ""}"
            data-category="${escapeHtml(cat.id)}"
          >
            <span class="icon icon-sm">${icon}</span>
            <span>${escapeHtml(cat.label)}</span>
          </button>
        `;
      })
      .join("");
  }

  // تصفية وترتيب المنتجات
  function getFilteredProducts() {
    const q = searchQuery.trim().toLowerCase();
    let list = allProducts.filter((p) => {
      if (p.is_active === false) return false;
      const matchCat = activeCategory === "الكل" || p.category === activeCategory;
      if (!matchCat) return false;
      if (!q) return true;
      const hay = `${p.name || ""} ${p.description || ""} ${p.category || ""}`.toLowerCase();
      return hay.includes(q);
    });

    if (sortMode === "discount") {
      list = [...list].sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
    } else if (sortMode === "price_asc") {
      list = [...list].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (sortMode === "price_desc") {
      list = [...list].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    }
    return list;
  }

  function getCartQty(productId) {
    const item = cart.find((c) => String(c.id) === String(productId));
    return item ? Number(item.qty || 0) : 0;
  }

  // عرض المنتجات
  function renderProducts() {
    const grid = document.getElementById("productsGrid");
    const countEl = document.getElementById("resultsCount");
    const loadWrap = document.getElementById("loadMoreWrap");
    const remainEl = document.getElementById("remainingCount");
    if (!grid) return;

    const filtered = getFilteredProducts();
    const visible = filtered.slice(0, visibleCount);
    const remaining = Math.max(0, filtered.length - visible.length);

    if (countEl) {
      countEl.textContent = filtered.length
        ? `عرض ${visible.length} من ${filtered.length} منتج`
        : "لا توجد منتجات مطابقة";
    }

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1;">
          <span class="empty-icon icon">${ICONS.search}</span>
          <h3>ملقيناش منتجات مطابقة لبحثك</h3>
          <p>جرّب البحث بكلمة مختلفة أو اختار قسم "الكل" لعرض جميع المنتجات المتاحة.</p>
          <button type="button" class="btn btn-secondary btn-sm" id="resetFiltersBtn">عرض كل المنتجات</button>
        </div>
      `;
      if (loadWrap) loadWrap.hidden = true;
      return;
    }

    grid.innerHTML = visible
      .map((p) => {
        const eff = getEffectivePrice(p);
        const orig = Number(p.price || 0);
        const discPct = getDiscountPercent(p);
        const qtyInCart = getCartQty(p.id);
        const imgUrl = getProductImage(p);
        const fallbackImg = (window.CATEGORY_DEFAULT_IMAGES && window.CATEGORY_DEFAULT_IMAGES[p.category]) || "./assets/cat_painkillers.jpg";
        const rxHtml = p.requires_rx
          ? `<span class="badge badge-rx"><span class="icon icon-sm">${ICONS.rx}</span> يحتاج روشتة</span>`
          : `<span></span>`;
        const discHtml = discPct > 0 ? `<span class="badge badge-discount">خصم ${discPct}%</span>` : `<span></span>`;

        return `
          <article class="product-card" data-product-id="${escapeHtml(p.id)}">
            <div class="product-media">
              <img
                src="${escapeHtml(imgUrl)}"
                alt="${escapeHtml(p.name)}"
                loading="eager"
                onerror="this.onerror=null;this.src='${escapeHtml(fallbackImg)}';"
              />
              <div class="product-badges">
                ${discHtml}
                ${rxHtml}
              </div>
            </div>

            <div class="product-body">
              <div class="product-top-row">
                <span class="badge badge-category">${escapeHtml(p.category)}</span>
              </div>

              <h3 class="product-name">${escapeHtml(p.name)}</h3>
              <p class="product-desc">${escapeHtml(p.description || "")}</p>

              ${
                p.requires_rx
                  ? `<div class="rx-note"><span class="icon icon-sm">${ICONS.alert}</span><span>يُصرف بروشتة طبية معتمدة عند التسليم.</span></div>`
                  : ""
              }

              <div class="product-footer">
                <div class="price-group">
                  <span class="price-current">${escapeHtml(formatPrice(eff))}</span>
                  ${discPct > 0 ? `<span class="price-old">${escapeHtml(formatPrice(orig))}</span>` : ""}
                </div>

                ${
                  qtyInCart > 0
                    ? `
                      <div class="qty-control-inline" aria-label="تعديل الكمية">
                        <button type="button" class="qty-btn" data-action="dec" data-id="${escapeHtml(p.id)}" aria-label="تقليل الكمية">${ICONS.minus}</button>
                        <span class="qty-val">${qtyInCart}</span>
                        <button type="button" class="qty-btn" data-action="inc" data-id="${escapeHtml(p.id)}" aria-label="زيادة الكمية">${ICONS.plus}</button>
                      </div>
                    `
                    : `
                      <button type="button" class="btn btn-primary btn-sm" data-action="add" data-id="${escapeHtml(p.id)}">
                        <span class="icon icon-sm">${ICONS.plus}</span>
                        <span>أضف للسلة</span>
                      </button>
                    `
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    if (loadWrap) {
      loadWrap.hidden = remaining <= 0;
      if (remainEl) remainEl.textContent = remaining > 0 ? `(${remaining})` : "";
    }
  }

  // عرض آراء العملاء (الحقيقية فقط — بدون اختلاق آراء وهمية!)
  function renderReviews() {
    const container = document.getElementById("reviewsContainer");
    if (!container) return;
    const reviews = Array.isArray(cfg.reviews) ? cfg.reviews.filter((r) => r && r.text && r.name) : [];

    if (!reviews.length) {
      const waReviewUrl = App.buildWhatsAppUrl(
        `السلام عليكم، أحب أشارككم رأيي وتجربتي مع ${cfg.name || "[اسم الصيدلية]"}:`
      );
      const googleBtn = cfg.googleReviewsUrl
        ? `<a href="${escapeHtml(App.safeUrl(cfg.googleReviewsUrl))}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">اكتب تقييمك على خرائط جوجل</a>`
        : "";
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon icon">${ICONS.star}</span>
          <h3>لسه ما ضفناش تقييمات منشورة</h3>
          <p>
            حرصاً على الأمانة والشفافية، بنعرض هنا آراء عملائنا الحقيقية فقط بدون أي تقييمات وهمية.
            لو جرّبت خدماتنا قبل كده، شاركنا رأيك وهنضيفه هنا بكل فخر.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:4px;">
            ${googleBtn}
            <a href="${escapeHtml(waReviewUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">
              <span class="icon icon-sm">${ICONS.whatsapp}</span>
              <span>أرسل رأيك على واتساب</span>
            </a>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="reviews-grid">
        ${reviews
          .map((r) => {
            const rating = Math.max(1, Math.min(5, Number(r.rating || 5)));
            const stars = Array.from({ length: rating }, () => ICONS.star).join("");
            return `
              <article class="review-card">
                <div class="review-stars" aria-label="تقييم ${rating} من 5">${stars}</div>
                <p class="review-text">"${escapeHtml(r.text)}"</p>
                <div class="review-author">
                  <strong>${escapeHtml(r.name)}</strong>
                  <span>${escapeHtml(r.date || "")}</span>
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    `;
  }

  // حساب إجماليات السلة
  function computeCartTotals() {
    let originalSubtotal = 0;
    let discountedSubtotal = 0;
    let hasRx = false;
    let totalItems = 0;

    const detailed = cart
      .map((entry) => {
        const product = allProducts.find((p) => String(p.id) === String(entry.id)) || entry;
        const qty = Math.max(1, Number(entry.qty || 1));
        const unitOrig = Number(product.price || entry.price || 0);
        const unitEff = getEffectivePrice(product);
        const lineOrig = unitOrig * qty;
        const lineEff = unitEff * qty;
        originalSubtotal += lineOrig;
        discountedSubtotal += lineEff;
        totalItems += qty;
        if (product.requires_rx) hasRx = true;
        return {
          id: entry.id,
          name: product.name || entry.name,
          category: product.category || entry.category || "",
          price: unitOrig,
          unit_price: unitEff,
          qty,
          line_total: lineEff,
          requires_rx: Boolean(product.requires_rx),
          image_url: getProductImage(product),
        };
      })
      .filter((x) => x.qty > 0);

    const discountTotal = Math.max(0, originalSubtotal - discountedSubtotal);
    const threshold = Number(cfg.freeDeliveryThreshold || 0);
    const baseDelivery = Number(cfg.deliveryFee || 0);
    const qualifiesFree = detailed.length > 0 && threshold > 0 && discountedSubtotal >= threshold;
    const deliveryFee = detailed.length === 0 ? 0 : qualifiesFree ? 0 : baseDelivery;
    const total = discountedSubtotal + deliveryFee;
    const remainingForFree = threshold > 0 ? Math.max(0, threshold - discountedSubtotal) : 0;
    const progressPct = threshold > 0 ? Math.min(100, (discountedSubtotal / threshold) * 100) : 0;

    return {
      items: detailed,
      totalItems,
      originalSubtotal,
      discountedSubtotal,
      discountTotal,
      deliveryFee,
      total,
      hasRx,
      threshold,
      qualifiesFree,
      remainingForFree,
      progressPct,
    };
  }

  function updateCartBadge() {
    const countEl = document.getElementById("cartCount");
    if (!countEl) return;
    const totalItems = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
    countEl.textContent = String(totalItems);
  }

  function buildOrderWhatsAppMessage(orderData) {
    const lines = [
      `طلب جديد من ${cfg.name || "[اسم الصيدلية]"}`,
      orderData.order_code ? `رقم الطلب: ${orderData.order_code}` : "",
      `──────────────`,
      `الاسم: ${orderData.customer_name || "—"}`,
      `التليفون: ${orderData.customer_phone || "—"}`,
      `العنوان: ${orderData.customer_address || "—"}`,
      orderData.notes ? `ملاحظات: ${orderData.notes}` : "",
      `──────────────`,
      `المنتجات:`,
      ...orderData.items.map(
        (it) =>
          `• ${it.name} × ${it.qty} = ${formatPrice(it.line_total)}${it.requires_rx ? " [يحتاج روشتة]" : ""}`
      ),
      `──────────────`,
      `المجموع قبل الخصم: ${formatPrice(orderData.original_subtotal)}`,
      orderData.discount_total > 0 ? `الخصومات: -${formatPrice(orderData.discount_total)}` : "",
      `التوصيل: ${orderData.delivery_fee === 0 ? "مجاني" : formatPrice(orderData.delivery_fee)}`,
      `الإجمالي النهائي: ${formatPrice(orderData.total)}`,
      `طريقة الدفع: الدفع عند الاستلام`,
      orderData.has_rx_items ? `⚠️ تنبيه: الطلب يحتوي على دواء يتطلب روشتة طبية.` : "",
    ];
    return lines.filter(Boolean).join("\n");
  }

  // رسم محتوى درج السلة
  function renderCart() {
    updateCartBadge();
    const body = document.getElementById("cartBody");
    if (!body) return;

    if (lastOrderSuccess) {
      const waUrl = App.buildWhatsAppUrl(buildOrderWhatsAppMessage(lastOrderSuccess));
      body.innerHTML = `
        <div class="order-success-box">
          <div style="color:var(--green);margin:0 auto;">${ICONS.check}</div>
          <h3>تم تسجيل طلبك بنجاح!</h3>
          <div class="order-code-pill">${escapeHtml(lastOrderSuccess.order_code)}</div>
          <p style="margin:0;font-size:0.9rem;color:var(--ink-secondary);">
            ${
              lastOrderSuccess.savedTo === "supabase"
                ? "تم حفظ طلبك لدى الصيدلية، ويمكنك الآن إرسال التفاصيل أيضاً على واتساب لتسريع التأكيد."
                : "تم حفظ طلبك في المعاينة التجريبية بنجاح. يمكنك الآن إرساله مباشرة على واتساب الصيدلية."
            }
          </p>
          ${
            lastOrderSuccess.has_rx_items
              ? `<div class="rx-note" style="text-align:right;"><span class="icon icon-sm">${ICONS.alert}</span><span>من فضلك أرسل صورة الروشتة على واتساب أو جهّزها عند الاستلام.</span></div>`
              : ""
          }
          <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-block">
            <span class="icon icon-sm">${ICONS.whatsapp}</span>
            <span>إرسال الطلب على واتساب</span>
          </a>
          <button type="button" class="btn btn-secondary btn-block" id="newOrderBtn">بدء طلب جديد</button>
        </div>
      `;
      return;
    }

    const totals = computeCartTotals();
    if (!totals.items.length) {
      body.innerHTML = `
        <div class="empty-state" style="border-style:solid;margin-top:20px;">
          <span class="empty-icon icon">${ICONS.cart}</span>
          <h3>السلة فاضية حالياً</h3>
          <p>أضف الأدوية أو منتجات العناية اللي محتاجها وهتحفظ تلقائياً حتى لو قفلت الصفحة.</p>
          <button type="button" class="btn btn-primary btn-sm" id="browseProductsFromCart">تسوّق المنتجات</button>
        </div>
      `;
      return;
    }

    const freeDeliveryHtml =
      totals.threshold > 0
        ? `
          <div class="free-delivery-box">
            <p>
              ${
                totals.qualifiesFree
                  ? "🎉 ممتاز! طلبك مؤهل للتوصيل المجاني."
                  : `أضف بقيمة ${escapeHtml(formatPrice(totals.remainingForFree))} للحصول على توصيل مجاني!`
              }
            </p>
            <div class="progress-track">
              <div class="progress-fill" style="width:${totals.progressPct.toFixed(0)}%;"></div>
            </div>
          </div>
        `
        : "";

    const rxWarningHtml = totals.hasRx
      ? `
        <div class="rx-note">
          <span class="icon icon-sm">${ICONS.alert}</span>
          <span>طلبك يحتوي على دواء يتطلب روشتة طبية. يرجى إرسال صورتها على واتساب أو تسليمها للصيدلي عند الاستلام.</span>
        </div>
      `
      : "";

    body.innerHTML = `
      ${freeDeliveryHtml}
      ${rxWarningHtml}

      <div class="cart-items">
        ${totals.items
          .map(
            (it) => `
          <div class="cart-item">
            <img src="${escapeHtml(it.image_url)}" alt="${escapeHtml(it.name)}" />
            <div class="cart-item-info">
              <div class="cart-item-top">
                <h4 class="cart-item-title">
                  ${escapeHtml(it.name)}
                  ${it.requires_rx ? `<span class="badge badge-rx" style="margin-right:4px;font-siz
