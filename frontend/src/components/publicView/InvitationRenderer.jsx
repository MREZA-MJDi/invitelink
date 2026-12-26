import React, { useState, useEffect } from 'react';
import {
  Sparkles, Calendar, Clock, MapPin, Navigation, Info,
  CheckCircle2, Compass, X
} from 'lucide-react';
import { FONT_OPTIONS, DEFAULT_SECTIONS } from '../../data/presets';
import PremiumTemplateExperience from '../PremiumTemplateExperience';

const LiveCountdown = ({ targetDateISO, primaryColor, accentColor, textColor }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 14, hours: 8, minutes: 42, seconds: 19 });

  useEffect(() => {
    const update = () => {
      const target = targetDateISO ? new Date(targetDateISO).getTime() : Date.now() + 14 * 86400000;
      const diff = Math.max(0, target - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [targetDateISO]);

  const toPersianDigits = (num) =>
    String(num).padStart(2, '0').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

  const items = [
    { label: 'ثانیه', value: timeLeft.seconds },
    { label: 'دقیقه', value: timeLeft.minutes },
    { label: 'ساعت', value: timeLeft.hours },
    { label: 'روز', value: timeLeft.days },
  ];

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3.5 max-w-sm mx-auto my-2" dir="ltr">
      {items.map((item) => (
        <div
          key={item.label}
          style={{
            backgroundColor: accentColor,
            borderColor: `${primaryColor}30`,
            color: textColor,
          }}
          className="flex flex-col items-center justify-center py-3 px-2 rounded-2xl border transition-all"
        >
          <span style={{ color: primaryColor }} className="text-lg sm:text-2xl font-black tracking-tight">
            {toPersianDigits(item.value)}
          </span>
          <span className="text-[11px] opacity-75 mt-0.5 font-medium">{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default function InvitationRenderer({
  invitation,
  isPublicMode = false,
  onSubmitRSVP,
  rsvpSubmittedData = null,
}) {
  const [showMapModal, setShowMapModal] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(isPublicMode);
  const [guestName, setGuestName] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState('attending');
  const [guestsCount, setGuestsCount] = useState(1);
  const [guestMessage, setGuestMessage] = useState('');
  const [lightboxImg, setLightboxImg] = useState(null);

  if (!invitation) return null;

  const {
    title,
    subtitle,
    hosts,
    bodyText,
    dateText,
    timeText,
    targetDateISO,
    venueName,
    venueAddress,
    extraInfo,
    coverUrl,
    galleryUrls = [],
    style = {},
    sections = DEFAULT_SECTIONS,
  } = invitation;

  const {
    bgColor = '#FAF8F5',
    primaryColor = '#9A7B4F',
    accentColor = '#EAE2D6',
    textColor = '#1C1917',
    fontFamily = 'IRANYekan',
    fontSize = 16,
    fontWeight = 400,
    lineHeight = 1.85,
    textAlign = 'center',
    buttonStyle = 'pill',
    borderStyle = 'double',
    borderRadius = 24,
    coverStyle = 'arch',
  } = style;

  const fontObj = FONT_OPTIONS.find((f) => f.id === fontFamily) || FONT_OPTIONS[0];

  const getButtonRadius = () => {
    if (buttonStyle === 'pill') return '9999px';
    if (buttonStyle === 'sharp') return '6px';
    return '14px';
  };

  const getCardBorderClass = () => {
    if (borderStyle === 'none') return '';
    if (borderStyle === 'double') return 'ring-1 ring-offset-4';
    if (borderStyle === 'soft') return 'shadow-xl';
    return 'border';
  };

  const handleRsvpFormSubmit = (e) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    if (onSubmitRSVP) {
      onSubmitRSVP({
        guestName: guestName.trim(),
        status: rsvpStatus,
        guestsCount: rsvpStatus === 'attending' ? Number(guestsCount) : 0,
        message: guestMessage.trim(),
      });
    }
    setGuestName('');
    setGuestMessage('');
  };

  const renderSection = (section) => {
    if (!section.enabled) return null;

    switch (section.id) {
      case 'cover':
        return (
          <div key="cover" className="space-y-5">
            {coverStyle !== 'none' && coverUrl && (
              <div className="flex justify-center">
                {coverStyle === 'arch' && (
                  <div
                    style={{ borderColor: `${primaryColor}45` }}
                    className="w-56 sm:w-72 h-68 sm:h-80 rounded-t-full overflow-hidden border-2 p-1.5 shadow-sm"
                  >
                    <img src={coverUrl} alt={title} className="w-full h-full object-cover rounded-t-full" />
                  </div>
                )}
                {coverStyle === 'circle' && (
                  <div
                    style={{ borderColor: `${primaryColor}45` }}
                    className="w-48 sm:w-60 h-48 sm:h-60 rounded-full overflow-hidden border-2 p-1.5 shadow-sm"
                  >
                    <img src={coverUrl} alt={title} className="w-full h-full object-cover rounded-full" />
                  </div>
                )}
                {coverStyle === 'full' && (
                  <div className="w-full h-52 sm:h-72 rounded-2xl overflow-hidden shadow-sm">
                    <img src={coverUrl} alt={title} className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2 pt-1">
              {subtitle && (
                <p style={{ color: primaryColor }} className="text-xs sm:text-sm font-bold opacity-90">
                  {subtitle}
                </p>
              )}
              <h1 style={{ color: textColor }} className="text-2xl sm:text-4xl font-black leading-snug">
                {title || 'عنوان مراسم شما'}
              </h1>
              <div className="flex items-center justify-center gap-2 pt-2 opacity-60">
                <span style={{ backgroundColor: primaryColor }} className="h-[1px] w-10" />
                <Sparkles style={{ color: primaryColor }} className="w-3.5 h-3.5" />
                <span style={{ backgroundColor: primaryColor }} className="h-[1px] w-10" />
              </div>
            </div>
          </div>
        );

      case 'hosts':
        return hosts ? (
          <div
            key="hosts"
            style={{ backgroundColor: `${accentColor}75` }}
            className="py-2.5 px-5 rounded-full inline-block mx-auto"
          >
            <p className="text-xs sm:text-sm font-bold opacity-90">{hosts}</p>
          </div>
        ) : null;

      case 'message':
        return bodyText ? (
          <div key="message" className="max-w-lg mx-auto px-2">
            <p
              style={{
                fontSize: `${fontSize}px`,
                fontWeight,
                lineHeight,
                textAlign,
                color: textColor,
              }}
              className="whitespace-pre-line opacity-95"
            >
              {bodyText}
            </p>
          </div>
        ) : null;

      case 'datetime':
        return dateText || timeText ? (
          <div
            key="datetime"
            style={{ borderColor: `${primaryColor}30`, backgroundColor: `${accentColor}45` }}
            className="border rounded-2xl p-4 sm:p-5 max-w-md mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3 text-center"
          >
            <div className="flex flex-col items-center justify-center gap-1">
              <Calendar style={{ color: primaryColor }} className="w-5 h-5 mb-0.5" />
              <span className="text-[11px] opacity-65">تاریخ برگزاری</span>
              <span className="text-sm sm:text-base font-bold">{dateText}</span>
            </div>
            <div
              style={{ borderColor: `${primaryColor}20` }}
              className="flex flex-col items-center justify-center gap-1 sm:border-r pt-2 sm:pt-0 border-t sm:border-t-0"
            >
              <Clock style={{ color: primaryColor }} className="w-5 h-5 mb-0.5" />
              <span className="text-[11px] opacity-65">ساعت شروع</span>
              <span className="text-sm sm:text-base font-bold">{timeText}</span>
            </div>
          </div>
        ) : null;

      case 'countdown':
        return (
          <div key="countdown" className="pt-1">
            <p className="text-xs opacity-70 mb-2">زمان باقی‌مانده تا آغاز لحظه خاص ما</p>
            <LiveCountdown
              targetDateISO={targetDateISO}
              primaryColor={primaryColor}
              accentColor={accentColor}
              textColor={textColor}
            />
          </div>
        );

      case 'venue':
        return venueName || venueAddress ? (
          <div
            key="venue"
            style={{ borderColor: `${primaryColor}30` }}
            className="border rounded-2xl p-5 max-w-md mx-auto space-y-3"
          >
            <div className="flex items-center justify-center gap-2">
              <MapPin style={{ color: primaryColor }} className="w-5 h-5 shrink-0" />
              <h3 className="font-bold text-base sm:text-lg">{venueName}</h3>
            </div>
            <p className="text-xs sm:text-sm opacity-80 leading-relaxed">{venueAddress}</p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowMapModal(true)}
                style={{
                  borderColor: primaryColor,
                  color: primaryColor,
                  borderRadius: getButtonRadius(),
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold border transition-transform active:scale-95 hover:opacity-85"
              >
                <Navigation className="w-3.5 h-3.5" />
                مسیریابی روی نقشه (نشان / بلد / گوگل)
              </button>
            </div>
          </div>
        ) : null;

      case 'gallery':
        return galleryUrls && galleryUrls.length > 0 ? (
          <div key="gallery" className="space-y-3 max-w-lg mx-auto">
            <p className="text-xs font-bold opacity-70">قاب‌هایی از خاطرات ما</p>
            <div className={`grid gap-3 ${galleryUrls.length === 1 ? 'grid-cols-1 max-w-xs mx-auto' : 'grid-cols-2'}`}>
              {galleryUrls.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImg(url)}
                  className="group relative aspect-[4/3] rounded-2xl overflow-hidden shadow-sm focus:outline-none"
                >
                  <img
                    src={url}
                    alt={`تصویر ${idx + 1}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </div>
        ) : null;

      case 'extra':
        return extraInfo ? (
          <div
            key="extra"
            style={{ backgroundColor: `${accentColor}55` }}
            className="rounded-xl px-4 py-3 max-w-md mx-auto text-xs sm:text-sm opacity-90 flex items-center justify-center gap-2"
          >
            <Info style={{ color: primaryColor }} className="w-4 h-4 shrink-0" />
            <span>{extraInfo}</span>
          </div>
        ) : null;

      case 'rsvp':
        return (
          <div key="rsvp" className="pt-2 max-w-md mx-auto">
            {rsvpSubmittedData ? (
              <div
                style={{ backgroundColor: accentColor, borderColor: primaryColor }}
                className="border rounded-2xl p-5 text-center space-y-2"
              >
                <CheckCircle2 style={{ color: primaryColor }} className="w-8 h-8 mx-auto" />
                <h4 className="font-bold text-base">
                  پاسخ شما با موفقیت در دیتابیس ثبت شد، {rsvpSubmittedData.guestName} عزیز!
                </h4>
                <p className="text-xs opacity-80">
                  {rsvpSubmittedData.status === 'attending'
                    ? `حضور شما (${rsvpSubmittedData.guestsCount} نفر) در لیست مهمان‌های میزبان ثبت گردید.`
                    : 'پیام شما برای میزبان ارسال شد.'}
                </p>
              </div>
            ) : !rsvpOpen ? (
              <button
                type="button"
                onClick={() => setRsvpOpen(true)}
                style={{
                  backgroundColor: buttonStyle === 'outline' ? 'transparent' : primaryColor,
                  color: buttonStyle === 'outline' ? primaryColor : bgColor,
                  borderColor: primaryColor,
                  borderRadius: getButtonRadius(),
                }}
                className="w-full sm:w-auto px-8 py-3.5 text-sm font-bold border shadow-sm transition-transform hover:scale-[1.02] active:scale-95"
              >
                تأیید حضور و ارسال پیام برای میزبان
              </button>
            ) : (
              <form
                onSubmit={handleRsvpFormSubmit}
                style={{ backgroundColor: `${accentColor}65`, borderColor: `${primaryColor}35` }}
                className="border rounded-2xl p-4 sm:p-5 text-right space-y-3.5"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm">فرم اعلام حضور مهمان (RSVP)</h4>
                  {!isPublicMode && (
                    <button type="button" onClick={() => setRsvpOpen(false)} className="text-xs opacity-60 hover:opacity-100">
                      بستن
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs mb-1 opacity-80">نام و نام خانوادگی شما *</label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="مثلاً: نیلوفر سعیدی"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/95 text-stone-900 text-sm border border-stone-300/70 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRsvpStatus('attending')}
                    style={{
                      backgroundColor: rsvpStatus === 'attending' ? primaryColor : 'rgba(255,255,255,0.8)',
                      color: rsvpStatus === 'attending' ? bgColor : '#1c1917',
                      borderColor: primaryColor,
                    }}
                    className="py-2 px-3 rounded-xl text-xs font-bold border transition-all"
                  >
                    با کمال میل می‌آیم
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvpStatus('declined')}
                    style={{
                      backgroundColor: rsvpStatus === 'declined' ? primaryColor : 'rgba(255,255,255,0.8)',
                      color: rsvpStatus === 'declined' ? bgColor : '#1c1917',
                      borderColor: primaryColor,
                    }}
                    className="py-2 px-3 rounded-xl text-xs font-bold border transition-all"
                  >
                    متأسفانه نمی‌توانم
                  </button>
                </div>

                {rsvpStatus === 'attending' && (
                  <div>
                    <label className="block text-xs mb-1 opacity-80">تعداد نفرات (با احتساب خودتان)</label>
                    <select
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-white/95 text-stone-900 text-sm border border-stone-300/70 focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>{n} نفر</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs mb-1 opacity-80">پیام تبریک یا یادداشت (اختیاری)</label>
                  <textarea
                    rows={2}
                    value={guestMessage}
                    onChange={(e) => setGuestMessage(e.target.value)}
                    placeholder="پیام صمیمی شما برای میزبان..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white/95 text-stone-900 text-sm border border-stone-300/70 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  style={{ backgroundColor: primaryColor, color: bgColor, borderRadius: getButtonRadius() }}
                  className="w-full py-2.5 text-sm font-bold shadow-sm hover:opacity-90 transition-opacity"
                >
                  ثبت نهایی پاسخ
                </button>
              </form>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      style={{
        backgroundColor: bgColor,
        color: textColor,
        fontFamily: fontObj.family,
        borderRadius: `${borderRadius}px`,
        borderColor: `${primaryColor}35`,
        '--tw-ring-color': `${primaryColor}35`,
      }}
      className={`w-full max-w-2xl mx-auto px-5 py-8 sm:px-10 sm:py-12 text-center space-y-7 transition-all duration-300 ${getCardBorderClass()}`}
    >
      {style.templateSlug ? (
        <PremiumTemplateExperience
          templateSlug={style.templateSlug}
          title={title}
          subtitle={subtitle}
          message={bodyText}
          coverUrl={coverUrl}
          galleryUrls={galleryUrls}
          unlockPin={style.unlockPin || ''}
        />
      ) : (
        sections.map((sec) => renderSection(sec))
      )}

      <div className="pt-6 border-t border-current/10 text-[11px] opacity-55 flex items-center justify-center gap-1.5">
        <Sparkles className="w-3 h-3" />
        <span>ساخته‌شده با پلتفرم دعوت‌نامه آنلاین نوا</span>
      </div>

      {showMapModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowMapModal(false)}
        >
          <div
            className="bg-white text-stone-900 rounded-3xl max-w-md w-full p-6 space-y-4 text-right shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-amber-700" />
                <h3 className="font-bold text-base">مسیریابی به محل برگزاری</h3>
              </div>
              <button onClick={() => setShowMapModal(false)} className="p-1.5 rounded-full hover:bg-stone-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative h-40 rounded-2xl bg-stone-100 overflow-hidden border border-stone-200 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full opacity-40" viewBox="0 0 400 200">
                <path d="M0 40 Q 150 80 400 30" stroke="#CBD5E1" strokeWidth="10" fill="none" />
                <path d="M60 0 L 120 200" stroke="#CBD5E1" strokeWidth="8" fill="none" />
                <path d="M260 0 L 220 200" stroke="#CBD5E1" strokeWidth="12" fill="none" />
                <path d="M0 140 L 400 120" stroke="#94A3B8" strokeWidth="6" fill="none" />
              </svg>
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
                  <MapPin className="w-5 h-5" />
                </div>
                <span className="mt-1.5 px-3 py-1 rounded-full bg-white/95 text-xs font-bold shadow-xs border border-stone-200">
                  {venueName}
                </span>
              </div>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">{venueAddress}</p>

            <div className="grid grid-cols-3 gap-2 pt-1">
              {[
                { name: 'مسیریاب نشان', href: `https://neshan.org/maps?q=${encodeURIComponent(venueAddress)}`, color: 'bg-blue-600 text-white' },
                { name: 'مسیریاب بلد', href: `https://balad.ir/search?q=${encodeURIComponent(venueAddress)}`, color: 'bg-emerald-600 text-white' },
                { name: 'گوگل مپس', href: `https://maps.google.com/?q=${encodeURIComponent(venueAddress)}`, color: 'bg-stone-800 text-white' },
              ].map((navApp) => (
                <a
                  key={navApp.name}
                  href={navApp.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`${navApp.color} py-2.5 px-2 rounded-xl text-xs font-bold text-center hover:opacity-90 transition-opacity`}
                >
                  {navApp.name}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <img src={lightboxImg} alt="بزرگنمایی" className="max-h-[85vh] max-w-full rounded-2xl shadow-2xl" />
        </div>
      )}
    </div>
  );
}
