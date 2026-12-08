export interface SkillRequirement {
  name: string;
  level: "foundation" | "intermediate" | "advanced";
}

export interface AssessmentConfiguration {
  durationMinutes: number;
  questionCount: number;
  focusAreas: string[];
}

export interface CareerRole {
  id: string;
  title: string;
  category: string;
  description: string;
  skills: SkillRequirement[];
  assessment: AssessmentConfiguration;
}

export type NavigationIcon = "layout" | "compass" | "clipboard" | "map" | "messages" | "chart";

export interface NavigationItem {
  id: string;
  label: string;
  icon: NavigationIcon;
  description: string;
}

export type MetricIcon = "target" | "layers" | "flame" | "message";

export interface DemoMetric {
  label: string;
  value: string;
  change: string;
  trend: "up" | "steady";
  icon: MetricIcon;
}

export const engineeringBranches = [
  "Computer Science",
  "Information Technology",
  "Electronics & ENTC",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Other",
] as const;

export type EngineeringBranch = (typeof engineeringBranches)[number];
export type SkillRating = "beginner" | "developing" | "proficient" | "strong";
export type SkillRatingMap = Record<string, SkillRating>;

export interface StudentProfileInput {
  fullName: string;
  collegeName: string;
  branch: EngineeringBranch;
  graduationYear: number;
  cgpa: number | null;
  targetRoleIds: string[];
  preferredLocations: string[];
  weeklyStudyHours: number;
  resumeUrl: string;
  linkedInUrl: string;
  githubUrl: string;
}

export interface StudentProfile extends StudentProfileInput {
  uid: string;
  email: string;
  skillRatings: SkillRatingMap;
  profileComplete: boolean;
}
