// Quick setup script to create required tables in Supabase
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

async function setup() {
  console.log('🔧 Creating users table...');

  // Try creating a test row to see if table exists, if not we need manual creation
  const { error: testErr } = await supabase.from('users').select('id').limit(1);
  
  if (testErr && testErr.message.includes('schema cache')) {
    console.log('\n❌ Tables do not exist yet.');
    console.log('\n📋 Please run this SQL in your Supabase SQL Editor:');
    console.log('   https://supabase.com/dashboard/project/wamyeimkqupgwfoegarx/sql/new\n');
    console.log(`
-- Users table (public site users, NOT admins)
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Course access table (links users to courses they have access to)
CREATE TABLE IF NOT EXISTS course_access (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_email TEXT NOT NULL,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  granted_at TIMESTAMPTZ DEFAULT now(),
  revoked BOOLEAN DEFAULT false,
  UNIQUE(user_email, course_id)
);
    `);
    console.log('After running the SQL, restart your server and try signing up again.\n');
  } else {
    console.log('✅ Users table already exists!');
    
    const { error: accessErr } = await supabase.from('course_access').select('id').limit(1);
    if (accessErr) {
      console.log('❌ course_access table missing — run the SQL above.');
    } else {
      console.log('✅ course_access table already exists!');
    }
  }
}

setup().catch(console.error);
