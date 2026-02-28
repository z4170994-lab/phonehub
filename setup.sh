#!/bin/bash
echo "🚀 إعداد مشروع PhoneHub..."

echo ""
echo "📦 تثبيت حزم الـ Server..."
cd server && npm install

echo ""
echo "🗄️  إنشاء قاعدة البيانات..."
npx prisma db push

echo ""
echo "🌱 إضافة البيانات التجريبية..."
node src/seed.js

echo ""
echo "📦 تثبيت حزم الـ Client..."
cd ../client && npm install

echo ""
echo "✅ تم الإعداد بنجاح!"
echo ""
echo "🔑 حساب الأدمن:"
echo "   Email: admin@phonehub.com"
echo "   Password: Admin@123456"
echo ""
echo "💡 لتشغيل المشروع:"
echo "   Terminal 1: cd server && npm run dev"
echo "   Terminal 2: cd client && npm run dev"
echo ""
echo "🌐 الروابط:"
echo "   الموقع: http://localhost:5173"
echo "   API:    http://localhost:5000"
echo "   لوحة التحكم: http://localhost:5173/admin"
