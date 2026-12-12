import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { buildSeedTemplates, SEED_MUSIC_TRACKS } from './seedData.ts';

const dataDir = path.resolve(process.cwd(), 'data');
fs.mkdirSync(dataDir, { recursive: true });

export const DB_PATH = path.join(dataDir, 'v3lovecraft.db');
export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    status TEXT NOT NULL DEFAULT 'active',
    totp_secret TEXT,
    totp_enabled INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    role TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS creations (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    user_id TEXT,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    recipient_name TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    passcode_hash TEXT,
    photo_count INTEGER NOT NULL DEFAULT 0,
    views_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS templates (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    tool_type TEXT NOT NULL,
    accent_color TEXT NOT NULL,
    artwork_key TEXT NOT NULL,
    sample_payload_json TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS music_tracks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    mood TEXT NOT NULL,
    synth_preset TEXT NOT NULL DEFAULT 'sine',
    tempo_ms INTEGER NOT NULL DEFAULT 420,
    notes_json TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reminders (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    client_key TEXT,
    title TEXT NOT NULL,
    person_name TEXT NOT NULL,
    occasion TEXT NOT NULL,
    event_date TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS favorites (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    template_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    UNIQUE(user_id, template_id)
  );

  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    creation_slug TEXT NOT NULL,
    reason TEXT NOT NULL,
    reporter_email TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'unread',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    detail TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

export function initDatabase() {
  const now = new Date().toISOString();

  // Seed default site settings if missing
  const defaults: Array<[string, string]> = [
    ['announcement', 'V3LOVECRAFT — 100% Free Forever. Craft unlimited birthdays, love letters & memories.'],
    ['default_language', 'en'],
    ['max_photos_per_project', '5'],
    ['maintenance_mode', 'false'],
    ['total_visitors', '1428'],
  ];
  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)'
  );
  for (const [k, v] of defaults) {
    insertSetting.run(k, v);
  }

  // Seed 100 templates if templates table is empty
  const tplCountRow = db.prepare('SELECT COUNT(*) as cnt FROM templates').get() as { cnt: number };
  if (tplCountRow.cnt === 0) {
    const seedTemplates = buildSeedTemplates();
    const insertTpl = db.prepare(
      `INSERT INTO templates (id, category, title, description, tool_type, accent_color, artwork_key, sample_payload_json, active, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
    );
    for (const t of seedTemplates) {
      insertTpl.run(
        t.id,
        t.category,
        t.title,
        t.description,
        t.tool_type,
        t.accent_color,
        t.artwork_key,
        t.sample_payload_json,
        now
      );
    }
  }

  // Seed 8 free music tracks if empty
  const musicCountRow = db.prepare('SELECT COUNT(*) as cnt FROM music_tracks').get() as { cnt: number };
  if (musicCountRow.cnt === 0) {
    const insertTrack = db.prepare(
      `INSERT INTO music_tracks (id, title, artist, mood, synth_preset, tempo_ms, notes_json, active, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`
    );
    for (const trk of SEED_MUSIC_TRACKS) {
      insertTrack.run(
        trk.id,
        trk.title,
        trk.artist,
        trk.mood,
        trk.synth_preset,
        trk.tempo_ms,
        trk.notes_json,
        now
      );
    }
  }
}

export function logActivity(actor: string, action: string, detail: string) {
  db.prepare(
    'INSERT INTO activity_logs (actor, action, detail, created_at) VALUES (?, ?, ?, ?)'
  ).run(actor, action, detail, new Date().toISOString());
}

export function getSetting(key: string, fallback = ''): string {
  const row = db.prepare('SELECT value FROM site_settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  return row ? row.value : fallback;
}

export function setSetting(key: string, value: string) {
  db.prepare(
    'INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  ).run(key, value);
}
