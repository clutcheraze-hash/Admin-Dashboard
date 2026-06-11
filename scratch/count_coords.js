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
    const withCoords = data.filter(d => d.coordinates && d.coordinates.length > 0);
    const withoutCoords = data.filter(d => !d.coordinates || d.coordinates.length === 0);
    console.log(`Total plots in DB: ${data.length}`);
    console.log(`Plots WITH coordinates: ${withCoords.length}`);
    console.log(`Plots WITHOUT coordinates: ${withoutCoords.length}`);
    console.log('Plots with coordinates numbers:', withCoords.map(d => d.plot_number).sort().join(', '));
  }
}

check();
