// /api/auth — accounts: sign up, log in, log out, current user.
// Two roles: "customer" (buys) and "smuggler" (runs the den). Becoming a smuggler
// needs the secret guild code, so not every visitor can manage the catalog.
import { Router } from 'express';
import crypto from 'node:crypto';
import { readAll, update, newId } from '../lib/db.js';
import { hashPassword, verifyPassword } from '../lib/passwords.js';
import { validateRegistration, hasErrors } from '../lib/validate.js';
import { issueToken, revokeToken, readToken, requireLogin } from '../middleware/auth.js';
import { HttpError, asyncRoute } from '../middleware/errors.js';

const router = Router();
const GUILD_CODE = process.env.GUILD_CODE || 'toothless';

// What the API sends back about a user: never the password hash.
const publicUser = ({ id, username, displayName, role, createdAt }) => ({ id, username, displayName, role, createdAt });

function guildCodeMatches(input) {
  const a = Buffer.from(String(input ?? ''));
  const b = Buffer.from(GUILD_CODE);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

router.post('/register', asyncRoute(async (req, res) => {
  const { value, errors } = validateRegistration(req.body);
  if (value.role === 'smuggler' && !guildCodeMatches(req.body?.guildCode)) {
    errors.guildCode = 'Wrong guild code. Only real smugglers know it.';
  }
  if (hasErrors(errors)) throw new HttpError(400, 'Invalid sign-up', errors);

  const user = await update('users', (users) => {
    if (users.some((u) => u.username === value.username)) {
      throw new HttpError(409, 'This username is already taken', { username: 'This username is already taken' });
    }
    const created = {
      id: newId('usr'),
      username: value.username,
      displayName: value.displayName,
      role: value.role,
      passwordHash: hashPassword(value.password),
      createdAt: new Date().toISOString(),
    };
    return { items: [...users, created], result: created };
  });

  res.status(201).json({ token: issueToken(user), user: publicUser(user) });
}));

router.post('/login', asyncRoute(async (req, res) => {
  const username = String(req.body?.username || '').trim().toLowerCase();
  const user = (await readAll('users')).find((u) => u.username === username);
  // Same message for "unknown user" and "wrong password": don't reveal which accounts exist.
  if (!user || !verifyPassword(req.body?.password, user.passwordHash)) {
    throw new HttpError(401, 'Wrong username or password. The Outcasts are watching you...');
  }
  res.json({ token: issueToken(user), user: publicUser(user) });
}));

router.post('/logout', (req, res) => {
  const token = readToken(req);
  if (token) revokeToken(token);
  res.status(204).end();
});

router.get('/me', requireLogin, (req, res) => {
  res.json({ user: req.user });
});

export default router;
