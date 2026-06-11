import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

const envContent = fs.readFileSync('.env.local', 'utf8');
const env = dotenv.parse(envContent);

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  // Let's check the schema by making a RPC or listing tables
  // Since we don't have direct list tables RPC unless custom, let's query typical tables:
  const tables = ['projects', 'plots', 'inquiries', 'manual_coordinates', 'manualCoordinates'];
  for (const t of tables) {
    const { data, error } = await supabase.from(t).select('*').limit(5);
    if (error) {
      console.log(`Table ${t} failed:`, error.message);
    } else {
      console.log(`Table ${t} succeeded. Row count (limit 5):`, data.length, data);
    }
  }
}

check();
