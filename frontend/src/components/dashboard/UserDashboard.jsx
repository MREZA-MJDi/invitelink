import React, { useState } from 'react';
import {
  Plus, FileText, BarChart3, Users, CheckCircle2, Edit3, Eye,
  Copy, Check, Trash2, KeyRound, Search
} from 'lucide-react';

export default function UserDashboard({
  user,
  invitations,
  rsvps,
  licenses = [],
  onStartCreate,
  onEditInvitation,
  onViewPublic,
  onDeleteInvitation,
  onFilterQuery,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const publishedList = invitations.filter((i) => i.status === 'published');
  const draftList = invitations.filter((i) => i.status === 'draft');
  const totalViews = invitations.reduce((acc, item) => acc + (item.views || 0), 0);
  const attendingGuests = rsvps
    .filter((r) => r.status === 'attending')
    .reduce((acc, r) => acc + (r.guestsCount || 1), 0);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (onFilterQuery && (tabId === 'all' || tabId === 'published' || tabId === 'draft')) {
      onFilterQuery({ status: tabId, search });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onFilterQuery) {
      onFilterQuery({ status: activeTab === 'rsvps' || activeTab === 'licenses' ? 'all' : activeTab, search });
    }
  };

  const handleCopy = (inv) => {
    const url = `${window.location.origin}/?invite=${inv.slug}`;
    if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
    setCopiedId(inv.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="nava-dashboard max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900">
            داشبورد کاربری {user ? `— ${user.name}` : ''}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            مدیریت دعوت‌نامه‌ها، مشاهده پاسخ‌های ثبت‌شده مهمان‌ها در دیتابیس و وضعیت لایسنس شما.
          </p>
        </div>

        <button
          onClick={onStartCreate}
          className="px-5 py-3 rounded-xl bg-stone-900 text-white text-xs sm:text-sm font-bold hover:bg-stone-800 flex items-center justify-center gap-2 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>ساخت دعوت‌نامه جدید</span>
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'کل دعوت‌نامه‌ها', value: invitations.length, sub: `${publishedList.length} منتشرشده • ${draftList.length} پیش‌نویس`, icon: FileText },
          { label: 'بازدید کل لینک‌ها', value: totalViews.toLocaleString('fa-IR'), sub: 'ثبت‌شده در سرور', icon: BarChart3 },
          { label: 'مهمان‌های تأییدشده', value: `${attendingGuests.toLocaleString('fa-IR')} نفر`, sub: `از مجموع ${rsvps.length} پاسخ`, icon: Users },
          { label: 'لایسنس‌های فعال شما', value: licenses.filter((l) => l.status === 'ACTIVE').length || 1, sub: licenses[0]?.planName || 'پلن استاندارد', icon: KeyRound },
        ].map((kpi) => {
          const IconComp = kpi.icon;
          return (
            <div key={kpi.label} className="bg-white border border-stone-200/90 rounded-3xl p-5 space-y-2">
              <div className="flex items-center justify-between text-stone-500">
                <span className="text-xs font-bold">{kpi.label}</span>
                <IconComp className="w-4 h-4 text-amber-800" />
              </div>
              <div className="text-2xl font-black text-stone-900">{kpi.value}</div>
              <div className="text-[11px] text-stone-400">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Filter Tabs & Query Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'all', label: `همه دعوت‌نامه‌ها (${invitations.length})` },
            { id: 'published', label: `منتشرشده‌ها (${publishedList.length})` },
            { id: 'draft', label: `پیش‌نویس‌ها (${draftList.length})` },
            { id: 'rsvps', label: `پاسخ مهمان‌ها (${rsvps.length})` },
            { id: 'licenses', label: 'لایسنس‌های من' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {(activeTab === 'all' || activeTab === 'published' || activeTab === 'draft') && (
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو در عنوان یا اسلاگ..."
              className="w-full pr-9 pl-3 py-2 rounded-xl bg-white border border-stone-200 text-xs focus:outline-none focus:border-stone-900"
            />
          </form>
        )}
      </div>

      {/* Invitations Grid */}
      {(activeTab === 'all' || activeTab === 'published' || activeTab === 'draft') && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {invitations.map((inv) => (
            <div key={inv.id} className="bg-white border border-stone-200 rounded-3xl overflow-hidden flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <div className="relative h-44 bg-stone-100">
                  <img src={inv.coverUrl} alt={inv.title} className="w-full h-full object-cover" />
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${inv.status === 'published' ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'}`}>
                      {inv.status === 'published' ? 'منتشرشده' : 'پیش‌نویس'}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white/95 text-stone-800 text-[11px] font-bold">
                      {inv.occasionLabel}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <h3 className="font-extrabold text-base text-stone-900 line-clamp-1">{inv.title}</h3>
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span>{inv.dateText}</span>
                    <span>{(inv.views || 0).toLocaleString('fa-IR')} بازدید</span>
                  </div>
                  <div className="text-[11px] font-mono text-stone-400 bg-stone-50 px-2.5 py-1.5 rounded-lg truncate" dir="ltr">
                    /?invite={inv.slug}
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center gap-2">
                <button
                  onClick={() => onEditInvitation(inv)}
                  className="flex-1 py-2 px-3 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 flex items-center justify-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  ویرایش
                </button>
                <button
                  onClick={() => onViewPublic(inv)}
                  className="py-2 px-3 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold hover:bg-stone-100 flex items-center justify-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  نمای مهمان
                </button>
                <button
                  onClick={() => handleCopy(inv)}
                  className="p-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100"
                  title="کپی لینک"
                >
                  {copiedId === inv.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => onDeleteInvitation(inv.id)}
                  className="p-2 rounded-xl border border-stone-200 text-rose-600 hover:bg-rose-50"
                  title="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RSVPs List */}
      {activeTab === 'rsvps' && (
        <div className="bg-white border border-stone-200 rounded-3xl overflow-hidden divide-y divide-stone-100">
          {rsvps.length === 0 ? (
            <div className="p-10 text-center text-sm text-stone-500">هنوز پاسخی ثبت نشده است.</div>
          ) : (
            rsvps.map((r) => (
              <div key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/70">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-stone-900">{r.guestName}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${r.status === 'attending' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                      {r.status === 'attending' ? `حضور دارد (${r.guestsCount} نفر)` : 'عدم حضور'}
                    </span>
                    <span className="text-xs text-stone-400">• {r.invitationTitle}</span>
                  </div>
                  {r.message && (
                    <p className="text-xs text-stone-600 bg-stone-100/80 px-3 py-2 rounded-xl inline-block">
                      «{r.message}»
                    </p>
                  )}
                </div>
                <span className="text-[11px] text-stone-400 shrink-0">{r.submittedAt}</span>
              </div>
            ))
          )}
        </div>
      )}

      {/* User Licenses */}
      {activeTab === 'licenses' && (
        <div className="bg-white border border-stone-200 rounded-3xl divide-y divide-stone-100">
          {licenses.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-500">
              شما در حال استفاده از پلن رایگان پایه هستید. لایسنس‌های سازمانی صادرشده توسط ادمین در این بخش نمایش داده می‌شوند.
            </div>
          ) : (
            licenses.map((lic) => (
              <div key={lic.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-mono font-bold text-sm text-stone-900" dir="ltr">{lic.key}</div>
                  <div className="text-xs text-stone-500 mt-0.5">{lic.planName} • سقف {lic.maxEvents} رویداد</div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${lic.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                  {lic.status === 'ACTIVE' ? 'فعال' : 'غیرفعال'}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
