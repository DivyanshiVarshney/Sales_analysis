import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Default provided Supabase credentials
const DEFAULT_SUPABASE_URL = 'https://uqsajqsrsicxppqlslaj.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVxc2FqcXNyc2ljeHBwcWxzbGFqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM0OTAyNjUsImV4cCI6MjA5OTA2NjI2NX0.Ik9bXccidIlOpac82zzjjuLj7oDSr_RAu1ir0ikhFJI';

// Get credentials from environment variables, localStorage override, or default
export function getSupabaseCredentials(): { url: string; anonKey: string; isConfigured: boolean } {
  const localUrl = typeof window !== 'undefined' ? localStorage.getItem('custom_supabase_url') : null;
  const localKey = typeof window !== 'undefined' ? localStorage.getItem('custom_supabase_anon_key') : null;

  const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
  const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

  const url = localUrl || envUrl || DEFAULT_SUPABASE_URL;
  const anonKey = localKey || envKey || DEFAULT_SUPABASE_ANON_KEY;

  const isConfigured = 
    Boolean(url && anonKey) && 
    url !== 'YOUR_SUPABASE_URL' && 
    anonKey !== 'YOUR_SUPABASE_ANON_KEY' &&
    url.startsWith('http');

  return { url, anonKey, isConfigured };
}

let cachedClient: SupabaseClient | null = null;
let lastUrl = '';
let lastKey = '';

export function getSupabase(): SupabaseClient | null {
  const { url, anonKey, isConfigured } = getSupabaseCredentials();

  if (!isConfigured) {
    return null;
  }

  if (cachedClient && lastUrl === url && lastKey === anonKey) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    lastUrl = url;
    lastKey = anonKey;
    return cachedClient;
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error);
    return null;
  }
}

/**
 * Tests connection to the configured Supabase instance
 */
export async function testSupabaseConnection(): Promise<{ success: boolean; message: string }> {
  const client = getSupabase();
  if (!client) {
    return {
      success: false,
      message: 'Supabase credentials are not configured or are using placeholder values.',
    };
  }

  try {
    // Try pinging any table or health check query
    const { error } = await client.from('sales').select('count', { count: 'exact', head: true });
    
    if (error) {
      // Check if it's table not found or auth error
      if (error.code === 'PGRST116' || error.message.includes('relation "public.sales" does not exist') || error.code === '42P01') {
        return {
          success: true,
          message: 'Connected to Supabase project, but "sales" table is not created yet. Use our Schema Helper to create tables.',
        };
      }
      return {
        success: false,
        message: `Supabase returned: ${error.message}`,
      };
    }

    return {
      success: true,
      message: 'Successfully connected and verified Supabase database!',
    };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || 'Network error connecting to Supabase.',
    };
  }
}

/**
 * Updates custom in-app Supabase credentials
 */
export function setCustomSupabaseCredentials(url: string, anonKey: string): void {
  if (typeof window !== 'undefined') {
    if (url && anonKey) {
      localStorage.setItem('custom_supabase_url', url.trim());
      localStorage.setItem('custom_supabase_anon_key', anonKey.trim());
    } else {
      localStorage.removeItem('custom_supabase_url');
      localStorage.removeItem('custom_supabase_anon_key');
    }
    cachedClient = null;
  }
}
