import { ArrowRight, Check, ClipboardCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { careerRoles } from "../data/roles";
import type { SkillRating, SkillRatingMap } from "../types";
import { getUserFacingErrorMessage } from "../utils/errors";
import { getRoleSkillGaps, getRoleSkillMatch } from "../utils/skillGap";

const ratingOptions: { value: SkillRating; label: string; description: string }[] = [
  { value: "beginner", label: "New to it", description: "I am just starting to learn this." },
  { value: "developing", label: "Developing", description: "I know the basics and need practice." },
  { value: "proficient", label: "Comfortable", description: "I can use this in coursework or projects." },
  { value: "strong", label: "Confident", description: "I can explain it and apply it independently." },
];

interface SkillAssessmentPageProps {
  targetRoleIds: string[];
  ratings: SkillRatingMap;
  onSave: (ratings: SkillRatingMap) => Promise<void>;
}

export function SkillAssessmentPage({ targetRoleIds, ratings, onSave }: SkillAssessmentPageProps) {
  const targetRoles = careerRoles.filter((role) => targetRoleIds.includes(role.id));
  const [selectedRoleId, setSelectedRoleId] = useState(targetRoles[0]?.id ?? "");
  const [draftRatings, setDraftRatings] = useState<SkillRatingMap>(ratings);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const selectedRole = targetRoles.find((role) => role.id === selectedRoleId) ?? targetRoles[0];
  const skillGaps = useMemo(
    () => selectedRole ? getRoleSkillGaps(selectedRole, draftRatings) : [],
    [draftRatings, selectedRole],
  );
  const match = selectedRole ? getRoleSkillMatch(selectedRole, draftRatings) : null;

  useEffect(() => {
    setDraftRatings(ratings);
  }, [ratings]);

  useEffect(() => {
    if (!targetRoleIds.includes(selectedRoleId)) setSelectedRoleId(targetRoleIds[0] ?? "");
  }, [selectedRoleId, targetRoleIds]);

  function changeRating(skillName: string, value: string) {
    setDraftRatings((current) => {
      const next = { ...current };
      if (value === "unassessed") {
        delete next[skillName];
      } else {
        const selectedRating = ratingOptions.find((option) => option.value === value)?.value;
        if (selectedRating) next[skillName] = selectedRating;
      }
      return next;
    });
    setNotice(null);
  }

  async function handleSave() {
    setError(null);
    setNotice(null);
    setIsSaving(true);
    try {
      await onSave(draftRatings);
      setNotice("Your self-assessment has been saved to your profile.");
    } catch (saveError) {
      setError(getUserFacingErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="assessment-view">
      <div className="module-heading">
        <div className="module-icon"><ClipboardCheck size={21} /></div>
        <div><p className="panel-kicker">YOUR SKILL BASELINE</p><h1>Skill self-assessment</h1><p>Rate your current comfort level honestly. You can update these ratings as you learn.</p></div>
      </div>
      {targetRoles.length > 1 && (
        <label className="assessment-role-select"><span>Assess skills for</span><select value={selectedRole?.id ?? ""} onChange={(event) => setSelectedRoleId(event.target.value)}>{targetRoles.map((role) => <option value={role.id} key={role.id}>{role.title}</option>)}</select></label>
      )}
      {!selectedRole ? (
        <section className="module-placeholder panel"><div className="placeholder-orb"><ClipboardCheck size={24} /></div><h2>Choose a career pathway first</h2><p>Select a target role before rating the skills that role requires.</p><a className="button button-primary" href="#/pathways">Explore career pathways <ArrowRight size={15} /></a></section>
      ) : (
        <>
          <section className="assessment-summary panel">
            <div><span>ROLE SKILL MATCH</span><strong>{match === null ? "Not assessed yet" : `${match}%`}</strong><small>Self-assessment only · Not a hiring or placement prediction</small></div>
            <div className="assessment-summary-count"><strong>{skillGaps.filter((skill) => skill.rating !== null).length}/{skillGaps.length}</strong><span>skills assessed</span></div>
          </section>
          <section className="assessment-skill-list" aria-label={`Skills for ${selectedRole.title}`}>
            {skillGaps.map((skill) => (
              <article className="assessment-skill-card" key={skill.name}>
                <div className="assessment-skill-heading"><div><h2>{skill.name}</h2><span>Target level: {skill.requiredLevel}</span></div><div className="assessment-match">{skill.matchPercent === null ? "Not rated" : `${skill.matchPercent}% self-rated match`}</div></div>
                <label className="form-field"><span>Your current level</span><select value={draftRatings[skill.name] ?? "unassessed"} onChange={(event) => changeRating(skill.name, event.target.value)}>
                  <option value="unassessed">Not assessed</option>
                  {ratingOptions.map((option) => <option value={option.value} key={option.value}>{option.label} — {option.description}</option>)}
                </select></label>
              </article>
            ))}
          </section>
          {error && <div className="form-alert form-alert-error" role="alert">{error}</div>}
          {notice && <div className="form-alert form-alert-success" role="status"><Check size={15} />{notice}</div>}
          <div className="assessment-footer"><p>Ratings are private to your student profile. They are a planning aid, not a formal test.</p><button className="button button-primary" onClick={() => void handleSave()} disabled={isSaving}>{isSaving ? "Saving…" : "Save self-assessment"} <ArrowRight size={15} /></button></div>
        </>
      )}
    </div>
  );
}
