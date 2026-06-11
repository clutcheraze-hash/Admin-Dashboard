import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

const envContent = fs.readFileSync('.env.local', 'utf8');
const env = dotenv.parse(envContent);

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data, error } = await supabase
    .from('plots')
    .select('*, projects(name, slug)');
    
  if (error) {
    console.error('Error fetching plots:', error);
  } else {
    console.log('Plots with project join:', JSON.stringify(data.slice(0, 3), null, 2));
  }
}

check();
