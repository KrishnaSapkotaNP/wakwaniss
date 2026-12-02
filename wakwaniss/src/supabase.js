import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://njcnyylfulagtpbhcpug.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_4ltOjZ73oCLejWh3qgBLrQ_WflWEoJK';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);