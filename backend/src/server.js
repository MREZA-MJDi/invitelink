require('dotenv').config();
require('express-async-errors');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const apiRoutes = require('./routes/api');
const app = express();

// Lightweight per-process abuse protection for unauthenticated write endpoints.
// For multi-instance deployments, replace with a shared Redis-backed limiter.
const rateBuckets = new Map();
function rateLimit({ windowMs, max }) {
  return (req, res, next) => {
    const key = req.ip + ':' + req.path;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now - bucket.startedAt >= windowMs) {
      rateBuckets.set(key, { startedAt: now, count: 1 });
      return next();
    }
    bucket.count += 1;
    if (bucket.count > max) {
      res.set('Retry-After', String(Math.ceil((windowMs - (now - bucket.startedAt)) / 1000)));
      return res.status(429).json({ success: false, error: 'تعداد درخواست‌ها بیش از حد مجاز است؛ کمی بعد دوباره تلاش کنید.' });
    }
    return next();
  };
}
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });
const rsvpLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 30 });
const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || '127.0.0.1';
const allowedOrigins = (process.env.CORS_ORIGINS || '').split(',').map((v) => v.trim()).filter(Boolean);
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: false }));
if (allowedOrigins.length) app.use(cors({ origin(origin, cb) { if (!origin || allowedOrigins.includes(origin)) return cb(null, true); return cb(new Error('Origin is not allowed by CORS')); }, methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.get('/api/health', (req, res) => res.json({ success: true, status: 'ok', service: 'nava-invite-backend' }));
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/public/invitations', (req, res, next) => req.method === 'POST' && req.path.endsWith('/rsvp') ? rsvpLimiter(req, res, next) : next());
app.use('/api', apiRoutes);
app.use((req, res) => res.status(404).json({ success: false, error: 'مسیر مورد نظر یافت نشد' }));
app.use((err, req, res, next) => { if (res.headersSent) return next(err); console.error('[api-error]', err); const status = Number(err.status || err.statusCode) || 500; return res.status(status >= 400 && status < 600 ? status : 500).json({ success: false, error: status >= 500 ? 'خطای داخلی سرور' : (err.message || 'درخواست نامعتبر است') }); });
const server = app.listen(PORT, HOST, () => console.log('Nava Backend listening on ' + HOST + ':' + PORT));
function shutdown(signal) { console.log(signal + ' received; closing HTTP server'); server.close(() => process.exit(0)); setTimeout(() => process.exit(1), 10000).unref(); }
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
