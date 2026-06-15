-- Supabase Schema for "Prioritize" Productivity Web App

-- 1. Job Applications Tracker
CREATE TABLE IF NOT EXISTS job_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name TEXT NOT NULL,
    role_title TEXT NOT NULL,
    date_applied DATE NOT NULL DEFAULT CURRENT_DATE,
    notes TEXT,
    status TEXT NOT NULL CHECK (status IN ('applied', 'interview_scheduled', 'rejections_received', 'offers_made')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Upskilling, Courses & Project Roadmap
CREATE TABLE IF NOT EXISTS upskilling_roadmap (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('course', 'project')),
    priority TEXT NOT NULL CHECK (priority IN ('high', 'medium', 'low')),
    progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    todo_next TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Monthly Hackathons Panel
CREATE TABLE IF NOT EXISTS hackathons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    team_status TEXT NOT NULL,
    deadline DATE NOT NULL,
    url TEXT,
    month TEXT NOT NULL, -- Format: YYYY-MM (e.g. 2026-06) or Month Name
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tech Events Timeline Selector
CREATE TABLE IF NOT EXISTS tech_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    event_type TEXT NOT NULL CHECK (event_type IN ('online', 'in-person')),
    event_date DATE NOT NULL,
    link TEXT, -- For online stream
    venue TEXT, -- For in-person location
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS (Optional, can be modified based on authentication structure)
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE upskilling_roadmap ENABLE ROW LEVEL SECURITY;
ALTER TABLE hackathons ENABLE ROW LEVEL SECURITY;
ALTER TABLE tech_events ENABLE ROW LEVEL SECURITY;

-- Create policies (Allowing anonymous access for presentation purposes, or customized authenticated access)
CREATE POLICY "Allow public read access" ON job_applications FOR SELECT USING (true);
CREATE POLICY "Allow public insert access" ON job_applications FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access" ON job_applications FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access" ON job_applications FOR DELETE USING (true);

CREATE POLICY "Allow public read access" ON upskilling_roadmap FOR SELECT USING (true);
CREATE POLICY "Allow public insert access" ON upskilling_roadmap FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access" ON upskilling_roadmap FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access" ON upskilling_roadmap FOR DELETE USING (true);

CREATE POLICY "Allow public read access" ON hackathons FOR SELECT USING (true);
CREATE POLICY "Allow public insert access" ON hackathons FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access" ON hackathons FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access" ON hackathons FOR DELETE USING (true);

CREATE POLICY "Allow public read access" ON tech_events FOR SELECT USING (true);
CREATE POLICY "Allow public insert access" ON tech_events FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access" ON tech_events FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access" ON tech_events FOR DELETE USING (true);
