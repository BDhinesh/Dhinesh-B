import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { DB_PATH, db, getSetting, initDatabase, logActivity, setSetting } from './server/db.ts';
import { CATEGORIES } from './server/seedData.ts';
import {
  checkRateLimit,
  clearRateLimit,
  generateSessionToken,
  generateShortSlug,
  generateTotpSecret,
  getTotpCurrentCode,
  hashPassword,
  hashToken,
  verifyPassword,
  verifyTotpCode,
} from './server/security.ts';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'owner';
}

interface AuthedRequest extends Request {
  authUser?: AuthUser;
}

initDatabase();

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '12mb' }));

function getClientIp(req: Request): string {
  return (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
}

function extractBearerUser(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next();
  }
  const token = header.slice(7).trim();
  if (!token) return next();

  const tokenHash = hashToken(token);
  const nowMs = Date.now();
  const session = db
    .prepare(
      `SELECT s.user_id, s.role, s.expires_at, u.name, u.email, u.status
       FROM sessions s
       LEFT JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as
    | {
        user_id: string;
        role: 'user' | 'owner';
        expires_at: number;
        name: string | null;
        email: string | null;
        status: string | null;
      }
    | undefined;

  if (!session || session.expires_at <= nowMs) {
    if (session) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    }
    return next();
  }

  if (session.status === 'suspended') {
    return next();
  }

  req.authUser = {
    id: session.user_id,
    name: session.name || 'Owner',
    email: session.email || 'owner@v3lovecraft.local',
    role: session.role,
  };
  next();
}

function requireUser(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.authUser) {
    return res.status(401).json({ error: 'Please sign in to access your account.' });
  }
  next();
}

function requireOwner(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.authUser) {
    return res.status(401).json({ error: 'Owner authentication required.' });
  }
  if (req.authUser.role !== 'owner') {
    return res.status(403).json({ error: 'Private owner access only.' });
  }
  next();
}

app.use('/api', extractBearerUser);

// -------------------- PUBLIC BOOTSTRAP & COMMUNITY --------------------
app.get('/api/bootstrap', (req, res) => {
  if (req.query.trackVisit === '1') {
    const current = Number(getSetting('total_visitors', '0')) || 0;
    setSetting('total_visitors', String(current + 1));
  }

  const templates = db
    .prepare(
      `SELECT id, category, title, description, tool_type, accent_color, artwork_key, sample_payload_json
       FROM templates WHERE active = 1 ORDER BY category ASC, title ASC`
    )
    .all();

  const music = db
    .prepare(
      `SELECT id, title, artist, mood, synth_preset, tempo_ms, notes_json
       FROM music_tracks WHERE active = 1 ORDER BY created_at ASC`
    )
    .all();

  res.json({
    categories: CATEGORIES,
    templates,
    music,
    settings: {
      announcement: getSetting('announcement'),
      defaultLanguage: getSetting('default_language', 'en'),
      maxPhotosPerProject: Number(getSetting('max_photos_per_project', '5')) || 5,
      maintenanceMode: getSetting('maintenance_mode', 'false') === 'true',
    },
  });
});

app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body ?? {};
  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof message !== 'string' ||
    name.trim().length < 2 ||
    !email.includes('@') ||
    message.trim().length < 5
  ) {
    return res.status(400).json({ error: 'Please enter a valid name, email, and message.' });
  }
  const id = `msg-${crypto.randomBytes(6).toString('hex')}`;
  db.prepare(
    'INSERT INTO contact_messages (id, name, email, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, name.trim().slice(0, 120), email.trim().slice(0, 160), message.trim().slice(0, 2000), 'unread', new Date().toISOString());
  logActivity(email.trim(), 'contact_message', 'Submitted contact inquiry');
  res.status(201).json({ ok: true });
});

app.post('/api/reports', (req, res) => {
  const { slug, reason, reporterEmail } = req.body ?? {};
  if (typeof slug !== 'string' || typeof reason !== 'string' || reason.trim().length < 4) {
    return res.status(400).json({ error: 'Please provide a valid reason.' });
  }
  const id = `rep-${crypto.randomBytes(6).toString('hex')}`;
  db.prepare(
    'INSERT INTO reports (id, creation_slug, reason, reporter_email, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    id,
    slug.trim().slice(0, 80),
    reason.trim().slice(0, 600),
    typeof reporterEmail === 'string' ? reporterEmail.trim().slice(0, 160) : '',
    'open',
    new Date().toISOString()
  );
  logActivity('visitor', 'content_report', `Reported creation ${slug.trim().slice(0, 40)}`);
  res.status(201).json({ ok: true });
});

// -------------------- PUBLIC USER AUTH (OPTIONAL) --------------------
app.post('/api/auth/register', (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return res.status(429).json({ error: `Too many requests. Try again in ${limit.retryAfterSec}s.` });
  }

  const { name, email, password } = req.body ?? {};
  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    name.trim().length < 2 ||
    !email.includes('@') ||
    password.length < 6
  ) {
    return res.status(400).json({ error: 'Name, valid email, and password (min 6 chars) are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const userId = `usr-${crypto.randomBytes(6).toString('hex')}`;
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, status, created_at)
     VALUES (?, ?, ?, ?, 'user', 'active', ?)`
  ).run(userId, name.trim().slice(0, 80), normalizedEmail, hashPassword(password), now);

  const token = generateSessionToken();
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, role, expires_at, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(hashToken(token), userId, 'user', expiresAt, now);

  logActivity(normalizedEmail, 'user_register', 'Created free V3LOVECRAFT account');
  res.status(201).json({
    token,
    user: { id: userId, name: name.trim(), email: normalizedEmail, role: 'user' },
  });
});

app.post('/api/auth/login', (req, res) => {
  const ip = getClientIp(req);
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const rate = checkRateLimit(`login:${ip}:${normalizedEmail}`, 6, 15 * 60 * 1000);
  if (!rate.allowed) {
    return res.status(429).json({ error: `Too many login attempts. Retry in ${rate.retryAfterSec}s.` });
  }

  const user = db
    .prepare('SELECT id, name, email, password_hash, role, status FROM users WHERE email = ?')
    .get(normalizedEmail) as
    | {
        id: string;
        name: string;
        email: string;
        password_hash: string;
        role: 'user' | 'owner';
        status: string;
      }
    | undefined;

  if (!user || user.role === 'owner' || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  if (user.status === 'suspended') {
    return res.status(403).json({ error: 'This account is currently suspended.' });
  }

  clearRateLimit(`login:${ip}:${normalizedEmail}`);
  const token = generateSessionToken();
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, role, expires_at, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(hashToken(token), user.id, 'user', expiresAt, new Date().toISOString());

  logActivity(user.email, 'user_login', 'Signed into personal dashboard');
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

app.post('/api/auth/logout', (req: AuthedRequest, res) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    if (token) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
    }
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', requireUser, (req: AuthedRequest, res) => {
  const user = req.authUser!;
  const favorites = db
    .prepare('SELECT template_id FROM favorites WHERE user_id = ?')
    .all(user.id) as Array<{ template_id: string }>;

  const creations = db
    .prepare(
      `SELECT id, slug, type, title, recipient_name, photo_count, views_count,
              CASE WHEN passcode_hash IS NOT NULL THEN 1 ELSE 0 END as has_passcode,
              created_at, updated_at
       FROM creations WHERE user_id = ? ORDER BY updated_at DESC`
    )
    .all(user.id);

  res.json({
    user,
    favoriteIds: favorites.map((f) => f.template_id),
    creations,
  });
});

app.post('/api/favorites/toggle', requireUser, (req: AuthedRequest, res) => {
  const { templateId } = req.body ?? {};
  if (typeof templateId !== 'string' || !templateId) {
    return res.status(400).json({ error: 'templateId required.' });
  }
  const userId = req.authUser!.id;
  const existing = db
    .prepare('SELECT id FROM favorites WHERE user_id = ? AND template_id = ?')
    .get(userId, templateId) as { id: string } | undefined;

  if (existing) {
    db.prepare('DELETE FROM favorites WHERE id = ?').run(existing.id);
    return res.json({ favorited: false });
  }
  const id = `fav-${crypto.randomBytes(6).toString('hex')}`;
  db.prepare(
    'INSERT INTO favorites (id, user_id, template_id, created_at) VALUES (?, ?, ?, ?)'
  ).run(id, userId, templateId, new Date().toISOString());
  res.json({ favorited: true });
});

// -------------------- CREATIONS & SHARE LINKS (100% FREE) --------------------
app.post('/api/creations', (req: AuthedRequest, res) => {
  const { id, type, title, recipientName, payload, passcode, photoCount } = req.body ?? {};
  const allowedTypes = ['birthday', 'letter', 'card', 'animation', 'story', 'memory', 'surprise'];
  if (!allowedTypes.includes(type) || typeof title !== 'string' || !payload || typeof payload !== 'object') {
    return res.status(400).json({ error: 'Invalid creation payload.' });
  }

  // Strip any accidental passcode text from payload before storing
  const sanitizedPayload = { ...payload };
  delete sanitizedPayload.passcode;

  const now = new Date().toISOString();
  const safePhotos = Math.min(10, Math.max(0, Number(photoCount) || 0));
  const passcodeHash =
    typeof passcode === 'string' && passcode.trim().length > 0
      ? hashPassword(passcode.trim())
      : null;

  if (typeof id === 'string' && id.trim().length > 0 && req.authUser) {
    const existing = db
      .prepare('SELECT id, slug, user_id, passcode_hash FROM creations WHERE id = ?')
      .get(id) as { id: string; slug: string; user_id: string | null; passcode_hash: string | null } | undefined;

    if (existing && existing.user_id === req.authUser.id) {
      const nextPasscodeHash =
        passcode === '' ? null : passcodeHash ?? existing.passcode_hash;
      db.prepare(
        `UPDATE creations
         SET type = ?, title = ?, recipient_name = ?, payload_json = ?, passcode_hash = ?, photo_count = ?, updated_at = ?
         WHERE id = ? AND user_id = ?`
      ).run(
        type,
        title.trim().slice(0, 120),
        (typeof recipientName === 'string' ? recipientName : 'Someone Special').trim().slice(0, 80),
        JSON.stringify(sanitizedPayload),
        nextPasscodeHash,
        safePhotos,
        now,
        existing.id,
        req.authUser.id
      );
      logActivity(req.authUser.email, 'update_creation', `Updated ${type}: ${title.trim().slice(0, 40)}`);
      return res.json({ id: existing.id, slug: existing.slug, hasPasscode: Boolean(nextPasscodeHash) });
    }
  }

  const newId = `cr-${crypto.randomBytes(6).toString('hex')}`;
  const prefix = type === 'birthday' ? 'birthday' : type === 'letter' ? 'letter' : type;
  const slug = generateShortSlug(prefix);

  db.prepare(
    `INSERT INTO creations (id, slug, user_id, type, title, recipient_name, payload_json, passcode_hash, photo_count, views_count, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
  ).run(
    newId,
    slug,
    req.authUser ? req.authUser.id : null,
    type,
    title.trim().slice(0, 120),
    (typeof recipientName === 'string' ? recipientName : 'Someone Special').trim().slice(0, 80),
    JSON.stringify(sanitizedPayload),
    passcodeHash,
    safePhotos,
    now,
    now
  );

  logActivity(req.authUser?.email || 'guest', 'create_project', `Created ${type}: ${title.trim().slice(0, 40)}`);
  res.status(201).json({ id: newId, slug, hasPasscode: Boolean(passcodeHash) });
});

app.get('/api/creations/mine', requireUser, (req: AuthedRequest, res) => {
  const rows = db
    .prepare(
      `SELECT id, slug, type, title, recipient_name, payload_json, photo_count, views_count,
              CASE WHEN passcode_hash IS NOT NULL THEN 1 ELSE 0 END as has_passcode,
              created_at, updated_at
       FROM creations WHERE user_id = ? ORDER BY updated_at DESC`
    )
    .all(req.authUser!.id);
  res.json({ creations: rows });
});

app.delete('/api/creations/:id', requireUser, (req: AuthedRequest, res) => {
  const existing = db
    .prepare('SELECT id, user_id FROM creations WHERE id = ?')
    .get(req.params.id) as { id: string; user_id: string | null } | undefined;

  if (!existing) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  if (existing.user_id !== req.authUser!.id && req.authUser!.role !== 'owner') {
    return res.status(403).json({ error: 'You cannot delete another user’s project.' });
  }
  db.prepare('DELETE FROM creations WHERE id = ?').run(existing.id);
  res.json({ ok: true });
});

app.get('/api/creations/:slug', (req, res) => {
  const row = db
    .prepare(
      `SELECT slug, type, title, recipient_name, payload_json, passcode_hash, views_count, created_at
       FROM creations WHERE slug = ?`
    )
    .get(req.params.slug) as
    | {
        slug: string;
        type: string;
        title: string;
        recipient_name: string;
        payload_json: string;
        passcode_hash: string | null;
        views_count: number;
        created_at: string;
      }
    | undefined;

  if (!row) {
    return res.status(404).json({ error: 'Surprise link not found.' });
  }

  db.prepare('UPDATE creations SET views_count = views_count + 1 WHERE slug = ?').run(row.slug);

  if (row.passcode_hash) {
    return res.json({
      locked: true,
      slug: row.slug,
      type: row.type,
      title: row.title,
      recipientName: row.recipient_name,
      viewsCount: row.views_count + 1,
      createdAt: row.created_at,
    });
  }

  res.json({
    locked: false,
    slug: row.slug,
    type: row.type,
    title: row.title,
    recipientName: row.recipient_name,
    payload: JSON.parse(row.payload_json),
    viewsCount: row.views_count + 1,
    createdAt: row.created_at,
  });
});

app.post('/api/creations/:slug/unlock', (req, res) => {
  const ip = getClientIp(req);
  const slug = req.params.slug;
  const rate = checkRateLimit(`unlock:${slug}:${ip}`, 8, 10 * 60 * 1000);
  if (!rate.allowed) {
    return res.status(429).json({ error: `Too many passcode attempts. Retry in ${rate.retryAfterSec}s.` });
  }

  const { passcode } = req.body ?? {};
  if (typeof passcode !== 'string' || !passcode.trim()) {
    return res.status(400).json({ error: 'Please enter the secret passcode.' });
  }

  const row = db
    .prepare(
      `SELECT slug, type, title, recipient_name, payload_json, passcode_hash, views_count, created_at
       FROM creations WHERE slug = ?`
    )
    .get(slug) as
    | {
        slug: string;
        type: string;
        title: string;
        recipient_name: string;
        payload_json: string;
        passcode_hash: string | null;
        views_count: number;
        created_at: string;
      }
    | undefined;

  if (!row) {
    return res.status(404).json({ error: 'Surprise not found.' });
  }
  if (row.passcode_hash && !verifyPassword(passcode.trim(), row.passcode_hash)) {
    return res.status(401).json({ error: 'Incorrect passcode. Please try again.' });
  }

  clearRateLimit(`unlock:${slug}:${ip}`);
  res.json({
    locked: false,
    slug: row.slug,
    type: row.type,
    title: row.title,
    recipientName: row.recipient_name,
    payload: JSON.parse(row.payload_json),
    viewsCount: row.views_count,
    createdAt: row.created_at,
  });
});

// -------------------- 30-MINUTE VIDEO STREAMING STORAGE --------------------
const VIDEO_DIR = path.resolve(process.cwd(), 'data', 'videos');
fs.mkdirSync(VIDEO_DIR, { recursive: true });

const ALLOWED_VIDEO_EXT: Record<string, string> = {
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
};

app.post('/api/upload-video', (req, res) => {
  const rawExt = String(req.headers['x-file-ext'] || 'mp4')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const ext = ALLOWED_VIDEO_EXT[rawExt] ? rawExt : 'mp4';
  const filename = `vid-${crypto.randomBytes(8).toString('hex')}.${ext}`;
  const destPath = path.join(VIDEO_DIR, filename);

  const maxBytes = 600 * 1024 * 1024; // up to 600MB for 30-minute videos
  let received = 0;
  let aborted = false;

  const writeStream = fs.createWriteStream(destPath);

  req.on('data', (chunk: Buffer) => {
    if (aborted) return;
    received += chunk.length;
    if (received > maxBytes) {
      aborted = true;
      writeStream.destroy();
      fs.unlink(destPath, () => {});
      if (!res.headersSent) {
        res.status(413).json({ error: 'Video exceeds 600 MB limit. Try a YouTube or Google Drive link instead.' });
      }
      req.destroy();
    }
  });

  req.on('error', () => {
    if (aborted) return;
    aborted = true;
    writeStream.destroy();
    fs.unlink(destPath, () => {});
    if (!res.headersSent) {
      res.status(500).json({ error: 'Video upload stream failed.' });
    }
  });

  writeStream.on('error', () => {
    if (aborted) return;
    aborted = true;
    fs.unlink(destPath, () => {});
    if (!res.headersSent) {
      res.status(500).json({ error: 'Could not save uploaded video.' });
    }
  });

  writeStream.on('finish', () => {
    if (aborted) return;
    if (received === 0) {
      fs.unlink(destPath, () => {});
      return res.status(400).json({ error: 'Empty video file received.' });
    }
    res.status(201).json({ url: `/api/videos/${filename}`, sizeBytes: received });
  });

  req.pipe(writeStream);
});

app.get('/api/videos/:filename', (req, res) => {
  const filename = String(req.params.filename || '');
  if (!/^vid-[a-f0-9]+\.(mp4|m4v|webm|mov)$/i.test(filename)) {
    return res.status(400).json({ error: 'Invalid video filename.' });
  }
  const filePath = path.join(VIDEO_DIR, filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Video not found.' });
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const ext = path.extname(filename).slice(1).toLowerCase();
  const contentType = ALLOWED_VIDEO_EXT[ext] || 'video/mp4';
  const range = req.headers.range;

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = Math.max(0, parseInt(parts[0], 10) || 0);
    const end = parts[1] ? Math.min(fileSize - 1, parseInt(parts[1], 10)) : fileSize - 1;
    if (start >= fileSize || end < start) {
      res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
      return;
    }
    const chunkSize = end - start + 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': contentType,
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
    });
    fs.createReadStream(filePath).pipe(res);
  }
});

// -------------------- REMINDERS --------------------
app.get('/api/reminders', (req: AuthedRequest, res) => {
  const clientKey = typeof req.headers['x-client-key'] === 'string' ? req.headers['x-client-key'].slice(0, 64) : '';
  if (req.authUser) {
    const rows = db
      .prepare('SELECT id, title, person_name, occasion, event_date, notes, created_at FROM reminders WHERE user_id = ? ORDER BY event_date ASC')
      .all(req.authUser.id);
    return res.json({ reminders: rows });
  }
  if (!clientKey) {
    return res.json({ reminders: [] });
  }
  const rows = db
    .prepare('SELECT id, title, person_name, occasion, event_date, notes, created_at FROM reminders WHERE client_key = ? AND user_id IS NULL ORDER BY event_date ASC')
    .all(clientKey);
  res.json({ reminders: rows });
});

app.post('/api/reminders', (req: AuthedRequest, res) => {
  const clientKey = typeof req.headers['x-client-key'] === 'string' ? req.headers['x-client-key'].slice(0, 64) : '';
  const { title, personName, occasion, eventDate, notes } = req.body ?? {};
  if (
    typeof title !== 'string' ||
    typeof personName !== 'string' ||
    typeof eventDate !== 'string' ||
    !title.trim() ||
    !personName.trim() ||
    !eventDate.trim()
  ) {
    return res.status(400).json({ error: 'Title, person name, and date are required.' });
  }
  const id = `rem-${crypto.randomBytes(6).toString('hex')}`;
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO reminders (id, user_id, client_key, title, person_name, occasion, event_date, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    req.authUser ? req.authUser.id : null,
    req.authUser ? null : clientKey || 'guest',
    title.trim().slice(0, 100),
    personName.trim().slice(0, 80),
    (typeof occasion === 'string' ? occasion : 'Birthday').trim().slice(0, 50),
    eventDate.trim().slice(0, 32),
    typeof notes === 'string' ? notes.trim().slice(0, 300) : '',
    now
  );
  res.status(201).json({
    reminder: {
      id,
      title: title.trim(),
      person_name: personName.trim(),
      occasion: typeof occasion === 'string' ? occasion : 'Birthday',
      event_date: eventDate.trim(),
      notes: typeof notes === 'string' ? notes.trim() : '',
      created_at: now,
    },
  });
});

app.delete('/api/reminders/:id', (req: AuthedRequest, res) => {
  const clientKey = typeof req.headers['x-client-key'] === 'string' ? req.headers['x-client-key'].slice(0, 64) : '';
  const existing = db
    .prepare('SELECT id, user_id, client_key FROM reminders WHERE id = ?')
    .get(req.params.id) as { id: string; user_id: string | null; client_key: string | null } | undefined;

  if (!existing) return res.status(404).json({ error: 'Reminder not found.' });
  const authorized =
    (req.authUser && existing.user_id === req.authUser.id) ||
    (!req.authUser && existing.user_id === null && existing.client_key === clientKey);
  if (!authorized) {
    return res.status(403).json({ error: 'Not authorized to remove this reminder.' });
  }
  db.prepare('DELETE FROM reminders WHERE id = ?').run(existing.id);
  res.json({ ok: true });
});

// -------------------- PRIVATE OWNER ADMIN AUTH --------------------
function getEnvOwnerCreds(): { configured: boolean; username: string; password: string } {
  const pw = (process.env.OWNER_ADMIN_PASSWORD || '').trim();
  const user = (process.env.OWNER_ADMIN_USERNAME || 'owner').trim();
  return { configured: pw.length > 0, username: user, password: pw };
}

function getDbOwner() {
  return db
    .prepare(
      `SELECT id, name, email, password_hash, totp_secret, totp_enabled
       FROM users WHERE role = 'owner' LIMIT 1`
    )
    .get() as
    | {
        id: string;
        name: string;
        email: string;
        password_hash: string;
        totp_secret: string | null;
        totp_enabled: number;
      }
    | undefined;
}

app.get('/api/owner/status', (_req, res) => {
  const envCreds = getEnvOwnerCreds();
  const dbOwner = getDbOwner();
  res.json({
    envConfigured: envCreds.configured,
    needsSetup: !envCreds.configured && !dbOwner,
  });
});

app.post('/api/owner/setup', (req, res) => {
  const envCreds = getEnvOwnerCreds();
  if (envCreds.configured || getDbOwner()) {
    return res.status(403).json({ error: 'Owner account is already initialized.' });
  }
  const { username, password } = req.body ?? {};
  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    username.trim().length < 3 ||
    password.length < 8
  ) {
    return res.status(400).json({ error: 'Owner username (min 3 chars) and strong password (min 8 chars) required.' });
  }

  const normalized = username.trim().toLowerCase();
  const id = 'owner-primary';
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, status, totp_enabled, created_at)
     VALUES (?, ?, ?, ?, 'owner', 'active', 0, ?)`
  ).run(id, username.trim(), normalized, hashPassword(password), now);

  logActivity(normalized, 'owner_setup', 'Initialized private owner admin account');
  res.status(201).json({ ok: true });
});

app.post('/api/owner/login', (req, res) => {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`owner-login:${ip}`, 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return res.status(429).json({
      error: `Too many failed owner login attempts. Locked for ${rate.retryAfterSec}s.`,
    });
  }

  const { username, password, totpCode } = req.body ?? {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Owner username and password are required.' });
  }

  const envCreds = getEnvOwnerCreds();
  const dbOwner = getDbOwner();
  const normalizedUser = username.trim().toLowerCase();

  let validCreds = false;
  let ownerId = dbOwner?.id || 'owner-primary';
  let ownerName = dbOwner?.name || envCreds.username;
  let ownerEmail = dbOwner?.email || envCreds.username.toLowerCase();

  if (envCreds.configured) {
    const userMatch = normalizedUser === envCreds.username.toLowerCase();
    const a = Buffer.from(password);
    const b = Buffer.from(envCreds.password);
    const pwMatch = a.length === b.length && crypto.timingSafeEqual(a, b);
    validCreds = userMatch && pwMatch;
    if (validCreds && !dbOwner) {
      db.prepare(
        `INSERT OR IGNORE INTO users (id, name, email, password_hash, role, status, totp_enabled, created_at)
         VALUES (?, ?, ?, ?, 'owner', 'active', 0, ?)`
      ).run(ownerId, ownerName, ownerEmail, hashPassword(password), new Date().toISOString());
    }
  } else if (dbOwner) {
    const userMatch =
      normalizedUser === dbOwner.email.toLowerCase() ||
      normalizedUser === dbOwner.name.toLowerCase();
    validCreds = userMatch && verifyPassword(password, dbOwner.password_hash);
  }

  if (!validCreds) {
    return res.status(401).json({ error: 'Invalid owner credentials.' });
  }

  const refreshedOwner = getDbOwner();
  if (refreshedOwner && refreshedOwner.totp_enabled === 1 && refreshedOwner.totp_secret) {
    if (typeof totpCode !== 'string' || !verifyTotpCode(refreshedOwner.totp_secret, totpCode)) {
      return res.status(401).json({
        error: 'Valid 6-digit Two-Factor Authentication code is required.',
        requires2fa: true,
      });
    }
  }

  clearRateLimit(`owner-login:${ip}`);
  const token = generateSessionToken();
  const expiresAt = Date.now() + 4 * 60 * 60 * 1000; // 4-hour owner session expiration
  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, role, expires_at, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(hashToken(token), ownerId, 'owner', expiresAt, new Date().toISOString());

  logActivity(ownerEmail, 'owner_login', 'Authenticated into Private Owner Admin Panel');
  res.json({
    token,
    expiresAt,
    user: { id: ownerId, name: ownerName, email: ownerEmail, role: 'owner' },
  });
});

app.post('/api/owner/forgot-password', (req, res) => {
  const envCreds = getEnvOwnerCreds();
  if (envCreds.configured) {
    return res.json({
      mode: 'env',
      message:
        'Owner credentials are managed by server environment secrets (OWNER_ADMIN_PASSWORD). Update the secret in Settings -> Secrets and restart the server.',
    });
  }
  const dbOwner = getDbOwner();
  if (!dbOwner) {
    return res.status(404).json({ error: 'No owner account initialized yet.' });
  }
  const { totpCode, newPassword } = req.body ?? {};
  if (dbOwner.totp_enabled !== 1 || !dbOwner.totp_secret) {
    return res.json({
      mode: 'manual',
      message:
        'Two-Factor Recovery is not enabled. Set OWNER_ADMIN_PASSWORD in your server environment Secrets to override and regain immediate owner access.',
    });
  }
  if (
    typeof totpCode !== 'string' ||
    typeof newPassword !== 'string' ||
    newPassword.length < 8 ||
    !verifyTotpCode(dbOwner.totp_secret, totpCode)
  ) {
    return res.status(400).json({
      mode: 'totp',
      error: 'Enter a valid 6-digit 2FA code and a new password (min 8 chars).',
    });
  }
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
    hashPassword(newPassword),
    dbOwner.id
  );
  logActivity(dbOwner.email, 'owner_password_reset', 'Reset owner password using 2FA verification');
  res.json({ ok: true, message: 'Owner password updated. You may now log in.' });
});

// -------------------- OWNER-ONLY ADMIN CONTROLS --------------------
app.get('/api/admin/dashboard', requireOwner, (_req, res) => {
  const totalVisitors = Number(getSetting('total_visitors', '0')) || 0;
  const totalUsers = (
    db.prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'user'").get() as { cnt: number }
  ).cnt;
  const totalBirthdays = (
    db.prepare("SELECT COUNT(*) as cnt FROM creations WHERE type = 'birthday'").get() as { cnt: number }
  ).cnt;
  const totalLoveLetters = (
    db.prepare("SELECT COUNT(*) as cnt FROM creations WHERE type = 'letter'").get() as { cnt: number }
  ).cnt;
  const totalGreetingCards = (
    db.prepare("SELECT COUNT(*) as cnt FROM creations WHERE type = 'card'").get() as { cnt: number }
  ).cnt;
  const totalSavedProjects = (
    db.prepare('SELECT COUNT(*) as cnt FROM creations').get() as { cnt: number }
  ).cnt;
  const totalUploadedPhotos = (
    db.prepare('SELECT COALESCE(SUM(photo_count), 0) as total FROM creations').get() as { total: number }
  ).total;

  const statsByType = db
    .prepare('SELECT type, COUNT(*) as count, COALESCE(SUM(views_count), 0) as views FROM creations GROUP BY type')
    .all();

  const activity = db
    .prepare('SELECT id, actor, action, detail, created_at FROM activity_logs ORDER BY id DESC LIMIT 30')
    .all();

  let storageBytes = 0;
  try {
    storageBytes = fs.statSync(DB_PATH).size;
  } catch {
    storageBytes = 0;
  }

  res.json({
    metrics: {
      totalVisitors,
      totalUsers,
      totalBirthdays,
      totalLoveLetters,
      totalGreetingCards,
      totalUploadedPhotos,
      totalSavedProjects,
      storageBytes,
    },
    statsByType,
    activity,
  });
});

app.get('/api/admin/templates', requireOwner, (_req, res) => {
  const templates = db
    .prepare('SELECT * FROM templates ORDER BY category ASC, created_at DESC')
    .all();
  res.json({ templates, categories: CATEGORIES });
});

app.post('/api/admin/templates', requireOwner, (req: AuthedRequest, res) => {
  const { category, title, description, toolType, accentColor, artworkKey } = req.body ?? {};
  if (typeof title !== 'string' || typeof category !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Category and title are required.' });
  }
  const id = `tpl-${crypto.randomBytes(5).toString('hex')}`;
  const now = new Date().toISOString();
  const samplePayload = {
    title: title.trim(),
    category,
    toolType: toolType || 'card',
    recipientName: 'Special Someone',
    senderName: 'You',
    headline: title.trim(),
    message: typeof description === 'string' ? description : 'Crafted with love.',
    accentColor: accentColor || '#BE123C',
    artworkKey: artworkKey || 'hero_romance',
  };
  db.prepare(
    `INSERT INTO templates (id, category, title, description, tool_type, accent_color, artwork_key, sample_payload_json, active, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
  ).run(
    id,
    category.trim(),
    title.trim().slice(0, 100),
    (typeof description === 'string' ? description : '').trim().slice(0, 300),
    (typeof toolType === 'string' ? toolType : 'card').trim(),
    (typeof accentColor === 'string' ? accentColor : '#BE123C').trim(),
    (typeof artworkKey === 'string' ? artworkKey : 'hero_romance').trim(),
    JSON.stringify(samplePayload),
    now
  );
  logActivity(req.authUser!.email, 'admin_add_template', `Added template ${title.trim()}`);
  res.status(201).json({ id });
});

app.put('/api/admin/templates/:id', requireOwner, (req: AuthedRequest, res) => {
  const { title, description, category, toolType, active } = req.body ?? {};
  const existing = db.prepare('SELECT * FROM templates WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Template not found.' });

  db.prepare(
    `UPDATE templates
     SET title = COALESCE(?, title),
         description = COALESCE(?, description),
         category = COALESCE(?, category),
         tool_type = COALESCE(?, tool_type),
         active = COALESCE(?, active)
     WHERE id = ?`
  ).run(
    typeof title === 'string' ? title.trim() : null,
    typeof description === 'string' ? description.trim() : null,
    typeof category === 'string' ? category.trim() : null,
    typeof toolType === 'string' ? toolType.trim() : null,
    typeof active === 'number' ? active : null,
    req.params.id
  );
  logActivity(req.authUser!.email, 'admin_edit_template', `Updated template ${req.params.id}`);
  res.json({ ok: true });
});

app.delete('/api/admin/templates/:id', requireOwner, (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM templates WHERE id = ?').run(req.params.id);
  logActivity(req.authUser!.email, 'admin_delete_template', `Deleted template ${req.params.id}`);
  res.json({ ok: true });
});

app.get('/api/admin/music', requireOwner, (_req, res) => {
  const tracks = db.prepare('SELECT * FROM music_tracks ORDER BY created_at DESC').all();
  res.json({ tracks });
});

app.post('/api/admin/music', requireOwner, (req: AuthedRequest, res) => {
  const { title, artist, mood, tempoMs, synthPreset } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Track title is required.' });
  }
  const id = `trk-${crypto.randomBytes(5).toString('hex')}`;
  const notes = [392.0, 440.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0];
  db.prepare(
    `INSERT INTO music_tracks (id, title, artist, mood, synth_preset, tempo_ms, notes_json, active, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`
  ).run(
    id,
    title.trim().slice(0, 80),
    (typeof artist === 'string' ? artist : 'V3LOVECRAFT Studio').trim().slice(0, 80),
    (typeof mood === 'string' ? mood : 'Romantic').trim().slice(0, 40),
    synthPreset === 'triangle' ? 'triangle' : 'sine',
    Math.min(900, Math.max(200, Number(tempoMs) || 420)),
    JSON.stringify(notes),
    new Date().toISOString()
  );
  logActivity(req.authUser!.email, 'admin_add_music', `Added track ${title.trim()}`);
  res.status(201).json({ id });
});

app.delete('/api/admin/music/:id', requireOwner, (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM music_tracks WHERE id = ?').run(req.params.id);
  logActivity(req.authUser!.email, 'admin_delete_music', `Removed track ${req.params.id}`);
  res.json({ ok: true });
});

app.get('/api/admin/users', requireOwner, (_req, res) => {
  const users = db
    .prepare(
      `SELECT id, name, email, role, status, created_at,
              (SELECT COUNT(*) FROM creations c WHERE c.user_id = users.id) as project_count
       FROM users ORDER BY created_at DESC`
    )
    .all();
  res.json({ users });
});

app.patch('/api/admin/users/:id/status', requireOwner, (req: AuthedRequest, res) => {
  const { status } = req.body ?? {};
  if (status !== 'active' && status !== 'suspended') {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  const target = db.prepare('SELECT id, role, email FROM users WHERE id = ?').get(req.params.id) as
    | { id: string; role: string; email: string }
    | undefined;
  if (!target) return res.status(404).json({ error: 'User not found.' });
  if (target.role === 'owner') {
    return res.status(403).json({ error: 'Owner account cannot be suspended.' });
  }
  db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, target.id);
  logActivity(req.authUser!.email, 'admin_user_status', `Set ${target.email} to ${status}`);
  res.json({ ok: true });
});

app.get('/api/admin/creations', requireOwner, (_req, res) => {
  const creations = db
    .prepare(
      `SELECT id, slug, type, title, recipient_name, photo_count, views_count, created_at
       FROM creations ORDER BY created_at DESC LIMIT 100`
    )
    .all();
  res.json({ creations });
});

app.delete('/api/admin/creations/:id', requireOwner, (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM creations WHERE id = ?').run(req.params.id);
  logActivity(req.authUser!.email, 'admin_delete_creation', `Deleted project ${req.params.id}`);
  res.json({ ok: true });
});

app.get('/api/admin/reports', requireOwner, (_req, res) => {
  const reports = db.prepare('SELECT * FROM reports ORDER BY created_at DESC').all();
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  res.json({ reports, messages });
});

app.patch('/api/admin/reports/:id', requireOwner, (req: AuthedRequest, res) => {
  const { status } = req.body ?? {};
  db.prepare('UPDATE reports SET status = ? WHERE id = ?').run(
    status === 'resolved' ? 'resolved' : 'open',
    req.params.id
  );
  logActivity(req.authUser!.email, 'admin_resolve_report', `Updated report ${req.params.id}`);
  res.json({ ok: true });
});

app.get('/api/admin/settings', requireOwner, (_req, res) => {
  res.json({
    announcement: getSetting('announcement'),
    defaultLanguage: getSetting('default_language', 'en'),
    maxPhotosPerProject: getSetting('max_photos_per_project', '5'),
    maintenanceMode: getSetting('maintenance_mode', 'false') === 'true',
  });
});

app.put('/api/admin/settings', requireOwner, (req: AuthedRequest, res) => {
  const { announcement, defaultLanguage, maxPhotosPerProject, maintenanceMode } = req.body ?? {};
  if (typeof announcement === 'string') setSetting('announcement', announcement.trim().slice(0, 240));
  if (typeof defaultLanguage === 'string') setSetting('default_language', defaultLanguage.trim().slice(0, 10));
  if (maxPhotosPerProject !== undefined) {
    setSetting('max_photos_per_project', String(Math.min(10, Math.max(1, Number(maxPhotosPerProject) || 5))));
  }
  if (typeof maintenanceMode === 'boolean') setSetting('maintenance_mode', maintenanceMode ? 'true' : 'false');
  logActivity(req.authUser!.email, 'admin_settings', 'Updated site settings & announcement');
  res.json({ ok: true });
});

app.get('/api/admin/security', requireOwner, (_req, res) => {
  const owner = getDbOwner();
  res.json({
    totpEnabled: Boolean(owner && owner.totp_enabled === 1),
    envControlled: getEnvOwnerCreds().configured,
  });
});

app.post('/api/admin/security/2fa/init', requireOwner, (_req, res) => {
  const owner = getDbOwner();
  if (!owner) return res.status(404).json({ error: 'Owner account record not found.' });
  const secret = generateTotpSecret();
  db.prepare('UPDATE users SET totp_secret = ?, totp_enabled = 0 WHERE id = ?').run(secret, owner.id);
  res.json({
    secret,
    currentVerificationPreview: getTotpCurrentCode(secret),
    issuer: 'V3LOVECRAFT',
  });
});

app.post('/api/admin/security/2fa/enable', requireOwner, (req: AuthedRequest, res) => {
  const { code } = req.body ?? {};
  const owner = getDbOwner();
  if (!owner || !owner.totp_secret) {
    return res.status(400).json({ error: 'Generate a 2FA secret first.' });
  }
  if (typeof code !== 'string' || !verifyTotpCode(owner.totp_secret, code)) {
    return res.status(400).json({ error: 'Invalid 6-digit verification code.' });
  }
  db.prepare('UPDATE users SET totp_enabled = 1 WHERE id = ?').run(owner.id);
  logActivity(req.authUser!.email, 'owner_2fa_enabled', 'Enabled Two-Factor Authentication');
  res.json({ ok: true, totpEnabled: true });
});

app.post('/api/admin/security/2fa/disable', requireOwner, (req: AuthedRequest, res) => {
  const owner = getDbOwner();
  if (!owner) return res.status(404).json({ error: 'Owner not found.' });
  db.prepare('UPDATE users SET totp_enabled = 0, totp_secret = NULL WHERE id = ?').run(owner.id);
  logActivity(req.authUser!.email, 'owner_2fa_disabled', 'Disabled Two-Factor Authentication');
  res.json({ ok: true, totpEnabled: false });
});

app.get('/api/admin/backup', requireOwner, (req: AuthedRequest, res) => {
  const templates = db.prepare('SELECT * FROM templates').all();
  const music = db.prepare('SELECT * FROM music_tracks').all();
  const settings = db.prepare('SELECT * FROM site_settings').all();
  const creations = db
    .prepare('SELECT id, slug, type, title, recipient_name, photo_count, views_count, created_at FROM creations')
    .all();
  logActivity(req.authUser!.email, 'admin_backup', 'Downloaded platform JSON backup');
  res.json({
    exportedAt: new Date().toISOString(),
    platform: 'V3LOVECRAFT',
    settings,
    templates,
    music,
    creations,
  });
});

// -------------------- VITE / STATIC HOSTING --------------------
async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`V3LOVECRAFT server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start V3LOVECRAFT server:', err);
  process.exit(1);
});
