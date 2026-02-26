import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://qwstbsdmjuuohuksllxh.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF3c3Ric2RtanV1b2h1a3NsbHhoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxMTQ4NzgsImV4cCI6MjA4NzY5MDg3OH0.sayy7R7fGYLZlDJIrwTZalDjWDICAFowJUj64tsV87c';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

export type SupabaseClient = typeof supabase;
