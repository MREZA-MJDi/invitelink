# Nava Invite — Full-Stack Dockerized Platform (v2)

پلتفرم یکپارچه دعوت‌نامه آنلاین **نوا (Nava Invite)** شامل:
- **هویت بصری کامل عمومی (Public Identity):** صفحه لندینگ، گالری ۱۰ قالب با فیلترهای استاندارد، ۶ نمونه کامل، سازنده تعاملی دعوت‌نامه (ویرایش متن، تایپوگرافی، پالت رنگی، گالری تصاویر، مدیریت بخش‌ها)، پیش‌نمایش زنده موبایل و دسکتاپ، و صفحه عمومی مهمان با ثبت RSVP واقعی.
- **فونت لوکال ایران‌یکان (IRANYekan) بدون وابستگی به CDN:** کافی است فایل‌های فونت (`IRANYekanWebRegular.woff2`، `IRANYekanWebMedium.woff2`، `IRANYekanWebBold.woff2`، `IRANYekanWebExtraBold.woff2`، `IRANYekanWebBlack.woff2`) را در پوشه `frontend/public/fonts/` قرار دهید.
- **ورود و ثبت‌نام استاندارد (Standard Auth):** احراز هویت JWT، ثبت‌نام کاربر جدید، ورود سریع دمو، و تفکیک نقش `USER` و `ADMIN`.
- **داشبورد کاربر و ادمین:** اتصال کامل با REST API استاندارد و کوئری‌های فیلتردار، صفحه‌بندی و دیتابیس PostgreSQL + Prisma.

## راه‌اندازی سریع با Docker

1. فایل‌های فونت ایران‌یکان را داخل `frontend/public/fonts/` کپی کنید (راهنمای نام فایل‌ها در `frontend/public/fonts/README.txt` موجود است).
2. دستور زیر را اجرا کنید:

```bash
cp .env.example .env
docker compose up -d --build
```

- **سایت و فرانت‌اند:** `http://localhost`
- **API بک‌اند:** `http://localhost:4000/api`
- **اکانت ادمین:** `admin@nava.invite` / `Admin@12345`
- **اکانت کاربر:** `user@nava.invite` / `User@12345`
