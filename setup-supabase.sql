-- Supabase Setup SQL for AR Dementia Aid
-- Copy and paste this into your Supabase SQL Editor

-- Create users table for simple authentication
CREATE TABLE IF NOT EXISTS public.app_users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email VARCHAR(255) UNIQUE,
    username VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create known_faces table
CREATE TABLE IF NOT EXISTS public.known_faces (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.app_users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    relation VARCHAR(100) NOT NULL,
    face_descriptor JSONB NOT NULL, -- Store 128-dimensional array as JSON
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create medicine_reminders table
CREATE TABLE IF NOT EXISTS public.medicine_reminders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.app_users(id) ON DELETE CASCADE,
    time TIME NOT NULL,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.known_faces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicine_reminders ENABLE ROW LEVEL SECURITY;

-- Simplified policies (allow all for demo)
-- In production, you'd want more restrictive policies

-- App users policies
CREATE POLICY "Allow all for app_users" ON public.app_users FOR ALL USING (true);

-- Known faces policies  
CREATE POLICY "Allow all for known_faces" ON public.known_faces FOR ALL USING (true);

-- Medicine reminders policies
CREATE POLICY "Allow all for reminders" ON public.medicine_reminders FOR ALL USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS known_faces_user_id_idx ON public.known_faces(user_id);
CREATE INDEX IF NOT EXISTS medicine_reminders_user_id_idx ON public.medicine_reminders(user_id);
CREATE INDEX IF NOT EXISTS medicine_reminders_time_idx ON public.medicine_reminders(time);

-- Insert a demo user (optional)
INSERT INTO public.app_users (username) VALUES ('DemoUser') ON CONFLICT DO NOTHING;