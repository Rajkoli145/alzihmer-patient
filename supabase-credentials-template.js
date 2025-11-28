// 🔧 SUPABASE CREDENTIALS TEMPLATE
// Copy this file to 'supabase-credentials.js' and fill in your actual Supabase credentials

// After setting up your Supabase project:
// 1. Go to your Supabase dashboard
// 2. Navigate to Settings → API
// 3. Copy your Project URL and anon key
// 4. Replace the values below

const SUPABASE_CREDENTIALS = {
    // 🔧 Replace with your actual Supabase project URL
    url: 'https://your-project-id.supabase.co',
    
    // 🔧 Replace with your actual Supabase anon key
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-anon-key-here'
};

// Don't change this - it updates the config
if (typeof SUPABASE_CONFIG !== 'undefined') {
    SUPABASE_CONFIG.url = SUPABASE_CREDENTIALS.url;
    SUPABASE_CONFIG.anonKey = SUPABASE_CREDENTIALS.anonKey;
    console.log('✅ Supabase credentials loaded');
} else {
    console.error('❌ SUPABASE_CONFIG not found. Make sure supabase-config.js is loaded first.');
}