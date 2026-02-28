# 📱 PhoneHub — متجر الهواتف الذكية

متجر إلكتروني متكامل لبيع الهواتف الذكية مبني بـ React + Node.js + SQLite

---

## 🏗️ هيكل المشروع

```
phonehub/
├── server/                  ← الـ Backend
│   ├── src/
│   │   ├── index.js         ← نقطة الدخول
│   │   ├── middleware/
│   │   │   └── auth.js      ← JWT middleware
│   │   ├── routes/
│   │   │   ├── auth.js      ← تسجيل دخول/تسجيل
│   │   │   ├── products.js  ← API المنتجات
│   │   │   ├── orders.js    ← API الطلبات
│   │   │   ├── admin.js     ← API الأدمن
│   │   │   └── upload.js    ← رفع الصور
│   │   ├── lib/
│   │   │   └── prisma.js    ← Prisma client
│   │   └── seed.js          ← البيانات الأولية
│   ├── prisma/
│   │   └── schema.prisma    ← Database schema
│   ├── uploads/             ← مجلد الصور المرفوعة
│   └── .env                 ← متغيرات البيئة
│
└── client/                  ← الـ Frontend
    └── src/
        ├── pages/
        │   ├── Home.jsx
        │   ├── Products.jsx
        │   ├── ProductDetail.jsx
        │   ├── Cart.jsx
        │   ├── Checkout.jsx
        │   ├── OrderSuccess.jsx
        │   ├── MyOrders.jsx
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Contact.jsx
        │   └── admin/
        │       ├── AdminLayout.jsx
        │       ├── AdminDashboard.jsx
        │       ├── AdminProducts.jsx
        │       ├── AdminProductForm.jsx
        │       └── AdminOrders.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Footer.jsx
        │   └── ProductCard.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   └── CartContext.jsx
        └── lib/
            └── api.js
```

---

## 🚀 طريقة التشغيل خطوة بخطوة

### المتطلبات
- Node.js 18+ 
- npm أو yarn

### الخطوة 1: تثبيت الحزم
```bash
# في مجلد server
cd server
npm install

# في مجلد client
cd ../client
npm install
```

### الخطوة 2: إعداد قاعدة البيانات
```bash
cd server
npx prisma db push
```

### الخطوة 3: إضافة البيانات التجريبية
```bash
cd server
node src/seed.js
```

### الخطوة 4: تشغيل المشروع
```bash
# Terminal 1 — تشغيل الـ Backend
cd server
npm run dev

# Terminal 2 — تشغيل الـ Frontend
cd client
npm run dev
```

### ✅ روابط التشغيل
| الخدمة | الرابط |
|--------|--------|
| الموقع | http://localhost:5173 |
| API | http://localhost:5000 |
| لوحة التحكم | http://localhost:5173/admin |
| Prisma Studio | `npx prisma studio` (من مجلد server) |

---

## 🔑 حسابات جاهزة

### حساب الأدمن
```
Email:    admin@phonehub.com
Password: Admin@123456
```

### حساب مستخدم تجريبي
```
Email:    user@phonehub.com
Password: user123456
```

---

## 📡 API Endpoints

### المصادقة
```bash
# تسجيل مستخدم جديد
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"أحمد محمد","email":"ahmed@test.com","password":"pass123456"}'

# تسجيل دخول
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@phonehub.com","password":"Admin@123456"}'

# معلومات المستخدم الحالي
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### المنتجات
```bash
# جميع المنتجات (مع فلترة)
curl "http://localhost:5000/api/products?brand=Apple&sort=price_asc&page=1&limit=10"

# بحث
curl "http://localhost:5000/api/products?search=iPhone&condition=new"

# منتج واحد
curl http://localhost:5000/api/products/1

# منتجات مميزة
curl "http://localhost:5000/api/products?featured=true"
```

### الطلبات
```bash
# إنشاء طلب جديد
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{"productId": 1, "qty": 1}],
    "customerName": "محمد علي",
    "customerPhone": "0791234567",
    "address": "شارع الاستقلال",
    "city": "عمّان",
    "paymentMethod": "cod"
  }'

# طلباتي (يتطلب تسجيل دخول)
curl http://localhost:5000/api/orders/my \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Admin API
```bash
# إحصائيات Dashboard
curl http://localhost:5000/api/admin/stats \
  -H "Authorization: Bearer ADMIN_TOKEN"

# جميع الطلبات
curl http://localhost:5000/api/admin/orders \
  -H "Authorization: Bearer ADMIN_TOKEN"

# تغيير حالة طلب
curl -X PUT http://localhost:5000/api/admin/orders/1/status \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"shipped"}'

# إضافة منتج
curl -X POST http://localhost:5000/api/admin/products \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "iPhone 16",
    "brand": "Apple",
    "price": 900,
    "stock": 10,
    "condition": "new",
    "ram": "8GB",
    "storage": "256GB",
    "cpu": "Apple A18",
    "camera": "48MP",
    "battery": "4000 mAh",
    "screen": "6.1 OLED",
    "os": "iOS 18",
    "description": "وصف المنتج هنا",
    "images": ["https://example.com/img.jpg"]
  }'

# تعديل منتج
curl -X PUT http://localhost:5000/api/admin/products/1 \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"price": 850, "stock": 20}'

# حذف منتج
curl -X DELETE http://localhost:5000/api/admin/products/1 \
  -H "Authorization: Bearer ADMIN_TOKEN"

# رفع صور
curl -X POST http://localhost:5000/api/upload \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -F "images=@/path/to/photo.jpg"
```

---

## 🔧 متغيرات البيئة (server/.env)

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_secret_key_here"
PORT=5000
CLIENT_URL="http://localhost:5173"
ADMIN_EMAIL="admin@phonehub.com"
ADMIN_PASSWORD="Admin@123456"
```

---

## 🛒 ميزات المتجر

### الواجهة
- ✅ سلايدر عروض تفاعلي
- ✅ تصفح حسب الماركة (Apple / Samsung / Xiaomi / Huawei / Others)
- ✅ فلترة متقدمة (الماركة، السعر، الرام، التخزين، الحالة)
- ✅ بحث سريع بالاسم والمواصفات
- ✅ ترتيب (الأرخص، الأغلى، الأحدث، الأكثر مبيعاً)
- ✅ صور منتج مع زوم
- ✅ سلة تسوق دائمة (localStorage)
- ✅ Checkout مع COD وبطاقة تجريبية
- ✅ تتبع الطلبات
- ✅ دعم عربي كامل RTL

### لوحة التحكم
- ✅ إحصائيات Dashboard
- ✅ CRUD كامل للمنتجات
- ✅ رفع الصور محلياً
- ✅ إدارة الطلبات وتغيير الحالة

---

## 🚀 تحسينات مستقبلية

### الدفع
- **Stripe** أو **PayPal**: استبدال المدفوعات التجريبية بدفع حقيقي
- **Tap Payments**: للسوق العربي
- **Tabby / Tamara**: للتقسيط

### الأداء
- **Redis**: Caching للمنتجات والجلسات
- **CDN**: لتسريع تحميل الصور (Cloudinary / AWS S3)
- **React Query** أو **SWR**: لإدارة الحالة والـ caching

### الميزات
- **نظام المراجعات والتقييمات**
- **قائمة الأمنيات (Wishlist)**
- **كوبونات الخصم**
- **نظام الإشعارات** (SMS/Email)
- **لوحة تحليلات متقدمة** مع Chart.js
- **نظام المخزون التلقائي** مع تنبيهات
- **تكامل مع WhatsApp Business API**

### البنية التحتية
- **Docker**: containerization للنشر
- **PostgreSQL**: للإنتاج بدلاً من SQLite
- **JWT Refresh Tokens**: أمان أعلى
- **Rate Limiting**: لحماية الـ API

---

## 📝 ملاحظات مهمة

1. **للإنتاج**: غيّر `JWT_SECRET` إلى قيمة عشوائية قوية
2. **الصور**: يُستحسن استخدام S3 أو Cloudinary بدل التخزين المحلي
3. **HTTPS**: ضروري للإنتاج خاصةً مع بيانات الدفع
4. **قاعدة البيانات**: SQLite مناسبة للتطوير — استخدم PostgreSQL للإنتاج

---

صُنع بـ ❤️ — PhoneHub 2024
