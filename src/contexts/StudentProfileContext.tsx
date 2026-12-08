import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type {
  SkillRatingMap,
  StudentProfile,
  StudentProfileInput,
} from "../types";
import {
  getStudentProfile,
  saveStudentProfile,
  saveStudentSkillRatings,
} from "../services/studentProfiles";
import { getUserFacingErrorMessage } from "../utils/errors";

interface StudentProfileContextValue {
  profile: StudentProfile | null;
  isLoading: boolean;
  profileError: string | null;
  reloadProfile: () => Promise<void>;
  saveProfile: (input: StudentProfileInput) => Promise<void>;
  updateProfile: (patch: Partial<StudentProfileInput>) => Promise<void>;
  saveSkillRatings: (ratings: SkillRatingMap) => Promise<void>;
}

const StudentProfileContext = createContext<StudentProfileContextValue | null>(null);

export function StudentProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setProfile(getStudentProfile());
    } catch (error) {
      setProfileError(getUserFacingErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  async function reloadProfile() {
    setIsLoading(true);
    setProfileError(null);
    try {
      setProfile(getStudentProfile());
    } catch (error) {
      setProfileError(getUserFacingErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  async function saveProfile(input: StudentProfileInput) {
    const savedProfile = saveStudentProfile(input, profile?.skillRatings ?? {});
    setProfile(savedProfile);
    setProfileError(null);
  }

  async function updateProfile(patch: Partial<StudentProfileInput>) {
    if (!profile) throw new Error("Create your local student profile before updating it.");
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
    const savedProfile = saveStudentProfile({ ...currentInput, ...patch }, profile.skillRatings);
    setProfile(savedProfile);
    setProfileError(null);
  }

  async function saveSkillRatings(ratings: SkillRatingMap) {
    setProfile(saveStudentSkillRatings(ratings));
  }

  return (
    <StudentProfileContext.Provider
      value={{
        profile,
        isLoading,
        profileError,
        reloadProfile,
        saveProfile,
        updateProfile,
        saveSkillRatings,
      }}
    >
      {children}
    </StudentProfileContext.Provider>
  );
}

export function useStudentProfile(): StudentProfileContextValue {
  const context = useContext(StudentProfileContext);
  if (!context) throw new Error("useStudentProfile must be used inside StudentProfileProvider.");
  return context;
}
