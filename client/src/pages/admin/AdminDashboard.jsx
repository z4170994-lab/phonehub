import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Package, Users, DollarSign, TrendingUp, Clock, CheckCircle, Truck } from 'lucide-react';
import api from '../../lib/api';

const statusColor = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  canceled: 'bg-red-100 text-red-700',
};
const statusLabel = { pending: 'انتظار', processing: 'تجهيز', shipped: 'شحن', delivered: 'تسليم', canceled: 'إلغاء' };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>;

  const statCards = [
    { label: 'إجمالي الطلبات', value: stats?.totalOrders, icon: ShoppingBag, color: 'bg-blue-500', change: '+12%' },
    { label: 'إجمالي المبيعات', value: `${stats?.totalRevenue?.toFixed(2)} د.أ`, icon: DollarSign, color: 'bg-green-500', change: '+8%' },
    { label: 'المنتجات', value: stats?.totalProducts, icon: Package, color: 'bg-orange-500', change: '' },
    { label: 'المستخدمون', value: stats?.totalUsers, icon: Users, color: 'bg-purple-500', change: '+5%' },
  ];

  const orderStatuses = Object.entries(stats?.statusCounts || {});

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map(card => (
          <div key={card.label} className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className={`${card.color} text-white p-3 rounded-xl`}><card.icon size={22} /></div>
              {card.change && <span className="text-green-500 text-xs font-bold bg-green-50 px-2 py-1 rounded-full">{card.change}</span>}
            </div>
            <p className="text-2xl font-black text-gray-900">{card.value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Orders by status */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="font-black text-gray-900 mb-5 flex items-center gap-2"><TrendingUp size={18} className="text-primary-600" /> الطلبات حسب الحالة</h2>
          <div className="space-y-3">
            {orderStatuses.map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`badge ${statusColor[status] || 'bg-gray-100 text-gray-700'} font-semibold`}>{statusLabel[status] || status}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-600 rounded-full"
                      style={{ width: `${Math.min((count / stats.totalOrders) * 100, 100)}%` }}
                    />
                  </div>
                  <span className="font-bold text-gray-900 w-8 text-left">{count}</span>
                </div>
              </div>
            ))}
            {orderStatuses.length === 0 && <p className="text-gray-400 text-sm text-center py-4">لا توجد طلبات بعد</p>}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="font-black text-gray-900 mb-5 flex items-center gap-2"><Package size={18} className="text-primary-600" /> أكثر المنتجات مبيعاً</h2>
          <div className="space-y-4">
            {stats?.topProducts?.map((product, i) => {
              const img = (Array.isArray(product.images) ? product.images : JSON.parse(product.images || '[]'))[0];
              return (
                <div key={product.id} className="flex items-center gap-3">
                  <span className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center text-sm font-black text-gray-600 flex-shrink-0">#{i + 1}</span>
                  <img src={img} alt={product.name} className="w-12 h-12 object-cover rounded-xl bg-gray-50" onError={e => { e.target.src = 'https://placehold.co/48'; }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm line-clamp-1">{product.name}</p>
                    <p className="text-xs text-gray-500">{product.brand}</p>
                  </div>
                  <span className="badge bg-primary-100 text-primary-700 font-bold">{product.soldCount} قطعة</span>
                </div>
              );
            })}
            {!stats?.topProducts?.length && <p className="text-gray-400 text-sm text-center py-4">لا توجد مبيعات بعد</p>}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/admin/products/new" className="bg-primary-600 text-white rounded-2xl p-5 hover:bg-primary-700 transition-colors text-center font-bold shadow-lg shadow-primary-600/20">
          + إضافة منتج جديد
        </Link>
        <Link to="/admin/orders" className="bg-white border-2 border-gray-200 rounded-2xl p-5 hover:border-primary-600 transition-colors text-center font-bold text-gray-700">
          إدارة الطلبات
        </Link>
        <Link to="/admin/products" className="bg-white border-2 border-gray-200 rounded-2xl p-5 hover:border-primary-600 transition-colors text-center font-bold text-gray-700">
          إدارة المنتجات
        </Link>
      </div>
    </div>
  );
}
