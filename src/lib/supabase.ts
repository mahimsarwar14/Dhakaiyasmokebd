import { createClient } from '@supabase/supabase-js';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'mahimsarwar14@gmail.com';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
