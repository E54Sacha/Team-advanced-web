// Session tokens for logged-in users (customers and smugglers).
// Tokens live in memory: restarting the server logs everyone out, which is fine for this project.
import crypto from 'node:crypto';
import { HttpError } from './errors.js';

const TOKEN_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const sessions = new Map(); // token -> { user: { id, username, displayName, role }, expires }

export function issueToken(user) {
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, {
    user: { id: user.id, username: user.username, displayName: user.displayName, role: user.role },
    expires: Date.now() + TOKEN_TTL_MS,
  });
  return token;
}

export function revokeToken(token) {
  sessions.delete(token);
}

export function readToken(req) {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

/** Returns the logged-in user of this request, or null. */
export function currentUser(req) {
  const token = readToken(req);
  const session = token && sessions.get(token);
  if (!session) return null;
  if (session.expires < Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session.user;
}

// Attaches req.user (or null) to every request so routes can check it.
export function attachUser(req, _res, next) {
  req.user = currentUser(req);
  next();
}

export function requireLogin(req, _res, next) {
  if (!req.user) return next(new HttpError(401, 'Please log in first'));
  next();
}

export function requireSmuggler(req, _res, next) {
  if (!req.user) return next(new HttpError(401, 'Smuggler login required'));
  if (req.user.role !== 'smuggler') return next(new HttpError(403, 'Only smugglers can do that'));
  next();
}
