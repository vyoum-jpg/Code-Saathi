'use client';

import { createBrowserClient } from '@supabase/ssr';

// Singleton pattern to ensure only one Supabase client instance
let supabaseClient: ReturnType<typeof createBrowserClient> | null = null;

export function createClient() {
  if (!supabaseClient) {
    supabaseClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return supabaseClient;
}

// Export a getter for the singleton instance
export function getSupabaseClient() {
  return createClient();
}