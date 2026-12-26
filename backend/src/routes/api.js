const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const { requireAuth, requireAdmin, JWT_SECRET } = require('../middleware/auth');

const prisma = new PrismaClient();
const router = express.Router();

const { validateInvitationPayload, ALLOWED_RSVP_STATUSES } = require('../lib/validation');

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
  res.json({ success: true, invitations: items.map((item) => { const data = serializeInvitation(item); delete data.userId; return data; }) });
});

router.get('/public/invitations/:slug', async (req, res) => {
  const inv = await prisma.invitation.findFirst({ where: { slug: req.params.slug, status: 'published' } });
  if (!inv) return res.status(404).json({ success: false, error: 'دعوت‌نامه مورد نظر یافت نشد' });
  const updated = await prisma.invitation.update({
    where: { id: inv.id },
    data: { views: { increment: 1 } },
  });
  const publicInvitation = serializeInvitation(updated);
  delete publicInvitation.userId;
  res.json({ success: true, invitation: publicInvitation });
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
  if ((planName !== undefined && (typeof planName !== 'string' || !planName.trim() || planName.length > 80)) ||
      (maxEvents !== undefined && (!Number.isInteger(Number(maxEvents)) || Number(maxEvents) < 1 || Number(maxEvents) > 1000)) ||
      (daysValid !== undefined && (!Number.isInteger(Number(daysValid)) || Number(daysValid) < 1 || Number(daysValid) > 3650)) ||
      (userEmail !== undefined && userEmail !== '' && (typeof userEmail !== 'string' || userEmail.length > 254 || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(userEmail)))) {
    return res.status(400).json({ success: false, error: 'اطلاعات صدور لایسنس معتبر نیست' });
  }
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
  if (!['ACTIVE', 'REVOKED', 'EXPIRED'].includes(req.body?.status)) return res.status(400).json({ success: false, error: 'وضعیت لایسنس معتبر نیست' });
  const license = await prisma.license.update({
    where: { id: req.params.id },
    data: { status: req.body.status },
  });
  res.json({ success: true, license });
});

router.put('/admin/cms', requireAuth, requireAdmin, async (req, res) => {
  const { key, valueJson } = req.body || {};
  if ((key !== undefined && (typeof key !== 'string' || !/^[a-z0-9_-]{2,80}$/i.test(key))) || valueJson === undefined || Buffer.byteLength(JSON.stringify(valueJson)) > 50000) {
    return res.status(400).json({ success: false, error: 'محتوای تنظیمات معتبر نیست' });
  }
  const setting = await prisma.siteSetting.upsert({
    where: { key: key || 'hero_cms' },
    update: { valueJson },
    create: { key: key || 'hero_cms', valueJson },
  });
  res.json({ success: true, setting });
});

router.patch('/admin/templates/:id', requireAuth, requireAdmin, async (req, res) => {
  if (req.body.isActive !== undefined && typeof req.body.isActive !== 'boolean') return res.status(400).json({ success: false, error: 'وضعیت قالب معتبر نیست' });
  if (req.body.isFeatured !== undefined && typeof req.body.isFeatured !== 'boolean') return res.status(400).json({ success: false, error: 'وضعیت ویژه‌بودن قالب معتبر نیست' });
  if (req.body.priceToman !== undefined && (!Number.isInteger(Number(req.body.priceToman)) || Number(req.body.priceToman) < 0 || Number(req.body.priceToman) > 1000000000)) return res.status(400).json({ success: false, error: 'قیمت قالب معتبر نیست' });
  const data = {};
  if (req.body.isActive !== undefined) data.isActive = Boolean(req.body.isActive);
  if (req.body.isFeatured !== undefined) data.isFeatured = Boolean(req.body.isFeatured);
  if (req.body.priceToman !== undefined) data.priceToman = Number(req.body.priceToman);
  const tpl = await prisma.template.update({ where: { id: req.params.id }, data });
  res.json({ success: true, template: tpl });
});

router.post('/admin/transactions', requireAuth, requireAdmin, async (req, res) => {
  const { amountToman, channel, description, status } = req.body || {};
  if (!Number.isInteger(Number(amountToman)) || Number(amountToman) < 1 || Number(amountToman) > 100000000000 ||
      (channel !== undefined && (typeof channel !== 'string' || channel.length > 80)) ||
      (description !== undefined && (typeof description !== 'string' || description.length > 300)) ||
      (status !== undefined && !['PENDING', 'PAID', 'FAILED'].includes(status))) {
    return res.status(400).json({ success: false, error: 'اطلاعات تراکنش معتبر نیست' });
  }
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
