import type { User } from "@supabase/supabase-js";
import { getSupabaseClient } from "./supabase";

function getAppUrl(route?: string): string {
  const appUrl = `${window.location.origin}${window.location.pathname}`;
  return route ? `${appUrl}#/${route}` : appUrl;
}

export async function registerStudent(name: string, email: string, password: string): Promise<boolean> {
  const supabase = await getSupabaseClient();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: name.trim() } },
  });
  if (error) throw error;
  return data.session !== null;
}

export async function signInStudent(email: string, password: string): Promise<User> {
  const supabase = await getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  return data.user;
}

export async function signInWithGoogle(): Promise<void> {
  const supabase = await getSupabaseClient();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: getAppUrl() },
  });
  if (error) throw error;
}

export async function signOutStudent(): Promise<void> {
  const supabase = await getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function requestPasswordReset(email: string): Promise<void> {
  const supabase = await getSupabaseClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: getAppUrl("update-password"),
  });
  if (error) throw error;
}

export async function updateStudentPassword(password: string): Promise<void> {
  const supabase = await getSupabaseClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

export function getAuthErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error && typeof error.code === "string") {
    const messages: Record<string, string> = {
      user_already_exists: "An account with this email already exists. Try signing in.",
      invalid_credentials: "The email or password is incorrect.",
      email_not_confirmed: "Confirm your email address before signing in.",
      email_address_invalid: "Enter a valid email address.",
      weak_password: "Choose a stronger password with at least 8 characters.",
      provider_disabled: "Google sign-in is not enabled in your Supabase project yet.",
      over_request_rate_limit: "Too many attempts. Wait a little and try again.",
      over_email_send_rate_limit: "Too many email requests. Wait a little and try again.",
      redirect_uri_not_allowed: "This app URL is not allowed for sign-in. Add it to Supabase's redirect URL settings.",
      "42501": "The database denied access. Check that the student table and row-level security policies are installed.",
      "42P01": "The student profile table is missing. Run supabase/schema.sql in the Supabase SQL Editor.",
      PGRST205: "The student profile table is missing. Run supabase/schema.sql in the Supabase SQL Editor.",
    };
    return messages[error.code] ?? "The authentication service could not complete this request. Please try again.";
  }

  if (error instanceof Error && error.message.startsWith("Supabase is not configured")) {
    return error.message;
  }

  return "We could not complete this request. Please try again.";
}
