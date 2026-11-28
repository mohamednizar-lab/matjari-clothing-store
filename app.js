/* متجري v3 — الفرونت: شبكة منتجات + فلتر تصنيفات + طلب مباشر (من غير سلة ولا درج)
   بيانات المنتجات من products.json (لوحة التحكم admin.html بتعدّل نفس الملف).
   لو الـ fetch فشل (مثلاً فتح الملف مباشرة file://)، فيه نسخة احتياطية مضمّنة. */
let PRODUCTS = [];
let WHATSAPP = (typeof WHATSAPP_NUMBER !== "undefined") ? WHATSAPP_NUMBER : "201064082273";
const FALLBACK_PRODUCTS = [
  {
    id: "navy-tee",
    name: "تيشيرت نيفي سمر ميلتون أوفر سايز",
    category: "تيشيرتات",
    labels: ["أوفرسايز", "الأكثر مبيعاً"],
    price: 399,
    oldPrice: 449,
    sizes: ["L"],
    colors: ["نيفي"],
    desc: "تيشيرت رجالي أوفرسايز، خامة سمر ميلتون خفيفة، صناعة مصرية. مناسب للخروج اليومي والجامعة والشغل.",
    images: ["https://cdn.shopify.com/s/files/1/0851/7602/5321/files/navy-front.jpg", "https://cdn.shopify.com/s/files/1/0851/7602/5321/files/navy-back.jpg"],
    inStock: true
  },
  {
    id: "polo-tracksuit",
    name: "ترنج بولو شورت أبيض",
    category: "ترنجات",
    labels: ["طقم كامل", "جديد"],
    price: 499,
    oldPrice: 599,
    sizes: ["L"],
    colors: ["أبيض"],
    desc: "ترنج بولو (تيشيرت + شورت)، خامة مريحة، مناسب للصيف والخروجات اليومية.",
    images: ["https://cdn.shopify.com/s/files/1/0851/7602/5321/files/polo-white.jpg"],
    inStock: true
  }
];

async function loadProducts() {
  try {
    const res = await fetch("products.json", { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    const list = Array.isArray(data) ? data : (data.products || []);
    if (!list.length) throw new Error("empty");
    PRODUCTS = list;
    if (data.whatsappNumber) WHATSAPP = data.whatsappNumber;
  } catch (err) {
    // شغال من file:// أو من غير سيرفر — استخدم النسخة الاحتياطية
    PRODUCTS = FALLBACK_PRODUCTS;
  }
  buildFilters();
  renderProducts();
  renderSummary();
}

const state = {}; // id -> { size, qty }
let activeFilter = "الكل";

/* نسبة الخصم من السعر القديم، زي -11% */
function discountPct(p) {
  if (!p.oldPrice || p.oldPrice <= p.price) return null;
  return Math.round((p.oldPrice - p.price) / p.oldPrice * 100);
}

/* أزرار الفلتر بتتبني من التصنيفات الموجودة فعلاً — أي تصنيف جديد من لوحة التحكم بيظهر لوحده */
function buildFilters() {
  const wrap = document.getElementById("filters");
  const cats = ["الكل", ...new Set(PRODUCTS.map(p => p.category).filter(Boolean))];
  wrap.innerHTML = cats.map(c =>
    `<button type="button" class="filter-btn${c === activeFilter ? " selected" : ""}" data-cat="${c}" onclick="setFilter('${c}')">${c}</button>`
  ).join("");
}

function setFilter(cat) {
  activeFilter = cat;
  document.querySelectorAll(".filter-btn").forEach(b =>
    b.classList.toggle("selected", b.dataset.cat === cat));
  renderProducts();
}

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderProducts() {
  const grid = document.getElementById("grid");
  const list = PRODUCTS.filter(p => activeFilter === "الكل" || p.category === activeFilter);
  document.getElementById("countNote").textContent =
    `عرض ${list.length} من ${PRODUCTS.length} منتج`;
  if (!list.length) {
    grid.innerHTML = `<p class="muted">مفيش منتجات في التصنيف ده لسه.</p>`;
    return;
  }
  grid.innerHTML = list.map(p => {
    const sel = state[p.id] || (state[p.id] = { size: (p.sizes && p.sizes[0]) || "", qty: 1 });
    const pct = discountPct(p);
    const secondImg = p.images && p.images[1]
      ? `<img class="img-2" src="${esc(p.images[1])}" alt="${esc(p.name)} - صورة ثانية" loading="lazy">` : "";
    const labels = (p.labels || []).map(l => `<span>${esc(l)}</span>`).join("");
    const sizes = p.sizes || [];
    const colors = p.colors || [];
    return `
    <article class="card">
      <div class="card-media">
        ${pct ? `<span class="badge">-${pct}%</span>` : ""}
        <img class="img-1" src="${esc(p.images && p.images[0] || "")}" alt="${esc(p.name)}" loading="lazy">
        ${secondImg}
        <span class="cat-chip">${esc(p.category || "")}</span>
      </div>
      <div class="card-body">
        <h3>${esc(p.name)}</h3>
        <p class="labels">${labels}</p>
        <p class="desc">${esc(p.desc || "")}</p>
        <p class="avail">${sizes.length} مقاسات متاحة • ${colors.length} ألوان متاحة</p>
        <p class="price"><b>${p.price} جنيه</b>${p.oldPrice ? `<del>${p.oldPrice} جنيه</del>` : ""}</p>
        <div class="size-row"><span>المقاس:</span>
          ${sizes.map(s => `<button type="button" class="size-btn${s === sel.size ? " selected" : ""}" data-id="${p.id}" data-size="${esc(s)}" onclick="selectSize('${p.id}','${esc(s)}')">${esc(s)}</button>`).join("")}
        </div>
        <div class="qty-row"><span>الكمية:</span>
          <button type="button" class="qty-btn" aria-label="تقليل الكمية" onclick="changeQty('${p.id}',-1)">−</button>
          <span class="qty-val" id="qty-${p.id}">${sel.qty}</span>
          <button type="button" class="qty-btn" aria-label="زيادة الكمية" onclick="changeQty('${p.id}',1)">+</button>
        </div>
        <button type="button" class="btn wide" onclick="orderNow('${p.id}')">اطلب الآن</button>
      </div>
    </article>`;
  }).join("");
}

function selectSize(id, size) {
  state[id].size = size;
  document.querySelectorAll(`.size-btn[data-id="${id}"]`).forEach(b =>
    b.classList.toggle("selected", b.dataset.size === size));
}

function changeQty(id, delta) {
  const s = state[id];
  s.qty = Math.max(1, Math.min(10, s.qty + delta));
  document.getElementById("qty-" + id).textContent = s.qty;
}

/* الطلب الحالي: منتج واحد مختار من الكارت */
let currentOrder = null;

function orderNow(id) {
  const p = PRODUCTS.find(x => x.id === id);
  const s = state[id];
  currentOrder = { id: p.id, name: p.name, price: p.price, size: s.size, qty: s.qty };
  renderSummary();
  document.getElementById("order").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderSummary() {
  const box = document.getElementById("orderSummary");
  if (!currentOrder) {
    box.innerHTML = `<p class="muted">لسه مختارتش منتج — اختار أي منتج من فوق ودوس "اطلب الآن".</p>`;
    return;
  }
  const o = currentOrder;
  box.innerHTML = `
    <p><b>${esc(o.name)}</b> — مقاس ${esc(o.size)} × ${o.qty}</p>
    <p class="total">الإجمالي: <b>${o.qty * o.price} جنيه</b> (الدفع كاش عند الاستلام)</p>`;
}

/* التحقق من رقم التليفون المصري: يبدأ بـ 01 و11 رقم */
function validatePhone(showMsg) {
  const input = document.getElementById("cPhone");
  const hint = document.getElementById("phoneHint");
  const digits = input.value.replace(/\D/g, "").slice(0, 11);
  if (input.value !== digits) input.value = digits;
  if (!digits) {
    input.classList.remove("invalid", "valid");
    hint.textContent = "اكتب رقم مصري يبدأ بـ 01 ومكوّن من 11 رقم.";
    hint.className = "hint";
    return false;
  }
  if (!/^01[0-9]{9}$/.test(digits)) {
    input.classList.add("invalid"); input.classList.remove("valid");
    hint.textContent = "⚠️ الرقم لازم يبدأ بـ 01 ويكون 11 رقم بالظبط.";
    hint.className = "hint error";
    return false;
  }
  input.classList.add("valid"); input.classList.remove("invalid");
  hint.textContent = "✅ الرقم صحيح.";
  hint.className = "hint ok";
  return true;
}

async function submitOrder(e) {
  e.preventDefault();
  const name = document.getElementById("cName").value.trim();
  const phone = document.getElementById("cPhone").value.trim();
  const address = document.getElementById("cAddress").value.trim();
  const msg = document.getElementById("orderMsg");

  if (!currentOrder) { msg.textContent = "اختار منتج الأول من فوق ودوس \"اطلب الآن\"."; return; }
  if (name.length < 2) { msg.textContent = "اكتب اسمك الأول."; return; }
  if (!validatePhone(true)) { msg.textContent = "ظبّط رقم التليفون الأول."; document.getElementById("cPhone").focus(); return; }
  if (address.length < 3) { msg.textContent = "اكتب عنوانك الأول."; return; }

  const o = currentOrder;
  const total = o.qty * o.price;
  const text = `طلب جديد من متجري\n• ${o.name} — مقاس ${o.size} × ${o.qty} = ${total} جنيه\nالإجمالي: ${total} جنيه\nالاسم: ${name}\nالتليفون: ${phone}\nالعنوان: ${address}\nالدفع: كاش عند الاستلام`;

  // 1) حفظ الطلب في الباك (لو شغال) — ولو مش شغال، الطلب بيكمل واتساب عادي
  try {
    await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, address, items: [o], total }) });
  } catch (err) { /* static hosting: no backend, WhatsApp is the order channel */ }

  // 2) فتح واتساب بالطلب جاهز
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank");
  msg.textContent = "اتفتح واتساب بالطلب — اضغط إرسال عشان يوصلنا ✅";
}

document.getElementById("cPhone").addEventListener("input", () => validatePhone(false));
document.getElementById("orderForm").addEventListener("submit", submitOrder);
document.getElementById("phoneLink").textContent = "01064082273";
document.getElementById("phoneLink").href = "https://wa.me/" + WHATSAPP;
loadProducts();
