import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu, X, Smartphone, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search)}`);
      setSearch('');
    }
  };

  const brands = ['Apple', 'Samsung', 'Xiaomi', 'Huawei', 'Others'];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      {/* Top bar */}
      <div className="bg-primary-700 text-white text-center text-xs py-1.5 px-4">
        🚚 شحن مجاني للطلبات فوق 100 دينار | 📞 خدمة عملاء 24/7
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="bg-primary-600 text-white w-9 h-9 rounded-xl flex items-center justify-center shadow-lg shadow-primary-600/30">
              <Smartphone size={20} />
            </div>
            <span className="text-xl font-black text-primary-700">Phone<span className="text-accent">Hub</span></span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="ابحث عن هاتف، ماركة، مواصفات..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pr-12 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 text-sm"
              />
              <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-600">
                <Search size={18} />
              </button>
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Cart */}
            <Link to="/cart" className="relative p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors">
              <ShoppingCart size={22} />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </Link>

            {/* User */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-2 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {user.name.charAt(0)}
                  </div>
                </button>
                {userMenuOpen && (
                  <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="font-semibold text-sm">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 text-primary-600">
                        <LayoutDashboard size={15} /> لوحة التحكم
                      </Link>
                    )}
                    <Link to="/my-orders" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50">
                      <User size={15} /> طلباتي
                    </Link>
                    <button onClick={() => { logout(); setUserMenuOpen(false); navigate('/'); }} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 text-red-500 w-full text-right">
                      <LogOut size={15} /> تسجيل الخروج
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="hidden md:flex items-center gap-1.5 btn-primary text-sm px-4 py-2 rounded-xl">
                <User size={16} /> دخول
              </Link>
            )}

            {/* Mobile menu */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-gray-600">
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Brand nav */}
        <div className="hidden md:flex items-center gap-1 pb-3 overflow-x-auto">
          <Link to="/products" className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${location.pathname === '/products' && !new URLSearchParams(location.search).get('brand') ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            جميع الهواتف
          </Link>
          {brands.map(brand => (
            <Link
              key={brand}
              to={`/products?brand=${brand}`}
              className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${new URLSearchParams(location.search).get('brand') === brand ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              {brand === 'Others' ? 'أخرى' : brand}
            </Link>
          ))}
          <Link to="/contact" className="text-sm font-medium px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-100 mr-auto whitespace-nowrap">تواصل معنا</Link>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="ابحث..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input text-sm"
            />
          </form>
          <div className="flex flex-wrap gap-2">
            {brands.map(brand => (
              <Link key={brand} to={`/products?brand=${brand}`} onClick={() => setMobileOpen(false)} className="text-sm bg-gray-100 px-3 py-1.5 rounded-lg">
                {brand === 'Others' ? 'أخرى' : brand}
              </Link>
            ))}
          </div>
          {!user && <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-primary w-full">تسجيل الدخول</Link>}
          {user && (
            <div className="space-y-2">
              <Link to="/my-orders" onClick={() => setMobileOpen(false)} className="block text-sm py-2 border-b">طلباتي</Link>
              {isAdmin && <Link to="/admin" onClick={() => setMobileOpen(false)} className="block text-sm py-2 border-b text-primary-600">لوحة التحكم</Link>}
              <button onClick={() => { logout(); setMobileOpen(false); navigate('/'); }} className="text-red-500 text-sm">تسجيل الخروج</button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
