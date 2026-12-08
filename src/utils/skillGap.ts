import type { CareerRole, SkillRating, SkillRatingMap } from "../types";

const ratingScores: Record<SkillRating, number> = {
  beginner: 0,
  developing: 1,
  proficient: 2,
  strong: 3,
};

const requirementScores = {
  foundation: 1,
  intermediate: 2,
  advanced: 3,
} as const;

export interface SkillGap {
  name: string;
  requiredLevel: string;
  rating: SkillRating | null;
  matchPercent: number | null;
}

export function getRoleSkillGaps(role: CareerRole, ratings: SkillRatingMap): SkillGap[] {
  return role.skills.map((skill) => {
    const rating = ratings[skill.name] ?? null;
    const requiredScore = requirementScores[skill.level];
    const matchPercent = rating === null
      ? null
      : Math.round((Math.min(ratingScores[rating], requiredScore) / requiredScore) * 100);

    return {
      name: skill.name,
      requiredLevel: skill.level,
      rating,
      matchPercent,
    };
  });
}

export function getRoleSkillMatch(role: CareerRole, ratings: SkillRatingMap): number | null {
  const assessed = getRoleSkillGaps(role, ratings).filter((skill) => skill.matchPercent !== null);
  if (assessed.length === 0) return null;
  return Math.round(assessed.reduce((total, skill) => total + (skill.matchPercent ?? 0), 0) / assessed.length);
}
