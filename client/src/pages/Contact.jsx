import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, MessageSquare } from 'lucide-react';
import { toast } from 'react-toastify';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    await new Promise(r => setTimeout(r, 1200));
    toast.success('تم إرسال رسالتك بنجاح! سنتواصل معك قريباً');
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    setSending(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-black text-gray-900 mb-3">تواصل معنا</h1>
        <p className="text-gray-500 text-lg">نحن هنا لمساعدتك في أي وقت. لا تتردد في التواصل معنا</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info */}
        <div className="space-y-5">
          {[
            { icon: Phone, title: 'اتصل بنا', info: '+962 79 123 4567', sub: 'متاح 9 صباحاً - 9 مساءً' },
            { icon: Mail, title: 'البريد الإلكتروني', info: 'info@phonehub.com', sub: 'نرد خلال 24 ساعة' },
            { icon: MapPin, title: 'العنوان', info: 'عمّان، الأردن', sub: 'شارع الملكة رانيا - برج الأعمال' },
            { icon: Clock, title: 'ساعات العمل', info: 'السبت - الخميس', sub: '9:00 ص - 9:00 م' },
          ].map(item => (
            <div key={item.title} className="flex items-start gap-4 bg-white rounded-2xl p-5 shadow-sm">
              <div className="bg-primary-100 text-primary-600 p-3 rounded-xl flex-shrink-0">
                <item.icon size={22} />
              </div>
              <div>
                <p className="font-bold text-gray-900">{item.title}</p>
                <p className="text-gray-700 text-sm font-medium mt-0.5">{item.info}</p>
                <p className="text-gray-400 text-xs mt-0.5">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-8">
          <h2 className="font-black text-gray-900 text-xl mb-6 flex items-center gap-2">
            <MessageSquare size={20} className="text-primary-600" /> أرسل لنا رسالة
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">الاسم الكامل</label>
                <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input" placeholder="محمد أحمد" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">البريد الإلكتروني</label>
                <input required type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className="input" placeholder="example@email.com" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">رقم الهاتف</label>
                <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="input" placeholder="07XXXXXXXX" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">الموضوع</label>
                <select value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} className="input" required>
                  <option value="">اختر الموضوع</option>
                  <option>استفسار عن منتج</option>
                  <option>متابعة طلب</option>
                  <option>شكوى</option>
                  <option>اقتراح</option>
                  <option>أخرى</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">الرسالة</label>
              <textarea required rows={5} value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} className="input resize-none" placeholder="اكتب رسالتك هنا..." />
            </div>
            <button type="submit" disabled={sending} className="btn-primary w-full">
              {sending ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Send size={18} /> إرسال الرسالة</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
