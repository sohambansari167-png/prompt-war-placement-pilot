import { ArrowRight, ChartNoAxesCombined } from "lucide-react";
import { careerRoles } from "../data/roles";
import type { StudentProfile } from "../types";
import { getRoleSkillGaps, getRoleSkillMatch } from "../utils/skillGap";

export function ProgressPage({ profile }: { profile: StudentProfile }) {
  const roles = careerRoles.filter((role) => profile.targetRoleIds.includes(role.id));

  return (
    <div className="progress-view">
      <div className="module-heading">
        <div className="module-icon"><ChartNoAxesCombined size={21} /></div>
        <div><p className="panel-kicker">YOUR SAVED PREPARATION DATA</p><h1>Progress</h1><p>Review self-assessed skill coverage for your selected career pathways.</p></div>
      </div>
      <div className="progress-disclaimer"><strong>Honest progress, no invented metrics.</strong><span>This view reflects only the skill ratings you have saved. Study time and interview sessions are not tracked yet.</span></div>
      <div className="progress-role-list">
        {roles.map((role) => {
          const gaps = getRoleSkillGaps(role, profile.skillRatings);
          const rated = gaps.filter((skill) => skill.rating !== null).length;
          const match = getRoleSkillMatch(role, profile.skillRatings);
          return (
            <article className="panel progress-role-card" key={role.id}>
              <div className="progress-role-heading"><div><span>{role.category}</span><h2>{role.title}</h2></div><strong>{match === null ? "Not assessed" : `${match}% match`}</strong></div>
              <div className="progress-role-meta"><span>{rated} of {gaps.length} skills self-assessed</span><a href="#/assessment">Continue assessment <ArrowRight size={13} /></a></div>
              <div className="progress-skill-list">{gaps.map((skill) => (
                <div className="progress-skill" key={skill.name}>
                  <span>{skill.name}</span><span>{skill.rating ?? "Not assessed"}</span>
                  <div className="skill-mini-track"><span style={{ width: `${skill.matchPercent ?? 0}%` }} /></div>
                  <strong>{skill.matchPercent === null ? "—" : `${skill.matchPercent}%`}</strong>
                </div>
              ))}</div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
