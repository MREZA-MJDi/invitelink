const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const templates = [
  {
    slug: "nava-secret-heart-pin", name: "قلب رمزدار", occasion: "valentine", occasionLabel: "ولنتاین",
    style: "عاشقانه", colorTag: "شرابی", badge: "تجربه ویژه", popularity: 120,
    priceToman: 0, isFeatured: true, coverUrl: "/templates/nava/secret-heart-pin.svg", description: "قالب تعاملی قلب رمزدار با هویت بصری مستقل و قابل شخصی‌سازی در استودیو نوا.", configJson: {"previewBg":"#190d20","primaryColor":"#e72d67","accentColor":"#ffb5c8","textColor":"#FFF8F4","fontFamily":"IRANYekan","coverStyle":"arch","borderStyle":"double","borderRadius":24,"buttonStyle":"pill"}
  },
  {
    slug: "nava-bit-love-mail", name: "پاکت پیکسلی", occasion: "date", occasionLabel: "قرار عاشقانه",
    style: "مدرن", colorTag: "صورتی", badge: "تجربه ویژه", popularity: 119,
    priceToman: 0, isFeatured: true, coverUrl: "/templates/nava/bit-love-mail.svg", description: "قالب تعاملی پاکت پیکسلی با هویت بصری مستقل و قابل شخصی‌سازی در استودیو نوا.", configJson: {"previewBg":"#9ed8ff","primaryColor":"#ec5b9c","accentColor":"#fff0f7","textColor":"#FFF8F4","fontFamily":"IRANYekan","coverStyle":"arch","borderStyle":"double","borderRadius":24,"buttonStyle":"pill"}
  },
  {
    slug: "nava-analog-memory", name: "آلبوم خاطرات", occasion: "anniversary", occasionLabel: "سالگرد",
    style: "کلاسیک", colorTag: "هلویی", badge: "تجربه ویژه", popularity: 118,
    priceToman: 0, isFeatured: true, coverUrl: "/templates/nava/analog-memory.svg", description: "قالب تعاملی آلبوم خاطرات با هویت بصری مستقل و قابل شخصی‌سازی در استودیو نوا.", configJson: {"previewBg":"#291b17","primaryColor":"#c58a60","accentColor":"#f2d1ad","textColor":"#FFF8F4","fontFamily":"IRANYekan","coverStyle":"arch","borderStyle":"double","borderRadius":24,"buttonStyle":"pill"}
  },
  {
    slug: "nava-scratch-ticket", name: "بلیت سورپرایز", occasion: "birthday", occasionLabel: "تولد",
    style: "صمیمی", colorTag: "طلایی", badge: "تجربه ویژه", popularity: 117,
    priceToman: 0, isFeatured: true, coverUrl: "/templates/nava/scratch-ticket.svg", description: "قالب تعاملی بلیت سورپرایز با هویت بصری مستقل و قابل شخصی‌سازی در استودیو نوا.", configJson: {"previewBg":"#28134d","primaryColor":"#a86bff","accentColor":"#ffc56b","textColor":"#FFF8F4","fontFamily":"IRANYekan","coverStyle":"arch","borderStyle":"double","borderRadius":24,"buttonStyle":"pill"}
  },
  {
    slug: "nava-escape-room", name: "اتاق فرار", occasion: "party", occasionLabel: "مهمانی دوستانه",
    style: "مدرن", colorTag: "طلایی", badge: "تجربه ویژه", popularity: 116,
    priceToman: 0, isFeatured: false, coverUrl: "/templates/nava/escape-room.svg", description: "قالب تعاملی اتاق فرار با هویت بصری مستقل و قابل شخصی‌سازی در استودیو نوا.", configJson: {"previewBg":"#171719","primaryColor":"#d19b54","accentColor":"#ffe0a2","textColor":"#FFF8F4","fontFamily":"IRANYekan","coverStyle":"arch","borderStyle":"double","borderRadius":24,"buttonStyle":"pill"}
  },
  {
    slug: "nava-retro-cassette", name: "نوار خاطره", occasion: "anniversary", occasionLabel: "سالگرد",
    style: "نوستالژیک", colorTag: "صورتی", badge: "تجربه ویژه", popularity: 115,
    priceToman: 0, isFeatured: false, coverUrl: "/templates/nava/retro-cassette.svg", description: "قالب تعاملی نوار خاطره با هویت بصری مستقل و قابل شخصی‌سازی در استودیو نوا.", configJson: {"previewBg":"#102c4a","primaryColor":"#f18cbd","accentColor":"#8ce9ff","textColor":"#FFF8F4","fontFamily":"IRANYekan","coverStyle":"arch","borderStyle":"double","borderRadius":24,"buttonStyle":"pill"}
  },
  {
    slug: "nava-travel-map", name: "نقشه سفر", occasion: "family", occasionLabel: "دورهمی خانوادگی",
    style: "ماجراجویانه", colorTag: "هلویی", badge: "تجربه ویژه", popularity: 114,
    priceToman: 0, isFeatured: false, coverUrl: "/templates/nava/travel-map.svg", description: "قالب تعاملی نقشه سفر با هویت بصری مستقل و قابل شخصی‌سازی در استودیو نوا.", configJson: {"previewBg":"#c9a47e","primaryColor":"#bd5b3b","accentColor":"#f9e3c6","textColor":"#FFF8F4","fontFamily":"IRANYekan","coverStyle":"arch","borderStyle":"double","borderRadius":24,"buttonStyle":"pill"}
  },
  {
    slug: "nava-hacker-terminal", name: "ترمینال هکری", occasion: "custom", occasionLabel: "اختصاصی",
    style: "تکنولوژیک", colorTag: "سبز", badge: "تجربه ویژه", popularity: 113,
    priceToman: 0, isFeatured: false, coverUrl: "/templates/nava/hacker-terminal.svg", description: "قالب تعاملی ترمینال هکری با هویت بصری مستقل و قابل شخصی‌سازی در استودیو نوا.", configJson: {"previewBg":"#031b1b","primaryColor":"#00e6bd","accentColor":"#a7ffe9","textColor":"#FFF8F4","fontFamily":"IRANYekan","coverStyle":"arch","borderStyle":"double","borderRadius":24,"buttonStyle":"pill"}
  },
  {
    slug: "nava-bloom-garden", name: "باغ شکوفه‌ها", occasion: "wedding", occasionLabel: "عروسی",
    style: "رمانتیک", colorTag: "صورتی", badge: "تجربه ویژه", popularity: 112,
    priceToman: 0, isFeatured: false, coverUrl: "/templates/nava/bloom-garden.svg", description: "قالب تعاملی باغ شکوفه‌ها با هویت بصری مستقل و قابل شخصی‌سازی در استودیو نوا.", configJson: {"previewBg":"#a9d8e8","primaryColor":"#e978a7","accentColor":"#fff1d2","textColor":"#FFF8F4","fontFamily":"IRANYekan","coverStyle":"arch","borderStyle":"double","borderRadius":24,"buttonStyle":"pill"}
  },
  {
    slug: "nava-three-d-tarot", name: "تاروت سه‌بعدی", occasion: "date", occasionLabel: "قرار عاشقانه",
    style: "لوکس", colorTag: "سرمه‌ای", badge: "تجربه ویژه", popularity: 111,
    priceToman: 0, isFeatured: false, coverUrl: "/templates/nava/three-d-tarot.svg", description: "قالب تعاملی تاروت سه‌بعدی با هویت بصری مستقل و قابل شخصی‌سازی در استودیو نوا.", configJson: {"previewBg":"#17123e","primaryColor":"#a98bff","accentColor":"#f6d18b","textColor":"#FFF8F4","fontFamily":"IRANYekan","coverStyle":"arch","borderStyle":"double","borderRadius":24,"buttonStyle":"pill"}
  },
  {
    slug: "nava-scrapbook", name: "دفتر خاطرات", occasion: "family", occasionLabel: "دورهمی خانوادگی",
    style: "کلاسیک", colorTag: "هلویی", badge: "تجربه ویژه", popularity: 110,
    priceToman: 0, isFeatured: false, coverUrl: "/templates/nava/scrapbook.svg", description: "قالب تعاملی دفتر خاطرات با هویت بصری مستقل و قابل شخصی‌سازی در استودیو نوا.", configJson: {"previewBg":"#d9b99b","primaryColor":"#ad6849","accentColor":"#fff0d9","textColor":"#FFF8F4","fontFamily":"IRANYekan","coverStyle":"arch","borderStyle":"double","borderRadius":24,"buttonStyle":"pill"}
  },
  {
    slug: "nava-surprise-wheel", name: "گردونه سورپرایز", occasion: "birthday", occasionLabel: "تولد",
    style: "شاد", colorTag: "بنفش", badge: "تجربه ویژه", popularity: 109,
    priceToman: 0, isFeatured: false, coverUrl: "/templates/nava/surprise-wheel.svg", description: "قالب تعاملی گردونه سورپرایز با هویت بصری مستقل و قابل شخصی‌سازی در استودیو نوا.", configJson: {"previewBg":"#1d1245","primaryColor":"#b35dff","accentColor":"#ffcb63","textColor":"#FFF8F4","fontFamily":"IRANYekan","coverStyle":"arch","borderStyle":"double","borderRadius":24,"buttonStyle":"pill"}
  }
];

async function main() {
  for (const template of templates) {
    await prisma.template.upsert({
      where: { slug: template.slug },
      update: {
        name: template.name, occasion: template.occasion, occasionLabel: template.occasionLabel,
        style: template.style, colorTag: template.colorTag, badge: template.badge,
        popularity: template.popularity, coverUrl: template.coverUrl,
        description: template.description, configJson: template.configJson,
        isActive: true, isFeatured: template.isFeatured,
      },
      create: template,
    });
  }
  process.stdout.write('Synced 12 NAVA premium templates.\\n');
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => prisma.$disconnect());
