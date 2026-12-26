const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const { requireAuth, requireAdmin, JWT_SECRET } = require('../middleware/auth');

const prisma = new PrismaClient();
const router = express.Router();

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
  if (d.templateId !== undefined && d.templateId !== null &&
      (typeof d.templateId !== 'string' || !/^(nava-[a-z0-9-]+|[a-z0-9]{20,30})$/.test(d.templateId))) {
    return 'شناسه قالب معتبر نیست';
  }
  if (d.galleryUrls !== undefined && (!Array.isArray(d.galleryUrls) || d.galleryUrls.length > MAX_GALLERY_ITEMS ||
      d.galleryUrls.some((url) => typeof url !== 'string' || url.length > 2048))) {
    return 'گالری تصاویر معتبر نیست';
  }
  if (d.style !== undefined && !isPlainObject(d.style)) return 'تنظیمات ظاهری معتبر نیست';
  if (d.style?.templateSlug !== undefined && (typeof d.style.templateSlug !== 'string' || !/^nava-(secret-heart-pin|bit-love-mail|analog-memory|scratch-ticket|escape-room|retro-cassette|travel-map|hacker-terminal|bloom-garden|three-d-tarot|scrapbook|surprise-wheel)$/.test(d.style.templateSlug))) return 'شناسه قالب انتخاب‌شده معتبر نیست';
  if (d.style?.unlockPin !== undefined && (typeof d.style.unlockPin !== 'string' || !/^\\d{4}$/.test(d.style.unlockPin))) return 'کد نمایشی باید دقیقاً ۴ رقم باشد';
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


// Standard mapper so frontend receives consistent fields
function serializeInvitation(inv) {
  return {
    id: inv.id,
    slug: inv.slug,
    userId: inv.userId,
    templateId: inv.templateId,
    status: inv.status,
    views: inv.views,
    occasion: inv.occasion,
    occasionLabel: inv.occasionLabel,
    title: inv.title,
    subtitle: inv.subtitle || '',
    hosts: inv.hosts || '',
    bodyText: inv.bodyText,
    dateText: inv.dateText,
    timeText: inv.timeText,
    targetDateISO: inv.targetDateISO,
    venueName: inv.venueName,
    venueAddress: inv.venueAddress,
    extraInfo: inv.extraInfo || '',
    coverUrl: inv.coverUrl,
    galleryUrls: Array.isArray(inv.galleryJson) ? inv.galleryJson : [],
    style: inv.styleJson || {},
    sections: Array.isArray(inv.sectionsJson) ? inv.sectionsJson : [],
    createdAt: inv.createdAt,
    updatedAt: inv.updatedAt,
  };
}

// ============================================================================
// 1. AUTHENTICATION (STANDARD LOGIN / REGISTER / ME)
// ============================================================================
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || email.length > 254 || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email.trim()) || typeof password !== 'string' || password.length < 1 || password.length > 128) {
      return res.status(400).json({ success: false, error: 'ایمیل و رمز عبور الزامی است' });
    }
    const user = await prisma.user.findUnique({ where: { email: String(email).trim().toLowerCase() } });
    if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) {
      return res.status(401).json({ success: false, error: 'ایمیل یا رمز عبور اشتباه است' });
    }
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    return res.json({
      success: true,
      token,
      user: { id: user.id, email: user.email, name: user.name, phone: user.phone, role: user.role },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'خطای داخلی سرور هنگام ورود' });
  }
});

router.post('/auth/register', async (req, res) => {
  try {
    const { email, password, name, phone } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(cleanEmail) || cleanEmail.length > 254 || typeof password !== 'string' || password.length < 8 || password.length > 128 || (name !== undefined && (typeof name !== 'string' || name.trim().length < 2 || name.length > 100)) || (phone !== undefined && phone !== null && (typeof phone !== 'string' || phone.length > 30))) {
      return res.status(400).json({ success: false, error: 'ایمیل معتبر و رمز عبور حداقل ۶ کاراکتر الزامی است' });
    }
    const existing = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existing) {
      return res.status(409).json({ success: false, error: 'این ایمیل قبلاً در سیستم ثبت شده است' });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await prisma.user.create({
      data: {
        email: cleanEmail,
        passwordHash,
        name: String(name || 'کاربر جدید').trim(),
        phone: phone ? String(phone).trim() : null,
        role: 'USER',
      },
    });
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    return res.status(201).json({
      success: true,
      token,
      user: { id: user.id, email: user.email, name: user.name, phone: user.phone, role: user.role },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'خطا در ایجاد حساب کاربری' });
  }
});

router.get('/auth/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, email: true, name: true, phone: true, role: true, createdAt: true },
  });
  if (!user) return res.status(404).json({ success: false, error: 'کاربر یافت نشد' });
  return res.json({ success: true, user });
});

// ============================================================================
// 2. PUBLIC ENDPOINTS (CMS, TEMPLATES, PUBLIC INVITATIONS & RSVP)
// ============================================================================
router.get('/cms', async (req, res) => {
  const rows = await prisma.siteSetting.findMany();
  const cms = {};
  for (const r of rows) cms[r.key] = r.valueJson;
  res.json({ success: true, cms });
});

router.get('/templates', async (req, res) => {
  const { occasion, style, search } = req.query;
  const where = { isActive: true };
  if (occasion && occasion !== 'all') where.occasion = String(occasion);
  if (style && style !== 'all') where.style = String(style);
  if (search) {
    where.OR = [
      { name: { contains: String(search), mode: 'insensitive' } },
      { occasionLabel: { contains: String(search), mode: 'insensitive' } },
    ];
  }
  const templates = await prisma.template.findMany({
    where,
    orderBy: [{ isFeatured: 'desc' }, { popularity: 'desc' }],
  });
  res.json({ success: true, templates });
});

router.get('/public/samples', async (req, res) => {
  const items = await prisma.invitation.findMany({
    where: { status: 'published' },
    take: 6,
    orderBy: { views: 'desc' },
  });
  res.json({ success: true, invitations: items.map(serializeInvitation) });
});

router.get('/public/invitations/:slug', async (req, res) => {
  const inv = await prisma.invitation.findFirst({ where: { slug: req.params.slug, status: 'published' } });
  if (!inv) return res.status(404).json({ success: false, error: 'دعوت‌نامه مورد نظر یافت نشد' });
  const updated = await prisma.invitation.update({
    where: { id: inv.id },
    data: { views: { increment: 1 } },
  });
  res.json({ success: true, invitation: serializeInvitation(updated) });
});

router.post('/public/invitations/:slug/rsvp', async (req, res) => {
  const inv = await prisma.invitation.findFirst({ where: { slug: req.params.slug, status: 'published' } });
  if (!inv) return res.status(404).json({ success: false, error: 'دعوت‌نامه یافت نشد' });
  const { guestName, status, guestsCount, message } = req.body || {};
  if (typeof guestName !== 'string' || !guestName.trim() || guestName.length > 100 ||
      (status !== undefined && !ALLOWED_RSVP_STATUSES.has(status)) ||
      (guestsCount !== undefined && (!Number.isInteger(Number(guestsCount)) || Number(guestsCount) < 1 || Number(guestsCount) > 20)) ||
      (message !== undefined && (typeof message !== 'string' || message.length > 1000))) {
    return res.status(400).json({ success: false, error: 'نام مهمان الزامی است' });
  }
  const rsvp = await prisma.rsvp.create({
    data: {
      invitationId: inv.id,
      guestName: String(guestName).trim(),
      status: status === 'declined' ? 'declined' : 'attending',
      guestsCount: status === 'declined' ? 0 : Math.max(1, Number(guestsCount) || 1),
      message: message ? String(message).trim() : '',
    },
  });
  res.status(201).json({
    success: true,
    rsvp: {
      id: rsvp.id,
      invitationId: rsvp.invitationId,
      invitationTitle: inv.title,
      guestName: rsvp.guestName,
      status: rsvp.status,
      guestsCount: rsvp.guestsCount,
      message: rsvp.message,
      submittedAt: 'همین الان',
    },
  });
});

// ============================================================================
// 3. USER INVITATIONS & RSVPS (WITH STANDARD QUERY PARAMS)
// ============================================================================
router.get('/invitations', requireAuth, async (req, res) => {
  const { status, occasion, search } = req.query;
  const where = req.user.role === 'ADMIN' ? {} : { userId: req.user.id };
  if (status && status !== 'all') where.status = String(status);
  if (occasion && occasion !== 'all') where.occasion = String(occasion);
  if (search) {
    where.OR = [
      { title: { contains: String(search), mode: 'insensitive' } },
      { slug: { contains: String(search), mode: 'insensitive' } },
    ];
  }

  const [invitations, rawRsvps, userLicenses] = await Promise.all([
    prisma.invitation.findMany({ where, orderBy: { updatedAt: 'desc' } }),
    prisma.rsvp.findMany({
      where: req.user.role === 'ADMIN' ? {} : { invitation: { userId: req.user.id } },
      include: { invitation: { select: { title: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.license.findMany({
      where: req.user.role === 'ADMIN' ? {} : { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const rsvps = rawRsvps.map((r) => ({
    id: r.id,
    invitationId: r.invitationId,
    invitationTitle: r.invitation?.title || 'دعوت‌نامه',
    guestName: r.guestName,
    status: r.status,
    guestsCount: r.guestsCount,
    message: r.message,
    submittedAt: new Date(r.createdAt).toLocaleDateString('fa-IR'),
  }));

  res.json({
    success: true,
    invitations: invitations.map(serializeInvitation),
    rsvps,
    licenses: userLicenses,
  });
});

router.post('/invitations', requireAuth, async (req, res) => {
  const d = req.body || {};
  const validationError = validateInvitationPayload(d);
  if (validationError) return res.status(400).json({ success: false, error: validationError });
  const baseSlug = (d.slug || `${d.occasion || 'event'}-${crypto.randomBytes(2).toString('hex')}`)
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-');
  const exists = await prisma.invitation.findUnique({ where: { slug: baseSlug } });
  const slug = exists ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}` : baseSlug;

  let selectedTemplate = d.templateId
    ? await prisma.template.findFirst({
        where: { OR: [{ id: String(d.templateId) }, { slug: String(d.templateId) }] },
        select: { id: true },
      })
    : null;

  // Static marketplace templates are persisted on first use so every new
  // invitation has a valid relational template reference.
  if (!selectedTemplate && /^(nava-|tpl-)[a-z0-9-]+$/.test(String(d.templateId || ''))) {
    const templateSlug = String(d.templateId);
    selectedTemplate = await prisma.template.upsert({
      where: { slug: templateSlug },
      update: {},
      create: {
        slug: templateSlug,
        name: String(d.templateName || d.title || templateSlug).slice(0, 120),
        occasion: String(d.occasion || 'custom'),
        occasionLabel: String(d.occasionLabel || 'اختصاصی'),
        style: String(d.templateStyle || 'مدرن'),
        colorTag: 'اختصاصی',
        description: 'قالب انتخاب‌شده از بازارچه نوا',
        coverUrl: String(d.coverUrl || ''),
        priceToman: 0,
        isActive: true,
        configJson: d.style || {},
      },
      select: { id: true },
    });
  }

  const inv = await prisma.invitation.create({
    data: {
      slug,
      userId: req.user.id,
      templateId: selectedTemplate?.id || null,
      status: d.status || 'draft',
      occasion: d.occasion || 'wedding',
      occasionLabel: d.occasionLabel || 'عروسی',
      title: d.title || 'دعوت‌نامه جدید',
      subtitle: d.subtitle || '',
      hosts: d.hosts || '',
      bodyText: d.bodyText || '',
      dateText: d.dateText || '',
      timeText: d.timeText || '',
      targetDateISO: d.targetDateISO || null,
      venueName: d.venueName || '',
      venueAddress: d.venueAddress || '',
      extraInfo: d.extraInfo || '',
      coverUrl: d.coverUrl || '',
      galleryJson: d.galleryUrls || [],
      styleJson: d.style || {},
      sectionsJson: d.sections || [],
    },
  });
  res.status(201).json({ success: true, invitation: serializeInvitation(inv) });
});

router.put('/invitations/:id', requireAuth, async (req, res) => {
  const existing = await prisma.invitation.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ success: false, error: 'دعوت‌نامه یافت نشد' });
  if (existing.userId !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(403).json({ success: false, error: 'شما مجوز ویرایش این دعوت‌نامه را ندارید' });
  }
  const d = req.body || {};
  const validationError = validateInvitationPayload(d, { partial: true });
  if (validationError) return res.status(400).json({ success: false, error: validationError });
  const inv = await prisma.invitation.update({
    where: { id: req.params.id },
    data: {
      title: d.title ?? existing.title,
      subtitle: d.subtitle ?? existing.subtitle,
      hosts: d.hosts ?? existing.hosts,
      bodyText: d.bodyText ?? existing.bodyText,
      dateText: d.dateText ?? existing.dateText,
      timeText: d.timeText ?? existing.timeText,
      targetDateISO: d.targetDateISO ?? existing.targetDateISO,
      venueName: d.venueName ?? existing.venueName,
      venueAddress: d.venueAddress ?? existing.venueAddress,
      extraInfo: d.extraInfo ?? existing.extraInfo,
      coverUrl: d.coverUrl ?? existing.coverUrl,
      status: d.status ?? existing.status,
      galleryJson: d.galleryUrls ?? existing.galleryJson,
      styleJson: d.style ?? existing.styleJson,
      sectionsJson: d.sections ?? existing.sectionsJson,
    },
  });
  res.json({ success: true, invitation: serializeInvitation(inv) });
});

router.delete('/invitations/:id', requireAuth, async (req, res) => {
  const existing = await prisma.invitation.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ success: false, error: 'دعوت‌نامه یافت نشد' });
  if (existing.userId !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(403).json({ success: false, error: 'غیرمجاز' });
  }
  await prisma.invitation.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// ============================================================================
// 4. ADMIN CONSOLE (LICENSES, CMS, TEMPLATES, USERS, FINANCIALS)
// ============================================================================
router.get('/admin/overview', requireAuth, requireAdmin, async (req, res) => {
  const { licenseStatus, txStatus, search } = req.query;

  const licenseWhere = {};
  if (licenseStatus && licenseStatus !== 'all') licenseWhere.status = String(licenseStatus);
  if (search) licenseWhere.key = { contains: String(search), mode: 'insensitive' };

  const txWhere = {};
  if (txStatus && txStatus !== 'all') txWhere.status = String(txStatus);

  const [users, invitationsCount, rsvpsCount, licenses, templates, transactions, cmsRows] = await Promise.all([
    prisma.user.findMany({
      select: { id: true, email: true, name: true, phone: true, role: true, createdAt: true, _count: { select: { invitations: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.invitation.count(),
    prisma.rsvp.count(),
    prisma.license.findMany({
      where: licenseWhere,
      include: { user: { select: { email: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.template.findMany({ orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }] }),
    prisma.transaction.findMany({
      where: txWhere,
      include: { user: { select: { email: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.siteSetting.findMany(),
  ]);

  const totalRevenueToman = transactions
    .filter((t) => t.status === 'PAID')
    .reduce((sum, t) => sum + t.amountToman, 0);

  const cms = {};
  for (const r of cmsRows) cms[r.key] = r.valueJson;

  res.json({
    success: true,
    stats: {
      usersCount: users.length,
      invitationsCount,
      rsvpsCount,
      activeLicenses: licenses.filter((l) => l.status === 'ACTIVE').length,
      totalRevenueToman,
    },
    users,
    licenses,
    templates,
    transactions,
    cms,
  });
});

router.post('/admin/licenses', requireAuth, requireAdmin, async (req, res) => {
  const { planName, maxEvents, daysValid, userEmail } = req.body || {};
  const key = `NAVA-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const expiresAt = new Date(Date.now() + (Number(daysValid) || 365) * 86400000);
  let targetUser = null;
  if (userEmail) {
    targetUser = await prisma.user.findUnique({ where: { email: String(userEmail).trim().toLowerCase() } });
  }
  const license = await prisma.license.create({
    data: {
      key,
      planName: planName || 'حرفه‌ای',
      maxEvents: Number(maxEvents) || 10,
      status: 'ACTIVE',
      userId: targetUser?.id || null,
      expiresAt,
    },
  });
  res.status(201).json({ success: true, license });
});

router.patch('/admin/licenses/:id', requireAuth, requireAdmin, async (req, res) => {
  const license = await prisma.license.update({
    where: { id: req.params.id },
    data: { status: req.body.status },
  });
  res.json({ success: true, license });
});

router.put('/admin/cms', requireAuth, requireAdmin, async (req, res) => {
  const { key, valueJson } = req.body || {};
  const setting = await prisma.siteSetting.upsert({
    where: { key: key || 'hero_cms' },
    update: { valueJson },
    create: { key: key || 'hero_cms', valueJson },
  });
  res.json({ success: true, setting });
});

router.patch('/admin/templates/:id', requireAuth, requireAdmin, async (req, res) => {
  const data = {};
  if (req.body.isActive !== undefined) data.isActive = Boolean(req.body.isActive);
  if (req.body.isFeatured !== undefined) data.isFeatured = Boolean(req.body.isFeatured);
  if (req.body.priceToman !== undefined) data.priceToman = Number(req.body.priceToman);
  const tpl = await prisma.template.update({ where: { id: req.params.id }, data });
  res.json({ success: true, template: tpl });
});

router.post('/admin/transactions', requireAuth, requireAdmin, async (req, res) => {
  const { amountToman, channel, description, status } = req.body || {};
  const reference = `TX-${Date.now().toString().slice(-6)}`;
  const tx = await prisma.transaction.create({
    data: {
      reference,
      amountToman: Number(amountToman) || 0,
      channel: channel || 'درگاه مستقیم',
      description: description || 'تراکنش مالی',
      status: status || 'PAID',
      userId: req.user.id,
    },
  });
  res.status(201).json({ success: true, transaction: tx });
});

module.exports = router;
