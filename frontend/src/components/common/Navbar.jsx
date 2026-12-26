import React, { useState } from 'react';
import { Sparkles, Plus, ChevronLeft, Menu, X, LogIn, LogOut, ShieldCheck, User } from 'lucide-react';

export default function Navbar({
  activePage,
  onNavigate,
  onStartCreate,
  user,
  onOpenAuth,
  onLogout,
  cmsAnnouncement,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'صفحه اصلی' },
    { id: 'templates', label: 'گالری قالب‌ها' },
    { id: 'builder', label: 'ویرایشگر دعوت‌نامه' },
    { id: 'dashboard', label: 'داشبورد کاربری' },
    ...(user?.role === 'ADMIN' ? [{ id: 'admin', label: 'پنل مدیریت (Admin)' }] : []),
  ];

  const handleNav = (id) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="nava-topbar sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-stone-200/80">
      {/* Top Status Strip */}
      <div className="bg-stone-900 text-stone-200 text-[11px] py-1.5 px-4 text-center flex items-center justify-center gap-2">
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
        <span className="truncate">
          {cmsAnnouncement || 'پلتفرم دعوت‌نامه آنلاین نوا — متصل به بک‌اند و دیتابیس'}
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Brand + Desktop Nav */}
        <div className="flex items-center gap-5 lg:gap-7">
          <button
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 text-right group shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-stone-900 text-[#FAF9F6] flex items-center justify-center shadow-xs group-hover:bg-amber-800 transition-colors">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="font-black text-lg tracking-tight text-stone-900 block leading-none">
                نَـوا
              </span>
              <span className="text-[10px] text-stone-500 font-medium">
                استودیو دعوت‌نامه آنلاین
              </span>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-stone-900 text-white shadow-xs'
                      : item.id === 'admin'
                      ? 'text-amber-900 bg-amber-100/70 hover:bg-amber-100'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          {user ? (
            <div className="flex items-center gap-2 bg-white border border-stone-200 rounded-xl px-3 py-1.5">
              {user.role === 'ADMIN' ? (
                <ShieldCheck className="w-4 h-4 text-amber-800" />
              ) : (
                <User className="w-4 h-4 text-stone-600" />
              )}
              <span className="text-xs font-bold text-stone-800 max-w-[120px] truncate">
                {user.name}
              </span>
              <button
                onClick={onLogout}
                title="خروج از حساب"
                className="p-1 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => onOpenAuth('login')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs font-bold text-stone-800 hover:bg-stone-100 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>ورود / ثبت‌نام</span>
            </button>
          )}

          <button
            onClick={onStartCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition-all shadow-xs active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>ساخت دعوت‌نامه</span>
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          {!user && (
            <button
              onClick={() => onOpenAuth('login')}
              className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-bold text-stone-800"
            >
              ورود
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 rounded-xl text-stone-700 hover:bg-stone-200/60"
            aria-label="منو"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Responsive Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FAF9F6] border-b border-stone-200 px-4 pt-3 pb-5 space-y-2 shadow-lg">
          {user && (
            <div className="flex items-center justify-between bg-white border border-stone-200 rounded-2xl px-4 py-3 mb-2">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-amber-800" />
                <div>
                  <div className="text-xs font-bold text-stone-900">{user.name}</div>
                  <div className="text-[11px] text-stone-500">{user.email}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="text-xs font-bold text-rose-600 px-2.5 py-1 rounded-lg bg-rose-50"
              >
                خروج
              </button>
            </div>
          )}

          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full text-right px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-between ${
                activePage === item.id
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-700 hover:bg-stone-200/50'
              }`}
            >
              <span>{item.label}</span>
              <ChevronLeft className="w-4 h-4 opacity-60" />
            </button>
          ))}

          <div className="pt-2 grid grid-cols-1 gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onStartCreate();
              }}
              className="w-full py-3 rounded-xl bg-amber-800 text-white text-sm font-bold flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              شروع ساخت دعوت‌نامه
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
