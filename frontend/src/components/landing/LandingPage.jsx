import React, { useState } from 'react';
import {
  Sparkles, ArrowLeft, CheckCircle2, Check, Globe, Eye, Edit3,
  Calendar, ChevronDown
} from 'lucide-react';
import { OCCASIONS, TEMPLATES_DATA } from '../../data/presets';

export default function LandingPage({
  samples,
  cmsHero,
  onStartCreate,
  onNavigate,
  onSelectOccasion,
  onOpenTemplate,
  onEditSample,
  onViewPublicSample,
}) {
  const [activeToolTab, setActiveToolTab] = useState('typography');
  const [openFaq, setOpenFaq] = useState(0);

  const toolShowcase = {
    typography: {
      title: 'تایپوگرافی اصیل فارسی با فونت ایران‌یکان',
      desc: 'تنظیم دقیق وزن، اندازه، فاصله خطوط و ترازبندی متن دعوت‌نامه با رندر اختصاصی و لوکال فونت ایران‌یکان.',
      badge: 'کنترل کامل تایپوگرافی',
    },
    colors: {
      title: 'پالت‌های رنگی هماهنگ و هوشمند',
      desc: 'تغییر رنگ پس‌زمینه، رنگ اصلی و مکمل با یک کلیک یا انتخاب از میان پالت‌های طراحی‌شده توسط طراحان گرافیک.',
      badge: '۶ پالت آماده + انتخاب آزاد',
    },
    sections: {
      title: 'چیدمان ماژولار و مدیریت بخش‌ها',
      desc: 'شمارش معکوس، گالری عکس، نقشه یا فرم تأیید حضور را هر طور که دوست دارید روشن، خاموش یا جابه‌جا کنید.',
      badge: '۹ ماژول مستقل',
    },
    rsvp: {
      title: 'مدیریت آنلاین پاسخ مهمان‌ها (RSVP)',
      desc: 'مهمان‌ها بدون نیاز به نصب برنامه، حضور خود و تعداد همراهانشان را در دیتابیس ثبت می‌کنند و پیام تبریک می‌نویسند.',
      badge: 'گزارش لحظه‌ای در داشبورد',
    },
  };

  const faqs = [
    {
      q: 'آیا مهمان‌ها برای دیدن دعوت‌نامه نیاز به نصب اپلیکیشن دارند؟',
      a: 'خیر! دعوت‌نامه شما یک صفحه وب اختصاصی و سبک است که با کلیک روی لینک در مرورگر هر گوشی موبایل یا کامپیوتری باز می‌شود.',
    },
    {
      q: 'آیا پس از ساخت لینک می‌توانم متن یا ساعت مراسم را تغییر دهم؟',
      a: 'بله، هر زمان که اطلاعات مراسم تغییر کند، کافی است در ویرایشگر تغییرات را ذخیره کنید تا بدون تغییر لینک قبلی، نسخه جدید نمایش داده شود.',
    },
    {
      q: 'اطلاعات دعوت‌نامه‌ها و پاسخ مهمان‌ها کجا ذخیره می‌شود؟',
      a: 'تمامی دعوت‌نامه‌ها، قالب‌ها، پاسخ‌های مهمان‌ها و لایسنس‌ها در دیتابیس PostgreSQL سرور ذخیره و در داشبورد کاربری و پنل ادمین مدیریت می‌شوند.',
    },
    {
      q: 'آیا امکان افزودن لوکیشن و مسیریابی وجود دارد؟',
      a: 'بله، بخش مکان مراسم دارای دکمه مسیریابی است که مهمان‌ها را مستقیماً به اپلیکیشن‌های نشان، بلد یا گوگل مپس هدایت می‌کند.',
    },
  ];

  return (
    <div className="space-y-20 sm:space-y-24 pb-24">
      {/* 1. HERO SECTION */}
      <section data-nava-reveal className="nava-market-hero relative pt-8 sm:pt-14 lg:pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6 text-right">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-bold text-stone-700 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-700" />
              <span>{cmsHero?.badge || 'نسل جدید دعوت‌نامه‌های دیجیتال تعاملی'}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-stone-900 leading-[1.2] tracking-tight">
              {cmsHero?.headline || 'هر دعوت، یک تجربه خاص'}
            </h1>

            <p className="text-sm sm:text-lg text-stone-600 leading-relaxed max-w-xl">
              {cmsHero?.subheadline ||
                'دعوت‌نامه آنلاین خودت رو بساز و با یک لینک، لحظه‌هات رو به اشتراک بذار. بدون نیاز به دانش طراحی، در کمتر از ۳ دقیقه دعوت‌نامه‌ای در حد یک وب‌سایت اختصاصی خلق کن.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={onStartCreate}
                className="w-full sm:w-auto justify-center px-7 py-4 rounded-2xl bg-stone-900 text-white text-sm font-bold hover:bg-stone-800 transition-all shadow-sm flex items-center gap-2.5 active:scale-95"
              >
                <span>ساخت دعوت‌نامه</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('templates')}
                className="w-full sm:w-auto justify-center px-6 py-4 rounded-2xl bg-white text-stone-800 border border-stone-300 text-sm font-bold hover:bg-stone-100 transition-all"
              >
                مشاهده گالری قالب‌ها
              </button>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-stone-500">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>پیش‌نمایش زنده موبایل و دسکتاپ</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>ثبت واقعی پاسخ مهمان‌ها (RSVP)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>شمارش معکوس و مسیریابی</span>
              </div>
            </div>
          </div>

          {/* Hero Interactive Phone Card */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-sm sm:max-w-md">
              <div className="hidden sm:flex items-center gap-2.5 bg-white border border-stone-200 rounded-2xl px-4 py-2.5 shadow-lg absolute -top-5 -right-6 z-20">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Check className="w-4 h-4" />
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-stone-900">تأیید حضور جدید</div>
                  <div className="text-[11px] text-stone-500">مریم کاظمی (۲ نفر) • ثبت‌شده</div>
                </div>
              </div>

              <div className="bg-stone-900 p-3 rounded-[40px] shadow-2xl border-4 border-stone-800">
                <div className="bg-[#FAF8F5] rounded-[30px] overflow-hidden p-5 sm:p-6 text-center space-y-4">
                  <div className="w-36 h-44 mx-auto rounded-t-full overflow-hidden border-2 border-amber-700/30 p-1">
                    <img
                      src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80"
                      alt="نمونه دعوت‌نامه"
                      className="w-full h-full object-cover rounded-t-full"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-amber-800 font-bold">
                      به نام عشق و آغاز فردایی روشن
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-stone-900 mt-1">
                      جشن پیوند سارا و امیرعلی
                    </h3>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed px-2">
                    پنج‌شنبه ۲۵ اردیبهشت ۱۴۰۴ • ساعت ۱۹:۰۰
                    <br />
                    عمارت باغ فردوس
                  </p>
                  <div className="pt-1 flex items-center justify-center gap-2">
                    <button
                      onClick={() => onViewPublicSample(samples[0])}
                      className="px-4 py-2 rounded-full bg-amber-800 text-white text-xs font-bold hover:bg-amber-900 transition-colors"
                    >
                      مشاهده زنده دعوت‌نامه
                    </button>
                    <button
                      onClick={() => onEditSample(samples[0])}
                      className="px-3.5 py-2 rounded-full border border-stone-300 text-stone-700 text-xs font-bold hover:bg-stone-100"
                    >
                      ویرایش
                    </button>
                  </div>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-2 bg-white border border-stone-200 rounded-2xl px-4 py-2.5 shadow-lg absolute -bottom-4 -left-6 z-20">
                <Globe className="w-4 h-4 text-amber-800" />
                <span className="text-xs font-mono text-stone-700" dir="ltr">
                  nava.invite/v/sara-amirali
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 6 REAL DESIGNED SAMPLES */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-amber-800">نمونه‌های واقعی ساخته‌شده با نوا</span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 mt-1">
              دعوت‌نامه‌های کامل برای موقعیت‌های مختلف
            </h2>
          </div>
          <button
            onClick={() => onNavigate('templates')}
            className="text-sm font-bold text-stone-800 hover:text-amber-800 inline-flex items-center gap-1.5"
          >
            <span>مشاهده همه قالب‌ها</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {samples.map((sample) => (
            <div
              key={sample.id}
              className="group bg-white rounded-3xl border border-stone-200/90 overflow-hidden hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div>
                <div
                  style={{ backgroundColor: sample.style?.bgColor || '#FAF8F5' }}
                  className="p-6 pb-4 relative border-b border-stone-100"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full bg-white/95 text-stone-800 text-xs font-bold shadow-2xs">
                      {sample.occasionLabel}
                    </span>
                    <span className="text-[11px] text-stone-500 font-mono" dir="ltr">
                      /{sample.slug}
                    </span>
                  </div>

                  <div className="h-44 rounded-2xl overflow-hidden shadow-xs">
                    <img
                      src={sample.coverUrl}
                      alt={sample.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                <div className="p-6 space-y-2">
                  <h3 className="font-extrabold text-lg text-stone-900">{sample.title}</h3>
                  <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">{sample.bodyText}</p>
                  <div className="pt-2 flex items-center gap-3 text-[11px] text-stone-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {sample.dateText}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2 flex items-center gap-2">
                <button
                  onClick={() => onViewPublicSample(sample)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  مشاهده زنده
                </button>
                <button
                  onClick={() => onEditSample(sample)}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-stone-300 text-stone-800 text-xs font-bold hover:bg-stone-100 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  ویرایش در سازنده
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. OCCASIONS GRID */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-stone-900">
            برای هر لحظه و مناسبتی، طراحی اختصاصی داریم
          </h2>
          <p className="text-sm text-stone-600">
            مناسبت خود را انتخاب کنید تا قالب‌های هماهنگ با حال‌وهوای رویدادتان را ببینید.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {OCCASIONS.map((occ) => {
            const IconComp = occ.icon;
            return (
              <button
                key={occ.id}
                onClick={() => onSelectOccasion(occ.id)}
                className="group bg-white hover:bg-stone-900 border border-stone-200/90 rounded-2xl p-4 text-center transition-all flex flex-col items-center justify-center gap-2.5 shadow-2xs hover:shadow-md"
              >
                <div className="w-10 h-10 rounded-xl bg-stone-100 group-hover:bg-white/15 text-stone-800 group-hover:text-white flex items-center justify-center transition-colors">
                  <IconComp className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-stone-800 group-hover:text-white">{occ.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. POPULAR TEMPLATES PREVIEW */}
      <section className="bg-white border-y border-stone-200/80 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-stone-900">محبوب‌ترین قالب‌های طراحی‌شده</h2>
              <p className="text-sm text-stone-500 mt-1">
                هر قالب دارای هویت بصری، تایپوگرافی و چیدمان منحصربه‌فرد است.
              </p>
            </div>
            <button
              onClick={() => onNavigate('templates')}
              className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-900 text-xs font-bold"
            >
              ورود به گالری کامل قالب‌ها
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TEMPLATES_DATA.slice(0, 4).map((tpl) => (
              <div
                key={tpl.id}
                onClick={() => onOpenTemplate(tpl)}
                className="cursor-pointer group rounded-3xl border border-stone-200 overflow-hidden bg-[#FAF9F6] hover:shadow-lg transition-all"
              >
                <div
                  style={{ backgroundColor: tpl.previewBg }}
                  className="p-5 h-60 flex flex-col items-center justify-center relative"
                >
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-bold text-stone-800 shadow-2xs">
                    {tpl.badge}
                  </span>
                  <img
                    src={tpl.coverUrl}
                    alt={tpl.name}
                    className="w-32 h-40 object-cover rounded-t-full shadow-md group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="p-4 bg-white space-y-1">
                  <div className="text-[11px] text-amber-800 font-bold">
                    {tpl.occasionLabel} • {tpl.style}
                  </div>
                  <h3 className="font-bold text-sm text-stone-900 line-clamp-1">{tpl.name}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CUSTOMIZATION SHOWCASE */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-stone-900 text-white rounded-[32px] p-6 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-bold text-amber-300">استودیو طراحی نوا</span>
            <h2 className="text-2xl sm:text-3xl font-black leading-snug">
              ابزارهای حرفه‌ای برای شخصی‌سازی تمام جزئیات
            </h2>
            <p className="text-sm text-stone-300 leading-relaxed">
              برخلاف کارت‌های ثابت و تکراری، در نوا شما کنترل کامل روی ظاهر، چیدمان و تجربه مهمان‌هایتان دارید.
            </p>
            <div className="pt-2">
              <button
                onClick={() => onNavigate('builder')}
                className="px-6 py-3 rounded-xl bg-amber-300 text-stone-950 text-xs sm:text-sm font-black hover:bg-amber-200 transition-colors"
              >
                امتحان کردن ویرایشگر زنده
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'typography', label: 'تایپوگرافی' },
                { id: 'colors', label: 'پالت رنگی' },
                { id: 'sections', label: 'مدیریت بخش‌ها' },
                { id: 'rsvp', label: 'تأیید حضور' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveToolTab(t.id)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                    activeToolTab === t.id ? 'bg-white text-stone-900' : 'bg-white/10 text-stone-300 hover:bg-white/15'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="bg-white/10 border border-white/15 rounded-2xl p-6 space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-300/20 text-amber-300 text-xs font-bold">
                {toolShowcase[activeToolTab].badge}
              </span>
              <h3 className="text-xl font-bold">{toolShowcase[activeToolTab].title}</h3>
              <p className="text-sm text-stone-300 leading-relaxed">{toolShowcase[activeToolTab].desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto space-y-6">
        <h2 className="text-2xl sm:text-3xl font-black text-stone-900 text-center">سؤالات متداول</h2>
        <div className="space-y-3">
          {faqs.map((item, idx) => (
            <div key={idx} className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full p-5 text-right flex items-center justify-between gap-4 font-bold text-sm text-stone-900"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 text-stone-500 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5 text-xs sm:text-sm text-stone-600 leading-relaxed border-t border-stone-100 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
