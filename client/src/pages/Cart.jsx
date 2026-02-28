import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ChevronLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, removeItem, updateQty, total } = useCart();
  const shipping = 3;

  if (items.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <ShoppingBag size={72} className="mx-auto text-gray-300 mb-6" />
      <h2 className="text-2xl font-black text-gray-700 mb-3">السلة فارغة</h2>
      <p className="text-gray-500 mb-8">أضف بعض المنتجات الرائعة إلى سلتك</p>
      <Link to="/products" className="btn-primary inline-flex">
        تصفح الهواتف <ChevronLeft size={18} />
      </Link>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-black text-gray-900 mb-8">سلة التسوق ({items.length} منتج)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => {
            const images = Array.isArray(item.images) ? item.images : JSON.parse(item.images || '[]');
            const img = images[0] || 'https://placehold.co/80x80/e5e7eb/9ca3af?text=?';
            const price = item.discountPrice || item.price;
            return (
              <div key={item.id} className="card p-5 flex items-center gap-4">
                <img src={img} alt={item.name} className="w-20 h-20 object-cover rounded-2xl bg-gray-50 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 mb-0.5">{item.brand}</p>
                  <Link to={`/products/${item.id}`} className="font-bold text-gray-900 hover:text-primary-600 transition-colors text-sm line-clamp-2">{item.name}</Link>
                  <p className="text-primary-700 font-black text-lg mt-1">{price.toFixed(2)} <span className="text-sm font-normal text-gray-500">د.أ</span></p>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded-lg transition-all">
                    <Trash2 size={16} />
                  </button>
                  <div className="flex items-center gap-2 bg-gray-100 rounded-xl p-1">
                    <button onClick={() => updateQty(item.id, item.qty - 1)} className="w-7 h-7 bg-white rounded-lg flex items-center justify-center shadow-sm hover:bg-gray-50 transition-colors">
                      <Minus size={13} />
                    </button>
                    <span className="font-bold text-sm w-5 text-center">{item.qty}</span>
                    <button onClick={() => updateQty(item.id, item.qty + 1)} disabled={item.qty >= item.stock} className="w-7 h-7 bg-white rounded-lg flex items-center justify-center shadow-sm hover:bg-gray-50 transition-colors disabled:opacity-40">
                      <Plus size={13} />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">{(price * item.qty).toFixed(2)} د.أ</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="bg-white rounded-2xl shadow-sm p-6 h-fit sticky top-24">
          <h2 className="font-black text-gray-900 text-lg mb-5">ملخص الطلب</h2>
          <div className="space-y-3 text-sm mb-5">
            <div className="flex justify-between text-gray-600">
              <span>المجموع الفرعي</span>
              <span>{total.toFixed(2)} د.أ</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>رسوم الشحن</span>
              <span>{shipping.toFixed(2)} د.أ</span>
            </div>
            <div className="border-t pt-3 flex justify-between font-black text-lg text-gray-900">
              <span>الإجمالي</span>
              <span className="text-primary-700">{(total + shipping).toFixed(2)} د.أ</span>
            </div>
          </div>
          <Link to="/checkout" className="btn-primary w-full">
            إتمام الشراء <ChevronLeft size={18} />
          </Link>
          <Link to="/products" className="btn-outline w-full mt-3 text-sm justify-center">
            مواصلة التسوق
          </Link>
        </div>
      </div>
    </div>
  );
}
