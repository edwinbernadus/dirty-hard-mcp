import { createClient } from '@libsql/client';

export async function POST(request) {
  let email;
  try {
    ({ email } = await request.json());
  } catch {
    return Response.json({ error: 'Data tidak valid.' }, { status: 400 });
  }
  email = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: 'Masukkan alamat email yang valid.' }, { status: 400 });
  }
  if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) {
    return Response.json({ ok: true, mode: 'local' });
  }
  try {
    const db = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    await db.execute(
      'CREATE TABLE IF NOT EXISTS dirty_hard_waitlist (email TEXT PRIMARY KEY, created_at TEXT NOT NULL)'
    );
    await db.execute({
      sql: 'INSERT OR IGNORE INTO dirty_hard_waitlist (email, created_at) VALUES (?, ?)',
      args: [email, new Date().toISOString()],
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error('Waitlist registration failed:', error);
    return Response.json({ error: 'Pendaftaran sedang mengalami kendala. Coba lagi nanti.' }, { status: 503 });
  }
}
