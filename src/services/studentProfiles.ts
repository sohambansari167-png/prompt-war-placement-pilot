import {
  engineeringBranches,
  type SkillRating,
  type SkillRatingMap,
  type StudentProfile,
  type StudentProfileInput,
} from "../types";

const profileStorageKey = "placementpilot-student-profile";

function isSkillRating(value: unknown): value is SkillRating {
  return value === "beginner" || value === "developing" || value === "proficient" || value === "strong";
}

function isSkillRatingMap(value: unknown): value is SkillRatingMap {
  return value !== null
    && typeof value === "object"
    && !Array.isArray(value)
    && Object.values(value).every(isSkillRating);
}

function isStudentProfile(value: unknown): value is StudentProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Record<string, unknown>;

  return typeof profile.fullName === "string"
    && typeof profile.collegeName === "string"
    && engineeringBranches.some((branch) => branch === profile.branch)
    && typeof profile.graduationYear === "number"
    && (profile.cgpa === null || typeof profile.cgpa === "number")
    && Array.isArray(profile.targetRoleIds)
    && profile.targetRoleIds.every((roleId) => typeof roleId === "string")
    && Array.isArray(profile.preferredLocations)
    && profile.preferredLocations.every((location) => typeof location === "string")
    && typeof profile.weeklyStudyHours === "number"
    && typeof profile.resumeUrl === "string"
    && typeof profile.linkedInUrl === "string"
    && typeof profile.githubUrl === "string"
    && isSkillRatingMap(profile.skillRatings)
    && typeof profile.profileComplete === "boolean";
}

export function getStudentProfile(): StudentProfile | null {
  let serialized: string | null;
  try {
    serialized = window.localStorage.getItem(profileStorageKey);
  } catch {
    throw new Error("Your browser blocked local storage. Enable site storage to use your saved profile.");
  }
  if (!serialized) return null;

  let storedProfile: unknown;
  try {
    storedProfile = JSON.parse(serialized);
  } catch {
    throw new Error("Your locally saved profile could not be read. Clear this site's stored data and set it up again.");
  }
  if (!isStudentProfile(storedProfile)) {
    throw new Error("Your locally saved profile has an unexpected format. Clear this site's stored data and set it up again.");
  }
  return storedProfile;
}

function storeStudentProfile(profile: StudentProfile): void {
  try {
    window.localStorage.setItem(profileStorageKey, JSON.stringify(profile));
  } catch {
    throw new Error("Your browser could not save this profile. Check available storage and try again.");
  }
}

export function saveStudentProfile(input: StudentProfileInput, skillRatings: SkillRatingMap): StudentProfile {
  const profile: StudentProfile = {
    ...input,
    skillRatings,
    profileComplete: true,
  };
  storeStudentProfile(profile);
  return profile;
}

export function saveStudentSkillRatings(skillRatings: SkillRatingMap): StudentProfile {
  const profile = getStudentProfile();
  if (!profile) throw new Error("Complete your student profile before saving skill ratings.");
  const updatedProfile = { ...profile, skillRatings };
  storeStudentProfile(updatedProfile);
  return updatedProfile;
}
