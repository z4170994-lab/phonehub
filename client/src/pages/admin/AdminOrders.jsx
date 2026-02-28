import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../lib/api';

const statuses = ['pending', 'processing', 'shipped', 'delivered', 'canceled'];
const statusLabel = { pending: 'انتظار', processing: 'تجهيز', shipped: 'شحن', delivered: 'تسليم', canceled: 'إلغاء' };
const statusColor = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  canceled: 'bg-red-100 text-red-800',
};
const pmLabel = { cod: '💵 كاش', 'card-mock': '💳 بطاقة' };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [updating, setUpdating] = useState(null);

  const load = () => {
    setLoading(true);
    const params = filterStatus ? `?status=${filterStatus}` : '';
    api.get(`/admin/orders${params}`).then(r => setOrders(r.data.orders)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterStatus]);

  const updateStatus = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      toast.success('تم تحديث حالة الطلب');
    } catch {
      toast.error('فشل التحديث');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <h2 className="text-xl font-black text-gray-900">الطلبات ({orders.length})</h2>
        <div className="flex items-center gap-3">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input py-2 text-sm min-w-[150px]">
            <option value="">جميع الطلبات</option>
            {statuses.map(s => <option key={s} value={s}>{statusLabel[s]}</option>)}
          </select>
          <button onClick={load} className="p-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" /></div>
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <button
                onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                className="w-full flex items-center justify-between p-4 text-right hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4 flex-wrap">
                  <span className="font-black text-gray-900 text-sm">#{order.id}</span>
                  <span className="text-sm text-gray-600 font-medium">{order.customerName}</span>
                  <span className="text-xs text-gray-400">{order.customerPhone}</span>
                  <span className="text-xs text-gray-400">{order.city}</span>
                  <span className="text-xs text-gray-400">{pmLabel[order.paymentMethod] || order.paymentMethod}</span>
                  <span className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('ar-JO')}</span>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="font-bold text-primary-700 text-sm">{order.total?.toFixed(2)} د.أ</span>
                  <span className={`badge text-xs font-semibold ${statusColor[order.status]}`}>{statusLabel[order.status]}</span>
                  {expanded === order.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </div>
              </button>

              {expanded === order.id && (
                <div className="border-t border-gray-100 p-5 space-y-5">
                  {/* Order items */}
                  <div className="space-y-3">
                    {order.items?.map((item, i) => {
                      const imgs = item.product?.images || [];
                      const img = (Array.isArray(imgs) ? imgs : JSON.parse(imgs || '[]'))[0];
                      return (
                        <div key={i} className="flex items-center gap-3 text-sm">
                          <img src={img} alt="" className="w-12 h-12 object-cover rounded-xl bg-gray-100" onError={e => { e.target.src = 'https://placehold.co/48'; }} />
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900">{item.product?.name}</p>
                            <p className="text-gray-500">x{item.qty} × {item.priceSnapshot?.toFixed(2)} د.أ</p>
                          </div>
                          <p className="font-bold">{(item.qty * item.priceSnapshot)?.toFixed(2)} د.أ</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Address & status update */}
                  <div className="flex flex-col sm:flex-row justify-between gap-4">
                    <div className="text-sm text-gray-600 space-y-1">
                      <p><span className="font-semibold">العنوان:</span> {order.address}, {order.city}</p>
                      {order.user && <p><span className="font-semibold">المستخدم:</span> {order.user.email}</p>}
                      <p><span className="font-semibold">المجموع:</span> {order.subtotal?.toFixed(2)} + {order.shipping?.toFixed(2)} شحن = <strong className="text-primary-700">{order.total?.toFixed(2)} د.أ</strong></p>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-sm font-semibold text-gray-700">تغيير الحالة:</label>
                      <select
                        value={order.status}
                        onChange={e => updateStatus(order.id, e.target.value)}
                        disabled={updating === order.id}
                        className="input py-1.5 text-sm min-w-[130px]"
                      >
                        {statuses.map(s => <option key={s} value={s}>{statusLabel[s]}</option>)}
                      </select>
                      {updating === order.id && <span className="w-5 h-5 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
          {orders.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">📭</p>
              <p>لا توجد طلبات</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
