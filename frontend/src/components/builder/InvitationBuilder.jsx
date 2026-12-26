import React, { useState } from 'react';
import {
  ArrowRight, Smartphone, Monitor, Maximize2, Share2, Sliders, Eye,
  Type, Palette, Layers, Edit3, Check, ChevronUp, ChevronDown,
  CheckCircle2, Copy, ExternalLink, X, Save
} from 'lucide-react';
import InvitationRenderer from '../publicView/InvitationRenderer';
import { FONT_OPTIONS, COLOR_PALETTES, SAMPLE_PHOTOS } from '../../data/presets';

export default function InvitationBuilder({
  invitation,
  onChangeInvitation,
  onSaveToServer,
  onPublishToServer,
  onOpenPublicView,
  onBack,
  isSaving,
}) {
  const [activeTab, setActiveTab] = useState('content');
  const [deviceMode, setDeviceMode] = useState('mobile');
  const [mobileViewSwitch, setMobileViewSwitch] = useState('edit');
  const [fullPreviewModal, setFullPreviewModal] = useState(false);
  const [publishModalData, setPublishModalData] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [customPhotoUrl, setCustomPhotoUrl] = useState('');

  if (!invitation) return null;

  const updateField = (field, value) => {
    onChangeInvitation({ ...invitation, [field]: value });
  };

  const updateStyle = (styleKey, value) => {
    onChangeInvitation({
      ...invitation,
      style: { ...invitation.style, [styleKey]: value },
    });
  };

  const applyPalette = (palette) => {
    onChangeInvitation({
      ...invitation,
      style: {
        ...invitation.style,
        bgColor: palette.bg,
        primaryColor: palette.primary,
        accentColor: palette.accent,
        textColor: palette.text,
      },
    });
  };

  const toggleSection = (index) => {
    const updated = [...invitation.sections];
    updated[index] = { ...updated[index], enabled: !updated[index].enabled };
    updateField('sections', updated);
  };

  const moveSection = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= invitation.sections.length) return;
    const updated = [...invitation.sections];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    updateField('sections', updated);
  };

  const toggleGalleryPhoto = (url) => {
    const current = invitation.galleryUrls || [];
    if (current.includes(url)) {
      updateField('galleryUrls', current.filter((u) => u !== url));
    } else {
      updateField('galleryUrls', [...current, url]);
    }
  };

  const handlePublish = async () => {
    const saved = await onPublishToServer(invitation);
    if (saved) setPublishModalData(saved);
  };

  const shareSlug = publishModalData?.slug || invitation.slug || 'my-event';
  const shareUrl = `${window.location.origin}/?invite=${shareSlug}`;

  const handleCopyLink = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(shareUrl).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="nava-studio-shell min-h-[calc(100vh-100px)] flex flex-col bg-[#F4F3EF]">
      {/* Builder Toolbar */}
      <div className="bg-white border-b border-stone-200 px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-16 z-30">
        <div className="flex items-center gap-2.5">
          <button onClick={onBack} className="p-2 rounded-xl hover:bg-stone-100 text-stone-600" title="بازگشت">
            <ArrowRight className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={invitation.title}
            onChange={(e) => updateField('title', e.target.value)}
            className="font-bold text-sm sm:text-base text-stone-900 bg-transparent border-b border-transparent hover:border-stone-300 focus:border-stone-900 focus:outline-none max-w-[170px] sm:max-w-xs"
          />
        </div>

        <div className="hidden lg:flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200">
          <button
            onClick={() => setDeviceMode('mobile')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
              deviceMode === 'mobile' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-500'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            نمای موبایل
          </button>
          <button
            onClick={() => setDeviceMode('desktop')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
              deviceMode === 'desktop' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-500'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            نمای دسکتاپ
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onSaveToServer(invitation)}
            disabled={isSaving}
            className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-800 text-xs font-bold hover:bg-stone-100 flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'در حال ذخیره...' : 'ذخیره'}</span>
          </button>

          <button
            onClick={() => setFullPreviewModal(true)}
            className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-800 text-xs font-bold hover:bg-stone-100 flex items-center gap-1.5"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">پیش‌نمایش</span>
          </button>

          <button
            onClick={handlePublish}
            disabled={isSaving}
            className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 flex items-center gap-1.5 shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>انتشار و لینک</span>
          </button>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden bg-white border-b border-stone-200 p-2 grid grid-cols-2 gap-2">
        <button
          onClick={() => setMobileViewSwitch('edit')}
          className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
            mobileViewSwitch === 'edit' ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          ابزارهای طراحی
        </button>
        <button
          onClick={() => setMobileViewSwitch('preview')}
          className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
            mobileViewSwitch === 'preview' ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          پیش‌نمایش زنده
        </button>
      </div>

      {/* Split Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        <aside
          className={`lg:col-span-4 bg-white border-l border-stone-200 flex flex-col ${
            mobileViewSwitch === 'preview' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="grid grid-cols-3 border-b border-stone-200 bg-stone-50/70 p-1.5 gap-1">
            {[
              { id: 'content', label: 'متن و فونت', icon: Type },
              { id: 'appearance', label: 'ظاهر و تصویر', icon: Palette },
              { id: 'sections', label: 'مدیریت بخش‌ها', icon: Layers },
            ].map((tab) => {
              const IconComp = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all ${
                    activeTab === tab.id
                      ? 'bg-white text-stone-900 shadow-2xs border border-stone-200/80'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-5 space-y-6 overflow-y-auto lg:max-h-[calc(100vh-210px)]">
            {activeTab === 'content' && invitation.style?.templateSlug === 'nava-secret-heart-pin' && (
              <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 space-y-2">
                <label className="block text-xs font-bold text-slate-700">کد نمایشی قلب (۴ رقم)</label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={invitation.style?.unlockPin || ''}
                  onChange={(e) => updateStyle('unlockPin', e.target.value.replace(/\\D/g, '').slice(0, 4))}
                  placeholder="مثلاً ۲۴۸۶"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900"
                />
                <p className="text-[11px] leading-5 text-slate-600">این کد صرفاً قفل تعاملی نمایشی است و به‌عنوان حفاظت امنیتی اطلاعات محسوب نمی‌شود.</p>
              </div>
            )}

            {activeTab === 'content' && (
              <div className="space-y-4">
                <h3 className="text-xs font-black text-stone-900 flex items-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5 text-amber-800" />
                  محتوای دعوت‌نامه
                </h3>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">عنوان اصلی مراسم</label>
                  <input type="text" value={invitation.title} onChange={(e) => updateField('title', e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">زیرعنوان</label>
                  <input type="text" value={invitation.subtitle} onChange={(e) => updateField('subtitle', e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">اسامی میزبان‌ها</label>
                  <input type="text" value={invitation.hosts} onChange={(e) => updateField('hosts', e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">متن دعوت</label>
                  <textarea rows={4} value={invitation.bodyText} onChange={(e) => updateField('bodyText', e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm leading-relaxed" />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-stone-600 mb-1">تاریخ مراسم</label>
                    <input type="text" value={invitation.dateText} onChange={(e) => updateField('dateText', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-600 mb-1">ساعت شروع</label>
                    <input type="text" value={invitation.timeText} onChange={(e) => updateField('timeText', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">نام محل برگزاری</label>
                  <input type="text" value={invitation.venueName} onChange={(e) => updateField('venueName', e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">نشانی دقیق</label>
                  <textarea rows={2} value={invitation.venueAddress} onChange={(e) => updateField('venueAddress', e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">اطلاعات تکمیلی</label>
                  <input type="text" value={invitation.extraInfo} onChange={(e) => updateField('extraInfo', e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs" />
                </div>

                <div className="pt-4 border-t border-stone-200 space-y-3">
                  <h3 className="text-xs font-black text-stone-900">تنظیمات تایپوگرافی (ایران‌یکان)</h3>
                  <select
                    value={invitation.style.fontFamily}
                    onChange={(e) => updateStyle('fontFamily', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-xs font-bold bg-stone-50"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>{f.label}</option>
                    ))}
                  </select>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-stone-600 mb-1">اندازه متن ({invitation.style.fontSize}px)</label>
                      <input type="range" min="13" max="22" value={invitation.style.fontSize} onChange={(e) => updateStyle('fontSize', Number(e.target.value))} className="w-full accent-stone-900" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-600 mb-1">فاصله خطوط ({invitation.style.lineHeight})</label>
                      <input type="range" min="1.4" max="2.3" step="0.05" value={invitation.style.lineHeight} onChange={(e) => updateStyle('lineHeight', Number(e.target.value))} className="w-full accent-stone-900" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <h3 className="text-xs font-black text-stone-900">پالت‌های رنگی آماده</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {COLOR_PALETTES.map((pal) => (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => applyPalette(pal)}
                        className="p-2.5 rounded-xl border border-stone-200 hover:border-stone-900 text-right flex items-center justify-between bg-stone-50/60"
                      >
                        <span className="text-xs font-bold text-stone-800">{pal.name}</span>
                        <div className="flex items-center -space-x-1 space-x-reverse">
                          <span style={{ backgroundColor: pal.bg }} className="w-4 h-4 rounded-full border border-stone-300" />
                          <span style={{ backgroundColor: pal.primary }} className="w-4 h-4 rounded-full border border-white" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-stone-200">
                  {[
                    { key: 'bgColor', label: 'پس‌زمینه' },
                    { key: 'primaryColor', label: 'رنگ اصلی' },
                    { key: 'accentColor', label: 'رنگ مکمل' },
                  ].map((item) => (
                    <label key={item.key} className="p-2.5 rounded-xl border border-stone-200 flex flex-col items-center gap-1.5 cursor-pointer">
                      <input type="color" value={invitation.style[item.key]} onChange={(e) => updateStyle(item.key, e.target.value)} className="w-8 h-8 rounded-lg cursor-pointer" />
                      <span className="text-[11px] font-bold text-stone-700">{item.label}</span>
                    </label>
                  ))}
                </div>

                <div className="space-y-3 pt-3 border-t border-stone-200">
                  <label className="block text-xs font-bold text-stone-600">قاب تصویر کاور</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { id: 'arch', label: 'قوسی' },
                      { id: 'circle', label: 'دایره' },
                      { id: 'full', label: 'تمام‌عرض' },
                      { id: 'none', label: 'بدون عکس' },
                    ].map((cs) => (
                      <button
                        key={cs.id}
                        type="button"
                        onClick={() => updateStyle('coverStyle', cs.id)}
                        className={`py-2 px-1.5 rounded-xl text-[11px] font-bold border ${
                          invitation.style.coverStyle === cs.id ? 'bg-stone-900 text-white border-stone-900' : 'bg-white text-stone-700 border-stone-200'
                        }`}
                      >
                        {cs.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {SAMPLE_PHOTOS.map((photo) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => updateField('coverUrl', photo.url)}
                        className={`aspect-square rounded-xl overflow-hidden border-2 ${
                          invitation.coverUrl === photo.url ? 'border-stone-900 scale-95' : 'border-transparent opacity-80'
                        }`}
                      >
                        <img src={photo.url} alt={photo.label} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-1.5 pt-1">
                    <input
                      type="url"
                      value={customPhotoUrl}
                      onChange={(e) => setCustomPhotoUrl(e.target.value)}
                      placeholder="https://..."
                      dir="ltr"
                      className="flex-1 px-3 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => { if (customPhotoUrl.trim()) { updateField('coverUrl', customPhotoUrl.trim()); setCustomPhotoUrl(''); } }}
                      className="px-3 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold"
                    >
                      اعمال
                    </button>
                  </div>

                  <div className="pt-2">
                    <label className="block text-xs font-bold text-stone-600 mb-1.5">گالری تصاویر داخل دعوت‌نامه</label>
                    <div className="grid grid-cols-4 gap-2">
                      {SAMPLE_PHOTOS.slice(0, 4).map((photo) => {
                        const selected = (invitation.galleryUrls || []).includes(photo.url);
                        return (
                          <button
                            key={photo.id}
                            type="button"
                            onClick={() => toggleGalleryPhoto(photo.url)}
                            className={`relative aspect-square rounded-xl overflow-hidden border-2 ${
                              selected ? 'border-emerald-600' : 'border-transparent opacity-70'
                            }`}
                          >
                            <img src={photo.url} alt={photo.label} className="w-full h-full object-cover" />
                            {selected && (
                              <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'sections' && (
              <div className="space-y-3">
                <h3 className="text-xs font-black text-stone-900">مدیریت و ترتیب بخش‌ها</h3>
                {invitation.sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className={`p-3 rounded-2xl border flex items-center justify-between ${
                      sec.enabled ? 'bg-white border-stone-200' : 'bg-stone-100/70 border-stone-200/60 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleSection(idx)}
                        className={`w-9 h-5 rounded-full transition-colors relative ${sec.enabled ? 'bg-stone-900' : 'bg-stone-300'}`}
                      >
                        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${sec.enabled ? 'right-0.5' : 'right-4.5'}`} />
                      </button>
                      <span className="text-xs font-bold text-stone-800">{sec.label}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" disabled={idx === 0} onClick={() => moveSection(idx, -1)} className="p-1.5 rounded-lg hover:bg-stone-100 disabled:opacity-30">
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <button type="button" disabled={idx === invitation.sections.length - 1} onClick={() => moveSection(idx, 1)} className="p-1.5 rounded-lg hover:bg-stone-100 disabled:opacity-30">
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Live Canvas */}
        <main className={`lg:col-span-8 p-4 sm:p-8 flex flex-col items-center justify-start overflow-y-auto ${mobileViewSwitch === 'edit' ? 'hidden lg:flex' : 'flex'}`}>
          <div className="w-full max-w-4xl flex items-center justify-between mb-4 text-xs text-stone-500">
            <span className="flex items-center gap-1.5 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              پیش‌نمایش زنده
            </span>
            <span className="font-mono hidden sm:inline" dir="ltr">{shareUrl}</span>
          </div>

          {deviceMode === 'mobile' ? (
            <div className="w-full max-w-[400px] bg-stone-900 rounded-[44px] p-3 shadow-2xl border-4 border-stone-800">
              <div className="w-24 h-4 bg-stone-900 rounded-full mx-auto mb-2" />
              <div className="rounded-[32px] overflow-hidden max-h-[75vh] overflow-y-auto bg-white">
                <InvitationRenderer invitation={invitation} />
              </div>
            </div>
          ) : (
            <div className="w-full max-w-3xl bg-white rounded-3xl shadow-xl border border-stone-200 overflow-hidden">
              <div className="bg-stone-100 px-4 py-2.5 border-b border-stone-200 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="bg-white px-4 py-1 rounded-lg text-[11px] text-stone-500 font-mono border border-stone-200" dir="ltr">
                  {shareUrl}
                </div>
                <div className="w-10" />
              </div>
              <div className="p-6 sm:p-10 bg-stone-50/70">
                <InvitationRenderer invitation={invitation} />
              </div>
            </div>
          )}
        </main>
      </div>

      {fullPreviewModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-xs overflow-y-auto p-4 sm:p-8">
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="flex items-center justify-between bg-white/10 text-white px-5 py-3 rounded-2xl">
              <span className="text-xs sm:text-sm font-bold">پیش‌نمایش نهایی (نمای مهمان)</span>
              <button onClick={() => setFullPreviewModal(false)} className="p-1.5 rounded-xl bg-white/15">
                <X className="w-4 h-4" />
              </button>
            </div>
            <InvitationRenderer invitation={invitation} />
          </div>
        </div>
      )}

      {publishModalData && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setPublishModalData(null)}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl text-center" onClick={(e) => e.stopPropagation()}>
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-stone-900">دعوت‌نامه شما منتشر شد!</h3>
            <p className="text-xs text-stone-500">لینک اختصاصی در دیتابیس ثبت شد و آماده ارسال برای مهمان‌هاست.</p>
            <div className="bg-stone-100 border border-stone-200 rounded-2xl p-3 flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-stone-700 truncate" dir="ltr">{shareUrl}</span>
              <button onClick={handleCopyLink} className="px-3 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-bold shrink-0 flex items-center gap-1">
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'کپی شد' : 'کپی لینک'}</span>
              </button>
            </div>
            <button
              onClick={() => { const t = publishModalData; setPublishModalData(null); onOpenPublicView(t); }}
              className="w-full py-3.5 rounded-2xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 flex items-center justify-center gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              باز کردن صفحه عمومی مهمان
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
