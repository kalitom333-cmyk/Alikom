/**
 * Supabase optional client (stub).
 * This prototype does NOT perform real calls. It only exposes a getter that
 * returns `null` unless Supabase is enabled by the user via the MGX button
 * (top-right). Fallback persistence remains localStorage.
 */
import { getSettings } from './storage';

export type SupabaseStubClient = {
  info: string;
};

export function getSupabaseClient(): SupabaseStubClient | null {
  const { supabaseEnabled } = getSettings();
  if (!supabaseEnabled) return null;
  // In a real setup, we would create the client via createClient(url, anonKey).
  return { info: 'Supabase client enabled (stub). Connect via MGX Supabase button.' };
}