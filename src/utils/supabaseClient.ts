import { createClient } from '@supabase/supabase-js';

// Environment variables
const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const envAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const getSupabaseConfig = () => {
  if (typeof window === 'undefined') {
    if (envUrl && envAnonKey) {
      return { url: envUrl, key: envAnonKey, source: 'env' };
    }
    return null;
  }

  // Client-side: check local storage overrides first
  const localUrl = localStorage.getItem('prioritize_supabase_url');
  const localKey = localStorage.getItem('prioritize_supabase_key');

  if (localUrl && localKey) {
    return { url: localUrl, key: localKey, source: 'local' };
  }

  if (envUrl && envAnonKey) {
    return { url: envUrl, key: envAnonKey, source: 'env' };
  }

  return null;
};

export const createSupabase = () => {
  const config = getSupabaseConfig();
  if (!config) return null;
  try {
    return createClient(config.url, config.key);
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error);
    return null;
  }
};
