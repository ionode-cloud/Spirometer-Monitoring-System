function normalizeOrigin(origin) {
  return String(origin || '').trim().replace(/\/+$/, '');
}

function getAllowedOrigins() {
  const configured = (process.env.CLIENT_URL || '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  const defaults = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ];

  return Array.from(new Set([...configured, ...defaults]));
}

function isOriginAllowed(origin) {
  // Allow non-browser clients (Postman, curl, mobile/IoT controllers)
  if (!origin) return true;

  const normalized = normalizeOrigin(origin);
  const allowedOrigins = getAllowedOrigins();

  if (allowedOrigins.includes('*') || allowedOrigins.includes(normalized)) {
    return true;
  }

  // Allow localhost / 127.0.0.1 on any port during development
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized)) {
    return true;
  }

  // Allow deployed HTTPS frontend subdomains on common hosting platforms
  if (
    /^https:\/\/([a-z0-9-]+\.)*(ionode\.cloud|vercel\.app|netlify\.app|onrender\.com|pages\.dev|railway\.app)$/i.test(
      normalized
    )
  ) {
    return true;
  }

  return false;
}

const corsOptions = {
  origin(origin, callback) {
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true,
  optionsSuccessStatus: 204,
};

module.exports = {
  corsOptions,
  getAllowedOrigins,
  isOriginAllowed,
};
