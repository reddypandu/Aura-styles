import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-supabase')
);

if (!isSupabaseConfigured) {
  console.warn(
    'Aura Styles: Supabase credentials not found. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
  );
}

// Safe no-op query builder when .env has not been configured yet, preventing white-screen crashes.
const createUnconfiguredQuery = () => {
  const result = { data: null, error: { message: 'Supabase not configured' } };
  const builder = {
    select: () => builder,
    insert: () => builder,
    update: () => builder,
    delete: () => builder,
    eq: () => builder,
    ilike: () => builder,
    order: () => builder,
    limit: () => builder,
    single: () => Promise.resolve(result),
    then: (resolve) => Promise.resolve(result).then(resolve),
  };
  return builder;
};

const unconfiguredClient = {
  auth: {
    getSession: async () => ({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    signUp: async () => ({ error: { message: 'Please configure Supabase keys in .env first.' } }),
    signInWithPassword: async () => ({ error: { message: 'Please configure Supabase keys in .env first.' } }),
    signOut: async () => ({ error: null }),
    resetPasswordForEmail: async () => ({ error: { message: 'Please configure Supabase keys in .env first.' } }),
    updateUser: async () => ({ error: { message: 'Please configure Supabase keys in .env first.' } }),
    resend: async () => ({ error: { message: 'Please configure Supabase keys in .env first.' } }),
  },
  from: () => createUnconfiguredQuery(),
};

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : unconfiguredClient;
