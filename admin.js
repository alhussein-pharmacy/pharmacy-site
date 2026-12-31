/**
 * منطق صفحة الإدارة (admin.html)
 * محمية بدخول البريد الإلكتروني وكلمة السر عبر Supabase Auth + سياسات RLS
 */
(function () {
  const cfg = window.PHARMACY_CONFIG || {};
  const App = window.PharmacyApp;
  const { ICONS, escapeHtml, formatPrice } = App;

  let sb = null;
  let orders = [];
  let products = [];
  let activeTab = "orders";

  function hydrateStatic() {
    document.title = `لوحة الإدارة — ${cfg.name || "[اسم الصيدلية]"}`;
    document.querySelectorAll("[data-brand-name]").forEach((el) => {
      el.textContent = cfg.name || "[اسم الصيدلية]";
    });
    document.querySelectorAll("[data-icon]").forEach((el) => {
      const name = el.getAttribute("data-icon");
      if (ICONS[name]) el.innerHTML = ICONS[name];
    });
  }

  function showWarning(msg) {
    const slot = document.getElementById("adminWarningSlot");
    if (!slot) return;
    slot.innerHTML = msg
      ? `<div class="demo-banner is-error"><span class="icon icon-sm">${ICONS.alert}</span><span>${escapeHtml(msg)}</span></div>`
      : "";
  }

  function showLoginView(show) {
    document.getElementById("loginSection").hidden = !show;
    document.getElementById("dashboardSection").hidden = show;
    document.getElementById("logoutBtn").hidden = show;
  }

  function formatDate(iso) {
    if (!iso) return "";
    try {
      return new Intl.DateTimeFormat("ar-EG", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso));
    } catch (_) {
      return String(iso);
    }
  }

  // التحقق أن المستخدم الحالي موجود فعلاً في جدول admin_users
  async function verifyAdminAndLoad(user) {
    try {
      const { data: isAdmin, error } = await sb.rpc("is_pharmacy_admin");
      if (error) throw error;
      if (!isAdmin) {
        await sb.auth.signOut();
        showLoginView(true);
        const errEl = document.getElementById("loginError");
        errEl.textContent =
          "هذا الحساب غير مصرح له بالدخول للوحة الإدارة. تأكد من إضافة إيميلك في جدول admin_users في Supabase.";
        errEl.hidden = false;
        return;
      }

      document.getElementById("adminUserEmail").textContent = user.email || "";
      showLoginView(false);
      await loadAllData();
    } catch (err) {
      console.error("Admin check failed:", err);
      const errEl = document.getElementById("loginError");
      errEl.textContent = "تعذّر التحقق من الصلاحيات. تأكد من تشغيل ملف supabase_setup.sql كاملاً.";
      errEl.hidden = false;
      showLoginView(true);
    }
  }

  async function loadAllData() {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        sb.from("orders").select("*").order("created_at", { ascending: false }),
        sb.from("products").select("*").order("created_at", { ascending: false }),
      ]);
      if (ordersRes.error) throw ordersRes.error;
      if (productsRes.error) throw productsRes.error;

      orders = Array.isArray(ordersRes.data) ? ordersRes.data : [];
      products = Array.isArray(productsRes.data) ? productsRes.data : [];
      renderStats();
      renderOrders();
      renderInventory();
      renderProductsTable();
    } catch (err) {
      console.error("Load data error:", err);
      App.showToast("حدث خطأ أثناء تحميل البيانات من Supabase", "error");
    }
  }

  function renderStats() {
    const grid = document.getElementById("statsGrid");
    if (!grid) return;
    const totalOrders = orders.length;
    const newCount = orders.filter((o) => o.status === "جديد").length;
    const deliveredCount = orders.filter((o) => o.status === "اتوصل").length;
    const revenue = orders
      .filter((o) => o.status !== "ملغي")
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    grid.innerHTML = `
      <div class="stat-card">
        <span class="stat-label">إجمالي الطلبات</span>
        <span class="stat-value">${totalOrders}</span>
      </div>
      <div class="stat-card is-accent">
        <span class="stat-label">طلبات جديدة</span>
        <span class="stat-value">${newCount}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">تم توصيلها</span>
        <span class="stat-value">${deliveredCount}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">قيمة الطلبات (بدون الملغي)</span>
        <span class="stat-value" style="font-size:1.3rem;">${escapeHtml(formatPrice(revenue))}</span>
      </div>
    `;
  }

  // عرض الطلبات
  function renderOrders() {
    const listEl = document.getElementById("ordersList");
    if (!listEl) return;
    const statusFilter = document.getElementById("orderStatusFilter")?.value || "الكل";
    const q = (document.getElementById("orderSearchInput")?.value || "").trim().toLowerCase();

    const filtered = orders.filter((o) => {
      if (statusFilter !== "الكل" && o.status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${o.order_code || ""} ${o.customer_name || ""} ${o.customer_phone || ""} ${o.customer_address || ""}`.toLowerCase();
      return hay.includes(q);
    });

    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon icon">${ICONS.cart}</span>
          <h3>لا توجد طلبات مطابقة</h3>
          <p>ستظهر طلبات العملاء الجديدة هنا تلقائياً بمجرد إرسالها من صفحة المشتري.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map((o) => {
        const items = Array.isArray(o.items) ? o.items : [];
        const waDigits = String(o.customer_phone || "").replace(/[^\d]/g, "");
        const waNum = waDigits.startsWith("01") && waDigits.length === 11 ? `2${waDigits}` : waDigits;
        const waMsg = `مرحباً ${o.customer_name || ""}، بخصوص طلبك رقم ${o.order_code || ""} من ${cfg.name || "[اسم الصيدلية]"} — الحالة الحالية: ${o.status}`;
        const waUrl = App.buildWhatsAppUrl(waMsg, waNum);

        return `
          <article class="order-card" data-order-id="${escapeHtml(o.id)}">
            <div class="order-card-head">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <span class="order-code">${escapeHtml(o.order_code || o.id)}</span>
                <span class="order-status-pill order-status-${escapeHtml(o.status)}">${escapeHtml(o.status)}</span>
                ${o.has_rx_items ? `<span class="badge badge-rx"><span class="icon icon-sm">${ICONS.rx}</span> يحتاج روشتة</span>` : ""}
              </div>
              <span class="order-date">${escapeHtml(formatDate(o.created_at))}</span>
            </div>

            <div class="order-body-grid">
              <div class="order-info-list">
                <div><strong>العميل:</strong> ${escapeHtml(o.customer_name)}</div>
                <div>
                  <strong>التليفون:</strong>
                  <a href="tel:${escapeHtml(waDigits)}" dir="ltr" style="color:var(--green);font-weight:700;">${escapeHtml(o.customer_phone)}</a>
                </div>
                <div><strong>العنوان:</strong> ${escapeHtml(o.customer_address)}</div>
                ${o.notes ? `<div><strong>ملاحظات:</strong> ${escapeHtml(o.notes)}</div>` : ""}
                <div><strong>الدفع:</strong> ${escapeHtml(o.payment_method || "الدفع عند الاستلام")}</div>
              </div>

              <div class="table-scroll">
                <table class="order-items-table">
                  <thead>
                    <tr>
                      <th>المنتج</th>
                      <th>الكمية</th>
                      <th>الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${items
                      .map(
                        (it) => `
                      <tr>
                        <td>
                          ${escapeHtml(it.name)}
                          ${it.requires_rx ? `<span class="badge badge-rx" style="font-size:0.68rem;margin-right:4px;">روشتة</span>` : ""}
                        </td>
                        <td><strong>${Number(it.qty || 1)}</strong></td>
                        <td>${escapeHtml(formatPrice(it.line_total || 0))}</td>
                      </tr>
                    `
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            </div>

            <div class="order-card-foot">
              <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:0.9rem;">
                ${Number(o.discount_total || 0) > 0 ? `<span style="color:var(--green);font-weight:700;">خصم: ${escapeHtml(formatPrice(o.discount_total))}</span>` : ""}
                <span>التوصيل: ${Number(o.delivery_fee || 0) === 0 ? "مجاني" : escapeHtml(formatPrice(o.delivery_fee))}</span>
                <strong style="font-size:1rem;">الإجمالي: ${escapeHtml(formatPrice(o.total))}</strong>
              </div>

              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">
                  <span class="icon icon-sm">${ICONS.whatsapp}</span>
                  <span>واتساب</span>
                </a>

                <select class="select" data-order-status-select="${escapeHtml(o.id)}" style="width:auto;padding:7px 12px;font-weight:700;" aria-label="تغيير حالة الطلب">
                  <option value="جديد"${o.status === "جديد" ? " selected" : ""}>جديد</option>
                  <option value="اتوصل"${o.status === "اتوصل" ? " selected" : ""}>اتوصل</option>
                  <option value="ملغي"${o.status === "ملغي" ? " selected" : ""}>ملغي</option>
                </select>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // حساب جرد الكميات المطلوبة
  function buildInventoryRows() {
    const scope = document.getElementById("invScopeSelect")?.value || "جديد";
    const q = (document.getElementById("invSearchInput")?.value || "").trim().toLowerCase();
    const map = new Map();

    orders.forEach((o) => {
      if (scope === "جديد" && o.status !== "جديد") return;
      if (scope === "نشط" && o.status === "ملغي") return;
      if (scope === "اتوصل" && o.status !== "اتوصل") return;

      const items = Array.isArray(o.items) ? o.items : [];
      items.forEach((it) => {
        const key = String(it.name || "").trim();
        if (!key) return;
        const curr = map.get(key) || {
          name: key,
          category: it.category || "—",
          requires_rx: Boolean(it.requires_rx),
          qty: 0,
          ordersCount: 0,
          revenue: 0,
          stockQty: null,
        };
        curr.qty += Number(it.qty || 1);
        curr.ordersCount += 1;
        curr.revenue += Number(it.line_total || 0);
        map.set(key, curr);
      });
    });

    // مطابقة الكمية المتاحة بالمخزن من جدول المنتجات
    const productByName = new Map(products.map((p) => [String(p.name || "").trim(), p]));
    map.forEach((row, key) => {
      const match = productByName.get(key);
      if (match) {
        row.stockQty = Number(match.stock_qty || 0);
        if (row.category === "—") row.category = match.category;
      }
    });

    let rows = Array.from(map.values()).sort((a, b) => b.qty - a.qty);
    if (q) {
      rows = rows.filter((r) => `${r.name} ${r.category}`.toLowerCase().includes(q));
    }
    return rows;
  }

  function renderInventory() {
    const wrap = document.getElementById("inventoryTableWrap");
    if (!wrap) return;
    const rows = buildInventoryRows();

    if (!rows.length) {
      wrap.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon icon">${ICONS.package}</span>
          <h3>لا توجد كميات مطلوبة في هذا النطاق</h3>
          <p>جرّب تغيير نطاق الجرد من القائمة أعلاه لعرض الطلبات الأخرى.</p>
        </div>
      `;
      return;
    }

    const totalQty = rows.reduce((s, r) => s + r.qty, 0);
    const totalVal = rows.reduce((s, r) => s + r.revenue, 0);

    wrap.innerHTML = `
      <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:12px;font-size:0.9rem;color:var(--ink-secondary);">
        <span>عدد الأصناف المطلوبة: <strong>${rows.length}</strong></span>
        <span>إجمالي القطع المطلوبة: <strong>${totalQty}</strong></span>
        <span>إجمالي القيمة: <strong>${escapeHtml(formatPrice(totalVal))}</strong></span>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>اسم المنتج</th>
            <th>القسم</th>
            <th>الكمية المطلوبة</th>
            <th>عدد الطلبات</th>
            <th>المتاح بالمخزن</th>
            <th>إجمالي القيمة</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map((r) => {
              const shortage = r.stockQty !== null && r.stockQty < r.qty;
              return `
                <tr>
                  <td>
                    <strong>${escapeHtml(r.name)}</strong>
                    ${r.requires_rx ? `<span class="badge badge-rx" style="font-size:0.68rem;margin-right:5px;">روشتة</span>` : ""}
                  </td>
                  <td>${escapeHtml(r.category)}</td>
                  <td><strong style="color:var(--green);font-size:1.02rem;">${r.qty}</strong></td>
                  <td>${r.ordersCount}</td>
                  <td>
                    ${
                      r.stockQty === null
                        ? "—"
                        : shortage
                        ? `<span style="color:var(--danger);font-weight:800;">${r.stockQty} (عجز ${r.qty - r.stockQty})</span>`
                        : `${r.stockQty}`
                    }
                  </td>
                  <td>${escapeHtml(formatPrice(r.revenue))}</td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    `;
  }

  function exportInventoryCsv() {
    const rows = buildInventoryRows();
    if (!rows.length) {
      App.showToast("لا توجد بيانات لتصديرها حالياً", "error");
      return;
    }
    const header = ["اسم المنتج", "القسم", "يحتاج روشتة", "الكمية المطلوبة", "عدد الطلبات", "المتاح بالمخزن", "إجمالي القيمة"];
    const csvLines = [
      header.join(","),
      ...rows.map((r) =>
        [
          `"${String(r.name).replace(/"/g, '""')}"`,
          `"${String(r.category).replace(/"/g, '""')}"`,
          r.requires_rx ? "نعم" : "لا",
          r.qty,
          r.ordersCount,
          r.stockQty === null ? "" : r.stockQty,
          r.revenue.toFixed(2),
        ].join(",")
      ),
    ];
    // BOM UTF-8 لضمان فتح الحروف العربية بشكل سليم في Excel
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inventory-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    App.showToast("تم تنزيل ملف الجرد بنجاح");
  }

  // إدارة المنتجات
  function renderProductsTable() {
    const wrap = document.getElementById("adminProductsTableWrap");
    if (!wrap) return;
    if (!products.length) {
      wrap.innerHTML = `<div class="empty-state"><h3>لا توجد منتجات بعد</h3><p>أضف أول منتج من النموذج أعلاه.</p></div>`;
      return;
    }
    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>المنتج</th>
            <th>القسم</th>
            <th>السعر</th>
            <th>المخزن</th>
            <th>الحالة</th>
            <th>إجراءات</th>
          </tr>
        </thead>
        <tbody>
          ${products
            .map(
              (p) => `
            <tr>
              <td>
                <strong>${escapeHtml(p.name)}</strong>
                ${p.requires_rx ? `<span class="badge badge-rx" style="font-size:0.68rem;margin-right:5px;">روشتة</span>` : ""}
              </td>
              <td>${escapeHtml(p.category)}</td>
              <td>
                <strong>${escapeHtml(formatPrice(App.getEffectivePrice(p)))}</strong>
                ${
                  p.discount_price !== null && p.discount_price !== undefined && Number(p.discount_price) < Number(p.price)
                    ? `<div style="font-size:0.78rem;color:var(--ink-muted);text-decoration:line-through;">${escapeHtml(formatPrice(p.price))}</div>`
                    : ""
                }
              </td>
              <td>${Number(p.stock_qty || 0)}</td>
              <td>
                <span class="status-badge ${p.is_active ? "status-open" : "status-closed"}">
                  ${p.is_active ? "ظاهر" : "مخفي"}
                </span>
              </td>
              <td>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-secondary btn-sm" data-edit-prod="${escapeHtml(p.id)}" aria-label="تعديل">
                    <span class="icon icon-sm">${ICONS.edit}</span>
                  </button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-prod="${escapeHtml(p.id)}" aria-label="حذف">
                    <span class="icon icon-sm">${ICONS.trash}</span>
                  </button>
                </div>
              </td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    `;
  }

  function resetProductForm() {
    document.getElementById("productForm").reset();
    document.getElementById("prodId").value = "";
    document.getElementById("prodActive").checked = true;
    document.getElementById("productFormTitle").textContent = "إضافة منتج جديد";
    document.getElementById("cancelEditBtn").hidden = true;
    document.getElementById("productFormError").hidden = true;
  }

  function fillProductForm(p) {
    document.getElementById("prodId").value = p.id;
    document.getElementById("prodName").value = p.name || "";
    document.getElementById("prodCategory").value = p.category || "مسكنات";
    document.getElementById("prodPrice").value = p.price ?? "";
    document.getElementById("prodDiscountPrice").value = p.discount_price ?? "";
    document.getElementById("prodStock").value = p.stock_qty ?? 0;
    document.getElementById("prodImage").value = p.image_url || "";
    document.getElementById("prodDesc").value = p.description || "";
    document.getElementById("prodRx").checked = Boolean(p.requires_rx);
    document.getElementById("prodActive").checked = p.is_active !== false;
    document.getElementById("productFormTitle").textContent = `تعديل: ${p.name}`;
    document.getElementById("cancelEditBtn").hidden = false;
    document.getElementById("productForm").scrollIntoView({ behavior: "smooth" });
  }

  async function handleSaveProduct(ev) {
    ev.preventDefault();
    const errEl = document.getElementById("productFormError");
    errEl.hidden = true;

    const id = document.getElementById("prodId").value.trim();
    const price = Number(document.getElementById("prodPrice").value);
    const discRaw = document.getElementById("prodDiscountPrice").value.trim();
    const discountPrice = discRaw === "" ? null : Number(discRaw);

    if (discountPrice !== null && (Number.isNaN(discountPrice) || discountPrice < 0 || discountPrice >= price)) {
      errEl.textContent = "السعر بعد الخصم يجب أن يكون أقل من السعر الأساسي.";
      errEl.hidden = false;
      return;
    }

    const payload = {
      name: document.getElementById("prodName").value.trim(),
      category: document.getElementById("prodCategory").value,
      price,
      discount_price: discountPrice,
      stock_qty: Math.max(0, parseInt(document.getElementById("prodStock").value || "0", 10) || 0),
      image_url: document.getElementById("prodImage").value.trim(),
      description: document.getElementById("prodDesc").value.trim(),
      requires_rx: document.getElementById("prodRx").checked,
      is_active: document.getElementById("prodActive").checked,
    };

    try {
      const btn = document.getElementById("saveProductBtn");
      btn.disabled = true;
      if (id) {
        const { error } = await sb.from("products").update(payload).eq("id", id);
        if (error) throw error;
        App.showToast("تم تحديث المنتج بنجاح");
      } else {
        const { error } = await sb.from("products").insert([payload]);
        if (error) throw error;
        App.showToast("تمت إضافة المنتج بنجاح");
      }
      resetProductForm();
      await loadAllData();
      btn.disabled = false;
    } catch (err) {
      console.error(err);
      errEl.textContent = "تعذّر حفظ المنتج. تحقق من البيانات وصلاحيات المدير في Supabase.";
      errEl.hidden = false;
      document.getElementById("saveProductBtn").disabled = false;
    }
  }

  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const isAct = btn.getAttribute("data-tab") === tab;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
    });
    document.getElementById("tabOrders").hidden = tab !== "orders";
    document.getElementById("tabInventory").hidden = tab !== "inventory";
    document.getElementById("tabProducts").hidden = tab !== "products";
  }

  function bindEvents() {
    document.getElementById("themeToggleBtn")?.addEventListener("click", App.toggleTheme);

    document.getElementById("loginForm")?.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (!sb) return;
      const errEl = document.getElementById("loginError");
      const btn = document.getElementById("loginSubmitBtn");
      errEl.hidden = true;
      btn.disabled = true;
      btn.textContent = "جاري الدخول…";

      try {
        const email = document.getElementById("adminEmail").value.trim();
        const password = document.getElementById("adminPassword").value;
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await verifyAdminAndLoad(data.user);
      } catch (err) {
        console.error("Login error:", err);
        errEl.textContent = "البريد الإلكتروني أو كلمة السر غير صحيحة.";
        errEl.hidden = false;
      } finally {
        btn.disabled = false;
        btn.innerHTML = `<span class="icon icon-sm">${ICONS.lock}</span><span>تسجيل الدخول</span>`;
      }
    });

    document.getElementById("logoutBtn")?.addEventListener("click", async () => {
      if (sb) await sb.auth.signOut();
      orders = [];
      products = [];
      showLoginView(true);
      App.showToast("تم تسجيل الخروج بنجاح");
    });

    document.getElementById("refreshAllBtn")?.addEventListener("click", async () => {
      await loadAllData();
      App.showToast("تم تحديث البيانات");
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
    });

    document.getElementById("orderSearchInput")?.addEventListener("input", renderOrders);
    document.getElementById("orderStatusFilter")?.addEventListener("change", renderOrders);

    document.getElementById("ordersList")?.addEventListener("change", async (ev) => {
      const sel = ev.target.closest("[data-order-status-select]");
      if (!sel) return;
      const orderId = sel.getAttribute("data-order-status-select");
      const newStatus = sel.value;
      try {
        const { error } = await sb.from("orders").update({ status: newStatus }).eq("id", orderId);
        if (error) throw error;
        const target = orders.find((o) => String(o.id) === String(orderId));
        if (target) target.status = newStatus;
        renderStats();
        renderOrders();
        renderInventory();
        App.showToast(`تم تغيير حالة الطلب إلى "${newStatus}"`);
      } catch (err) {
        console.error(err);
        App.showToast("تعذّر تحديث حالة الطلب", "error");
        renderOrders();
      }
    });

    document.getElementById("invSearchInput")?.addEventListener("input", renderInventory);
    document.getElementById("invScopeSelect")?.addEventListener("change", renderInventory);
    document.getElementById("exportInvCsvBtn")?.addEventListener("click", exportInventoryCsv);

    document.getElementById("productForm")?.addEventListener("submit", handleSaveProduct);
    document.getElementById("cancelEditBtn")?.addEventListener("click", resetProductForm);

    document.getElementById("adminProductsTableWrap")?.addEventListener("click", async (ev) => {
      const editBtn = ev.target.closest("[data-edit-prod]");
      if (editBtn) {
        const id = editBtn.getAttribute("data-edit-prod");
        const prod = products.find((p) => String(p.id) === String(id));
        if (prod) fillProductForm(prod);
        return;
      }
      const delBtn = ev.target.closest("[data-del-prod]");
      if (delBtn) {
        const id = delBtn.getAttribute("data-del-prod");
        const prod = products.find((p) => String(p.id) === String(id));
        if (!prod || !confirm(`هل أنت متأكد من حذف "${prod.name}"؟`)) return;
        try {
          const { error } = await sb.from("products").delete().eq("id", id);
          if (error) throw error;
          App.showToast("تم حذف المنتج");
          await loadAllData();
        } catch (err) {
          console.error(err);
          App.showToast("تعذّر حذف المنتج", "error");
        }
      }
    });
  }

  async function init() {
    hydrateStatic();
    bindEvents();

    sb = App.getSupabaseClient();
    const warning = App.getSupabaseWarning();
    if (warning) showWarning(warning);

    if (!sb) {
      document.getElementById("notConfiguredBox").hidden = false;
      document.getElementById("loginSubmitBtn").disabled = true;
      showLoginView(true);
      return;
    }

    const { data } = await sb.auth.getSession();
    if (data && data.session && data.session.user) {
      await verifyAdminAndLoad(data.session.user);
    } else {
      showLoginView(true);
    }
  }

  init();
})();
