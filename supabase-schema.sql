-- ============================================================
-- AlgoFlow Supabase Schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- 1. Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  clerk_user_id TEXT UNIQUE NOT NULL,
  display_name TEXT DEFAULT 'Coder',
  rating INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  max_streak INTEGER DEFAULT 0,
  last_solve_date TEXT DEFAULT '',
  joined_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Solved problems table
CREATE TABLE IF NOT EXISTS solved_problems (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  clerk_user_id TEXT NOT NULL,
  question_id INTEGER NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  language TEXT NOT NULL,
  title TEXT NOT NULL,
  solved_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(clerk_user_id, question_id)
);

-- 3. Submissions table
CREATE TABLE IF NOT EXISTS submissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  clerk_user_id TEXT NOT NULL,
  question_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  language TEXT NOT NULL,
  passed BOOLEAN NOT NULL DEFAULT false,
  submitted_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Heatmap data table
CREATE TABLE IF NOT EXISTS heatmap_data (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  clerk_user_id TEXT NOT NULL,
  date TEXT NOT NULL, -- YYYY-MM-DD
  count INTEGER DEFAULT 1,
  UNIQUE(clerk_user_id, date)
);

-- ============================================================
-- Indexes for performance
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_profiles_clerk_user_id ON profiles(clerk_user_id);
CREATE INDEX IF NOT EXISTS idx_solved_problems_clerk_user_id ON solved_problems(clerk_user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_clerk_user_id ON submissions(clerk_user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_submitted_at ON submissions(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_heatmap_data_clerk_user_id ON heatmap_data(clerk_user_id);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE solved_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE heatmap_data ENABLE ROW LEVEL SECURITY;

-- Allow all operations for anonymous access (Clerk handles auth)
-- Since we pass clerk_user_id from the client and Clerk verifies auth,
-- we use permissive policies. For production, use Supabase Auth + JWT.

CREATE POLICY "Allow all for profiles" ON profiles
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all for solved_problems" ON solved_problems
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all for submissions" ON submissions
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all for heatmap_data" ON heatmap_data
  FOR ALL USING (true) WITH CHECK (true);

-- ============================================================
-- Auto-update updated_at on profiles
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
