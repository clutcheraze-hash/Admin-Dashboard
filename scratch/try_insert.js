import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

const envContent = fs.readFileSync('.env.local', 'utf8');
const env = dotenv.parse(envContent);

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testInsert() {
  const testSlug = 'test-insert-' + Date.now();
  console.log('Attempting service-role insert with client_id and location...');
  const { data, error } = await supabase
    .from('projects')
    .insert({ 
      name: 'Test Insert Project', 
      slug: testSlug,
      client_id: '8d54d46b-7217-4b25-96e7-54ce81f1e541',
      location: 'Test Location'
    })
    .select();

  if (error) {
    console.error('Insert failed:', error.message);
  } else {
    console.log('Insert succeeded! Row created:', data);
    // Cleanup
    const { error: delError } = await supabase
      .from('projects')
      .delete()
      .eq('slug', testSlug);
    console.log('Cleanup result:', delError ? delError.message : 'Succeeded');
  }
}

testInsert();
