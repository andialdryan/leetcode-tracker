-- ============================================
-- LeetCode Tracker - Supabase Migration Script
-- ============================================
-- Jalankan script ini di Supabase SQL Editor (Dashboard > SQL Editor > New Query)
-- Script ini akan membuat semua tabel, policies, dan triggers yang diperlukan.

-- ============================================
-- 1. Tabel profiles
-- ============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  avatar_url TEXT,
  streak INTEGER DEFAULT 0,
  last_active_date DATE,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policy: User hanya bisa lihat profil sendiri
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- Policy: User hanya bisa update profil sendiri
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Policy: User bisa insert profil sendiri (saat register)
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================
-- 2. Tabel problems
-- ============================================
CREATE TABLE IF NOT EXISTS public.problems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  topic TEXT,
  note TEXT,
  date_added DATE DEFAULT CURRENT_DATE,
  initial_solve_status TEXT NOT NULL CHECK (
    initial_solve_status IN ('self-solved', 'hints', 'viewed-solution', 'couldnt-solve')
  ),
  review_history JSONB DEFAULT '[]'::jsonb,
  current_review_index INTEGER DEFAULT 0,
  next_review_date DATE,
  is_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;

-- Policy: User hanya bisa lihat soal miliknya
CREATE POLICY "Users can view own problems"
  ON public.problems FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: User hanya bisa insert soal untuk diri sendiri
CREATE POLICY "Users can insert own problems"
  ON public.problems FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: User hanya bisa update soal miliknya
CREATE POLICY "Users can update own problems"
  ON public.problems FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy: User hanya bisa delete soal miliknya
CREATE POLICY "Users can delete own problems"
  ON public.problems FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- 3. Trigger: Auto-create profile saat user baru register
-- ============================================
-- Function yang dipanggil saat user baru terdaftar
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, streak, last_active_date)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'username',
    0,
    NULL
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: Jalankan function di atas setiap ada user baru
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 4. Index untuk performa query
-- ============================================
CREATE INDEX IF NOT EXISTS idx_problems_user_id ON public.problems(user_id);
CREATE INDEX IF NOT EXISTS idx_problems_next_review_date ON public.problems(next_review_date);
CREATE INDEX IF NOT EXISTS idx_problems_user_next_review ON public.problems(user_id, next_review_date);

-- ============================================
-- SELESAI! 
-- ============================================
-- Setelah menjalankan script ini:
-- 1. Pastikan tabel 'profiles' dan 'problems' muncul di Table Editor
-- 2. Pastikan RLS sudah aktif (ikon gembok) di kedua tabel
-- 3. Cek Authentication > Policies untuk memastikan semua policy terdaftar
