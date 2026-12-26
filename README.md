# Nava Invite

پلتفرم ساخت و انتشار دعوت‌نامه آنلاین با رابط React، API مبتنی بر Express و پایگاه داده PostgreSQL از طریق Prisma.

## اجزای پروژه

- `frontend/`: رابط React و Vite؛ فونت‌های ایران‌یکان به‌صورت local در `public/fonts`.
- `backend/`: REST API، احراز هویت JWT و دسترسی داده با Prisma.
- `docker-compose.yml`: اجرای مستقل سرویس‌ها در شبکه داخلی Docker.

## پیش‌نیازها

- Node.js 20 یا بالاتر
- PostgreSQL 16
- Docker Engine و Docker Compose Plugin (برای اجرای Compose)

## راه‌اندازی با Docker Compose

1. فایل محیطی بسازید:

```bash
cp .env.example .env
```

2. مقادیر `POSTGRES_PASSWORD`، `JWT_SECRET` و `LICENSE_SIGNING_SECRET` را با مقادیر تصادفی و مستقل جایگزین کنید. از رمزهای نمونه استفاده نکنید.

3. اعتبارسنجی و اجرا:

```bash
docker compose config
docker compose up -d --build
docker compose logs -f backend
```

وب‌سایت روی `http://localhost:8084` منتشر می‌شود. API از مسیر هم‌مبدأ `/api` در دسترس است. Backend و PostgreSQL پورت عمومی میزبان ندارند و فقط در شبکه داخلی Compose هستند.

در مخزن فعلی هنوز Prisma migrationهای versioned وجود ندارد. برای Production موجود، چرخه مهاجرت کامل نشده است: ابتدا باید migration اولیه و baseline متناسب با schema واقعی دیتابیس تهیه و روی clone دیتابیس تست شود؛ تا آن زمان از اجرای خودکار `db push` یا هر دستور تغییر schema در startup خودداری کنید. هرگز `--accept-data-loss` را در Production اجرا نکنید.

## اجرای دستی Backend

```bash
cd backend
npm install
npx prisma generate
```

مقادیر `DATABASE_URL` و `JWT_SECRET` را در محیط اجرا تنظیم کنید. در Production، مقدار JWT_SECRET باید حداقل ۳۲ کاراکتر تصادفی باشد.

```bash
# فقط برای دیتابیس خالی/محیط توسعه:
npx prisma db push
npm start
```

## داده‌های نمونه

`npm run seed:demo` فقط برای محیط توسعه و دیتابیس آزمایشی است. Seed شامل حساب‌های نمایشی و داده‌های نمونه است؛ اجرای آن در Production مسدود شده است.

## سلامت سرویس

`GET /api/health` وضعیت پاسخ‌گویی API را برمی‌گرداند.

## نکات امنیتی و محدودیت‌های فعلی

- فایل `.env` را commit نکنید.
- رمز دیتابیس، JWT و کلیدهای امضا باید مستقل و تصادفی باشند.
- Backend و PostgreSQL نباید مستقیماً روی اینترنت منتشر شوند.
- در مخزن فعلی پوشه Prisma migrations وجود ندارد؛ برای چرخه انتشار schema در Production باید migrationهای بازبینی‌شده اضافه شوند.
