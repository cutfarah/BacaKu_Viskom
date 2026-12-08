-- Schema BacaKu untuk Supabase PostgreSQL.
-- Aman dijalankan berulang kali (CREATE TABLE IF NOT EXISTS).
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
