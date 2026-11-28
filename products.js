/* ============================================================
   متجري — ملف المنتجات
   لإضافة منتج جديد: انسخ أي بلوك { ... }، والصق نسخة جديدة،
   وغيّر: id, name, price, sizes, images
   الصور: حط الصورة في مجلد images/ واكتب اسمها هنا.
   ============================================================ */

// ⚠️ حط رقم الواتساب هنا بالكود الدولي من غير +، مثال: 201012345678
const WHATSAPP_NUMBER = "201064082273";

const PRODUCTS = [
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
  // 👇 أضف منتجك الجديد هنا، مثال:
  // {
  //   id: "hoodie-black",
  //   name: "هودي أسود أوفرسايز",
  //   category: "هوديز",
  //   labels: ["شتوي", "جديد"],
  //   price: 649,
  //   sizes: ["L", "XL", "2XL"],
  //   colors: ["أسود"],
  //   desc: "هودي شتوي دافي، خامة قطن.",
  //   images: ["images/hoodie-black.jpg"],
  //   inStock: true
  // },
];
