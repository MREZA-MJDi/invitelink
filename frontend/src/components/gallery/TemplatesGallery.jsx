import React, { useState, useMemo } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { OCCASIONS, TEMPLATES_DATA } from '../../data/presets';
import { PREMIUM_TEMPLATES } from '../../data/premiumTemplates';

const ALL_TEMPLATES = [...PREMIUM_TEMPLATES, ...TEMPLATES_DATA];

export default function TemplatesGallery({
  selectedOccasionFilter,
  setSelectedOccasionFilter,
  onOpenTemplate,
  onUseTemplate,
}) {
  const [styleFilter, setStyleFilter] = useState('all');
  const [colorFilter, setColorFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [searchQuery, setSearchQuery] = useState('');

  const stylesList = ['all', 'مینیمال', 'لوکس', 'رمانتیک', 'مدرن', 'کلاسیک', 'صمیمی'];
  const colorsList = [
    { id: 'all', label: 'همه', hex: null },
    { id: 'طلایی', label: 'طلایی', hex: '#C5A059' },
    { id: 'سفید', label: 'سفید', hex: '#FFFFFF' },
    { id: 'صورتی', label: 'صورتی', hex: '#D97789' },
    { id: 'سبز', label: 'سبز', hex: '#4D6149' },
    { id: 'هلویی', label: 'هلویی', hex: '#C25934' },
    { id: 'سرمه‌ای', label: 'سرمه‌ای', hex: '#1E293B' },
  ];

  const filteredTemplates = useMemo(() => {
    return ALL_TEMPLATES.filter((tpl) => {
      if (selectedOccasionFilter !== 'all' && tpl.occasion !== selectedOccasionFilter) return false;
      if (styleFilter !== 'all' && tpl.style !== styleFilter) return false;
      if (colorFilter !== 'all' && tpl.colorTag !== colorFilter) return false;
      if (
        searchQuery.trim() &&
        !tpl.name.includes(searchQuery.trim()) &&
        !tpl.occasionLabel.includes(searchQuery.trim()) &&
        !tpl.description.includes(searchQuery.trim())
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => (sortBy === 'popular' ? b.popularity - a.popularity : 0));
  }, [selectedOccasionFilter, styleFilter, colorFilter, sortBy, searchQuery]);

  const resetFilters = () => {
    setSelectedOccasionFilter('all');
    setStyleFilter('all');
    setColorFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-9 nava-template-market">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-stone-900">گالری قالب‌های دعوت‌نامه</h1>
          <p className="text-sm text-stone-600 mt-1.5">
            ۲۲ قالب با طراحی و تجربه‌های بصری متمایز — روی هر قالب کلیک کنید تا پیش‌نمایش زنده را ببینید.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجوی قالب یا مناسبت..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-white border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-stone-900"
          />
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur border border-stone-200 rounded-[28px] p-4 sm:p-5 space-y-4 shadow-[0_18px_60px_-36px_rgba(20,30,40,.28)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-stone-500 mb-1.5">فیلتر بر اساس مناسبت</label>
            <select
              value={selectedOccasionFilter}
              onChange={(e) => setSelectedOccasionFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-bold text-stone-800"
            >
              <option value="all">همه مناسبت‌ها</option>
              {OCCASIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-stone-500 mb-1.5">سبک طراحی</label>
            <select
              value={styleFilter}
              onChange={(e) => setStyleFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-bold text-stone-800"
            >
              {stylesList.map((st) => (
                <option key={st} value={st}>{st === 'all' ? 'همه سبک‌ها' : st}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-stone-500 mb-1.5">مرتب‌سازی</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-bold text-stone-800"
            >
              <option value="popular">محبوب‌ترین قالب‌ها</option>
              <option value="newest">جدیدترین طراحی‌ها</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-stone-500 mb-1.5">رنگ غالب</label>
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              {colorsList.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColorFilter(c.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1 ${
                    colorFilter === c.id
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {c.hex && <span style={{ backgroundColor: c.hex }} className="w-2.5 h-2.5 rounded-full border border-stone-300" />}
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {(selectedOccasionFilter !== 'all' || styleFilter !== 'all' || colorFilter !== 'all' || searchQuery) && (
          <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
            <span className="text-stone-500">نمایش {filteredTemplates.length} قالب</span>
            <button onClick={resetFilters} className="text-amber-800 font-bold hover:underline flex items-center gap-1">
              <RotateCcw className="w-3.5 h-3.5" />
              پاک کردن فیلترها
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {filteredTemplates.map((tpl) => (
          <div
            key={tpl.id}
            className="group bg-white rounded-3xl border border-stone-200/90 overflow-hidden hover:shadow-xl transition-all flex flex-col justify-between"
          >
            <div
              onClick={() => onOpenTemplate(tpl)}
              style={{ backgroundColor: tpl.previewBg }}
              className="cursor-pointer p-6 h-72 relative flex flex-col items-center justify-center border-b border-stone-100 overflow-hidden"
            >
              <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 z-10">
                <span className="px-2.5 py-1 rounded-full bg-white/95 text-stone-800 text-[11px] font-bold shadow-2xs">
                  {tpl.occasionLabel}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-stone-900/85 text-white text-[11px] font-medium">
                  {tpl.style}
                </span>
              </div>

              {tpl.defaultConfig.coverStyle === 'arch' && (
                <div style={{ borderColor: `${tpl.primaryColor}55` }} className="w-40 h-48 rounded-t-full border-2 p-1.5 shadow-md transition-transform duration-500 group-hover:scale-105">
                  <img src={tpl.coverUrl} alt={tpl.name} className="w-full h-full object-cover rounded-t-full" />
                </div>
              )}
              {tpl.defaultConfig.coverStyle === 'circle' && (
                <div style={{ borderColor: `${tpl.primaryColor}55` }} className="w-44 h-44 rounded-full border-2 p-1.5 shadow-md transition-transform duration-500 group-hover:scale-105">
                  <img src={tpl.coverUrl} alt={tpl.name} className="w-full h-full object-cover rounded-full" />
                </div>
              )}
              {tpl.defaultConfig.coverStyle === 'full' && (
                <div className="w-full h-44 rounded-2xl overflow-hidden shadow-md transition-transform duration-500 group-hover:scale-105">
                  <img src={tpl.coverUrl} alt={tpl.name} className="w-full h-full object-cover" />
                </div>
              )}

              <span style={{ color: tpl.textColor }} className="mt-3 text-base font-bold line-clamp-1">
                {tpl.defaultConfig.title}
              </span>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="font-extrabold text-base text-stone-900">{tpl.name}</h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed line-clamp-2">{tpl.description}</p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => onUseTemplate(tpl)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition-colors"
                >
                  استفاده از این قالب
                </button>
                <button
                  onClick={() => onOpenTemplate(tpl)}
                  className="py-2.5 px-3.5 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold hover:bg-stone-100 transition-colors"
                >
                  پیش‌نمایش
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
