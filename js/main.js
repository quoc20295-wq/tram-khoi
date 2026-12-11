const STORAGE_CART_KEY = "tramkhoi_cart_v1";
const STORAGE_PROMO_KEY = "tramkhoi_promo_v1";
const STORAGE_ORDERS_KEY = "tramkhoi_orders_v1";

let cart = JSON.parse(localStorage.getItem(STORAGE_CART_KEY) || "[]");
let orderHistory = JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY) || "[]");
let activeCategory = "Tất cả";
let activeTag = "Tất cả";
let searchQuery = "";
let appliedPromo = localStorage.getItem(STORAGE_PROMO_KEY) || null;
let currentModalDrink = null;
let currentModalQty = 1;
let spotlightIndex = 0;
let spotlightTimer = null;

const formatVND = n => n.toLocaleString("vi-VN") + "đ";

function renderDrinkImageHTML(item) {
  const imgPath = item.image || `images/h${item.id}.jpg`;
  return `
    <img
      src="${imgPath}"
      alt="Hình ${item.name} (h${item.id})"
      onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
    />
    <span class="img-placeholder-label" style="display:none;">Ảnh h${item.id}<br/>(${imgPath})</span>
  `;
}

function getVietQRUrl(orderCode, amount) {
  const acc = PAYMENT_ACCOUNTS["Chuyển khoản VietQR"];
  if (!acc || !acc.bankBin || !acc.accountNumber) return "";
  const addInfo = encodeURIComponent(`${acc.notePrefix} ${orderCode}`.trim());
  const accountName = encodeURIComponent(acc.accountHolder || "");
  const safeAmount = Math.max(0, Math.round(Number(amount) || 0));
  const tpl = acc.template || "qr_only";
  return `https://img.vietqr.io/image/${acc.bankBin}-${acc.accountNumber}-${tpl}.png?amount=${safeAmount}&addInfo=${addInfo}&accountName=${accountName}`;
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 2500);
}

function navigateToSection(id) {
  if (id === "top") window.scrollTo({ top: 0, behavior: "smooth" });
  else document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

// Spotlight Món Mới Ra Mắt & Sự Kiện Tặng Trà Sữa Sen
const SPOTLIGHT_LOTUS_EVENTS = [
  {
    badge: "✦ SỰ KIỆN TẶNG TRÀ SỮA SEN",
    title: "Tặng 1 Trà Sữa Sen Cho Đơn Từ 80.000đ",
    desc: "Áp dụng khi đặt trực tuyến tại Trạm Khói; hạt sen bùi bùi kết hợp nền trà sữa thanh mát.",
    priceText: "Tặng 0đ",
    eventPromoCode: "KHOI10K",
    eventToast: "Đã áp dụng ưu đãi sự kiện — nhớ ghi chú nhận Trà Sữa Sen!",
    image: "images/h8.jpg",
    fallbackText: "TRÀ SỮA<br/>SEN"
  },
  {
    badge: "✦ SỰ KIỆN TẶNG TRÀ SỮA SEN",
    title: "Đặt Nhóm 5 Ly Tặng Ngay 1 Trà Sữa Sen",
    desc: "Dành cho đơn nhóm hoặc bạn cùng lớp đặt từ 5 ly trở lên trong khung giờ hoạt động.",
    priceText: "Tặng 0đ",
    eventPromoCode: "TRAMKHOI20",
    eventToast: "Đã chọn mã nhóm — quà tặng Trà Sữa Sen áp dụng cho đơn từ 5 ly!",
    image: "images/h8.jpg",
    fallbackText: "COMBO SEN<br/>TRẠM KHÓI"
  },
  {
    badge: "✦ SỰ KIỆN TẶNG TRÀ SỮA SEN",
    title: "Check-in / Đặt Sớm Tặng Trà Sữa Sen",
    desc: "Ưu đãi sự kiện đặc biệt cho khách đặt đồ uống thủ công tại Trạm Khói hôm nay.",
    priceText: "Tặng 0đ",
    eventPromoCode: "KHOI15",
    eventToast: "Đã chọn ưu đãi sự kiện tặng Trà Sữa Sen!",
    image: "images/h8.jpg",
    fallbackText: "QUÀ TẶNG<br/>SEN"
  }
];

function getSpotlightSlides() {
  const newDrinks = MENU_ITEMS.filter(i => i.tags.includes("Món Mới")).map(d => ({
    kind: "drink",
    badge: "✦ MÓN MỚI RA MẮT",
    title: d.name,
    desc: d.desc,
    priceText: formatVND(d.price),
    item: d
  }));

  const eventSlides = SPOTLIGHT_LOTUS_EVENTS.map((ev, idx) => ({
    kind: "event",
    eventIndex: idx,
    badge: ev.badge,
    title: ev.title,
    desc: ev.desc,
    priceText: ev.priceText,
    image: ev.image,
    fallbackText: ev.fallbackText
  }));

  // Xen kẽ món mới và sự kiện tặng Trà Sữa Sen để khung tự chạy sinh động
  const combined = [];
  const maxLen = Math.max(newDrinks.length, eventSlides.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < newDrinks.length) combined.push(newDrinks[i]);
    if (i < eventSlides.length) combined.push(eventSlides[i]);
  }
  return combined;
}

function renderSpotlightArtHTML(slide) {
  if (slide.kind === "drink") {
    return renderDrinkImageHTML(slide.item);
  }
  return `
    <img
      src="${slide.image}"
      alt="${slide.title}"
      onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
    />
    <span class="img-placeholder-label" style="display:none;">${slide.fallbackText}</span>
  `;
}

function claimLotusEvent(eventIndex) {
  const ev = SPOTLIGHT_LOTUS_EVENTS[eventIndex];
  if (!ev) return;
  if (ev.eventPromoCode && PROMO_CODES[ev.eventPromoCode]) {
    savePromoState(ev.eventPromoCode);
    const inputEl = document.getElementById("drawerPromoInput");
    if (inputEl) inputEl.value = ev.eventPromoCode;
    renderCartUI();
  }
  showToast(ev.eventToast || "Đã ghi nhận sự kiện tặng Trà Sữa Sen!");
}

function renderSpotlight() {
  const slides = getSpotlightSlides();
  if (!slides.length) return;
  spotlightIndex = ((spotlightIndex % slides.length) + slides.length) % slides.length;
  const s = slides[spotlightIndex];

  document.getElementById("spotlightBadge").textContent = s.badge;
  document.getElementById("spotlightBody").innerHTML = `
    <div class="spotlight-art">${renderSpotlightArtHTML(s)}</div>
    <div class="spotlight-info">
      <h3>${s.title}</h3>
      <p>${s.desc}</p>
      <span class="spotlight-price">${s.priceText}</span>
    </div>
  `;

  document.getElementById("spotlightDots").innerHTML = slides.map((_, i) =>
    `<button type="button" class="spotlight-dot ${i === spotlightIndex ? 'active' : ''}" aria-label="Slide ${i + 1}" onclick="spotlightIndex=${i};renderSpotlight();startSpotlight();"></button>`
  ).join("");

  if (s.kind === "drink") {
    document.getElementById("spotlightActions").innerHTML = `
      <button type="button" class="btn-secondary" onclick="openCustomizeModal(${s.item.id})">Thử ngay</button>
      <button type="button" class="btn-primary" onclick="quickAddToCart(${s.item.id})">+ Thêm</button>
    `;
  } else {
    document.getElementById("spotlightActions").innerHTML = `
      <button type="button" class="btn-secondary" onclick="navigateToSection('thuc-don')">Xem món</button>
      <button type="button" class="btn-primary" onclick="claimLotusEvent(${s.eventIndex})">Nhận ưu đãi</button>
    `;
  }
}

function stepSpotlight(d) {
  spotlightIndex += d;
  renderSpotlight();
  startSpotlight();
}

function startSpotlight() {
  clearInterval(spotlightTimer);
  spotlightTimer = setInterval(() => {
    spotlightIndex += 1;
    renderSpotlight();
  }, 3000);
}

// Để khung luôn tự chạy đều đặn, không khóa cứng khi di chuột
function pauseSpotlight() {}
function resumeSpotlight() { startSpotlight(); }

// Lọc & hiển thị món
function handleFilterSelection(cat, openPanel) {
  activeCategory = cat;
  document.querySelectorAll("#categoryTabs .filter-pill").forEach(b => b.classList.toggle("active", b.dataset.cat === cat));
  document.querySelectorAll("#categoryCards .cat-card").forEach(c => c.classList.toggle("active", c.dataset.cat === cat));
  if (openPanel || activeTag !== "Tất cả" || searchQuery) renderFilteredDrinks(true);
  else closeFilteredPanel();
}

function selectTag(tag) {
  activeTag = tag;
  document.querySelectorAll("#tagFilters .tag-pill").forEach(b => b.classList.toggle("active", b.dataset.tag === tag));
  if (tag === "Tất cả" && activeCategory === "Tất cả" && !searchQuery) closeFilteredPanel();
  else renderFilteredDrinks(true);
}

function handleSearch(val) {
  searchQuery = val.trim().toLowerCase();
  if (!searchQuery && activeCategory === "Tất cả" && activeTag === "Tất cả") closeFilteredPanel();
  else renderFilteredDrinks(false);
}

function closeFilteredPanel() { document.getElementById("filteredPanel").classList.remove("open"); }

function renderFilteredDrinks(shouldScroll) {
  const panel = document.getElementById("filteredPanel");
  const grid = document.getElementById("menuGrid");
  const items = MENU_ITEMS.filter(i =>
    (activeCategory === "Tất cả" || i.cat === activeCategory) &&
    (activeTag === "Tất cả" || i.tags.includes(activeTag)) &&
    (!searchQuery || i.name.toLowerCase().includes(searchQuery) || i.desc.toLowerCase().includes(searchQuery))
  );
  document.getElementById("filteredPanelTitle").textContent = `${activeCategory} (${items.length} món)`;
  grid.innerHTML = items.length ? items.map(item => `
    <article class="drink-card">
      <div class="drink-thumb">
        <div class="drink-tags">${item.tags.map(t => `<span class="badge-tag ${t === 'Món Mới' ? 'new' : (t === 'Ít Ngọt' ? 'light' : '')}">${t}</span>`).join("")}</div>
        ${renderDrinkImageHTML(item)}
      </div>
      <span class="drink-cat-label">${item.cat} • Mã ảnh: h${item.id}</span>
      <h3 class="drink-title">${item.name}</h3>
      <p class="drink-desc">${item.desc}</p>
      <div class="drink-price">${formatVND(item.price)}</div>
      <div class="drink-actions">
        <button type="button" class="btn-card-customize" onclick="openCustomizeModal(${item.id})">+ Chọn món</button>
        <button type="button" class="btn-card-quick" onclick="quickAddToCart(${item.id})">+ Thêm</button>
      </div>
    </article>
  `).join("") : `<p style="grid-column:1/-1; text-align:center; padding:20px;">Không tìm thấy món phù hợp.</p>`;
  panel.classList.add("open");
  if (shouldScroll) panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Tùy chỉnh & giỏ hàng
function openCustomizeModal(id) {
  const item = MENU_ITEMS.find(d => d.id === id);
  if (!item) return;
  currentModalDrink = item;
  currentModalQty = 1;
  document.getElementById("modalCat").textContent = item.cat;
  document.getElementById("modalTitle").textContent = item.name;
  document.getElementById("modalDesc").textContent = item.desc;
  document.getElementById("modalQty").textContent = "1";
  document.getElementById("itemNoteInput").value = "";
  document.querySelectorAll("#toppingOptions .opt-pill").forEach(p => p.classList.remove("selected"));
  updateModalPrice();
  document.getElementById("customizeOverlay").classList.add("open");
}

function closeCustomizeModal() { document.getElementById("customizeOverlay").classList.remove("open"); }
function pickSingleOption(gid, el) { document.querySelectorAll(`#${gid} .opt-pill`).forEach(p => p.classList.remove("selected")); el.classList.add("selected"); updateModalPrice(); }
function toggleTopping(el) { el.classList.toggle("selected"); updateModalPrice(); }
function changeModalQty(d) { currentModalQty = Math.max(1, currentModalQty + d); document.getElementById("modalQty").textContent = currentModalQty; updateModalPrice(); }

function getCustomizedUnitPrice() {
  if (!currentModalDrink) return 0;
  const sizeExtra = Number(document.querySelector("#sizeOptions .opt-pill.selected")?.dataset.extra || 0);
  const topExtra = Array.from(document.querySelectorAll("#toppingOptions .opt-pill.selected")).reduce((s, el) => s + Number(el.dataset.price || 0), 0);
  return currentModalDrink.price + sizeExtra + topExtra;
}

function updateModalPrice() { document.getElementById("modalTotalPrice").textContent = formatVND(getCustomizedUnitPrice() * currentModalQty); }

function confirmAddCustomized() {
  if (!currentModalDrink) return;
  addCartRecord({
    drinkId: currentModalDrink.id,
    name: currentModalDrink.name,
    size: document.querySelector("#sizeOptions .opt-pill.selected").dataset.size,
    sugar: document.querySelector("#sugarOptions .opt-pill.selected").dataset.val,
    ice: document.querySelector("#iceOptions .opt-pill.selected").dataset.val,
    toppings: Array.from(document.querySelectorAll("#toppingOptions .opt-pill.selected")).map(t => t.dataset.name),
    note: document.getElementById("itemNoteInput").value.trim(),
    unitPrice: getCustomizedUnitPrice(),
    qty: currentModalQty
  });
  closeCustomizeModal();
  showToast(`Đã thêm "${currentModalDrink.name}" vào giỏ!`);
}

function quickAddToCart(id) {
  const item = MENU_ITEMS.find(d => d.id === id);
  if (!item) return;
  addCartRecord({ drinkId: item.id, name: item.name, size: "M", sugar: "70% đường", ice: "100% đá", toppings: [], note: "", unitPrice: item.price, qty: 1 });
  showToast(`Đã thêm "${item.name}"!`);
}

function addCartRecord(rec) {
  const sig = `${rec.drinkId}|${rec.size}|${rec.sugar}|${rec.ice}|${rec.toppings.join(",")}|${rec.note}`;
  const found = cart.find(c => c.sig === sig);
  if (found) found.qty += rec.qty;
  else cart.push({ ...rec, sig });
  localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
  renderCartUI();
}

function updateCartQty(idx, d) {
  if (!cart[idx]) return;
  cart[idx].qty += d;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
  renderCartUI();
}

// Mã ưu đãi (tối đa 1 mã/đơn, không cộng dồn)
function savePromoState(code) {
  appliedPromo = code || null;
  if (appliedPromo) localStorage.setItem(STORAGE_PROMO_KEY, appliedPromo);
  else localStorage.removeItem(STORAGE_PROMO_KEY);
}

function openPromoModal() {
  document.getElementById("promoModalList").innerHTML = Object.values(PROMO_CODES).map(p => `
    <div class="promo-item-card">
      <div><span class="promo-code-tag">${p.code}</span><h4>${p.title}</h4><p style="font-size:0.82rem;color:var(--ink-muted);">${p.desc}</p></div>
      <button type="button" class="btn-primary" style="padding:8px 14px;font-size:0.84rem;" onclick="quickApplyCode('${p.code}')">${appliedPromo === p.code ? 'Đang dùng ✓' : 'Áp dụng'}</button>
    </div>
  `).join("");
  document.getElementById("promoOverlay").classList.add("open");
}

function closePromoModal() { document.getElementById("promoOverlay").classList.remove("open"); }

function quickApplyCode(code) {
  savePromoState(code);
  document.getElementById("drawerPromoInput").value = code;
  closePromoModal();
  renderCartUI();
  toggleCart(true);
}

function applyPromoFromInput(inputId) {
  const raw = document.getElementById(inputId).value.trim().toUpperCase();
  if (!raw) { savePromoState(null); renderCartUI(); return; }
  if (!PROMO_CODES[raw]) { showToast("Mã ưu đãi không hợp lệ!"); return; }
  savePromoState(raw);
  document.getElementById("drawerPromoInput").value = raw;
  renderCartUI();
}

function calculateDrawerTotals() {
  const subtotal = cart.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  let discount = 0;
  let msg = "Áp dụng tối đa 1 mã ưu đãi, không cộng dồn.";

  if (appliedPromo && PROMO_CODES[appliedPromo]) {
    const r = PROMO_CODES[appliedPromo];
    if (totalQty < r.minQty) msg = `Mã ${r.code} cần tối thiểu ${r.minQty} ly.`;
    else if (subtotal < r.minSubtotal) msg = `Mã ${r.code} cần đơn từ ${formatVND(r.minSubtotal)}.`;
    else if (r.type === "freeship") msg = `Mã ${r.code} (miễn phí 15.000đ giao tận nơi) sẽ trừ ở bước thanh toán.`;
    else {
      discount = r.type === "percent" ? Math.round((subtotal * r.value) / 100) : Math.min(subtotal, r.value);
      msg = `Đang áp dụng 1 mã duy nhất: ${r.title}`;
    }
  }
  const msgEl = document.getElementById("drawerPromoMsg");
  if (msgEl) msgEl.textContent = msg;
  return { subtotal, discount, total: Math.max(0, subtotal - discount) };
}

function renderCartUI() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById("cartBadge").textContent = count;
  document.getElementById("drawerCount").textContent = count;
  if (appliedPromo) document.getElementById("drawerPromoInput").value = appliedPromo;

  document.getElementById("drawerItems").innerHTML = cart.length ? cart.map((item, idx) => `
    <div class="cart-item">
      <div class="cart-item-top"><span>${item.name}</span><span>${formatVND(item.unitPrice * item.qty)}</span></div>
      <p class="cart-item-meta">Size ${item.size} • ${item.sugar} • ${item.ice}${item.toppings.length ? " • " + item.toppings.join(", ") : ""}</p>
      <div class="cart-item-controls">
        <div class="qty-box"><button type="button" onclick="updateCartQty(${idx},-1)">−</button><span>${item.qty}</span><button type="button" onclick="updateCartQty(${idx},1)">+</button></div>
        <button type="button" style="background:none;border:none;color:var(--danger);font-size:0.8rem;cursor:pointer;" onclick="updateCartQty(${idx},-999)">Xóa</button>
      </div>
    </div>
  `).join("") : `<p style="text-align:center;padding:32px;color:var(--ink-muted);">Giỏ hàng đang trống.</p>`;

  const c = calculateDrawerTotals();
  document.getElementById("drawerSubtotal").textContent = formatVND(c.subtotal);
  document.getElementById("drawerDiscount").textContent = "-" + formatVND(c.discount);
  document.getElementById("drawerTotal").textContent = formatVND(c.total);
}

function toggleCart(open) { document.getElementById("cartOverlay").classList.toggle("open", open); }

function goToCheckoutPage() {
  if (!cart.length) { showToast("Giỏ hàng đang trống!"); return; }
  localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
  if (appliedPromo) localStorage.setItem(STORAGE_PROMO_KEY, appliedPromo);
  window.location.href = "checkout.html";
}

function openHistoryModal() {
  orderHistory = JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY) || "[]");
  document.getElementById("historyList").innerHTML = orderHistory.length ? orderHistory.map((ord, idx) => {
    const acc = PAYMENT_ACCOUNTS[ord.paymentMethod];
    let qrImgSrc = acc?.qrImage || "";
    if (ord.paymentMethod === "Chuyển khoản VietQR") {
      qrImgSrc = getVietQRUrl(ord.code, ord.total);
    }
    const qrBlock = acc ? `
      <div class="qr-center-wrap" style="margin:12px 0;">
        <div class="qr-badge-box" style="width:200px; height:200px;">
          ${qrImgSrc
            ? `<img src="${qrImgSrc}" alt="Mã QR ${acc.label}" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" /><span style="display:none;">QR ${acc.label}</span>`
            : `<span>QR ${acc.label}</span>`}
        </div>
      </div>
    ` : "";

    return `
      <div style="background:var(--bg);border:1px solid var(--gold-soft);border-radius:var(--radius-md);padding:12px;">
        <strong>${ord.code} • ${ord.deliveryMode}</strong> <span style="font-size:0.78rem;color:var(--ink-muted);">(${ord.createdAt})</span>
        <p style="font-size:0.84rem;margin:6px 0;">${ord.items.map(i => `${i.qty}x ${i.name} (Size ${i.size})`).join(", ")}</p>
        ${qrBlock}
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="color:var(--accent);">${formatVND(ord.total)}</strong>
          <button type="button" class="btn-secondary" style="padding:6px 12px;font-size:0.82rem;" onclick="reorderFromHistory(${idx})">Đặt lại đơn này</button>
        </div>
      </div>
    `;
  }).join("") : `<p style="text-align:center;color:var(--ink-muted);">Chưa có đơn hàng nào.</p>`;
  document.getElementById("historyOverlay").classList.add("open");
}

function closeHistoryModal() { document.getElementById("historyOverlay").classList.remove("open"); }

function reorderFromHistory(idx) {
  const ord = orderHistory[idx];
  if (!ord) return;
  ord.items.forEach(addCartRecord);
  closeHistoryModal();
  toggleCart(true);
  showToast(`Đã nạp lại đơn ${ord.code}!`);
}

// Khởi tạo trang chủ
renderSpotlight();
startSpotlight();
renderCartUI();