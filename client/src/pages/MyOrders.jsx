import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../lib/api';

const statusMap = {
  pending: { label: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-700' },
  processing: { label: 'قيد التجهيز', color: 'bg-blue-100 text-blue-700' },
  shipped: { label: 'تم الشحن', color: 'bg-purple-100 text-purple-700' },
  delivered: { label: 'تم التوصيل', color: 'bg-green-100 text-green-700' },
  canceled: { label: 'ملغي', color: 'bg-red-100 text-red-700' },
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/orders/my').then(r => setOrders(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-16 text-center"><div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" /></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-2"><Package size={24} /> طلباتي</h1>

      {orders.length === 0 ? (
        <div className="text-center py-24">
          <Package size={72} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-bold text-gray-600 mb-3">لا توجد طلبات بعد</h3>
          <Link to="/products" className="btn-primary inline-flex">ابدأ التسوق</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const st = statusMap[order.status] || statusMap.pending;
            const isOpen = expanded === order.id;
            return (
              <div key={order.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <button
                  onClick={() => setExpanded(isOpen ? null : order.id)}
                  className="w-full flex items-center justify-between p-5 text-right hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-black text-gray-900">طلب #{order.id}</p>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString('ar-JO', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`badge font-semibold ${st.color}`}>{st.label}</span>
                    <span className="font-black text-primary-700">{order.total?.toFixed(2)} د.أ</span>
                    {isOpen ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-gray-100 p-5 space-y-4">
                    {/* Items */}
                    <div className="space-y-3">
                      {order.items?.map((item, i) => {
                        const imgs = item.product?.images || [];
                        const img = (Array.isArray(imgs) ? imgs : JSON.parse(imgs || '[]'))[0];
                        return (
                          <div key={i} className="flex items-center gap-3 text-sm">
                            <img src={img} alt="" className="w-14 h-14 object-cover rounded-xl bg-gray-100" onError={e => { e.target.src = 'https://placehold.co/56'; }} />
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900">{item.product?.name}</p>
                              <p className="text-gray-500">x{item.qty} — {item.priceSnapshot?.toFixed(2)} د.أ / قطعة</p>
                            </div>
                            <p className="font-bold">{(item.priceSnapshot * item.qty).toFixed(2)} د.أ</p>
                          </div>
                        );
                      })}
                    </div>
                    {/* Details */}
                    <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-2">
                      <div className="flex justify-between"><span className="text-gray-500">العنوان</span><span className="font-medium">{order.address}, {order.city}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">الهاتف</span><span className="font-medium">{order.customerPhone}</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">الدفع</span><span className="font-medium">{order.paymentMethod === 'cod' ? 'كاش عند الاستلام' : 'بطاقة'}</span></div>
                      <div className="flex justify-between font-black text-gray-900 border-t pt-2 mt-2"><span>الإجمالي</span><span className="text-primary-700">{order.total?.toFixed(2)} د.أ</span></div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
