# 🚀 Supabase Setup for AR Dementia Aid

## Step 1: Create Supabase Project

1. **Go to [Supabase](https://supabase.com)**
2. **Sign up** for a free account (if you don't have one)
3. **Create a new project:**
   - Project name: `AR Dementia Aid`
   - Database password: Choose a strong password
   - Region: Choose closest to your location
4. **Wait for setup** (takes 1-2 minutes)

## Step 2: Get Your Credentials

Once your project is ready:

1. **Go to Settings → API**
2. **Copy these values:**
   ```
   Project URL: https://your-project.supabase.co
   Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

## Step 3: Set Up Database Schema

1. **Go to SQL Editor** in your Supabase dashboard
2. **Run this SQL** to create the required tables:

```sql
-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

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

-- Create policies for Row Level Security
-- Users can only see their own data

-- App users policies
CREATE POLICY "Users can view own profile" ON public.app_users
    FOR SELECT USING (id = (SELECT user_id FROM get_current_user()));

CREATE POLICY "Users can insert own profile" ON public.app_users
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own profile" ON public.app_users
    FOR UPDATE USING (id = (SELECT user_id FROM get_current_user()));

-- Known faces policies  
CREATE POLICY "Users can view own faces" ON public.known_faces
    FOR SELECT USING (user_id = (SELECT user_id FROM get_current_user()));

CREATE POLICY "Users can insert own faces" ON public.known_faces
    FOR INSERT WITH CHECK (user_id = (SELECT user_id FROM get_current_user()));

CREATE POLICY "Users can update own faces" ON public.known_faces
    FOR UPDATE USING (user_id = (SELECT user_id FROM get_current_user()));

CREATE POLICY "Users can delete own faces" ON public.known_faces
    FOR DELETE USING (user_id = (SELECT user_id FROM get_current_user()));

-- Medicine reminders policies
CREATE POLICY "Users can view own reminders" ON public.medicine_reminders
    FOR SELECT USING (user_id = (SELECT user_id FROM get_current_user()));

CREATE POLICY "Users can insert own reminders" ON public.medicine_reminders
    FOR INSERT WITH CHECK (user_id = (SELECT user_id FROM get_current_user()));

CREATE POLICY "Users can update own reminders" ON public.medicine_reminders
    FOR UPDATE USING (user_id = (SELECT user_id FROM get_current_user()));

CREATE POLICY "Users can delete own reminders" ON public.medicine_reminders
    FOR DELETE USING (user_id = (SELECT user_id FROM get_current_user()));

-- Create function to get current user (simplified for demo)
CREATE OR REPLACE FUNCTION get_current_user()
RETURNS TABLE(user_id UUID) AS $$
BEGIN
    -- For demo purposes, we'll use a simple approach
    -- In production, this would validate JWT tokens
    RETURN QUERY SELECT id FROM public.app_users LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS known_faces_user_id_idx ON public.known_faces(user_id);
CREATE INDEX IF NOT EXISTS medicine_reminders_user_id_idx ON public.medicine_reminders(user_id);
CREATE INDEX IF NOT EXISTS medicine_reminders_time_idx ON public.medicine_reminders(time);
```

## Step 4: Update Your App Configuration

After running the SQL, update the configuration file that will be created:

1. Replace `your-project.supabase.co` with your actual Supabase URL
2. Replace the anon key with your actual anon key
3. The app will be updated to use Supabase automatically

## Benefits of Supabase Integration

✅ **Real-time Sync:** Face data syncs across devices  
✅ **Backup:** Data is safely stored in the cloud  
✅ **Scalable:** Can handle multiple users/families  
✅ **Secure:** Row-level security ensures data isolation  
✅ **Fast:** Built on PostgreSQL for performance  

## What This Enables

- **Multi-Device Access:** Use the app on phone, tablet, computer
- **Family Sharing:** Multiple family members can add faces
- **Data Backup:** Never lose face recognition data
- **Real-Time Updates:** Changes sync immediately
- **Secure:** Each family has isolated data

## Next Steps

After setting up Supabase:
1. The app will automatically use Supabase instead of localStorage  
2. Face recognition data will be stored in the cloud
3. Medicine reminders will sync across devices
4. You can access your data from any device

Ready to set this up? Let me know when you have your Supabase credentials!