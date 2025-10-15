/**
 * Optional Supabase client (stub): returns null unless enabled in settings.
 * In MGX, enable Supabase by clicking the "Supabase" button (top-right).
 * Do not include real keys here; this prototype uses localStorage by default.
 */
import { getSettings } from './storage';

export type SupabaseStubClient = {
  info: string;
};

export function getSupabaseClient(): SupabaseStubClient | null {
  const { supabaseEnabled } = getSettings();
  if (!supabaseEnabled) return null;
  return { info: 'Supabase client enabled (stub). Connect via MGX Supabase button.' };
}