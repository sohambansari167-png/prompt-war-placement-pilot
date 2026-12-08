import type { User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type {
  SkillRatingMap,
  StudentProfile,
  StudentProfileInput,
} from "../types";
import {
  getAuthErrorMessage,
  registerStudent,
  signInStudent,
  signInWithGoogle as signInWithGoogleStudent,
  signOutStudent,
  updateStudentPassword,
} from "../services/auth";
import { getSupabaseClient, supabaseConfigured } from "../services/supabase";
import {
  getStudentProfile,
  saveStudentProfile,
  saveStudentSkillRatings,
} from "../services/studentProfiles";

interface AuthContextValue {
  user: User | null;
  profile: StudentProfile | null;
  isLoading: boolean;
  isPasswordRecovery: boolean;
  profileError: string | null;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  reloadProfile: () => Promise<void>;
  saveProfile: (input: StudentProfileInput) => Promise<void>;
  updateProfile: (patch: Partial<StudentProfileInput>) => Promise<void>;
  saveSkillRatings: (ratings: SkillRatingMap) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    if (!supabaseConfigured) {
      setAuthReady(true);
      setIsLoading(false);
      return;
    }

    let disposed = false;
    let unsubscribe: (() => void) | null = null;
    void getSupabaseClient().then((supabase) => {
      if (disposed) return;
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        setUser(session?.user ?? null);
        setAuthReady(true);
        if (event === "PASSWORD_RECOVERY") setIsPasswordRecovery(true);
        if (event === "SIGNED_OUT") setIsPasswordRecovery(false);
      });
      unsubscribe = () => subscription.unsubscribe();
    }).catch((error: unknown) => {
      if (disposed) return;
      setProfileError(getAuthErrorMessage(error));
      setAuthReady(true);
      setIsLoading(false);
    });

    return () => {
      disposed = true;
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    if (!authReady) return;

    const currentRequest = ++requestId.current;
    let disposed = false;
    setProfileError(null);
    setProfile(null);

    if (!user) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = window.setTimeout(() => {
      void getStudentProfile(user.id).then((savedProfile) => {
        if (!disposed && requestId.current === currentRequest) setProfile(savedProfile);
      }).catch((error: unknown) => {
        if (!disposed && requestId.current === currentRequest) {
          setProfileError(getAuthErrorMessage(error));
        }
      }).finally(() => {
        if (!disposed && requestId.current === currentRequest) setIsLoading(false);
      });
    }, 0);

    return () => {
      disposed = true;
      window.clearTimeout(timer);
      requestId.current += 1;
    };
  }, [authReady, user]);

  async function register(name: string, email: string, password: string) {
    return registerStudent(name, email, password);
  }

  async function signIn(email: string, password: string) {
    await signInStudent(email, password);
  }

  async function signInWithGoogle() {
    await signInWithGoogleStudent();
  }

  async function signOut() {
    await signOutStudent();
  }

  async function updatePassword(password: string) {
    await updateStudentPassword(password);
    setIsPasswordRecovery(false);
  }

  async function reloadProfile() {
    if (!user) {
      setProfileError("Sign in before refreshing your profile.");
      return;
    }
    setIsLoading(true);
    setProfileError(null);
    try {
      setProfile(await getStudentProfile(user.id));
    } catch (error) {
      setProfileError(getAuthErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  async function saveProfile(input: StudentProfileInput) {
    if (!user) throw new Error("Sign in before saving your profile.");
    const savedProfile = await saveStudentProfile(
      user.id,
      user.email ?? "",
      input,
      profile?.skillRatings ?? {},
    );
    setProfile(savedProfile);
    setProfileError(null);
  }

  async function updateProfile(patch: Partial<StudentProfileInput>) {
    if (!user || !profile) throw new Error("Complete your student profile before updating it.");
    const currentInput: StudentProfileInput = {
      fullName: profile.fullName,
      collegeName: profile.collegeName,
      branch: profile.branch,
      graduationYear: profile.graduationYear,
      cgpa: profile.cgpa,
      targetRoleIds: profile.targetRoleIds,
      preferredLocations: profile.preferredLocations,
      weeklyStudyHours: profile.weeklyStudyHours,
      resumeUrl: profile.resumeUrl,
      linkedInUrl: profile.linkedInUrl,
      githubUrl: profile.githubUrl,
    };
    const savedProfile = await saveStudentProfile(
      profile.uid,
      profile.email,
      { ...currentInput, ...patch },
      profile.skillRatings,
    );
    setProfile(savedProfile);
    setProfileError(null);
  }

  async function saveSkillRatings(ratings: SkillRatingMap) {
    if (!user || !profile) throw new Error("Complete your student profile before saving skill ratings.");
    await saveStudentSkillRatings(user.id, ratings);
    setProfile({ ...profile, skillRatings: ratings });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isLoading,
        isPasswordRecovery,
        profileError,
        register,
        signIn,
        signInWithGoogle,
        signOut,
        updatePassword,
        reloadProfile,
        saveProfile,
        updateProfile,
        saveSkillRatings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
