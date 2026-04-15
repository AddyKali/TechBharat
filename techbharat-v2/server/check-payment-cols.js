const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://wamyeimkqupgwfoegarx.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndhbXllaW1rcXVwZ3dmb2VnYXJ4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NTcyMDg5MCwiZXhwIjoyMDkxMjk2ODkwfQ.ZwKoUiVW98Uqirq8Na9ef7FqkqdLyCbnw7ZN5OesMPs'
);

async function addPaymentColumns() {
  // First, test if columns already exist by trying to query them
  const { data, error } = await supabase
    .from('enrollments')
    .select('payment_id, order_id')
    .limit(1);

  if (error && error.message.includes('payment_id')) {
    console.log('Columns do not exist yet. Please run the following SQL in your Supabase dashboard SQL Editor:');
    console.log('');
    console.log('ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS payment_id TEXT;');
    console.log('ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS order_id TEXT;');
    console.log('');
    console.log('Go to: https://supabase.com/dashboard → Your Project → SQL Editor');
  } else {
    console.log('✅ payment_id and order_id columns already exist (or query succeeded). You are good to go!');
  }
}

addPaymentColumns();
