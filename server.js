// متجري — الباك البسيط (Node.js + Express، من غير قاعدة بيانات)
// يشغّل الفرونت + يحفظ الطلبات في ملف orders.json
// التشغيل محليًا:  npm install && npm start   ثم افتح http://localhost:3000
const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const ORDERS_FILE = path.join(__dirname, "orders.json");
function readOrders() { try { return JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8")); } catch { return []; } }

// المنتجات من products.json — نفس الملف اللي لوحة التحكم (admin.html) بتعدّله
app.get("/api/products", (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(__dirname, "products.json"), "utf8"));
    res.json(Array.isArray(data) ? data : (data.products || []));
  } catch { res.json([]); }
});

// استقبال طلب جديد
app.post("/api/orders", (req, res) => {
  const { name, phone, address, items, total } = req.body || {};
  if (!name || !phone || !Array.isArray(items) || !items.length)
    return res.status(400).json({ ok: false, error: "بيانات الطلب ناقصة" });
  const orders = readOrders();
  const order = { id: orders.length + 1, name, phone, address, items, total,
    status: "new", createdAt: new Date().toISOString() };
  orders.push(order);
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
  res.json({ ok: true, orderId: order.id });
});

// عرض كل الطلبات (لصاحب المتجر بس — ضيف باسورد قبل النشر العام)
app.get("/api/orders", (req, res) => res.json(readOrders()));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("متجري شغال على http://localhost:" + PORT));
