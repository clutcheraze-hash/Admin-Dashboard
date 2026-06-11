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
    .select('*')
    .eq('project_id', '13d58832-b884-470f-9b22-9fa72fdb59bf')
    .in('plot_number', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10']);
    
  if (error) {
    console.error(error);
  } else {
    console.log('VV Infra plots 1-10 from DB:');
    for (const plot of data) {
      console.log(`Plot ${plot.plot_number}:`, plot.coordinates);
    }
  }
}

check();
