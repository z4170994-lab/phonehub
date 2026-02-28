import { Link } from 'react-router-dom';
import { Smartphone, Phone, Mail, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-primary-600 text-white w-10 h-10 rounded-xl flex items-center justify-center">
                <Smartphone size={22} />
              </div>
              <span className="text-2xl font-black text-white">Phone<span className="text-orange-400">Hub</span></span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              متجرك الأول للهواتف الذكية. نوفر أحدث الأجهزة بأفضل الأسعار مع ضمان الجودة والخدمة الممتازة.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 bg-gray-800 hover:bg-primary-600 rounded-lg flex items-center justify-center transition-colors"><Facebook size={16} /></a>
              <a href="#" className="w-9 h-9 bg-gray-800 hover:bg-primary-600 rounded-lg flex items-center justify-center transition-colors"><Instagram size={16} /></a>
              <a href="#" className="w-9 h-9 bg-gray-800 hover:bg-primary-600 rounded-lg flex items-center justify-center transition-colors"><Twitter size={16} /></a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-white font-bold mb-5">روابط سريعة</h3>
            <ul className="space-y-2.5 text-sm">
              {[['/', 'الرئيسية'], ['/products', 'جميع الهواتف'], ['/products?brand=Apple', 'Apple'], ['/products?brand=Samsung', 'Samsung'], ['/products?brand=Xiaomi', 'Xiaomi'], ['/products?condition=used', 'هواتف مستعملة']].map(([href, label]) => (
                <li key={href}><Link to={href} className="hover:text-white hover:mr-1 transition-all">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Customer service */}
          <div>
            <h3 className="text-white font-bold mb-5">خدمة العملاء</h3>
            <ul className="space-y-2.5 text-sm">
              {[['/my-orders', 'تتبع الطلب'], ['/contact', 'تواصل معنا'], ['#', 'سياسة الإرجاع'], ['#', 'الضمان'], ['#', 'الأسئلة الشائعة']].map(([href, label]) => (
                <li key={label}><Link to={href} className="hover:text-white hover:mr-1 transition-all">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold mb-5">تواصل معنا</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3"><Phone size={16} className="text-primary-400 flex-shrink-0" /> +962 79 123 4567</li>
              <li className="flex items-center gap-3"><Mail size={16} className="text-primary-400 flex-shrink-0" /> info@phonehub.com</li>
              <li className="flex items-start gap-3"><MapPin size={16} className="text-primary-400 flex-shrink-0 mt-0.5" /> عمّان، الأردن - شارع الملكة رانيا</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} PhoneHub. جميع الحقوق محفوظة.</p>
          <p>صُنع بـ ❤️ في الأردن</p>
        </div>
      </div>
    </footer>
  );
}
