/**
 * User profile stored in the `profiles` table in Supabase.
 */
export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Combined user data from Supabase Auth and the profiles table.
 */
export interface AppUser {
  id: string;
  email: string;
  profile: UserProfile | null;
}

/**
 * Data required to create a new user profile.
 */
export interface CreateUserData {
  email: string;
  password: string;
  full_name: string;
}
