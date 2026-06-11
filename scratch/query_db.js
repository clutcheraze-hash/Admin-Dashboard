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
    .from('projects')
    .select('*')
    .eq('id', '13d58832-b884-470f-9b22-9fa72fdb59bf');
    
  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Project details:', data);
  }
}

check();
