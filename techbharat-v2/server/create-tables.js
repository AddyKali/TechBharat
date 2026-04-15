const { Client } = require('pg');

const sql = `
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS course_access (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_email TEXT NOT NULL,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  granted_at TIMESTAMPTZ DEFAULT now(),
  revoked BOOLEAN DEFAULT false,
  UNIQUE(user_email, course_id)
);
`;

async function run() {
  // Attempt 1: Direct connection with default password
  const configs = [
    {
      label: 'Direct connection (postgres/postgres)',
      host: 'db.wamyeimkqupgwfoegarx.supabase.co',
      port: 5432,
      database: 'postgres',
      user: 'postgres',
      password: 'postgres',
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 8000,
    },
    {
      label: 'Pooler connection (postgres/postgres)',
      host: 'aws-0-ap-south-1.pooler.supabase.com',
      port: 6543,
      database: 'postgres',
      user: 'postgres.wamyeimkqupgwfoegarx',
      password: 'postgres',
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 8000,
    },
    {
      label: 'Direct with project password',
      host: 'db.wamyeimkqupgwfoegarx.supabase.co',
      port: 5432,
      database: 'postgres',
      user: 'postgres',
      password: 'TechBharat@2024',
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 8000,
    },
    {
      label: 'Pooler with project password',
      host: 'aws-0-ap-south-1.pooler.supabase.com',
      port: 6543,
      database: 'postgres',
      user: 'postgres.wamyeimkqupgwfoegarx',
      password: 'TechBharat@2024',
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 8000,
    },
  ];

  for (const config of configs) {
    const { label, ...clientConfig } = config;
    console.log(`\nTrying: ${label}...`);
    const client = new Client(clientConfig);

    try {
      await client.connect();
      console.log('✅ Connected! Running SQL...');
      await client.query(sql);
      console.log('✅✅ TABLES CREATED SUCCESSFULLY!');
      await client.end();
      process.exit(0);
    } catch (e) {
      console.log(`❌ Failed: ${e.message}`);
      try { await client.end(); } catch {}
    }
  }

  console.log('\n\n❌ All connection attempts failed.');
  console.log('Please run the SQL manually in the Supabase dashboard SQL Editor.');
  process.exit(1);
}

run();
