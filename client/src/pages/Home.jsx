import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Zap, Shield, Headphones, RotateCcw, TrendingUp, Star } from 'lucide-react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard';

const slides = [
  {
    title: 'iPhone 15 Pro Max',
    subtitle: 'أقوى معالج | كاميرا استثنائية | تيتانيوم',
    cta: 'اكتشف الآن',
    href: '/products?brand=Apple',
    bg: 'from-slate-900 to-blue-900',
    badge: 'جديد 2024',
    img: 'https://placehold.co/500x500/1e3a8a/fff?text=iPhone+15+Pro',
  },
  {
    title: 'Samsung Galaxy S24 Ultra',
    subtitle: 'قلم S-Pen | كاميرا 200MP | شاشة AMOLED',
    cta: 'تسوق الآن',
    href: '/products?brand=Samsung',
    bg: 'from-gray-900 to-gray-700',
    badge: 'الأكثر مبيعاً',
    img: 'https://placehold.co/500x500/111827/fff?text=S24+Ultra',
  },
  {
    title: 'Xiaomi 14 Ultra',
    subtitle: 'Leica Photography | Snapdragon 8 Gen 3',
    cta: 'اعرف أكثر',
    href: '/products?brand=Xiaomi',
    bg: 'from-orange-900 to-red-800',
    badge: 'خصم 10%',
    img: 'https://placehold.co/500x500/7c2d12/fff?text=Xiaomi+14+Ultra',
  },
];

const brands = [
  { name: 'Apple', logo: '🍎', color: 'from-gray-100 to-gray-200', text: 'text-gray-800' },
  { name: 'Samsung', logo: '📱', color: 'from-blue-50 to-blue-100', text: 'text-blue-800' },
  { name: 'Xiaomi', logo: '⚡', color: 'from-orange-50 to-orange-100', text: 'text-orange-800' },
  { name: 'Huawei', logo: '🌺', color: 'from-red-50 to-red-100', text: 'text-red-800' },
  { name: 'Others', logo: '🌐', color: 'from-purple-50 to-purple-100', text: 'text-purple-800' },
];

const features = [
  { icon: Zap, title: 'توصيل سريع', desc: 'خلال 24-48 ساعة' },
  { icon: Shield, title: 'ضمان أصالة', desc: '100% منتجات أصلية' },
  { icon: RotateCcw, title: 'إرجاع مجاني', desc: 'خلال 7 أيام' },
  { icon: Headphones, title: 'دعم 24/7', desc: 'فريق متخصص' },
];

export default function Home() {
  const [slide, setSlide] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setSlide(s => (s + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    Promise.all([
      api.get('/products?featured=true&limit=8'),
      api.get('/products?sort=newest&limit=8'),
    ]).then(([f, l]) => {
      setFeatured(f.data.products);
      setLatest(l.data.products);
    }).finally(() => setLoading(false));
  }, []);

  const prev = () => setSlide(s => (s - 1 + slides.length) % slides.length);
  const next = () => setSlide(s => (s + 1) % slides.length);

  return (
    <div>
      {/* Hero Slider */}
      <div className="relative overflow-hidden h-[500px] md:h-[580px]">
        {slides.map((s, i) => (
          <div
            key={i}
            className={`absolute inset-0 bg-gradient-to-br ${s.bg} transition-opacity duration-700 ${i === slide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
          >
            <div className="max-w-7xl mx-auto px-4 h-full flex items-center">
              <div className="flex items-center justify-between w-full gap-8">
                <div className="text-white max-w-xl">
                  <span className="inline-block bg-white/20 backdrop-blur text-white text-sm font-semibold px-4 py-1.5 rounded-full mb-5">
                    {s.badge}
                  </span>
                  <h1 className="text-4xl md:text-6xl font-black mb-4 leading-tight">{s.title}</h1>
                  <p className="text-white/80 text-lg mb-8">{s.subtitle}</p>
                  <Link to={s.href} className="inline-flex items-center gap-2 bg-white text-gray-900 font-bold px-8 py-3.5 rounded-2xl hover:bg-gray-100 transition-all shadow-xl active:scale-95 text-lg">
                    {s.cta} <ChevronLeft size={18} />
                  </Link>
                </div>
                <div className="hidden md:block flex-shrink-0">
                  <img src={s.img} alt={s.title} className="w-72 h-72 object-contain drop-shadow-2xl" />
                </div>
              </div>
            </div>
          </div>
        ))}
        {/* Controls */}
        <button onClick={prev} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full backdrop-blur transition-all">
          <ChevronRight size={24} />
        </button>
        <button onClick={next} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full backdrop-blur transition-all">
          <ChevronLeft size={24} />
        </button>
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {slides.map((_, i) => (
            <button key={i} onClick={() => setSlide(i)} className={`h-2 rounded-full transition-all ${i === slide ? 'bg-white w-8' : 'bg-white/50 w-2'}`} />
          ))}
        </div>
      </div>

      {/* Features bar */}
      <div className="bg-primary-700">
        <div className="max-w-7xl mx-auto px-4 py-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {features.map(f => (
              <div key={f.title} className="flex items-center gap-3 text-white">
                <div className="bg-white/20 p-2.5 rounded-xl"><f.icon size={20} /></div>
                <div>
                  <p className="font-bold text-sm">{f.title}</p>
                  <p className="text-white/70 text-xs">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {/* Brands */}
        <section>
          <h2 className="section-title text-center">تسوق حسب الماركة</h2>
          <p className="section-subtitle text-center">اكتشف أحدث هواتف أشهر العلامات التجارية</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {brands.map(b => (
              <Link
                key={b.name}
                to={`/products?brand=${b.name}`}
                className={`bg-gradient-to-br ${b.color} rounded-2xl p-6 text-center hover:scale-105 transition-transform shadow-sm hover:shadow-md`}
              >
                <div className="text-4xl mb-3">{b.logo}</div>
                <p className={`font-bold text-sm ${b.text}`}>{b.name === 'Others' ? 'أخرى' : b.name}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title flex items-center gap-2"><Star className="text-yellow-400" size={28} /> منتجات مميزة</h2>
              <p className="text-gray-500 text-sm">مختارة بعناية لأفضل تجربة</p>
            </div>
            <Link to="/products?featured=true" className="btn-outline text-sm">عرض الكل</Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {[...Array(4)].map((_, i) => <div key={i} className="card aspect-[3/4] animate-pulse bg-gray-100" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>

        {/* Promo Banner */}
        <div className="bg-gradient-to-r from-primary-700 to-primary-500 rounded-3xl p-10 text-white text-center">
          <TrendingUp size={48} className="mx-auto mb-4 opacity-80" />
          <h2 className="text-3xl font-black mb-3">هواتف مستعملة بأفضل الأسعار</h2>
          <p className="text-white/80 text-lg mb-6">تم فحصها واختبارها بشكل احترافي مع ضمان</p>
          <Link to="/products?condition=used" className="inline-block bg-white text-primary-700 font-bold px-8 py-3 rounded-2xl hover:bg-gray-100 transition-all">
            اعرف المزيد
          </Link>
        </div>

        {/* Latest */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title">أحدث الهواتف</h2>
              <p className="text-gray-500 text-sm">وصل حديثاً إلى متجرنا</p>
            </div>
            <Link to="/products?sort=newest" className="btn-outline text-sm">عرض الكل</Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {[...Array(4)].map((_, i) => <div key={i} className="card aspect-[3/4] animate-pulse bg-gray-100" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {latest.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
