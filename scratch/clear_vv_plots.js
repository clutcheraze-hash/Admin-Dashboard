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
    .delete()
    .eq('project_id', '13d58832-b884-470f-9b22-9fa72fdb59bf')
    .select();
    
  if (error) {
    console.error('Delete failed:', error);
  } else {
    console.log('Plots deleted:', data?.length, data);
  }
}

check();
