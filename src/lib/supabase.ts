import { createClient } from '@supabase/supabase-js';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'mahimsarwar14@gmail.com';

const supabaseUrl = 'https://vnnbuifessrhgbndrulk.supabase.co';
const supabaseAnonKey = 'sb_publishable_hvLn0KylyYHDbFgLb9uoig_E4qNHw7n';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
