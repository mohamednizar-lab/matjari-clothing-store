/* متجري — الفرونت: عرض المنتجات + السلة + الطلب */
let cart = JSON.parse(localStorage.getItem("matjari_cart") || "[]");

function saveCart() { localStorage.setItem("matjari_cart", JSON.stringify(cart)); renderCart(); }

function renderProducts() {
  const grid = document.getElementById("grid");
  grid.innerHTML = PRODUCTS.map(p => `
    <article class="card">
      <img src="${p.images[0]}" alt="${p.name}" loading="lazy">
      <div class="card-body">
        <h3>${p.name}</h3>
        <p class="muted">${p.desc}</p>
        <p>المقاسات: ${p.sizes.join(" - ")} • الألوان: ${p.colors.join(" - ")}</p>
        <p class="price">${p.price} جنيه ${p.oldPrice ? `<del>${p.oldPrice}</del>` : ""}</p>
        <label>المقاس
          <select id="size-${p.id}">${p.sizes.map(s => `<option>${s}</option>`).join("")}</select>
        </label>
        <button class="btn wide" onclick="addToCart('${p.id}')">أضف للسلة 🛒</button>
      </div>
    </article>`).join("");
}

function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  const size = document.getElementById("size-" + id).value;
  const found = cart.find(x => x.id === id && x.size === size);
  if (found) found.qty++;
  else cart.push({ id, name: p.name, price: p.price, size, qty: 1 });
  saveCart(); alert("اتضاف للسلة ✅");
}

function renderCart() {
  document.getElementById("cartCount").textContent = cart.reduce((a, x) => a + x.qty, 0);
  document.getElementById("cartTotal").textContent = cart.reduce((a, x) => a + x.qty * x.price, 0);
  document.getElementById("cartItems").innerHTML = cart.length ? cart.map((x, i) => `
    <p>${x.name} — مقاس ${x.size} × ${x.qty} = ${x.qty * x.price} ج
    <button onclick="removeItem(${i})">حذف</button></p>`).join("") : "<p>السلة فاضية.</p>";
}
function removeItem(i) { cart.splice(i, 1); saveCart(); }
function clearCart() { cart = []; saveCart(); }
function openCart() { document.getElementById("cartDrawer").hidden = false; renderCart(); }
function closeCart() { document.getElementById("cartDrawer").hidden = true; }

async function submitOrder() {
  const name = document.getElementById("cName").value.trim();
  const phone = document.getElementById("cPhone").value.trim();
  const address = document.getElementById("cAddress").value.trim();
  if (!cart.length) return alert("السلة فاضية، ضيف منتج الأول.");
  if (!name || !phone || !address) return alert("اكتب اسمك ورقمك وعنوانك الأول.");

  const total = cart.reduce((a, x) => a + x.qty * x.price, 0);
  const lines = cart.map(x => `• ${x.name} — مقاس ${x.size} × ${x.qty} = ${x.qty * x.price} ج`).join("\n");
  const text = `طلب جديد من متجري\n${lines}\nالإجمالي: ${total} جنيه\nالاسم: ${name}\nالتليفون: ${phone}\nالعنوان: ${address}\nالدفع: كاش عند الاستلام`;

  // 1) حفظ الطلب في الباك (لو شغال) — ولو مش شغال، الطلب بيكمل واتساب عادي
  try {
    await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, address, items: cart, total }) });
  } catch (e) { /* static hosting: no backend, WhatsApp is the order channel */ }

  // 2) فتح واتساب بالطلب جاهز
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank");
  document.getElementById("orderMsg").textContent = "اتفتح واتساب بالطلب — اضغط إرسال عشان يوصلنا ✅";
  clearCart();
}

document.getElementById("phoneLink").textContent = WHATSAPP_NUMBER;
document.getElementById("phoneLink").href = "https://wa.me/" + WHATSAPP_NUMBER;
renderProducts(); renderCart();
