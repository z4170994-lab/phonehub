import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Package, Phone, MapPin, Clock } from 'lucide-react';
import api from '../lib/api';

const statusMap = { pending: 'قيد الانتظار', processing: 'قيد التجهيز', shipped: 'تم الشحن', delivered: 'تم التوصيل', canceled: 'ملغي' };

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    // Try to fetch order details (may fail if not logged in)
    api.get(`/orders/my`).then(r => {
      const found = r.data.find(o => o.id === parseInt(id));
      if (found) setOrder(found);
    }).catch(() => {});
  }, [id]);

  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center">
      <div className="bg-white rounded-3xl shadow-lg p-10">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={52} className="text-green-500" />
        </div>
        <h1 className="text-3xl font-black text-gray-900 mb-3">تم الطلب بنجاح! 🎉</h1>
        <p className="text-gray-500 mb-2">رقم الطلب: <span className="font-bold text-primary-600">#{id}</span></p>
        <p className="text-gray-500 mb-8 text-sm">سيصلك تأكيد خلال وقت قصير. شكراً لثقتك بـ PhoneHub</p>

        {order && (
          <div className="bg-gray-50 rounded-2xl p-5 text-right mb-8 space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Phone size={16} className="text-primary-600" />
              <span className="text-gray-700">{order.customerPhone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MapPin size={16} className="text-primary-600" />
              <span className="text-gray-700">{order.address}, {order.city}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Package size={16} className="text-primary-600" />
              <span className="text-gray-700">{order.items?.length} منتج | {order.total?.toFixed(2)} د.أ</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Clock size={16} className="text-primary-600" />
              <span className="text-gray-700">الحالة: <span className="font-bold text-primary-600">{statusMap[order.status]}</span></span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/products" className="btn-primary flex-1">مواصلة التسوق</Link>
          <Link to="/my-orders" className="btn-outline flex-1 justify-center">متابعة طلباتي</Link>
        </div>
      </div>
    </div>
  );
}
