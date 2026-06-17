import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

const envContent = fs.readFileSync('.env.local', 'utf8');
const env = dotenv.parse(envContent);

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspect() {
  console.log('--- Inspecting profiles ---');
  const { data: profiles, error: errProf } = await supabase.from('profiles').select('*');
  if (errProf) {
    console.error('Error fetching profiles:', errProf.message);
  } else {
    console.log('Profiles:', profiles);
  }

  console.log('--- Inspecting projects column constraints ---');
  const { data: projects, error: errProj } = await supabase.from('projects').select('*');
  if (errProj) {
    console.error('Error fetching projects:', errProj.message);
  } else {
    console.log('Projects:', projects);
  }
}

inspect();
