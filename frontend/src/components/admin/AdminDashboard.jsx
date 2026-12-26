import React, { useState, useEffect } from 'react';
import {
  KeyRound, FileText, LayoutTemplate, Wallet, Plus, RefreshCw,
  ShieldCheck, Users, Search
} from 'lucide-react';
import { api } from '../../api/client';

export default function AdminDashboard({ onToast, onCmsUpdated }) {
  const [tab, setTab] = useState('licenses');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Query filters
  const [licenseStatusFilter, setLicenseStatusFilter] = useState('all');
  const [licenseSearch, setLicenseSearch] = useState('');
  const [txStatusFilter, setTxStatusFilter] = useState('all');

  // Forms
  const [planName, setPlanName] = useState('ویژه مراسم و عروسی');
  const [maxEvents, setMaxEvents] = useState(15);
  const [userEmail, setUserEmail] = useState('user@nava.invite');

  const [txAmount, setTxAmount] = useState(390000);
  const [txChannel, setTxChannel] = useState('زرین‌پال');
  const [txDesc, setTxDesc] = useState('فعال‌سازی لایسنس ویژه');

  const [cmsHero, setCmsHero] = useState({
    badge: 'نسل جدید دعوت‌نامه‌های دیجیتال تعاملی',
    headline: 'هر دعوت، یک تجربه خاص',
    subheadline: 'دعوت‌نامه آنلاین خودت رو بساز و با یک لینک، لحظه‌هات رو به اشتراک بذار.',
    announcement: 'پلتفرم یکپارچه نوا — متصل به دیتابیس، پنل کاربری و داشبورد مدیریت مرکزی',
  });

  const load = async (overrideQuery = {}) => {
    setLoading(true);
    try {
      const res = await api.adminOverview({
        licenseStatus: overrideQuery.licenseStatus ?? licenseStatusFilter,
        search: overrideQuery.search ?? licenseSearch,
        txStatus: overrideQuery.txStatus ?? txStatusFilter,
      });
      setData(res);
      if (res.cms?.hero_cms) setCmsHero(res.cms.hero_cms);
    } catch (e) {
      onToast(e.message || 'خطا در بارگذاری پنل مدیریت');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createLicense = async (e) => {
    e.preventDefault();
    try {
      await api.adminCreateLicense({ planName, maxEvents, daysValid: 365, userEmail });
      onToast('کلید لایسنس جدید صادر و در دیتابیس ذخیره شد');
      load();
    } catch (err) {
      onToast(err.message);
    }
  };

  const toggleLicense = async (lic) => {
    const next = lic.status === 'ACTIVE' ? 'REVOKED' : 'ACTIVE';
    await api.adminUpdateLicense(lic.id, next);
    onToast('وضعیت لایسنس تغییر کرد');
    load();
  };

  const saveCms = async (e) => {
    e.preventDefault();
    await api.adminUpdateCms('hero_cms', cmsHero);
    onToast('محتوای صفحه اصلی در دیتابیس به‌روزرسانی شد');
    if (onCmsUpdated) onCmsUpdated(cmsHero);
  };

  const addTx = async (e) => {
    e.preventDefault();
    await api.adminCreateTransaction({
      amountToman: txAmount,
      channel: txChannel,
      description: txDesc,
      status: 'PAID',
    });
    onToast('تراکنش مالی جدید ثبت شد');
    load();
  };

  const stats = data?.stats || {
    usersCount: 0,
    invitationsCount: 0,
    rsvpsCount: 0,
    activeLicenses: 0,
    totalRevenueToman: 0,
  };

  return (
    <div className="nava-admin max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-stone-900 text-amber-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            پنل مدیریت مرکزی (Admin Console)
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 mt-2">
            کنترل لایسنس، محتوا، قالب‌ها، کاربران و امور مالی
          </h1>
        </div>
        <button
          onClick={() => load()}
          className="px-4 py-2.5 rounded-xl bg-white border border-stone-300 text-xs font-bold flex items-center gap-2 hover:bg-stone-100"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          بروزرسانی داده‌ها
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-stone-200 rounded-3xl p-5">
          <div className="text-xs text-stone-500">لایسنس‌های فعال</div>
          <div className="text-2xl font-black mt-1">{stats.activeLicenses}</div>
        </div>
        <div className="bg-white border border-stone-200 rounded-3xl p-5">
          <div className="text-xs text-stone-500">کاربران ثبت‌نامی</div>
          <div className="text-2xl font-black mt-1">{stats.usersCount}</div>
        </div>
        <div className="bg-white border border-stone-200 rounded-3xl p-5">
          <div className="text-xs text-stone-500">کل دعوت‌نامه‌ها</div>
          <div className="text-2xl font-black mt-1">{stats.invitationsCount}</div>
        </div>
        <div className="bg-white border border-stone-200 rounded-3xl p-5">
          <div className="text-xs text-stone-500">پاسخ مهمان‌ها</div>
          <div className="text-2xl font-black mt-1">{stats.rsvpsCount}</div>
        </div>
        <div className="col-span-2 lg:col-span-1 bg-white border border-stone-200 rounded-3xl p-5">
          <div className="text-xs text-stone-500">درآمد کل تاییدشده</div>
          <div className="text-xl font-black mt-1 text-amber-800">
            {Number(stats.totalRevenueToman).toLocaleString('fa-IR')} تومان
          </div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'licenses', label: 'کنترل لایسنس‌ها', icon: KeyRound },
          { id: 'cms', label: 'مدیریت محتوا (CMS)', icon: FileText },
          { id: 'templates', label: 'مدیریت قالب‌ها', icon: LayoutTemplate },
          { id: 'finance', label: 'منابع و امور مالی', icon: Wallet },
          { id: 'users', label: 'کاربران سیستم', icon: Users },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap ${
                tab === t.id ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. LICENSES */}
      {tab === 'licenses' && (
        <div className="space-y-6">
          <form onSubmit={createLicense} className="bg-white border border-stone-200 rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder="عنوان پلن" className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm" />
            <input type="number" value={maxEvents} onChange={(e) => setMaxEvents(e.target.value)} placeholder="سقف رویداد" className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm" />
            <input value={userEmail} onChange={(e) => setUserEmail(e.target.value)} placeholder="ایمیل کاربر (اختیاری)" dir="ltr" className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm text-left" />
            <button type="submit" className="py-2.5 px-4 rounded-xl bg-stone-900 text-white text-xs font-bold flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" /> صدور لایسنس جدید
            </button>
          </form>

          {/* Query filter bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {['all', 'ACTIVE', 'REVOKED'].map((st) => (
                <button
                  key={st}
                  onClick={() => { setLicenseStatusFilter(st); load({ licenseStatus: st }); }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                    licenseStatusFilter === st ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600'
                  }`}
                >
                  {st === 'all' ? 'همه' : st === 'ACTIVE' ? 'فعال' : 'ابطال‌شده'}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                value={licenseSearch}
                onChange={(e) => { setLicenseSearch(e.target.value); load({ search: e.target.value }); }}
                placeholder="جستجوی کلید لایسنس..."
                className="w-full pr-9 pl-3 py-2 rounded-xl bg-white border border-stone-200 text-xs"
              />
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-3xl overflow-hidden divide-y divide-stone-100">
            {(data?.licenses || []).map((lic) => (
              <div key={lic.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-mono font-bold text-sm text-stone-900" dir="ltr">{lic.key}</div>
                  <div className="text-xs text-stone-500 mt-0.5">
                    {lic.planName} • سقف {lic.maxEvents} رویداد {lic.user?.email ? `• واگذارشده به ${lic.user.email}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${lic.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                    {lic.status === 'ACTIVE' ? 'فعال' : 'ابطال‌شده'}
                  </span>
                  <button onClick={() => toggleLicense(lic)} className="px-3 py-1.5 rounded-xl border border-stone-300 text-xs font-bold hover:bg-stone-100">
                    {lic.status === 'ACTIVE' ? 'ابطال لایسنس' : 'فعال‌سازی مجدد'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. CMS */}
      {tab === 'cms' && (
        <form onSubmit={saveCms} className="bg-white border border-stone-200 rounded-3xl p-6 space-y-4 max-w-2xl">
          <h3 className="font-extrabold text-base text-stone-900">ویرایش محتوای زنده صفحه اصلی (CMS)</h3>
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1">نوار اطلاعیه بالای سایت</label>
            <input value={cmsHero.announcement || ''} onChange={(e) => setCmsHero({ ...cmsHero, announcement: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1">بج بالای تیتر</label>
            <input value={cmsHero.badge || ''} onChange={(e) => setCmsHero({ ...cmsHero, badge: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1">تیتر اصلی (Hero Headline)</label>
            <input value={cmsHero.headline || ''} onChange={(e) => setCmsHero({ ...cmsHero, headline: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1">توضیحات زیر تیتر</label>
            <textarea rows={3} value={cmsHero.subheadline || ''} onChange={(e) => setCmsHero({ ...cmsHero, subheadline: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm" />
          </div>
          <button type="submit" className="px-6 py-3 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800">
            ذخیره و انتشار در سایت
          </button>
        </form>
      )}

      {/* 3. TEMPLATES */}
      {tab === 'templates' && (
        <div className="bg-white border border-stone-200 rounded-3xl divide-y divide-stone-100">
          {(data?.templates || []).map((tpl) => (
            <div key={tpl.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-stone-900">{tpl.name}</div>
                <div className="text-xs text-stone-500 mt-0.5">
                  مناسبت: {tpl.occasionLabel} • سبک: {tpl.style} • تعرفه: {Number(tpl.priceToman).toLocaleString('fa-IR')} تومان
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={async () => {
                    await api.adminUpdateTemplate(tpl.id, { isFeatured: !tpl.isFeatured });
                    onToast('وضعیت ویژه قالب تغییر کرد');
                    load();
                  }}
                  className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold ${
                    tpl.isFeatured ? 'bg-amber-100 border-amber-300 text-amber-900' : 'border-stone-300 text-stone-700'
                  }`}
                >
                  {tpl.isFeatured ? '★ قالب ویژه' : 'عادی'}
                </button>
                <button
                  onClick={async () => {
                    await api.adminUpdateTemplate(tpl.id, { isActive: !tpl.isActive });
                    onToast('وضعیت انتشار قالب تغییر کرد');
                    load();
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                    tpl.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {tpl.isActive ? 'فعال در گالری' : 'غیرفعال'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. FINANCE */}
      {tab === 'finance' && (
        <div className="space-y-6">
          <form onSubmit={addTx} className="bg-white border border-stone-200 rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input type="number" value={txAmount} onChange={(e) => setTxAmount(e.target.value)} placeholder="مبلغ (تومان)" className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm" />
            <input value={txChannel} onChange={(e) => setTxChannel(e.target.value)} placeholder="منبع / درگاه پرداخت" className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm" />
            <input value={txDesc} onChange={(e) => setTxDesc(e.target.value)} placeholder="شرح تراکنش" className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm" />
            <button type="submit" className="py-2.5 px-4 rounded-xl bg-stone-900 text-white text-xs font-bold">ثبت تراکنش مالی</button>
          </form>

          <div className="bg-white border border-stone-200 rounded-3xl overflow-hidden divide-y divide-stone-100">
            {(data?.transactions || []).map((tx) => (
              <div key={tx.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-stone-900">{tx.description}</div>
                  <div className="text-xs text-stone-500 font-mono mt-0.5" dir="ltr">
                    {tx.reference} • {tx.channel}
                  </div>
                </div>
                <div className="text-sm font-black text-emerald-700">
                  +{Number(tx.amountToman).toLocaleString('fa-IR')} تومان
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. USERS */}
      {tab === 'users' && (
        <div className="bg-white border border-stone-200 rounded-3xl overflow-hidden divide-y divide-stone-100">
          {(data?.users || []).map((u) => (
            <div key={u.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-stone-900">{u.name}</div>
                <div className="text-xs text-stone-500">{u.email} {u.phone ? `• ${u.phone}` : ''}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-stone-500">{u._count?.invitations || 0} دعوت‌نامه</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${u.role === 'ADMIN' ? 'bg-amber-100 text-amber-900' : 'bg-stone-100 text-stone-700'}`}>
                  {u.role}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
