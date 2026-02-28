import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Truck, CheckCircle, ChevronLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../lib/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const shipping = 3;

  const [form, setForm] = useState({
    customerName: user?.name || '',
    customerPhone: '',
    address: '',
    city: '',
    paymentMethod: 'cod',
    cardNumber: '',
    cardExpiry: '',
    cardCVC: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  if (items.length === 0) return (
    <div className="text-center py-24">
      <p className="text-gray-500 mb-4">لا توجد منتجات في السلة</p>
      <Link to="/products" className="btn-primary inline-flex">تسوق الآن</Link>
    </div>
  );

  const validate = () => {
    const e = {};
    if (!form.customerName.trim() || form.customerName.length < 2) e.customerName = 'الاسم مطلوب (حرفان على الأقل)';
    if (!form.customerPhone.trim() || form.customerPhone.length < 7) e.customerPhone = 'رقم الهاتف غير صحيح';
    if (!form.address.trim() || form.address.length < 5) e.address = 'العنوان مطلوب';
    if (!form.city.trim() || form.city.length < 2) e.city = 'المدينة مطلوبة';
    if (form.paymentMethod === 'card-mock') {
      if (!form.cardNumber || form.cardNumber.replace(/\s/g, '').length < 16) e.cardNumber = 'رقم البطاقة غير صحيح';
      if (!form.cardExpiry) e.cardExpiry = 'تاريخ الانتهاء مطلوب';
      if (!form.cardCVC || form.cardCVC.length < 3) e.cardCVC = 'CVV غير صحيح';
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const orderItems = items.map(i => ({ productId: i.id, qty: i.qty }));
      const res = await api.post('/orders', {
        items: orderItems,
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        address: form.address,
        city: form.city,
        paymentMethod: form.paymentMethod,
      });
      clearCart();
      navigate(`/order-success/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'حدث خطأ، يرجى المحاولة مجدداً');
    } finally {
      setLoading(false);
    }
  };

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors(p => ({ ...p, [k]: '' })); };

  const ErrMsg = ({ field }) => errors[field] ? <p className="text-red-500 text-xs mt-1">{errors[field]}</p> : null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-black text-gray-900 mb-8">إتمام الطلب</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer info */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="font-black text-gray-900 mb-5 flex items-center gap-2"><Truck size={18} className="text-primary-600" /> معلومات التوصيل</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">الاسم الكامل *</label>
                  <input value={form.customerName} onChange={e => set('customerName', e.target.value)} className="input" placeholder="محمد أحمد" />
                  <ErrMsg field="customerName" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">رقم الهاتف *</label>
                  <input value={form.customerPhone} onChange={e => set('customerPhone', e.target.value)} className="input" placeholder="07XXXXXXXX" />
                  <ErrMsg field="customerPhone" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">العنوان *</label>
                  <input value={form.address} onChange={e => set('address', e.target.value)} className="input" placeholder="الشارع، رقم المنزل، الحي" />
                  <ErrMsg field="address" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">المدينة *</label>
                  <input value={form.city} onChange={e => set('city', e.target.value)} className="input" placeholder="عمّان" />
                  <ErrMsg field="city" />
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="font-black text-gray-900 mb-5 flex items-center gap-2"><CreditCard size={18} className="text-primary-600" /> طريقة الدفع</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                {[
                  { value: 'cod', label: 'الدفع عند الاستلام', icon: '💵', desc: 'ادفع نقداً عند وصول طلبك' },
                  { value: 'card-mock', label: 'بطاقة ائتمان (تجريبي)', icon: '💳', desc: 'دفع آمن ببطاقتك البنكية' },
                ].map(pm => (
                  <label key={pm.value} className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${form.paymentMethod === pm.value ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <input type="radio" name="paymentMethod" value={pm.value} checked={form.paymentMethod === pm.value} onChange={e => set('paymentMethod', e.target.value)} className="accent-primary-600 mt-0.5" />
                    <div>
                      <span className="text-lg">{pm.icon}</span>
                      <p className="font-bold text-sm mt-0.5">{pm.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{pm.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              {form.paymentMethod === 'card-mock' && (
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-4">
                  <p className="text-xs text-blue-600 font-semibold">🔒 بيانات تجريبية فقط - لا تدخل بيانات حقيقية</p>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">رقم البطاقة</label>
                    <input
                      value={form.cardNumber}
                      onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 16); set('cardNumber', v.replace(/(.{4})/g, '$1 ').trim()); }}
                      className="input" placeholder="1234 5678 9012 3456"
                    />
                    <ErrMsg field="cardNumber" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">تاريخ الانتهاء</label>
                      <input value={form.cardExpiry} onChange={e => set('cardExpiry', e.target.value)} className="input" placeholder="MM/YY" />
                      <ErrMsg field="cardExpiry" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">CVV</label>
                      <input value={form.cardCVC} onChange={e => set('cardCVC', e.target.value.slice(0, 4))} className="input" placeholder="123" />
                      <ErrMsg field="cardCVC" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
              <h2 className="font-black text-gray-900 mb-5">ملخص الطلب</h2>
              <div className="space-y-3 mb-5">
                {items.map(item => {
                  const price = item.discountPrice || item.price;
                  const images = Array.isArray(item.images) ? item.images : JSON.parse(item.images || '[]');
                  return (
                    <div key={item.id} className="flex items-center gap-3 text-sm">
                      <img src={images[0]} alt={item.name} className="w-12 h-12 object-cover rounded-xl bg-gray-50" onError={e => { e.target.src = 'https://placehold.co/48x48'; }} />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 line-clamp-1">{item.name}</p>
                        <p className="text-gray-500 text-xs">x{item.qty}</p>
                      </div>
                      <span className="font-bold text-gray-900 flex-shrink-0">{(price * item.qty).toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="border-t pt-4 space-y-2 text-sm mb-5">
                <div className="flex justify-between text-gray-600"><span>المجموع</span><span>{total.toFixed(2)} د.أ</span></div>
                <div className="flex justify-between text-gray-600"><span>الشحن</span><span>{shipping} د.أ</span></div>
                <div className="flex justify-between font-black text-lg text-gray-900"><span>الإجمالي</span><span className="text-primary-700">{(total + shipping).toFixed(2)} د.أ</span></div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full text-base">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    جاري المعالجة...
                  </span>
                ) : (
                  <><CheckCircle size={20} /> تأكيد الطلب</>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
