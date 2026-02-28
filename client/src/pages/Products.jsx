import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard';

const sortOptions = [
  { value: 'newest', label: 'الأحدث' },
  { value: 'price_asc', label: 'الأرخص' },
  { value: 'price_desc', label: 'الأغلى' },
  { value: 'best_selling', label: 'الأكثر مبيعاً' },
  { value: 'rating', label: 'الأعلى تقييماً' },
];

const brands = ['Apple', 'Samsung', 'Xiaomi', 'Huawei', 'Others'];
const conditions = [{ value: 'new', label: 'جديد' }, { value: 'used', label: 'مستعمل' }];
const ramOptions = ['3GB', '4GB', '6GB', '8GB', '12GB', '16GB'];
const storageOptions = ['64GB', '128GB', '256GB', '512GB', '1TB'];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filters = {
    brand: searchParams.get('brand') || '',
    condition: searchParams.get('condition') || '',
    ram: searchParams.get('ram') || '',
    storage: searchParams.get('storage') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    search: searchParams.get('search') || '',
    sort: searchParams.get('sort') || 'newest',
    page: parseInt(searchParams.get('page') || '1'),
    featured: searchParams.get('featured') || '',
  };

  const setFilter = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  const clearFilters = () => setSearchParams({});

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });

    api.get(`/products?${params}`).then(r => {
      setProducts(r.data.products);
      setTotal(r.data.total);
      setPages(r.data.pages);
    }).finally(() => setLoading(false));
  }, [searchParams.toString()]);

  const FilterSection = ({ title, children }) => (
    <div className="border-b border-gray-100 pb-5 mb-5">
      <h3 className="font-bold text-gray-800 mb-3 text-sm">{title}</h3>
      {children}
    </div>
  );

  const FilterSidebar = () => (
    <div className="space-y-0">
      <FilterSection title="الماركة">
        <div className="space-y-2">
          {brands.map(b => (
            <label key={b} className="flex items-center gap-2 cursor-pointer group">
              <input type="radio" name="brand" checked={filters.brand === b} onChange={() => setFilter('brand', b)} className="accent-primary-600" />
              <span className="text-sm text-gray-700 group-hover:text-primary-600 transition-colors">{b === 'Others' ? 'أخرى' : b}</span>
            </label>
          ))}
          {filters.brand && <button onClick={() => setFilter('brand', '')} className="text-xs text-red-500 mt-1">مسح</button>}
        </div>
      </FilterSection>

      <FilterSection title="الحالة">
        {conditions.map(c => (
          <label key={c.value} className="flex items-center gap-2 cursor-pointer mb-2">
            <input type="radio" name="condition" checked={filters.condition === c.value} onChange={() => setFilter('condition', c.value)} className="accent-primary-600" />
            <span className="text-sm text-gray-700">{c.label}</span>
          </label>
        ))}
        {filters.condition && <button onClick={() => setFilter('condition', '')} className="text-xs text-red-500">مسح</button>}
      </FilterSection>

      <FilterSection title="السعر (د.أ)">
        <div className="flex gap-2">
          <input type="number" placeholder="من" value={filters.minPrice} onChange={e => setFilter('minPrice', e.target.value)} className="input text-sm py-2 px-3" />
          <input type="number" placeholder="إلى" value={filters.maxPrice} onChange={e => setFilter('maxPrice', e.target.value)} className="input text-sm py-2 px-3" />
        </div>
      </FilterSection>

      <FilterSection title="الرام">
        <div className="flex flex-wrap gap-2">
          {ramOptions.map(r => (
            <button key={r} onClick={() => setFilter('ram', filters.ram === r ? '' : r)} className={`text-xs px-2.5 py-1 rounded-full border transition-all ${filters.ram === r ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300 hover:border-primary-400 text-gray-700'}`}>{r}</button>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="التخزين">
        <div className="flex flex-wrap gap-2">
          {storageOptions.map(s => (
            <button key={s} onClick={() => setFilter('storage', filters.storage === s ? '' : s)} className={`text-xs px-2.5 py-1 rounded-full border transition-all ${filters.storage === s ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300 hover:border-primary-400 text-gray-700'}`}>{s}</button>
          ))}
        </div>
      </FilterSection>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-gray-900">
            {filters.brand ? filters.brand : filters.condition === 'used' ? 'هواتف مستعملة' : filters.search ? `نتائج: "${filters.search}"` : 'جميع الهواتف'}
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">{loading ? '...' : `${total} منتج`}</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Sort */}
          <div className="relative">
            <select
              value={filters.sort}
              onChange={e => setFilter('sort', e.target.value)}
              className="input py-2 px-3 text-sm appearance-none pr-8 min-w-[150px]"
            >
              {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          {/* Filter toggle (mobile) */}
          <button onClick={() => setSidebarOpen(true)} className="md:hidden btn-outline flex items-center gap-2 text-sm py-2">
            <Filter size={16} /> فلتر
          </button>
        </div>
      </div>

      {/* Active filters */}
      {(filters.brand || filters.condition || filters.minPrice || filters.maxPrice || filters.ram || filters.storage || filters.search) && (
        <div className="flex flex-wrap gap-2 mb-5">
          {filters.brand && <span className="badge bg-primary-100 text-primary-700">الماركة: {filters.brand} <button onClick={() => setFilter('brand', '')} className="mr-1">×</button></span>}
          {filters.condition && <span className="badge bg-primary-100 text-primary-700">الحالة: {conditions.find(c => c.value === filters.condition)?.label} <button onClick={() => setFilter('condition', '')} className="mr-1">×</button></span>}
          {filters.search && <span className="badge bg-primary-100 text-primary-700">بحث: {filters.search} <button onClick={() => setFilter('search', '')} className="mr-1">×</button></span>}
          <button onClick={clearFilters} className="text-xs text-red-500 underline">مسح الكل</button>
        </div>
      )}

      <div className="flex gap-6">
        {/* Sidebar Desktop */}
        <aside className="hidden md:block w-60 flex-shrink-0">
          <div className="bg-white rounded-2xl p-5 shadow-sm sticky top-24">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-gray-900 flex items-center gap-2"><SlidersHorizontal size={16} /> الفلاتر</h2>
              {(filters.brand || filters.condition || filters.ram || filters.storage) && (
                <button onClick={clearFilters} className="text-xs text-red-500">مسح الكل</button>
              )}
            </div>
            <FilterSidebar />
          </div>
        </aside>

        {/* Mobile Sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
            <div className="absolute right-0 top-0 bottom-0 w-80 bg-white p-5 overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-lg">الفلاتر</h2>
                <button onClick={() => setSidebarOpen(false)}><X size={22} /></button>
              </div>
              <FilterSidebar />
              <button onClick={() => setSidebarOpen(false)} className="btn-primary w-full mt-4">تطبيق الفلاتر</button>
            </div>
          </div>
        )}

        {/* Products grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(9)].map((_, i) => <div key={i} className="card aspect-[3/4] animate-pulse bg-gray-100" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">لا توجد منتجات</h3>
              <p className="text-gray-500 mb-5">جرب تغيير الفلاتر أو مصطلح البحث</p>
              <button onClick={clearFilters} className="btn-primary inline-flex">مسح الفلاتر</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {[...Array(pages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setFilter('page', String(i + 1))}
                      className={`w-10 h-10 rounded-xl font-semibold transition-all ${filters.page === i + 1 ? 'bg-primary-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border'}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
