import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

const envContent = fs.readFileSync('.env.local', 'utf8');
const env = dotenv.parse(envContent);

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data, error } = await supabase.from('plots').select('*');
  if (error) {
    console.error(error);
  } else {
    console.log(`Total plots in DB: ${data.length}`);
    const byProject = {};
    for (const plot of data) {
      if (!byProject[plot.project_id]) byProject[plot.project_id] = [];
      byProject[plot.project_id].push(plot.plot_number);
    }
    console.log('Plots grouped by project ID:', Object.keys(byProject).map(pid => `${pid}: ${byProject[pid].length} plots [${byProject[pid].slice(0, 15).join(', ')}...]`));
  }
}

check();
