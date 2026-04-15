const { Client } = require('pg');

const configs = [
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
];

async function run() {
  for (const config of configs) {
    const { label, ...clientConfig } = config;
    console.log(`Trying: ${label}...`);
    const client = new Client(clientConfig);

    try {
      await client.connect();
      console.log('✅ Connected! Running ALTER TABLE...');
      await client.query('ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS payment_id TEXT');
      await client.query('ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS order_id TEXT');
      console.log('✅✅ payment_id and order_id columns added successfully!');
      await client.end();
      process.exit(0);
    } catch (e) {
      console.log(`❌ Failed: ${e.message}`);
      try { await client.end(); } catch {}
    }
  }
  console.log('\n❌ All connection attempts failed. Please run the SQL manually in Supabase SQL Editor.');
  process.exit(1);
}

run();
