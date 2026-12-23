import React, { useState } from 'react';
import { X, Sparkles, Mail, Lock, User, Phone, LogIn, UserPlus, ShieldCheck } from 'lucide-react';
import { api, setToken } from '../../api/client';

export default function AuthModal({ isOpen, initialMode = 'login', onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode); // login | register
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register({ name, phone, email, password });

      setToken(res.token);
      localStorage.setItem('nava_user', JSON.stringify(res.user));
      onSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message || 'خطا در احراز هویت');
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (role) => {
    setMode('login');
    setError('');
    if (role === 'admin') {
      setEmail('admin@nava.invite');
      setPassword('Admin@12345');
    } else {
      setEmail('user@nava.invite');
      setPassword('User@12345');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF9F6] border border-stone-200 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-stone-900 text-white flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-stone-900">
                {mode === 'login' ? 'ورود به حساب کاربری نوا' : 'ساخت حساب کاربری جدید'}
              </h2>
              <p className="text-xs text-stone-500">
                {mode === 'login'
                  ? 'برای مدیریت دعوت‌نامه‌ها و پاسخ مهمان‌ها وارد شوید'
                  : 'در چند ثانیه ثبت‌نام کنید و دعوت‌نامه بسازید'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-stone-200/70 text-stone-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 bg-stone-200/70 p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
              mode === 'login' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600'
            }`}
          >
            ورود به حساب
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
              mode === 'register' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600'
            }`}
          >
            ثبت‌نام جدید
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">نام و نام خانوادگی</label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثلاً: سارا رادمنش"
                    className="w-full pr-10 pl-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">شماره موبایل (اختیاری)</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09120000000"
                    dir="ltr"
                    className="w-full pr-10 pl-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-left focus:outline-none focus:border-stone-900"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">ایمیل</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                dir="ltr"
                className="w-full pr-10 pl-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-left focus:outline-none focus:border-stone-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">رمز عبور</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="حداقل ۶ کاراکتر"
                dir="ltr"
                className="w-full pr-10 pl-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-left focus:outline-none focus:border-stone-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-stone-900 text-white text-sm font-bold hover:bg-stone-800 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {mode === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            <span>{loading ? 'در حال پردازش...' : mode === 'login' ? 'ورود به پنل' : 'تکمیل ثبت‌نام'}</span>
          </button>
        </form>

        {/* Quick Demo Credential Fillers */}
        <div className="pt-3 border-t border-stone-200 space-y-2">
          <div className="text-[11px] font-bold text-stone-500 text-center">
            پر کردن سریع اطلاعات ورود آزمایشی:
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => quickFill('user')}
              className="py-2 px-3 rounded-xl bg-white border border-stone-200 hover:border-stone-900 text-xs font-bold text-stone-700 flex items-center justify-center gap-1.5"
            >
              <User className="w-3.5 h-3.5 text-stone-600" />
              <span>حساب کاربر</span>
            </button>
            <button
              type="button"
              onClick={() => quickFill('admin')}
              className="py-2 px-3 rounded-xl bg-amber-50 border border-amber-200 hover:border-amber-700 text-xs font-bold text-amber-900 flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-800" />
              <span>حساب ادمین</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
