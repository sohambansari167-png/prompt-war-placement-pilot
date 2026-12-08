import {
  engineeringBranches,
  type EngineeringBranch,
  type SkillRating,
  type SkillRatingMap,
  type StudentProfile,
  type StudentProfileInput,
} from "../types";
import { getSupabaseClient } from "./supabase";

interface StudentRow {
  id: string;
  email: string;
  full_name: string;
  college_name: string;
  branch: EngineeringBranch;
  graduation_year: number;
  cgpa: number | null;
  target_role_ids: string[];
  preferred_locations: string[];
  weekly_study_hours: number;
  resume_url: string;
  linkedin_url: string;
  github_url: string;
  skill_ratings: SkillRatingMap;
  profile_complete: boolean;
}

function isSkillRating(value: unknown): value is SkillRating {
  return value === "beginner" || value === "developing" || value === "proficient" || value === "strong";
}

function isSkillRatingMap(value: unknown): value is SkillRatingMap {
  return value !== null
    && typeof value === "object"
    && !Array.isArray(value)
    && Object.values(value).every(isSkillRating);
}

function isStudentRow(value: unknown): value is StudentRow {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;

  return typeof row.id === "string"
    && typeof row.email === "string"
    && typeof row.full_name === "string"
    && typeof row.college_name === "string"
    && engineeringBranches.some((branch) => branch === row.branch)
    && typeof row.graduation_year === "number"
    && (row.cgpa === null || typeof row.cgpa === "number")
    && Array.isArray(row.target_role_ids)
    && row.target_role_ids.every((roleId) => typeof roleId === "string")
    && Array.isArray(row.preferred_locations)
    && row.preferred_locations.every((location) => typeof location === "string")
    && typeof row.weekly_study_hours === "number"
    && typeof row.resume_url === "string"
    && typeof row.linkedin_url === "string"
    && typeof row.github_url === "string"
    && isSkillRatingMap(row.skill_ratings)
    && typeof row.profile_complete === "boolean";
}

function toStudentProfile(row: StudentRow): StudentProfile {
  return {
    uid: row.id,
    email: row.email,
    fullName: row.full_name,
    collegeName: row.college_name,
    branch: row.branch,
    graduationYear: row.graduation_year,
    cgpa: row.cgpa,
    targetRoleIds: row.target_role_ids,
    preferredLocations: row.preferred_locations,
    weeklyStudyHours: row.weekly_study_hours,
    resumeUrl: row.resume_url,
    linkedInUrl: row.linkedin_url,
    githubUrl: row.github_url,
    skillRatings: row.skill_ratings,
    profileComplete: row.profile_complete,
  };
}

function toStudentRow(
  uid: string,
  email: string,
  input: StudentProfileInput,
  skillRatings: SkillRatingMap,
): Omit<StudentRow, "id"> & { id: string } {
  return {
    id: uid,
    email,
    full_name: input.fullName,
    college_name: input.collegeName,
    branch: input.branch,
    graduation_year: input.graduationYear,
    cgpa: input.cgpa,
    target_role_ids: input.targetRoleIds,
    preferred_locations: input.preferredLocations,
    weekly_study_hours: input.weeklyStudyHours,
    resume_url: input.resumeUrl,
    linkedin_url: input.linkedInUrl,
    github_url: input.githubUrl,
    skill_ratings: skillRatings,
    profile_complete: true,
  };
}

export async function getStudentProfile(uid: string): Promise<StudentProfile | null> {
  const supabase = await getSupabaseClient();
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("id", uid)
    .maybeSingle();
  if (error) throw error;
  if (data === null) return null;
  if (!isStudentRow(data)) {
    throw new Error("Your saved student profile has an unexpected format. Contact support before editing it.");
  }
  return toStudentProfile(data);
}

export async function saveStudentProfile(
  uid: string,
  email: string,
  input: StudentProfileInput,
  skillRatings: SkillRatingMap,
): Promise<StudentProfile> {
  const row = toStudentRow(uid, email, input, skillRatings);
  const supabase = await getSupabaseClient();
  const { error } = await supabase
    .from("students")
    .upsert(row, { onConflict: "id" });
  if (error) throw error;
  return toStudentProfile(row);
}

export async function saveStudentSkillRatings(
  uid: string,
  skillRatings: SkillRatingMap,
): Promise<void> {
  const supabase = await getSupabaseClient();
  const { error } = await supabase
    .from("students")
    .update({ skill_ratings: skillRatings })
    .eq("id", uid);
  if (error) throw error;
}
