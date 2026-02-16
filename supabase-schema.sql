-- Supabase SQL Schema for Hackathon Discovery Platform
-- Run this in the Supabase SQL Editor

-- Enable PostGIS for geolocation queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- ===== HACKATHONS TABLE =====
CREATE TABLE IF NOT EXISTS hackathons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  banner_image TEXT,
  mode TEXT NOT NULL CHECK (mode IN ('in-person', 'online', 'hybrid')),
  venue TEXT,
  city TEXT,
  state TEXT,
  country TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  location GEOGRAPHY(POINT, 4326),
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  registration_deadline TIMESTAMPTZ NOT NULL,
  prize_pool INTEGER DEFAULT 0,
  currency TEXT DEFAULT 'USD',
  team_size_min INTEGER DEFAULT 1,
  team_size_max INTEGER DEFAULT 4,
  eligibility TEXT,
  registration_url TEXT NOT NULL,
  website_url TEXT,
  tags TEXT[] DEFAULT '{}',
  source TEXT DEFAULT 'curated',
  organizer TEXT NOT NULL,
  required_fields TEXT[] DEFAULT '{}',
  bookmark_count INTEGER DEFAULT 0,
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-populate the geography column from lat/lng
CREATE OR REPLACE FUNCTION update_hackathon_location()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
    NEW.location = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER hackathon_location_trigger
BEFORE INSERT OR UPDATE ON hackathons
FOR EACH ROW EXECUTE FUNCTION update_hackathon_location();

-- Index for geo queries
CREATE INDEX IF NOT EXISTS idx_hackathons_location ON hackathons USING GIST(location);
CREATE INDEX IF NOT EXISTS idx_hackathons_slug ON hackathons (slug);
CREATE INDEX IF NOT EXISTS idx_hackathons_mode ON hackathons (mode);
CREATE INDEX IF NOT EXISTS idx_hackathons_start_date ON hackathons (start_date);

-- ===== USER PROFILES =====
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  avatar_url TEXT,
  full_name TEXT DEFAULT '',
  phone TEXT,
  dob DATE,
  gender TEXT,
  city TEXT,
  country TEXT DEFAULT 'India',
  college TEXT,
  degree TEXT,
  branch TEXT,
  year_of_study INTEGER,
  graduation_year INTEGER,
  student_id TEXT,
  college_email TEXT,
  github TEXT,
  linkedin TEXT,
  portfolio TEXT,
  resume_url TEXT,
  skills TEXT[] DEFAULT '{}',
  past_experience TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ===== TEAMS =====
CREATE TABLE IF NOT EXISTS teams (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  leader_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS team_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  name TEXT DEFAULT '',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ===== ENROLLMENTS =====
CREATE TABLE IF NOT EXISTS enrollments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  hackathon_id UUID REFERENCES hackathons(id) ON DELETE CASCADE NOT NULL,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'withdrawn')),
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, hackathon_id)
);

-- ===== BOOKMARKS =====
CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  hackathon_id UUID REFERENCES hackathons(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, hackathon_id)
);

-- ===== ROW LEVEL SECURITY =====
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE hackathons ENABLE ROW LEVEL SECURITY;

-- Hackathons: everyone can read
CREATE POLICY "Hackathons are viewable by everyone" ON hackathons FOR SELECT USING (true);

-- Profiles: users can view/edit own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Teams: leader can manage, members can view
CREATE POLICY "Team leaders can manage teams" ON teams FOR ALL USING (auth.uid() = leader_id);
CREATE POLICY "Users can view their teams" ON teams FOR SELECT USING (
  auth.uid() = leader_id OR
  id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid())
);

-- Team members: team leader manages
CREATE POLICY "Team leaders can manage members" ON team_members FOR ALL USING (
  team_id IN (SELECT id FROM teams WHERE leader_id = auth.uid())
);
CREATE POLICY "Users can view their team memberships" ON team_members FOR SELECT USING (
  user_id = auth.uid() OR
  team_id IN (SELECT id FROM teams WHERE leader_id = auth.uid())
);

-- Enrollments: users manage own
CREATE POLICY "Users can manage own enrollments" ON enrollments FOR ALL USING (auth.uid() = user_id);

-- Bookmarks: users manage own
CREATE POLICY "Users can manage own bookmarks" ON bookmarks FOR ALL USING (auth.uid() = user_id);
