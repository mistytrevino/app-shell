import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "@env";

/**
 * Profile row type matching the profiles table.
 */
export interface ProfileRow {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProfileInsert {
  id: string;
  email?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
}

/**
 * Supabase client.
 * Note: For full type safety, generate types from your Supabase project:
 * npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/database.ts
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Typed helper for profiles table operations.
 */
export const profiles = {
  insert: (data: ProfileInsert) =>
    supabase.from("profiles").insert(data as never),

  upsert: (data: ProfileInsert) =>
    supabase.from("profiles").upsert(data as never),

  select: (userId: string) =>
    supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single<ProfileRow>(),
};
