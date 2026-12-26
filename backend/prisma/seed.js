if (process.env.NODE_ENV === 'production') {
  throw new Error('Demo seed is disabled in production.');
}

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const adminPass = await bcrypt.hash('Admin@12345', 10);
  const userPass = await bcrypt.hash('User@12345', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@nava.invite' },
    update: {},
    create: {
      email: 'admin@nava.invite',
      name: 'مدیر ارشد نوا',
      phone: '09120000001',
      passwordHash: adminPass,
      role: 'ADMIN',
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@nava.invite' },
    update: {},
    create: {
      email: 'user@nava.invite',
      name: 'سارا رادمنش',
      phone: '09120000002',
      passwordHash: userPass,
      role: 'USER',
    },
  });

  const templates = [
    {
      slug: 'tpl-luxury-wedding',
      name: 'عروسی لوکس و مینیمال (Luxury Wedding)',
      occasion: 'wedding',
      occasionLabel: 'عروسی',
      style: 'لوکس',
      colorTag: 'طلایی',
      badge: 'محبوب‌ترین',
      popularity: 99,
      priceToman: 390000,
      isFeatured: true,
      coverUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
      description: 'طراحی ادیتوریال با قاب قوسی، تایپوگرافی کلاسیک و فضای سفید چشم‌نواز.',
      configJson: { previewBg: '#FAF8F5', primaryColor: '#9A7B4F', accentColor: '#EAE2D6', textColor: '#1C1917', fontFamily: 'IRANYekan', coverStyle: 'arch', borderStyle: 'double', borderRadius: 24, buttonStyle: 'pill' },
    },
    {
      slug: 'tpl-romantic-engagement',
      name: 'نامزدی رمانتیک (Romantic Invitation)',
      occasion: 'engagement',
      occasionLabel: 'نامزدی',
      style: 'رمانتیک',
      colorTag: 'صورتی',
      badge: 'پیشنهاد ویژه',
      popularity: 96,
      priceToman: 190000,
      isFeatured: true,
      coverUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
      description: 'پالت رنگی لطیف رز و کرم با حس شاعرانه و صمیمی برای جشن نامزدی.',
      configJson: { previewBg: '#FDF8F8', primaryColor: '#9F3A4B', accentColor: '#F5E1E4', textColor: '#29171A', fontFamily: 'IRANYekan', coverStyle: 'circle', borderStyle: 'soft', borderRadius: 28, buttonStyle: 'pill' },
    },
    {
      slug: 'tpl-modern-birthday',
      name: 'تولد مدرن و جسور (Modern Birthday)',
      occasion: 'birthday',
      occasionLabel: 'تولد',
      style: 'مدرن',
      colorTag: 'هلویی',
      badge: 'پرانرژی',
      popularity: 95,
      priceToman: 140000,
      isFeatured: false,
      coverUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=80',
      description: 'تیترهای جسورانه و چیدمان پوستری مدرن برای جشن‌های تولد.',
      configJson: { previewBg: '#FCF8F5', primaryColor: '#C25934', accentColor: '#F5E3D8', textColor: '#1F1612', fontFamily: 'IRANYekan', coverStyle: 'full', borderStyle: 'thin', borderRadius: 16, buttonStyle: 'rounded' },
    },
    {
      slug: 'tpl-love-date',
      name: 'دیت و قرار عاشقانه (Love Date)',
      occasion: 'date',
      occasionLabel: 'قرار عاشقانه',
      style: 'رمانتیک',
      colorTag: 'صورتی',
      badge: 'خاص',
      popularity: 97,
      priceToman: 0,
      isFeatured: true,
      coverUrl: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=80',
      description: 'طراحی شاعرانه برای دعوت به یک قرار دونفره یا سالگرد آشنایی.',
      configJson: { previewBg: '#1C1618', primaryColor: '#E5A9B4', accentColor: '#2B2124', textColor: '#FDF8F9', fontFamily: 'IRANYekan', coverStyle: 'circle', borderStyle: 'thin', borderRadius: 24, buttonStyle: 'pill' },
    },
  ];

  for (const t of templates) {
    await prisma.template.upsert({ where: { slug: t.slug }, update: {}, create: t });
  }

  await prisma.license.upsert({
    where: { key: 'NAVA-PRO-2026-VIP01' },
    update: {},
    create: {
      key: 'NAVA-PRO-2026-VIP01',
      planName: 'ویژه مراسم و عروسی',
      status: 'ACTIVE',
      maxEvents: 25,
      userId: user.id,
      expiresAt: new Date(Date.now() + 365 * 86400000),
    },
  });

  const txSeeds = [
    { reference: 'TX-1001', amountToman: 390000, channel: 'زرین‌پال', status: 'PAID', description: 'ارتقای پلن ویژه عروسی (سارا رادمنش)', userId: user.id },
    { reference: 'TX-1002', amountToman: 190000, channel: 'آیدی‌پی', status: 'PAID', description: 'فعال‌سازی لایسنس حرفه‌ای', userId: user.id },
    { reference: 'TX-1003', amountToman: 780000, channel: 'کارت‌به‌کارت تاییدشده', status: 'PAID', description: 'پکیج تشریفات مجالس (۲ لایسنس)', userId: admin.id },
  ];
  for (const tx of txSeeds) {
    await prisma.transaction.upsert({ where: { reference: tx.reference }, update: {}, create: tx });
  }

  await prisma.siteSetting.upsert({
    where: { key: 'hero_cms' },
    update: {},
    create: {
      key: 'hero_cms',
      valueJson: {
        badge: 'نسل جدید دعوت‌نامه‌های دیجیتال تعاملی',
        headline: 'هر دعوت، یک تجربه خاص',
        subheadline: 'دعوت‌نامه آنلاین خودت رو بساز و با یک لینک، لحظه‌هات رو به اشتراک بذار. بدون نیاز به دانش طراحی، در کمتر از ۳ دقیقه دعوت‌نامه‌ای در حد یک وب‌سایت اختصاصی خلق کن.',
        announcement: 'پلتفرم یکپارچه نوا — متصل به دیتابیس، پنل کاربری و داشبورد مدیریت مرکزی',
      },
    },
  });

  const defaultSections = [
    { id: 'cover', label: 'تصویر کاور و عنوان مراسم', enabled: true },
    { id: 'hosts', label: 'اسامی میزبان‌ها', enabled: true },
    { id: 'message', label: 'متن دعوت', enabled: true },
    { id: 'datetime', label: 'تاریخ و ساعت', enabled: true },
    { id: 'countdown', label: 'شمارش معکوس', enabled: true },
    { id: 'venue', label: 'مکان مراسم و مسیریابی', enabled: true },
    { id: 'gallery', label: 'گالری تصاویر', enabled: true },
    { id: 'extra', label: 'اطلاعات تکمیلی', enabled: true },
    { id: 'rsvp', label: 'دکمه و فرم تأیید حضور', enabled: true },
  ];

  const sampleInvitations = [
    {
      slug: 'sara-amirali',
      userId: user.id,
      status: 'published',
      views: 342,
      occasion: 'wedding',
      occasionLabel: 'عروسی',
      title: 'جشن پیوند سارا و امیرعلی',
      subtitle: 'به نام عشق و آغاز فردایی روشن',
      hosts: 'خانواده‌های رادمنش و کیانی',
      bodyText: 'در زیباترین شب زندگی‌مان، حضور گرم شما عزیزان روشنی‌بخش محفل عشق ما خواهد بود. با افتخار شما را به جشن پیوندمان دعوت می‌کنیم.',
      dateText: 'پنج‌شنبه ۲۵ اردیبهشت ۱۴۰۴',
      timeText: 'ساعت ۱۹:۰۰ الی ۲۳:۳۰',
      targetDateISO: new Date(Date.now() + 18 * 86400000).toISOString(),
      venueName: 'عمارت باغ فردوس',
      venueAddress: 'تهران، خیابان ولیعصر، نرسیده به تجریش، باغ فردوس، تالار آینه',
      extraInfo: 'پوشش پیشنهادی: رسمی • پارکینگ اختصاصی رایگان مهیاست.',
      coverUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
      galleryJson: ['https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=600&q=80', 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=600&q=80'],
      styleJson: { bgColor: '#FAF8F5', primaryColor: '#9A7B4F', accentColor: '#EAE2D6', textColor: '#1C1917', fontFamily: 'IRANYekan', fontSize: 16, fontWeight: 400, lineHeight: 1.9, textAlign: 'center', buttonStyle: 'pill', borderStyle: 'double', borderRadius: 24, coverStyle: 'arch' },
      sectionsJson: defaultSections,
    },
    {
      slug: 'mahsa-kian',
      userId: user.id,
      status: 'published',
      views: 218,
      occasion: 'engagement',
      occasionLabel: 'نامزدی',
      title: 'جشن نامزدی مهسا و کیان',
      subtitle: 'و عشق آغاز شد...',
      hosts: 'با حضور خانواده‌های محترم',
      bodyText: 'با قلبی سرشار از شادی و امید، شما عزیزان را به جشن نامزدی خود دعوت می‌کنیم تا در کنار هم خاطره‌ای شیرین و ماندگار رقم بزنیم.',
      dateText: 'چهارشنبه ۱۷ اردیبهشت ۱۴۰۴',
      timeText: 'ساعت ۱۸:۰۰ الی ۲۲:۰۰',
      targetDateISO: new Date(Date.now() + 11 * 86400000).toISOString(),
      venueName: 'باغ‌تالار رویا',
      venueAddress: 'تهران، سعادت‌آباد، بلوار دریا، کوچه گل‌ها، عمارت رویا',
      extraInfo: 'پذیرایی شام و موسیقی زنده در فضای باز باغ برگزار می‌شود.',
      coverUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80',
      galleryJson: ['https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=600&q=80'],
      styleJson: { bgColor: '#FDF8F8', primaryColor: '#9F3A4B', accentColor: '#F5E1E4', textColor: '#29171A', fontFamily: 'IRANYekan', fontSize: 16, fontWeight: 500, lineHeight: 1.85, textAlign: 'center', buttonStyle: 'pill', borderStyle: 'soft', borderRadius: 28, coverStyle: 'circle' },
      sectionsJson: defaultSections,
    },
    {
      slug: 'parsa-25',
      userId: user.id,
      status: 'published',
      views: 189,
      occasion: 'birthday',
      occasionLabel: 'تولد',
      title: 'تولد ۲۵ سالگی پارسا!',
      subtitle: 'یک شب پر از موسیقی، خنده و انرژی',
      hosts: 'به میزبانی پارسا و رفقا',
      bodyText: 'بیست‌وپنج سالگی بدون حضور بهترین دوستان هیچ لذتی نداره! بیا تا کنار هم شمع‌ها رو فوت کنیم و یک شب فراموش‌نشدنی بسازیم.',
      dateText: 'جمعه ۱۹ اردیبهشت ۱۴۰۴',
      timeText: 'ساعت ۲۰:۰۰ تا پاسی از شب',
      targetDateISO: new Date(Date.now() + 7 * 86400000).toISOString(),
      venueName: 'کافه گالری وِیو (Wave)',
      venueAddress: 'تهران، خیابان کریم‌خان، خیابان خردمند شمالی، پلاک ۴۲',
      extraInfo: 'تم رنگی آزاد • سورپرایز ویژه رأس ساعت ۲۲:۰۰!',
      coverUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80',
      galleryJson: ['https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=600&q=80'],
      styleJson: { bgColor: '#FCF8F5', primaryColor: '#C25934', accentColor: '#F5E3D8', textColor: '#1F1612', fontFamily: 'IRANYekan', fontSize: 16, fontWeight: 500, lineHeight: 1.8, textAlign: 'center', buttonStyle: 'rounded', borderStyle: 'thin', borderRadius: 16, coverStyle: 'full' },
      sectionsJson: defaultSections,
    },
  ];

  for (const inv of sampleInvitations) {
    await prisma.invitation.upsert({ where: { slug: inv.slug }, update: {}, create: inv });
  }

  const saraInv = await prisma.invitation.findUnique({ where: { slug: 'sara-amirali' } });
  if (saraInv) {
    const count = await prisma.rsvp.count({ where: { invitationId: saraInv.id } });
    if (count === 0) {
      await prisma.rsvp.createMany({
        data: [
          { invitationId: saraInv.id, guestName: 'دکتر مریم کاظمی و همسر', status: 'attending', guestsCount: 2, message: 'با آرزوی خوشبختی و عشقی جاودانه برای هر دوی شما عزیزان.' },
          { invitationId: saraInv.id, guestName: 'آرش و نرگس بهرامی', status: 'attending', guestsCount: 3, message: 'بی‌صبرانه منتظر دیدار شما هستیم!' },
        ],
      });
    }
  }

  console.log('Seed completed successfully.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
