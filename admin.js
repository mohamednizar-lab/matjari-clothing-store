/* لوحة تحكم متجري — إضافة/تعديل/حذف منتجات من غير كود
   ⚠️ كلمة السر هنا حماية بسيطة على مستوى المتصفح فقط (مش حماية سيرفر).
   كلمة السر الحالية مع صاحب المتجر بس، ومش مكتوبة هنا ولا في أي ملف عام. */
const ADMIN_PASSWORD = "Matjari-2026-Admin!";

/* بيانات الريبو — التوكن مش بيتكتب هنا أبداً، بيتخزن في localStorage المتصفح بس */
const GH_OWNER = "mohamednizar-lab";
const GH_REPO = "matjari-clothing-store";
const GH_BRANCH = "main";
const TOKEN_KEY = "matjari_gh_token";

const FALLBACK = {
  whatsappNumber: "201064082273",
  products: [
    { id: "navy-tee", name: "تيشيرت نيفي سمر ميلتون أوفر سايز", category: "تيشيرتات", labels: ["أوفرسايز", "الأكثر مبيعاً"], price: 399, oldPrice: 449, sizes: ["L"], colors: ["نيفي"], desc: "تيشيرت رجالي أوفرسايز، خامة سمر ميلتون خفيفة، صناعة مصرية. مناسب للخروج اليومي والجامعة والشغل.", images: ["https://cdn.shopify.com/s/files/1/0851/7602/5321/files/navy-front.jpg", "https://cdn.shopify.com/s/files/1/0851/7602/5321/files/navy-back.jpg"], inStock: true },
    { id: "polo-tracksuit", name: "ترنج بولو شورت أبيض", category: "ترنجات", labels: ["طقم كامل", "جديد"], price: 499, oldPrice: 599, sizes: ["L"], colors: ["أبيض"], desc: "ترنج بولو (تيشيرت + شورت)، خامة مريحة، مناسب للصيف والخروجات اليومية.", images: ["https://cdn.shopify.com/s/files/1/0851/7602/5321/files/polo-white.jpg"], inStock: true }
  ]
};

let data = null;          // { whatsappNumber, products: [...] }
let pendingImage = null;  // { name, dataUrl, base64 } — صورة مرفوعة من الجهاز، لسه متنشرتش

const $ = id => document.getElementById(id);
const splitList = v => v.split(/[,،]/).map(s => s.trim()).filter(Boolean);
const slugify = s => s.trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, "-").replace(/^-+|-+$/g, "") || ("product-" + Date.now());
const b64 = str => btoa(unescape(encodeURIComponent(str)));
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- بوابة الدخول ---------- */
$("gateForm").addEventListener("submit", e => {
  e.preventDefault();
  if ($("gatePass").value === ADMIN_PASSWORD) {
    sessionStorage.setItem("matjari_admin", "1");
    showPanel();
  } else {
    $("gateMsg").textContent = "⚠️ كلمة السر غلط، جرّب تاني.";
  }
});
$("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem("matjari_admin");
  location.reload();
});

function showPanel() {
  $("gate").hidden = true;
  $("panel").hidden = false;
  $("logoutBtn").hidden = false;
  loadData();
}

if (sessionStorage.getItem("matjari_admin") === "1") showPanel();

/* ---------- تحميل المنتجات ---------- */
async function loadData() {
  try {
    const res = await fetch("products.json", { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    data = await res.json();
    if (!Array.isArray(data.products)) throw new Error("bad shape");
  } catch (err) {
    data = JSON.parse(JSON.stringify(FALLBACK));
  }
  buildCategorySelect();
  renderList();
}

/* ---------- التصنيفات ---------- */
function buildCategorySelect() {
  const cats = [...new Set(data.products.map(p => p.category).filter(Boolean))];
  const sel = $("fCategory");
  sel.innerHTML = cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("")
    + `<option value="__new__">+ تصنيف جديد...</option>`;
  sel.onchange = () => { $("fNewCategory").hidden = sel.value !== "__new__"; };
}
function chosenCategory() {
  if ($("fCategory").value === "__new__") return $("fNewCategory").value.trim();
  return $("fCategory").value;
}

/* ---------- الصورة ---------- */
$("fImageFile").addEventListener("change", () => {
  const file = $("fImageFile").files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    pendingImage = { name: file.name, dataUrl: reader.result, base64: String(reader.result).split(",")[1] };
    $("imgPreviewEl").src = reader.result;
    $("imgPreview").hidden = false;
    $("fImageUrl").value = "";
  };
  reader.readAsDataURL(file);
});
$("clearImgBtn").addEventListener("click", () => {
  pendingImage = null;
  $("fImageFile").value = "";
  $("imgPreview").hidden = true;
});

/* ---------- قائمة المنتجات: تعديل / حذف ---------- */
function renderList() {
  $("prodCount").textContent = data.products.length;
  $("productList").innerHTML = data.products.map(p => `
    <div class="prod-row">
      <img src="${esc(p.images && p.images[0] || "")}" alt="" loading="lazy">
      <div class="info">
        <b>${esc(p.name)}</b>
        <span>${esc(p.category || "")} • ${p.price} جنيه${p.oldPrice ? ` (بدل ${p.oldPrice})` : ""} • مقاسات: ${esc((p.sizes || []).join("، "))} • ألوان: ${esc((p.colors || []).join("، "))}</span>
      </div>
      <div class="actions">
        <button type="button" class="btn" onclick="editProduct('${p.id}')">تعديل</button>
        <button type="button" class="btn btn-danger" onclick="deleteProduct('${p.id}')">حذف</button>
      </div>
    </div>`).join("") || `<p class="muted">مفيش منتجات لسه — ضيف أول منتج من النموذج فوق.</p>`;
}

function editProduct(id) {
  const p = data.products.find(x => x.id === id);
  if (!p) return;
  $("editId").value = p.id;
  $("fName").value = p.name;
  $("fPrice").value = p.price;
  $("fOldPrice").value = p.oldPrice || "";
  $("fLabels").value = (p.labels || []).join("، ");
  $("fColors").value = (p.colors || []).join("، ");
  $("fDesc").value = p.desc || "";
  $("fImageUrl").value = (p.images && p.images[0]) || "";
  $("fStock").value = p.stock != null ? p.stock : "";
  $("fInStock").checked = p.inStock !== false;
  document.querySelectorAll("#sizeChecks input").forEach(cb => { cb.checked = (p.sizes || []).includes(cb.value); });
  const sel = $("fCategory");
  if ([...sel.options].some(o => o.value === p.category)) { sel.value = p.category; $("fNewCategory").hidden = true; }
  else { sel.value = "__new__"; $("fNewCategory").hidden = false; $("fNewCategory").value = p.category || ""; }
  pendingImage = null;
  $("imgPreview").hidden = true;
  $("formMsg").textContent = "بتعدّل منتج: " + p.name + " — دوس \"حفظ المنتج\" وبعدين انشر.";
  $("formMsg").className = "hint ok";
  document.getElementById("productForm").scrollIntoView({ behavior: "smooth" });
}

function deleteProduct(id) {
  const p = data.products.find(x => x.id === id);
  if (!p) return;
  if (!confirm("متأكد تحذف \"" + p.name + "\"؟ لازم تنشر بعدها عشان الحذف يظهر في المتجر.")) return;
  data.products = data.products.filter(x => x.id !== id);
  buildCategorySelect();
  renderList();
  $("formMsg").textContent = "اتحذف من القائمة — دوس \"نشر على GitHub\" أو نزّل products.json عشان يتحذف من المتجر.";
  $("formMsg").className = "hint ok";
}

/* ---------- حفظ المنتج من النموذج ---------- */
$("productForm").addEventListener("submit", e => {
  e.preventDefault();
  const sizes = [...document.querySelectorAll("#sizeChecks input:checked")].map(cb => cb.value);
  const name = $("fName").value.trim();
  const price = Number($("fPrice").value);
  const category = chosenCategory();
  if (!name) return setMsg("اكتب اسم المنتج الأول.", true);
  if (!price || price <= 0) return setMsg("اكتب سعر صحيح.", true);
  if (!category) return setMsg("اختار تصنيف أو اكتب تصنيف جديد.", true);
  if (!sizes.length) return setMsg("اختار مقاس واحد على الأقل.", true);

  const editId = $("editId").value;
  const images = [];
  if (pendingImage) images.push("images/" + pendingImage.name); // الرابط النهائي بعد الرفع
  if ($("fImageUrl").value.trim()) images.push($("fImageUrl").value.trim());
  if (!images.length) images.push("https://cdn.shopify.com/s/files/1/0851/7602/5321/files/navy-front.jpg"); // صورة مؤقتة لحد ما تحط صورة المنتج

  const product = {
    id: editId || slugify(name),
    name,
    category,
    labels: splitList($("fLabels").value),
    price,
    oldPrice: $("fOldPrice").value ? Number($("fOldPrice").value) : undefined,
    sizes,
    colors: splitList($("fColors").value),
    desc: $("fDesc").value.trim(),
    images,
    inStock: $("fInStock").checked
  };
  if (!product.oldPrice) delete product.oldPrice;
  const stock = $("fStock").value;
  if (stock !== "") product.stock = Number(stock);

  if (editId) {
    const i = data.products.findIndex(x => x.id === editId);
    if (i >= 0) data.products[i] = product;
  } else {
    if (data.products.some(x => x.id === product.id)) product.id += "-" + Date.now();
    data.products.push(product);
  }
  buildCategorySelect();
  renderList();
  resetForm();
  setMsg("✅ اتحفظ في القائمة. دلوقتي دوس \"نشر على GitHub\" تحت (أو نزّل products.json) عشان يظهر في المتجر.", false);
});
function setMsg(t, isErr) {
  $("formMsg").textContent = t;
  $("formMsg").className = "hint " + (isErr ? "error" : "ok");
}
$("resetBtn").addEventListener("click", resetForm);
function resetForm() {
  $("productForm").reset();
  $("editId").value = "";
  $("fNewCategory").hidden = true;
  pendingImage = null;
  $("imgPreview").hidden = true;
  document.querySelectorAll("#sizeChecks input").forEach(cb => { cb.checked = cb.value === "L"; });
}

/* ---------- تنزيل / نسخ JSON ---------- */
function productsJsonText() {
  return JSON.stringify(data, null, 2);
}
$("downloadBtn").addEventListener("click", () => {
  const blob = new Blob([productsJsonText()], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "products.json";
  a.click();
  URL.revokeObjectURL(a.href);
});
$("copyBtn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(productsJsonText()); $("publishMsg").textContent = "✅ اتنسخ — الصقه في products.json على GitHub."; $("publishMsg").className = "hint ok"; }
  catch { $("publishMsg").textContent = "المتصفح منع النسخ — استخدم زر التنزيل."; $("publishMsg").className = "hint error"; }
});

/* ---------- التوكن (localStorage بس) ---------- */
function getToken() { return (localStorage.getItem(TOKEN_KEY) || "").trim(); }
$("ghToken").value = getToken();
$("saveTokenBtn").addEventListener("click", () => {
  const t = $("ghToken").value.trim();
  if (!t.startsWith("ghp_") && !t.startsWith("github_pat_")) {
    $("publishMsg").textContent = "⚠️ التوكن شكله مش مظبوط — لازم يبدأ بـ ghp_ (أو github_pat_).";
    $("publishMsg").className = "hint error"; return;
  }
  localStorage.setItem(TOKEN_KEY, t);
  $("publishMsg").textContent = "✅ التوكن اتحفظ في متصفحك بس.";
  $("publishMsg").className = "hint ok";
});
$("clearTokenBtn").addEventListener("click", () => {
  localStorage.removeItem(TOKEN_KEY);
  $("ghToken").value = "";
  $("publishMsg").textContent = "التوكن اتمسح من المتصفح.";
  $("publishMsg").className = "hint";
});

/* ---------- النشر على GitHub عبر Contents API ---------- */
const ghHeaders = token => ({ "Accept": "application/vnd.github+json", "Authorization": "Bearer " + token, "Content-Type": "application/json" });
const ghUrl = path => `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/contents/${path}`;

async function ghPutFile(path, base64Content, message, token) {
  let sha;
  const cur = await fetch(ghUrl(path) + "?ref=" + GH_BRANCH, { headers: ghHeaders(token) });
  if (cur.ok) sha = (await cur.json()).sha;
  const res = await fetch(ghUrl(path), {
    method: "PUT", headers: ghHeaders(token),
    body: JSON.stringify({ message, content: base64Content, branch: GH_BRANCH, ...(sha ? { sha } : {}) })
  });
  if (!res.ok) throw new Error("GitHub " + res.status + ": " + (await res.text()).slice(0, 200));
  return res.json();
}

$("publishBtn").addEventListener("click", async () => {
  const token = $("ghToken").value.trim() || getToken();
  if (!token) {
    $("publishMsg").textContent = "⚠️ الصق توكن GitHub الأول (التعليمات تحت)، أو استخدم النشر اليدوي.";
    $("publishMsg").className = "hint error"; return;
  }
  $("publishBtn").disabled = true;
  $("publishMsg").textContent = "جارٍ النشر على GitHub...";
  $("publishMsg").className = "hint";
  try {
    if (pendingImage) {
      await ghPutFile("images/" + pendingImage.name, pendingImage.base64, "أضف صورة منتج: " + pendingImage.name, token);
      pendingImage = null;
      $("imgPreview").hidden = true;
    }
    await ghPutFile("products.json", b64(productsJsonText()), "تحديث المنتجات من لوحة تحكم متجري", token);
    $("publishMsg").textContent = "✅ اتنشر بنجاح! استنى دقيقة وافتح المتجر — المنتجات الجديدة هتظهر لوحدها.";
    $("publishMsg").className = "hint ok";
  } catch (err) {
    $("publishMsg").textContent = "❌ النشر فشل: " + err.message + " — تأكد إن التوكن صحيح وإن صلاحية repo متعلّمة.";
    $("publishMsg").className = "hint error";
  } finally {
    $("publishBtn").disabled = false;
  }
});
