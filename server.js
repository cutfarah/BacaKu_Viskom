'use strict';

// BacaKu: Node.js + PostgreSQL (Supabase). API tetap kompatibel dengan frontend lama.
const os = require('os');
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');

const PORT = Number(process.env.PORT || 3000);
const PUB = path.join(__dirname, 'public');
const PROD = process.env.NODE_ENV === 'production';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@bacaku.local').trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || (PROD ? '' : 'Admin12345');
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL belum diatur. Isi connection string Supabase pada environment variables.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  // Supabase pooler menggunakan TLS. Jangan menonaktifkan TLS di production.
  ssl: { rejectUnauthorized: false },
  max: 1,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 15000,
  keepAlive: true
});

const hash = (password, salt) => crypto.scryptSync(password, salt, 32).toString('hex');
const makeUser = (name, email, password, role) => {
  const salt = crypto.randomBytes(8).toString('hex');
  return {
    id: crypto.randomUUID(), name, email: email.toLowerCase(), salt,
    passwordHash: hash(password, salt), role
  };
};
const th = token => crypto.createHash('sha256').update(token).digest('hex');
const str = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const pub = user => ({ id: user.id, name: user.name, email: user.email, role: user.role });
const send = (res, status, data) => {
  if (res.writableEnded) return;
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(JSON.stringify(data));
};
const getBody = (req, maxBytes = 2 * 1024 * 1024) => new Promise((resolve, reject) => {
  let body = '';
  let size = 0;
  req.on('data', chunk => {
    size += chunk.length;
    if (size > maxBytes) {
      reject(new Error('Data terlalu besar. Batas permintaan aplikasi tercapai.'));
      req.destroy();
      return;
    }
    body += chunk;
  });
  req.on('end', () => {
    if (req.destroyed) return;
    try { resolve(body ? JSON.parse(body) : {}); }
    catch { reject(new Error('JSON tidak valid.')); }
  });
  req.on('error', reject);
});

const SEED = [
  {
    title: "Harry Potter and the Philosopher's Stone", category: 'Fantasi', author: 'J.K. Rowling',
    cover: 'https://covers.openlibrary.org/b/isbn/9780747532699-L.jpg?default=false',
    pages: ['Harry Potter adalah anak yatim yang tinggal bersama bibi dan pamannya. Pada ulang tahun yang ke sebelas, ia mengetahui bahwa dirinya seorang penyihir. Harry pun belajar di sekolah sihir Hogwarts, mendapat sahabat baru, dan menghadapi sebuah misteri besar.']
  },
  {
    title: 'The Hobbit', category: 'Fantasi', author: 'J.R.R. Tolkien',
    cover: 'https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg?default=false',
    pages: ['Bilbo Baggins adalah hobbit yang suka hidup tenang di rumahnya. Suatu hari seorang penyihir mengajaknya berpetualang bersama sekelompok kurcaci. Dalam perjalanan itu Bilbo menemukan keberanian yang tidak pernah ia sangka.']
  },
  {
    title: 'The Little Prince', category: 'Cerita', author: 'Antoine de Saint-Exupéry',
    cover: 'https://covers.openlibrary.org/b/isbn/9780156012195-L.jpg?default=false',
    pages: ['Seorang pilot bertemu pangeran kecil di tengah gurun. Pangeran itu bercerita tentang planetnya, bunga mawarnya, dan perjalanannya ke berbagai planet. Kisah ini mengajarkan bahwa hal terpenting sering tidak terlihat oleh mata.']
  },
  {
    title: "Alice's Adventures in Wonderland", category: 'Fantasi', author: 'Lewis Carroll',
    cover: 'https://covers.openlibrary.org/b/isbn/9780141439761-L.jpg?default=false',
    pages: ['Alice mengikuti seekor kelinci putih ke dalam lubang dan tiba di dunia yang aneh. Di sana ia bertemu makhluk-makhluk lucu dan peraturan yang tidak masuk akal. Petualangan ini penuh teka-teki dan tawa.']
  },
  {
    title: "Charlotte's Web", category: 'Cerita', author: 'E.B. White',
    cover: 'https://covers.openlibrary.org/b/isbn/9780064400558-L.jpg?default=false',
    pages: ['Wilbur adalah anak babi yang takut disembelih. Seekor laba-laba bernama Charlotte berjanji menolongnya dengan menenun kata-kata di jaringnya. Persahabatan mereka menunjukkan bahwa kesetiaan dapat mengubah nasib.']
  },
  {
    title: 'Matilda', category: 'Cerita', author: 'Roald Dahl',
    cover: 'https://covers.openlibrary.org/b/isbn/9780142410370-L.jpg?default=false',
    pages: ['Matilda adalah gadis kecil yang sangat cerdas dan gemar membaca. Keluarganya tidak menghargai kepandaiannya, begitu pula kepala sekolahnya yang galak. Dengan akal dan keberanian, Matilda mengubah keadaan di sekelilingnya.']
  },
  {
    title: 'Laskar Pelangi', category: 'Sastra', author: 'Andrea Hirata',
    cover: 'https://covers.openlibrary.org/b/isbn/9789793062792-L.jpg?default=false',
    pages: ['Sepuluh anak di Belitung belajar di sekolah sederhana yang hampir ditutup. Dengan bimbingan guru yang tulus, mereka tetap bersemangat mengejar mimpi. Kisah ini tentang persahabatan, perjuangan, dan harapan.']
  },
  {
    title: 'The Alchemist', category: 'Motivasi', author: 'Paulo Coelho',
    cover: 'https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg?default=false',
    pages: ['Santiago adalah gembala muda yang bermimpi menemukan harta karun di Mesir. Ia menempuh perjalanan panjang dan belajar mendengarkan hatinya. Cerita ini mengajak pembaca berani mengejar impian pribadi.']
  }
];

async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS public.bacaku_users (
      id UUID PRIMARY KEY,
      name VARCHAR(80) NOT NULL,
      email VARCHAR(120) NOT NULL UNIQUE,
      salt VARCHAR(64) NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(10) NOT NULL CHECK (role IN ('admin', 'user')),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS public.bacaku_books (
      id UUID PRIMARY KEY,
      title VARCHAR(120) NOT NULL,
      category VARCHAR(40) NOT NULL DEFAULT 'Umum',
      author VARCHAR(80) DEFAULT '',
      cover TEXT DEFAULT '',
      pages JSONB NOT NULL DEFAULT '[]'::JSONB CHECK (jsonb_typeof(pages) = 'array'),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS public.bacaku_sessions (
      token_hash VARCHAR(64) PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES public.bacaku_users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS public.bacaku_history (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES public.bacaku_users(id) ON DELETE CASCADE,
      history_key VARCHAR(60) NOT NULL,
      kind VARCHAR(10) NOT NULL CHECK (kind IN ('book', 'scan')),
      book_id VARCHAR(60) DEFAULT '',
      title VARCHAR(120) DEFAULT '',
      page INTEGER DEFAULT 0,
      idx INTEGER DEFAULT 0,
      total INTEGER DEFAULT 1,
      ts BIGINT NOT NULL,
      secs DOUBLE PRECISION DEFAULT 0,
      text TEXT,
      UNIQUE (user_id, history_key)
    );
    CREATE INDEX IF NOT EXISTS idx_bacaku_sessions_user ON public.bacaku_sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_bacaku_history_user_ts ON public.bacaku_history(user_id, ts DESC);
  `);

  const adminResult = await pool.query('SELECT id FROM public.bacaku_users WHERE email = $1', [ADMIN_EMAIL]);
  if (adminResult.rowCount === 0) {
    if (!ADMIN_PASSWORD) throw new Error('ADMIN_PASSWORD wajib diisi saat pertama kali deploy production.');
    const admin = makeUser('Admin', ADMIN_EMAIL, ADMIN_PASSWORD, 'admin');
    await pool.query(
      `INSERT INTO public.bacaku_users (id, name, email, salt, password_hash, role)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [admin.id, admin.name, admin.email, admin.salt, admin.passwordHash, admin.role]
    );
    console.log('Akun admin awal berhasil dibuat untuk:', ADMIN_EMAIL);
  }

  const booksCount = await pool.query('SELECT COUNT(*)::int AS count FROM public.bacaku_books');
  if (booksCount.rows[0].count === 0) {
    for (const book of SEED) {
      await pool.query(
        `INSERT INTO public.bacaku_books (id, title, category, author, cover, pages)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
        [crypto.randomUUID(), book.title, book.category, book.author, book.cover, JSON.stringify(book.pages)]
      );
    }
    console.log('Buku contoh BacaKu berhasil ditambahkan.');
  }

  await pool.query('DELETE FROM public.bacaku_sessions WHERE expires_at <= NOW()');
  console.log('Database BacaKu terhubung ke PostgreSQL.');
}

const bookMeta = book => ({
  id: book.id, title: book.title, category: book.category, author: book.author,
  cover: book.cover, pageCount: Array.isArray(book.pages) ? book.pages.length : 0
});
const historyRow = row => ({
  key: row.history_key,
  kind: row.kind,
  bookId: row.book_id || '',
  title: row.title || '',
  page: Number(row.page || 0),
  idx: Number(row.idx || 0),
  total: Number(row.total || 1),
  ts: Number(row.ts),
  secs: Number(row.secs || 0),
  ...(row.text == null ? {} : { text: row.text })
});

const fails = new Map();
async function getUserFromRequest(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, u.role, u.salt, u.password_hash
     FROM public.bacaku_sessions s
     JOIN public.bacaku_users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
    [th(token)]
  );
  return result.rows[0] || null;
}
async function createSession(userId) {
  const token = crypto.randomBytes(24).toString('hex');
  await pool.query(
    `INSERT INTO public.bacaku_sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '30 days')`,
    [th(token), userId]
  );
  return token;
}

async function api(req, res, url) {
  const method = req.method;
  const pathname = url.pathname;
  try {
    if (method === 'POST' && pathname === '/api/register') {
      const body = await getBody(req);
      const name = str(body.name, 80);
      const email = str(body.email, 120).toLowerCase();
      const password = str(body.password, 100);
      if (name.length < 2) return send(res, 400, { error: 'Nama minimal 2 karakter.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'Format email belum benar.' });
      if (password.length < 8) return send(res, 400, { error: 'Password minimal 8 karakter.' });
      const user = makeUser(name, email, password, 'user');
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(
          `INSERT INTO public.bacaku_users (id, name, email, salt, password_hash, role)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [user.id, user.name, user.email, user.salt, user.passwordHash, user.role]
        );
        const token = crypto.randomBytes(24).toString('hex');
        await client.query(
          `INSERT INTO public.bacaku_sessions (token_hash, user_id, expires_at)
           VALUES ($1, $2, NOW() + INTERVAL '30 days')`,
          [th(token), user.id]
        );
        await client.query('COMMIT');
        return send(res, 201, { token, user: pub(user) });
      } catch (error) {
        await client.query('ROLLBACK');
        if (error.code === '23505') return send(res, 409, { error: 'Email sudah terdaftar.' });
        throw error;
      } finally { client.release(); }
    }

    if (method === 'POST' && pathname === '/api/login') {
      const body = await getBody(req);
      const email = str(body.email, 120).toLowerCase();
      const attempt = fails.get(email) || { n: 0, t: 0 };
      if (attempt.n >= 5 && Date.now() - attempt.t < 60000) return send(res, 429, { error: 'Terlalu banyak percobaan. Coba lagi dalam 1 menit.' });
      const result = await pool.query(
        'SELECT id, name, email, salt, password_hash, role FROM public.bacaku_users WHERE email = $1',
        [email]
      );
      const user = result.rows[0];
      if (!user || hash(str(body.password, 100), user.salt) !== user.password_hash) {
        fails.set(email, { n: attempt.n + 1, t: Date.now() });
        return send(res, 401, { error: 'Email atau password salah.' });
      }
      fails.delete(email);
      const token = await createSession(user.id);
      return send(res, 200, { token, user: pub(user) });
    }

    const me = await getUserFromRequest(req);
    if (!me) return send(res, 401, { error: 'Silakan masuk terlebih dahulu.' });
    if (method === 'GET' && pathname === '/api/me') return send(res, 200, { user: pub(me) });

    if (method === 'POST' && pathname === '/api/logout') {
      const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      if (token) await pool.query('DELETE FROM public.bacaku_sessions WHERE token_hash = $1', [th(token)]);
      return send(res, 200, {});
    }

    let match;
    if (method === 'GET' && pathname === '/api/books') {
      const result = await pool.query('SELECT id, title, category, author, cover, pages FROM public.bacaku_books ORDER BY created_at DESC');
      return send(res, 200, { books: result.rows.map(bookMeta) });
    }
    if (method === 'GET' && (match = pathname.match(/^\/api\/books\/([\w-]+)$/))) {
      const result = await pool.query('SELECT id, title, category, author, cover, pages FROM public.bacaku_books WHERE id = $1', [match[1]]);
      const book = result.rows[0];
      return book ? send(res, 200, { book: { ...bookMeta(book), pages: book.pages } }) : send(res, 404, { error: 'Buku tidak ditemukan.' });
    }

    if (method === 'GET' && pathname === '/api/history') {
      const result = await pool.query(
        `SELECT history_key, kind, book_id, title, page, idx, total, ts, secs, text
         FROM public.bacaku_history WHERE user_id = $1 ORDER BY ts DESC`, [me.id]
      );
      return send(res, 200, { history: result.rows.map(historyRow) });
    }
    if (method === 'POST' && pathname === '/api/history') {
      const body = await getBody(req);
      const key = str(body.key, 60);
      const kind = body.kind === 'scan' ? 'scan' : 'book';
      if (!/^[\w:-]+$/.test(key)) return send(res, 400, { error: 'Kunci riwayat tidak valid.' });
      const page = Math.max(0, parseInt(body.page, 10) || 0);
      const idx = Math.max(0, parseInt(body.idx, 10) || 0);
      const total = Math.max(1, parseInt(body.total, 10) || 1);
      const ts = Date.now();
      const secs = Math.min(3600, Math.max(0, Number(body.secs) || 0));
      const text = kind === 'scan' && typeof body.text === 'string' ? body.text.slice(0, 100000) : null;
      const result = await pool.query(
        `INSERT INTO public.bacaku_history
          (user_id, history_key, kind, book_id, title, page, idx, total, ts, secs, text)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (user_id, history_key) DO UPDATE SET
          kind = EXCLUDED.kind,
          book_id = EXCLUDED.book_id,
          title = EXCLUDED.title,
          page = EXCLUDED.page,
          idx = EXCLUDED.idx,
          total = EXCLUDED.total,
          ts = EXCLUDED.ts,
          secs = bacaku_history.secs + EXCLUDED.secs,
          text = COALESCE(EXCLUDED.text, bacaku_history.text)
         RETURNING history_key, kind, book_id, title, page, idx, total, ts, secs, text`,
        [me.id, key, kind, str(body.bookId, 60), str(body.title, 120), page, idx, total, ts, secs, text]
      );
      // Batasi riwayat menjadi 100 item per pengguna, sama seperti versi JSON lokal.
      await pool.query(
        `DELETE FROM public.bacaku_history
         WHERE user_id = $1 AND id IN (
           SELECT id FROM public.bacaku_history WHERE user_id = $1
           ORDER BY ts DESC OFFSET 100
         )`, [me.id]
      );
      return send(res, 200, { entry: historyRow(result.rows[0]) });
    }
    if (method === 'DELETE' && pathname === '/api/history') {
      await pool.query('DELETE FROM public.bacaku_history WHERE user_id = $1', [me.id]);
      return send(res, 200, {});
    }
    if (method === 'DELETE' && (match = pathname.match(/^\/api\/history\/([\w:-]+)$/))) {
      await pool.query('DELETE FROM public.bacaku_history WHERE user_id = $1 AND history_key = $2', [me.id, match[1]]);
      return send(res, 200, {});
    }

    if (method === 'PUT' && pathname === '/api/profile') {
      const body = await getBody(req);
      const name = str(body.name, 80);
      if (name && name.length < 2) return send(res, 400, { error: 'Nama minimal 2 karakter.' });
      if (body.password) {
        if (hash(str(body.current, 100), me.salt) !== me.password_hash) return send(res, 400, { error: 'Password saat ini salah.' });
        if (str(body.password, 100).length < 8) return send(res, 400, { error: 'Password baru minimal 8 karakter.' });
        const salt = crypto.randomBytes(8).toString('hex');
        const passwordHash = hash(str(body.password, 100), salt);
        await pool.query('UPDATE public.bacaku_users SET salt = $1, password_hash = $2 WHERE id = $3', [salt, passwordHash, me.id]);
        return send(res, 200, { user: pub({ ...me, name: name || me.name }) });
      }
      if (name) await pool.query('UPDATE public.bacaku_users SET name = $1 WHERE id = $2', [name, me.id]);
      return send(res, 200, { user: pub({ ...me, name: name || me.name }) });
    }

    if (me.role !== 'admin') return send(res, 403, { error: 'Hanya admin yang boleh melakukan ini.' });

    if (method === 'POST' && pathname === '/api/books') {
      // Vercel membatasi ukuran request body; unggahan buku besar perlu dialihkan ke object storage.
      const body = await getBody(req, 4 * 1024 * 1024);
      const title = str(body.title, 120);
      const cover = str(body.cover, 600000);
      const pages = Array.isArray(body.pages) ? body.pages.slice(0, 3000).map(page => str(page, 20000)).filter(Boolean) : [];
      if (!title || pages.join('').length < 10) return send(res, 400, { error: 'Judul dan isi buku (minimal 10 karakter) wajib diisi.' });
      if (pages.join('').length > 3500000) return send(res, 400, { error: 'Buku terlalu besar untuk diunggah melalui Vercel. Batas isi buku sekitar 3,5 juta karakter.' });
      if (cover && !/^(data:image\/|https?:\/\/)/.test(cover)) return send(res, 400, { error: 'Cover tidak valid.' });
      const book = {
        id: crypto.randomUUID(), title, category: str(body.category, 40) || 'Umum',
        author: str(body.author, 80), cover, pages
      };
      await pool.query(
        `INSERT INTO public.bacaku_books (id, title, category, author, cover, pages)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
        [book.id, book.title, book.category, book.author, book.cover, JSON.stringify(book.pages)]
      );
      return send(res, 201, { book: bookMeta(book) });
    }
    if (method === 'DELETE' && (match = pathname.match(/^\/api\/books\/([\w-]+)$/))) {
      await pool.query('DELETE FROM public.bacaku_books WHERE id = $1', [match[1]]);
      return send(res, 200, {});
    }
    if (method === 'GET' && pathname === '/api/stats') {
      const result = await pool.query(`
        SELECT
          (SELECT COUNT(*)::int FROM public.bacaku_books) AS books,
          (SELECT COUNT(*)::int FROM public.bacaku_users WHERE role = 'user') AS users,
          (SELECT COUNT(*)::int FROM public.bacaku_users WHERE role = 'admin') AS admins,
          (SELECT COUNT(DISTINCT user_id)::int FROM public.bacaku_history) AS readers,
          (SELECT COALESCE(SUM(secs), 0)::float8 FROM public.bacaku_history) AS secs
      `);
      return send(res, 200, result.rows[0]);
    }
    if (method === 'PUT' && (match = pathname.match(/^\/api\/books\/([\w-]+)$/))) {
      const found = await pool.query('SELECT id, title, category, author, cover, pages FROM public.bacaku_books WHERE id = $1', [match[1]]);
      const current = found.rows[0];
      if (!current) return send(res, 404, { error: 'Buku tidak ditemukan.' });
      const body = await getBody(req, 4 * 1024 * 1024);
      const next = { ...current };
      if ('title' in body) { const title = str(body.title, 120); if (!title) return send(res, 400, { error: 'Judul tidak boleh kosong.' }); next.title = title; }
      if ('author' in body) next.author = str(body.author, 80);
      if ('category' in body) next.category = str(body.category, 40) || 'Umum';
      if ('cover' in body) { const cover = str(body.cover, 600000); if (cover && !/^(data:image\/|https?:\/\/)/.test(cover)) return send(res, 400, { error: 'Cover tidak valid.' }); next.cover = cover; }
      if (Array.isArray(body.pages)) {
        const pages = body.pages.slice(0, 3000).map(page => str(page, 20000)).filter(Boolean);
        if (pages.join('').length < 10) return send(res, 400, { error: 'Isi buku minimal 10 karakter.' });
        if (pages.join('').length > 3500000) return send(res, 400, { error: 'Buku terlalu besar untuk diunggah melalui Vercel.' });
        next.pages = pages;
      }
      await pool.query(
        `UPDATE public.bacaku_books SET title=$1, category=$2, author=$3, cover=$4, pages=$5::jsonb WHERE id=$6`,
        [next.title, next.category, next.author, next.cover, JSON.stringify(next.pages), next.id]
      );
      return send(res, 200, { book: bookMeta(next) });
    }

    if (method === 'POST' && pathname === '/api/users') {
      const body = await getBody(req);
      const name = str(body.name, 80);
      const email = str(body.email, 120).toLowerCase();
      const password = str(body.password, 100);
      const role = body.role === 'admin' ? 'admin' : 'user';
      if (name.length < 2) return send(res, 400, { error: 'Nama minimal 2 karakter.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'Format email belum benar.' });
      if (password.length < 8) return send(res, 400, { error: 'Password minimal 8 karakter.' });
      const user = makeUser(name, email, password, role);
      try {
        await pool.query(
          `INSERT INTO public.bacaku_users (id, name, email, salt, password_hash, role)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [user.id, user.name, user.email, user.salt, user.passwordHash, user.role]
        );
      } catch (error) {
        if (error.code === '23505') return send(res, 409, { error: 'Email sudah terdaftar.' });
        throw error;
      }
      return send(res, 201, { user: pub(user) });
    }
    if (method === 'PUT' && (match = pathname.match(/^\/api\/users\/([\w-]+)$/))) {
      const userResult = await pool.query('SELECT id, name, email, role FROM public.bacaku_users WHERE id = $1', [match[1]]);
      const target = userResult.rows[0];
      if (!target) return send(res, 404, { error: 'Pengguna tidak ditemukan.' });
      const body = await getBody(req);
      const name = str(body.name, 80);
      const email = str(body.email, 120).toLowerCase();
      const password = str(body.password, 100);
      const role = body.role === 'admin' ? 'admin' : 'user';
      if (name.length < 2) return send(res, 400, { error: 'Nama minimal 2 karakter.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'Format email belum benar.' });
      const duplicate = await pool.query('SELECT id FROM public.bacaku_users WHERE email = $1 AND id <> $2', [email, target.id]);
      if (duplicate.rowCount) return send(res, 409, { error: 'Email sudah dipakai pengguna lain.' });
      if (target.id === me.id && role !== 'admin') return send(res, 400, { error: 'Admin tidak dapat menurunkan perannya sendiri.' });
      if (password && password.length < 8) return send(res, 400, { error: 'Password baru minimal 8 karakter.' });
      if (password) {
        const salt = crypto.randomBytes(8).toString('hex');
        await pool.query(
          'UPDATE public.bacaku_users SET name=$1, email=$2, role=$3, salt=$4, password_hash=$5 WHERE id=$6',
          [name, email, role, salt, hash(password, salt), target.id]
        );
        await pool.query('DELETE FROM public.bacaku_sessions WHERE user_id = $1', [target.id]);
      } else {
        await pool.query('UPDATE public.bacaku_users SET name=$1, email=$2, role=$3 WHERE id=$4', [name, email, role, target.id]);
      }
      return send(res, 200, { user: { id: target.id, name, email, role } });
    }
    if (method === 'GET' && pathname === '/api/users') {
      const result = await pool.query('SELECT id, name, email, role FROM public.bacaku_users ORDER BY created_at ASC');
      return send(res, 200, { users: result.rows.map(pub) });
    }
    if (method === 'DELETE' && (match = pathname.match(/^\/api\/users\/([\w-]+)$/))) {
      if (match[1] === me.id) return send(res, 400, { error: 'Admin tidak dapat menghapus akunnya sendiri.' });
      await pool.query('DELETE FROM public.bacaku_users WHERE id = $1', [match[1]]);
      return send(res, 200, {});
    }

    return send(res, 404, { error: 'Tidak ditemukan.' });
  } catch (error) {
    console.error('API error:', error);
    if (!res.writableEnded) return send(res, 500, { error: 'Terjadi kesalahan server. Periksa log deployment.' });
  }
}

const MIME = {
  '.json': 'application/json', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2'
};

const handler = async (req, res) => {
  let url;
  try { url = new URL(req.url, 'http://localhost'); }
  catch { res.writeHead(400); return res.end('Bad Request'); }
  if (url.pathname === '/healthz') {
    try { await pool.query('SELECT 1'); res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
    catch { res.writeHead(503, { 'Content-Type': 'text/plain' }); return res.end('database unavailable'); }
  }
  if (url.pathname.startsWith('/api/')) return api(req, res, url);

  let requested;
  try { requested = decodeURIComponent(url.pathname); }
  catch { res.writeHead(400); return res.end('Bad Request'); }
  const filePath = path.resolve(PUB, '.' + (requested === '/' ? '/index.html' : requested));
  if (filePath !== PUB && !filePath.startsWith(PUB + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(filePath, (error, data) => {
    if (error) { res.writeHead(404); return res.end('Tidak ditemukan'); }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Permissions-Policy': 'camera=(self), microphone=()'
    });
    res.end(data);
  });
};

async function start() {
  await initDatabase();
  const keyFile = path.join(__dirname, 'certs', 'key.pem');
  const certFile = path.join(__dirname, 'certs', 'cert.pem');
  const secure = fs.existsSync(keyFile) && fs.existsSync(certFile);
  const server = secure
    ? https.createServer({ key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile) }, handler)
    : http.createServer(handler);
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`BacaKu aktif pada port ${PORT}`);
    if (!PROD) {
      const protocol = secure ? 'https' : 'http';
      console.log(`Lokal: ${protocol}://localhost:${PORT}`);
      Object.values(os.networkInterfaces()).flat().filter(item => item && item.family === 'IPv4' && !item.internal)
        .forEach(item => console.log(`Jaringan lokal: ${protocol}://${item.address}:${PORT}`));
    }
  });
  const shutdown = () => server.close(() => pool.end().finally(() => process.exit(0)));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start().catch(error => {
  console.error('Gagal menjalankan BacaKu:', error);
  process.exit(1);
});
