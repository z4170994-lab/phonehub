import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Save, ChevronRight, Upload, X, Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../lib/api';

const defaultForm = {
  name: '', brand: 'Apple', price: '', discountPrice: '', stock: '0', condition: 'new',
  ram: '', storage: '', cpu: '', camera: '', battery: '', screen: '', os: '',
  description: '', images: [], featured: false, rating: '0',
};

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');

  useEffect(() => {
    if (isEdit) {
      api.get(`/products/${id}`).then(r => {
        const d = r.data;
        setForm({
          name: d.name, brand: d.brand, price: String(d.price),
          discountPrice: d.discountPrice ? String(d.discountPrice) : '',
          stock: String(d.stock), condition: d.condition,
          ram: d.ram, storage: d.storage, cpu: d.cpu, camera: d.camera,
          battery: d.battery, screen: d.screen, os: d.os,
          description: d.description,
          images: Array.isArray(d.images) ? d.images : JSON.parse(d.images || '[]'),
          featured: d.featured || false, rating: String(d.rating || 0),
        });
      });
    }
  }, [id]);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    const formData = new FormData();
    for (const f of files) formData.append('images', f);
    try {
      const res = await api.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      set('images', [...form.images, ...res.data.urls]);
      toast.success(`تم رفع ${res.data.urls.length} صورة`);
    } catch {
      toast.error('فشل رفع الصور');
    } finally {
      setUploading(false);
    }
  };

  const addImageUrl = () => {
    if (!newImageUrl.trim()) return;
    set('images', [...form.images, newImageUrl.trim()]);
    setNewImageUrl('');
  };

  const removeImage = (i) => set('images', form.images.filter((_, idx) => idx !== i));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      name: form.name, brand: form.brand,
      price: parseFloat(form.price),
      discountPrice: form.discountPrice ? parseFloat(form.discountPrice) : null,
      stock: parseInt(form.stock),
      condition: form.condition,
      ram: form.ram, storage: form.storage, cpu: form.cpu,
      camera: form.camera, battery: form.battery, screen: form.screen, os: form.os,
      description: form.description,
      images: form.images,
      featured: form.featured,
      rating: parseFloat(form.rating) || 0,
    };
    try {
      if (isEdit) {
        await api.put(`/admin/products/${id}`, payload);
        toast.success('تم تحديث المنتج');
      } else {
        await api.post('/admin/products', payload);
        toast.success('تم إضافة المنتج');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.error?.map?.(e => e.message).join(', ') || 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, name, type = 'text', placeholder, required, col }) => (
    <div className={col === 2 ? 'col-span-2' : ''}>
      <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label} {required && <span className="text-red-500">*</span>}</label>
      <input type={type} required={required} placeholder={placeholder} value={form[name]} onChange={e => set(name, e.target.value)} className="input" />
    </div>
  );

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin/products" className="text-gray-400 hover:text-gray-600"><ChevronRight size={20} /></Link>
        <h2 className="text-xl font-black text-gray-900">{isEdit ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="font-black text-gray-900 mb-5 border-b pb-3">المعلومات الأساسية</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="اسم المنتج" name="name" required placeholder="iPhone 15 Pro Max" col={2} />
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">الماركة <span className="text-red-500">*</span></label>
              <select value={form.brand} onChange={e => set('brand', e.target.value)} className="input">
                {['Apple', 'Samsung', 'Xiaomi', 'Huawei', 'Others'].map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">الحالة</label>
              <select value={form.condition} onChange={e => set('condition', e.target.value)} className="input">
                <option value="new">جديد</option>
                <option value="used">مستعمل</option>
              </select>
            </div>
            <Field label="السعر (د.أ)" name="price" type="number" required placeholder="500" />
            <Field label="سعر الخصم (اختياري)" name="discountPrice" type="number" placeholder="450" />
            <Field label="المخزون" name="stock" type="number" required placeholder="10" />
            <Field label="التقييم (0-5)" name="rating" type="number" placeholder="4.5" />
            <div className="flex items-center gap-3">
              <input type="checkbox" id="featured" checked={form.featured} onChange={e => set('featured', e.target.checked)} className="w-4 h-4 accent-primary-600" />
              <label htmlFor="featured" className="text-sm font-semibold text-gray-700 cursor-pointer">منتج مميز في الصفحة الرئيسية</label>
            </div>
          </div>
        </div>

        {/* Specs */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="font-black text-gray-900 mb-5 border-b pb-3">المواصفات التقنية</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="المعالج" name="cpu" placeholder="Apple A17 Pro" required />
            <Field label="الرام" name="ram" placeholder="8GB" required />
            <Field label="التخزين" name="storage" placeholder="256GB" required />
            <Field label="الكاميرا" name="camera" placeholder="48MP + 12MP" required />
            <Field label="البطارية" name="battery" placeholder="4422 mAh" required />
            <Field label="الشاشة" name="screen" placeholder='6.7" OLED 120Hz' required />
            <Field label="نظام التشغيل" name="os" placeholder="iOS 17" required />
          </div>
        </div>

        {/* Description */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="font-black text-gray-900 mb-5 border-b pb-3">الوصف</h3>
          <textarea
            required rows={5} value={form.description}
            onChange={e => set('description', e.target.value)}
            className="input resize-none"
            placeholder="اكتب وصفاً تفصيلياً للمنتج..."
          />
        </div>

        {/* Images */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="font-black text-gray-900 mb-5 border-b pb-3">الصور</h3>

          {/* Upload file */}
          <label className="flex items-center gap-3 border-2 border-dashed border-gray-300 rounded-2xl p-5 cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition-all mb-4">
            <Upload size={20} className="text-gray-400" />
            <div>
              <p className="font-semibold text-gray-700 text-sm">رفع صور من جهازك</p>
              <p className="text-gray-400 text-xs">PNG, JPG, WEBP حتى 5MB</p>
            </div>
            <input type="file" multiple accept="image/*" onChange={handleUpload} className="hidden" />
            {uploading && <span className="w-5 h-5 border-2 border-primary-600 border-t-transparent rounded-full animate-spin mr-auto" />}
          </label>

          {/* URL input */}
          <div className="flex gap-2 mb-4">
            <input
              type="url" placeholder="أو أدخل رابط الصورة..."
              value={newImageUrl} onChange={e => setNewImageUrl(e.target.value)}
              className="input flex-1 text-sm"
            />
            <button type="button" onClick={addImageUrl} className="bg-primary-600 text-white px-4 py-2 rounded-xl hover:bg-primary-700 transition-colors flex items-center gap-1 text-sm font-semibold">
              <Plus size={16} /> إضافة
            </button>
          </div>

          {/* Preview */}
          {form.images.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {form.images.map((img, i) => (
                <div key={i} className="relative group">
                  <img src={img} alt="" className="w-20 h-20 object-cover rounded-xl border" onError={e => { e.target.style.opacity = '0.5'; }} />
                  <button
                    type="button" onClick={() => removeImage(i)}
                    className="absolute -top-2 -left-2 bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={12} />
                  </button>
                  {i === 0 && <span className="absolute bottom-0 right-0 bg-primary-600 text-white text-xs px-1 rounded-sm">رئيسية</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Save size={18} /> {isEdit ? 'حفظ التعديلات' : 'إضافة المنتج'}</>}
          </button>
          <Link to="/admin/products" className="btn-outline flex-1 justify-center">إلغاء</Link>
        </div>
      </form>
    </div>
  );
}
