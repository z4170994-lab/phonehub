import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Star, Minus, Plus, ChevronLeft, Package, Cpu, HardDrive, Camera, Battery, Monitor, Shield } from 'lucide-react';
import api from '../lib/api';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

const specIcons = { cpu: Cpu, ram: HardDrive, storage: Package, camera: Camera, battery: Battery, screen: Monitor, os: Shield };
const specLabels = { cpu: 'المعالج', ram: 'الرام', storage: 'التخزين', camera: 'الكاميرا', battery: 'البطارية', screen: 'الشاشة', os: 'نظام التشغيل' };

export default function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    setLoading(true);
    setActiveImg(0);
    api.get(`/products/${id}`).then(r => {
      setProduct(r.data);
      setSimilar(r.data.similar || []);
    }).finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-2 gap-10 animate-pulse">
      <div className="bg-gray-100 rounded-3xl aspect-square" />
      <div className="space-y-4">
        <div className="h-8 bg-gray-100 rounded w-3/4" />
        <div className="h-12 bg-gray-100 rounded w-1/2" />
        <div className="h-4 bg-gray-100 rounded" />
        <div className="h-4 bg-gray-100 rounded w-4/5" />
      </div>
    </div>
  );

  if (!product) return <div className="text-center py-32 text-gray-500">المنتج غير موجود</div>;

  const images = product.images || [];
  const finalPrice = product.discountPrice || product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const discount = hasDiscount ? Math.round((1 - product.discountPrice / product.price) * 100) : 0;

  const specs = ['cpu', 'ram', 'storage', 'camera', 'battery', 'screen', 'os'].filter(k => product[k]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-primary-600">الرئيسية</Link>
        <ChevronLeft size={14} />
        <Link to="/products" className="hover:text-primary-600">الهواتف</Link>
        <ChevronLeft size={14} />
        <Link to={`/products?brand=${product.brand}`} className="hover:text-primary-600">{product.brand}</Link>
        <ChevronLeft size={14} />
        <span className="text-gray-900 font-medium line-clamp-1">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
        {/* Images */}
        <div className="space-y-4">
          {/* Main image */}
          <div className="bg-gray-50 rounded-3xl overflow-hidden aspect-square cursor-zoom-in relative" onClick={() => setZoom(!zoom)}>
            <img
              src={images[activeImg] || 'https://placehold.co/600x600/e5e7eb/9ca3af?text=No+Image'}
              alt={product.name}
              className={`w-full h-full object-contain transition-transform duration-300 ${zoom ? 'scale-150' : 'scale-100'}`}
              onError={e => { e.target.src = 'https://placehold.co/600x600/e5e7eb/9ca3af?text=No+Image'; }}
            />
            <span className="absolute bottom-3 left-3 text-xs bg-black/30 text-white px-2 py-1 rounded-lg backdrop-blur">
              {zoom ? 'اضغط للتصغير' : 'اضغط للتكبير'}
            </span>
          </div>
          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`flex-shrink-0 w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all ${i === activeImg ? 'border-primary-600 shadow-lg shadow-primary-600/20' : 'border-transparent hover:border-gray-300'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="badge bg-primary-100 text-primary-700 font-semibold">{product.brand}</span>
              <span className={`badge ${product.condition === 'new' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                {product.condition === 'new' ? 'جديد' : 'مستعمل'}
              </span>
            </div>
            <h1 className="text-3xl font-black text-gray-900 leading-tight">{product.name}</h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} className={i < Math.floor(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'} />
              ))}
            </div>
            <span className="font-bold text-gray-900">{product.rating}</span>
            <span className="text-gray-500 text-sm">({product.soldCount} تقييم)</span>
          </div>

          {/* Price */}
          <div className="bg-gray-50 rounded-2xl p-5">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-black text-primary-700">{finalPrice.toFixed(2)}</span>
              <span className="text-lg text-gray-500">د.أ</span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-gray-400 line-through">{product.price}</span>
                  <span className="badge bg-red-500 text-white font-bold">وفر {discount}%</span>
                </>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-2">{product.stock > 0 ? `✅ متوفر (${product.stock} قطعة)` : '❌ نفد المخزون'}</p>
          </div>

          {/* Quantity & Add to cart */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 bg-gray-100 rounded-xl p-1">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9 rounded-lg bg-white shadow flex items-center justify-center hover:bg-gray-50 transition-colors">
                <Minus size={16} />
              </button>
              <span className="font-bold w-6 text-center">{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock, qty + 1))} disabled={qty >= product.stock} className="w-9 h-9 rounded-lg bg-white shadow flex items-center justify-center hover:bg-gray-50 transition-colors disabled:opacity-40">
                <Plus size={16} />
              </button>
            </div>
            <button
              onClick={() => addItem(product, qty)}
              disabled={product.stock === 0}
              className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCart size={20} />
              {product.stock === 0 ? 'نفد المخزون' : 'أضف إلى السلة'}
            </button>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-bold text-gray-900 mb-2">الوصف</h3>
            <p className="text-gray-600 text-sm leading-relaxed">{product.description}</p>
          </div>
        </div>
      </div>

      {/* Specs */}
      <div className="bg-white rounded-3xl shadow-sm p-8 mb-16">
        <h2 className="text-xl font-black text-gray-900 mb-6">المواصفات التقنية</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {specs.map(key => {
            const Icon = specIcons[key] || Package;
            return (
              <div key={key} className="flex items-start gap-4 p-4 bg-gray-50 rounded-2xl hover:bg-primary-50 transition-colors group">
                <div className="bg-primary-100 text-primary-600 p-2.5 rounded-xl group-hover:bg-primary-600 group-hover:text-white transition-colors">
                  <Icon size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">{specLabels[key]}</p>
                  <p className="font-bold text-gray-900 text-sm mt-0.5">{product[key]}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Similar products */}
      {similar.length > 0 && (
        <div>
          <h2 className="text-xl font-black text-gray-900 mb-6">منتجات مشابهة</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {similar.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
