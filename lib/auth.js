/**
 * lib/auth.js — Stateless HMAC-SHA256 signed tokens & role middleware
 */
const crypto = require('crypto');

const SECRET = process.env.AUTH_SECRET || (() => {
  console.warn('⚠️  AUTH_SECRET not set in .env — using ephemeral dev secret.');
  return crypto.randomBytes(32).toString('hex');
})();

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input) {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function signAuthToken(user) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(JSON.stringify({
    id: user.id,
    username: user.username,
    role: user.role || 'student',
    exp: Date.now() + TOKEN_TTL_MS
  }));
  const sig = crypto
    .createHmac('sha256', SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${sig}`;
}

function verifyAuthToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts;

  const expectedSig = crypto
    .createHmac('sha256', SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const data = JSON.parse(base64UrlDecode(payload));
    if (!data || !data.id || !data.exp || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

function extractBearer(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function optionalAuth(req, res, next) {
  const token = extractBearer(req);
  if (token) {
    req.user = verifyAuthToken(token);
  }
  next();
}

function requireAuth(req, res, next) {
  const token = extractBearer(req);
  const decoded = verifyAuthToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Authentication required. Please sign in again.' });
  }
  req.user = decoded;
  next();
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Teacher privileges required.' });
    }
    next();
  };
}

module.exports = {
  signAuthToken,
  verifyAuthToken,
  optionalAuth,
  requireAuth,
  requireRole
};
