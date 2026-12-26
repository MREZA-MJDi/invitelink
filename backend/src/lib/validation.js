// Request validation helpers: reject malformed payloads before touching Prisma.
const ALLOWED_INVITATION_STATUSES = new Set(['draft', 'published']);
const ALLOWED_RSVP_STATUSES = new Set(['attending', 'declined']);
const MAX_GALLERY_ITEMS = 12;
const MAX_TEXT_LENGTH = 5000;
function textField(value, max = 500, optional = true) {
  if (value === undefined || value === null) return optional ? '' : null;
  if (typeof value !== 'string') return null;
  const clean = value.trim();
  return clean.length <= max ? clean : null;
}
function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function validateInvitationPayload(d, { partial = false } = {}) {
  if (!isPlainObject(d)) return 'ساختار اطلاعات ارسالی معتبر نیست';
  const fields = {
    title: 180, subtitle: 300, hosts: 300, bodyText: MAX_TEXT_LENGTH,
    dateText: 120, timeText: 80, venueName: 180, venueAddress: 500,
    extraInfo: 1500, coverUrl: 2048, occasion: 60, occasionLabel: 100,
  };
  for (const [key, max] of Object.entries(fields)) {
    if (partial && d[key] === undefined) continue;
    if (d[key] !== undefined && d[key] !== null && (typeof d[key] !== 'string' || d[key].length > max)) {
      return `مقدار فیلد ${key} معتبر نیست`;
    }
  }
  if (!partial && !textField(d.title, 180, false)) return 'عنوان دعوت‌نامه الزامی است';
  if (d.status !== undefined && !ALLOWED_INVITATION_STATUSES.has(d.status)) return 'وضعیت دعوت‌نامه معتبر نیست';
  const knownTemplateIds = new Set(['nava-secret-heart-pin','nava-bit-love-mail','nava-analog-memory','nava-scratch-ticket','nava-escape-room','nava-retro-cassette','nava-travel-map','nava-hacker-terminal','nava-bloom-garden','nava-three-d-tarot','nava-scrapbook','nava-surprise-wheel']);
  if (d.templateId !== undefined && d.templateId !== null &&
      (typeof d.templateId !== 'string' || !(knownTemplateIds.has(d.templateId) || /^[a-z0-9]{20,30}$/.test(d.templateId)))) {
    return 'شناسه قالب معتبر نیست';
  }
  const safeAsset = (url) => typeof url === 'string' && url.length <= 2048 && (/^https:\/\//i.test(url) || /^\/(?!\/)/.test(url));
  if (d.coverUrl !== undefined && d.coverUrl !== '' && !safeAsset(d.coverUrl)) return 'نشانی تصویر جلد معتبر نیست';
  if (d.galleryUrls !== undefined && (!Array.isArray(d.galleryUrls) || d.galleryUrls.length > MAX_GALLERY_ITEMS ||
      d.galleryUrls.some((url) => !safeAsset(url)))) {
    return 'گالری تصاویر معتبر نیست';
  }
  if (d.style !== undefined && !isPlainObject(d.style)) return 'تنظیمات ظاهری معتبر نیست';
  if (d.style?.templateSlug !== undefined && (typeof d.style.templateSlug !== 'string' || !/^nava-(secret-heart-pin|bit-love-mail|analog-memory|scratch-ticket|escape-room|retro-cassette|travel-map|hacker-terminal|bloom-garden|three-d-tarot|scrapbook|surprise-wheel)$/.test(d.style.templateSlug))) return 'شناسه قالب انتخاب‌شده معتبر نیست';
  if (d.style?.unlockPin !== undefined && (typeof d.style.unlockPin !== 'string' || !/^\d{4}$/.test(d.style.unlockPin))) return 'کد نمایشی باید دقیقاً ۴ رقم باشد';
  if (d.templateId && d.style?.templateSlug && d.templateId !== d.style.templateSlug) return 'شناسه قالب در اطلاعات ذخیره‌سازی یکسان نیست';
  if (d.sections !== undefined && (!Array.isArray(d.sections) || d.sections.length > 30 ||
      d.sections.some((section) => !isPlainObject(section) || typeof section.id !== 'string' ||
      (section.enabled !== undefined && typeof section.enabled !== 'boolean')))) {
    return 'ساختار بخش‌های دعوت‌نامه معتبر نیست';
  }
  if (d.targetDateISO !== undefined && d.targetDateISO !== null &&
      (typeof d.targetDateISO !== 'string' || Number.isNaN(Date.parse(d.targetDateISO)))) {
    return 'تاریخ برگزاری معتبر نیست';
  }
  return null;
}

module.exports = { validateInvitationPayload, ALLOWED_INVITATION_STATUSES, ALLOWED_RSVP_STATUSES };
