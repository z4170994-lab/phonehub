import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Search, Star } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../lib/api';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);

  const load = () => {
    api.get('/admin/products').then(r => setProducts(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`هل أنت متأكد من حذف "${name}"؟`)) return;
    setDeleting(id);
    try {
      await api.delete(`/admin/products/${id}`);
      setProducts(p => p.filter(pr => pr.id !== id));
      toast.success('تم حذف المنتج');
    } catch {
      toast.error('فشل الحذف');
    } finally {
      setDeleting(null);
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <h2 className="text-xl font-black text-gray-900">المنتجات ({products.length})</h2>
        <Link to="/admin/products/new" className="btn-primary text-sm">
          <Plus size={16} /> إضافة منتج
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <input
          type="text" placeholder="ابحث بالاسم أو الماركة..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="input pr-12"
        />
        <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
      </div>

      {loading ? (
        <div className="text-center py-12"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" /></div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-right px-5 py-3 font-semibold text-gray-600">المنتج</th>
                  <th className="text-right px-5 py-3 font-semibold text-gray-600">الماركة</th>
                  <th className="text-right px-5 py-3 font-semibold text-gray-600">السعر</th>
                  <th className="text-right px-5 py-3 font-semibold text-gray-600">المخزون</th>
                  <th className="text-right px-5 py-3 font-semibold text-gray-600">الحالة</th>
                  <th className="text-right px-5 py-3 font-semibold text-gray-600">المبيعات</th>
                  <th className="text-center px-5 py-3 font-semibold text-gray-600">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(product => {
                  const imgs = Array.isArray(product.images) ? product.images : JSON.parse(product.images || '[]');
                  return (
                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img src={imgs[0]} alt={product.name} className="w-12 h-12 object-cover rounded-xl bg-gray-100 flex-shrink-0" onError={e => { e.target.src = 'https://placehold.co/48'; }} />
                          <div>
                            <p className="font-bold text-gray-900 line-clamp-1">{product.name}</p>
                            <div className="flex items-center gap-1 mt-0.5">
                              <Star size={11} className="text-yellow-400 fill-yellow-400" />
                              <span className="text-xs text-gray-500">{product.rating}</span>
                              {product.featured && <span className="badge bg-blue-100 text-blue-700 text-xs mr-1">مميز</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-700">{product.brand}</td>
                      <td className="px-5 py-3">
                        <div>
                          <span className="font-bold text-primary-700">{(product.discountPrice || product.price).toFixed(2)}</span>
                          {product.discountPrice && <span className="text-xs text-gray-400 line-through mr-1">{product.price}</span>}
                          <span className="text-gray-500 text-xs"> د.أ</span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`font-semibold ${product.stock === 0 ? 'text-red-500' : product.stock < 5 ? 'text-yellow-500' : 'text-green-600'}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`badge ${product.condition === 'new' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {product.condition === 'new' ? 'جديد' : 'مستعمل'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-700 font-semibold">{product.soldCount}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <Link to={`/admin/products/${product.id}/edit`} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                            <Edit size={16} />
                          </Link>
                          <button
                            onClick={() => handleDelete(product.id, product.name)}
                            disabled={deleting === product.id}
                            className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-400">لا توجد منتجات</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
