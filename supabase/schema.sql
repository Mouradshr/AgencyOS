-- AgencyOS Database Schema

-- Users table (syncs with Supabase Auth)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('ceo', 'cold_caller', 'developer')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'called', 'interested', 'not_interested', 'meeting_booked')),
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Call logs table
CREATE TABLE IF NOT EXISTS call_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  outcome TEXT NOT NULL DEFAULT 'called' CHECK (outcome IN ('called', 'interested', 'not_interested', 'meeting_booked')),
  called_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE call_logs ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view all users" ON users FOR SELECT USING (true);
CREATE POLICY "Users can insert own record" ON users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- Leads policies
CREATE POLICY "CEO can manage all leads" ON leads FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ceo')
);
CREATE POLICY "Cold callers can view assigned leads" ON leads FOR SELECT USING (
  assigned_to = auth.uid()
);
CREATE POLICY "Cold callers can update assigned leads" ON leads FOR UPDATE USING (
  assigned_to = auth.uid()
);

-- Projects policies
CREATE POLICY "CEO can manage all projects" ON projects FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ceo')
);
CREATE POLICY "Developers can view assigned projects" ON projects FOR SELECT USING (
  assigned_to = auth.uid()
);
CREATE POLICY "Developers can update assigned projects" ON projects FOR UPDATE USING (
  assigned_to = auth.uid()
);

-- Call logs policies
CREATE POLICY "CEO can view all call logs" ON call_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ceo')
);
CREATE POLICY "Cold callers can manage own call logs" ON call_logs FOR ALL USING (
  called_by = auth.uid()
);

-- Seed data (sample users for testing)
-- Password for all test users: password123
-- These need to be created via Supabase Auth dashboard or API first
-- INSERT INTO users (id, name, email, role) VALUES
--   ('00000000-0000-0000-0000-000000000001', 'Alice CEO', 'ceo@agencyos.com', 'ceo'),
--   ('00000000-0000-0000-0000-000000000002', 'Bob Caller', 'caller@agencyos.com', 'cold_caller'),
--   ('00000000-0000-0000-0000-000000000003', 'Charlie Dev', 'dev@agencyos.com', 'developer');
