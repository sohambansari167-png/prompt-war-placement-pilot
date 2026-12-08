import { ArrowRight, Check, Plus } from "lucide-react";
import { useState } from "react";
import { careerRoles } from "../data/roles";
import type { StudentProfileInput } from "../types";
import { getUserFacingErrorMessage } from "../utils/errors";

interface PathwaysPageProps {
  selectedRoleIds: string[];
  onUpdateProfile: (patch: Partial<StudentProfileInput>) => Promise<void>;
}

export function PathwaysPage({ selectedRoleIds, onUpdateProfile }: PathwaysPageProps) {
  const [savingRole, setSavingRole] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function toggleRole(roleId: string) {
    const alreadySelected = selectedRoleIds.includes(roleId);
    if (alreadySelected && selectedRoleIds.length === 1) {
      setError("Keep at least one target pathway selected for your plan.");
      return;
    }
    if (!alreadySelected && selectedRoleIds.length >= 3) {
      setError("Choose up to three pathways to keep your preparation focused.");
      return;
    }

    setSavingRole(roleId);
    setError(null);
    setNotice(null);
    const nextRoleIds = alreadySelected
      ? selectedRoleIds.filter((selectedId) => selectedId !== roleId)
      : [...selectedRoleIds, roleId];

    try {
      await onUpdateProfile({ targetRoleIds: nextRoleIds });
      setNotice("Your target pathways have been saved.");
    } catch (saveError) {
      setError(getUserFacingErrorMessage(saveError));
    } finally {
      setSavingRole(null);
    }
  }

  return (
    <div className="pathways-view">
      <div className="module-heading">
        <div className="module-icon"><ArrowRight size={21} /></div>
        <div><p className="panel-kicker">CAREER DIRECTION</p><h1>Career pathways</h1><p>Choose up to three roles. Your selected pathway shapes your skill assessment and focus plan.</p></div>
      </div>
      <div className="pathway-selection-summary">
        <span>{selectedRoleIds.length} of 3 pathways selected</span>
        <span>Changes are saved to your student profile.</span>
      </div>
      {error && <div className="form-alert form-alert-error" role="alert">{error}</div>}
      {notice && <div className="form-alert form-alert-success" role="status">{notice}</div>}
      <section className="module-role-grid" aria-label="Career pathway options">
        {careerRoles.map((role, index) => {
          const selected = selectedRoleIds.includes(role.id);
          const isSaving = savingRole === role.id;
          return (
            <article className={`module-role-card ${selected ? "module-role-selected" : ""}`} key={role.id}>
              <div className="pathway-role-card-top"><span className="role-category">{role.category}</span>{selected && <span className="selected-role-label"><Check size={12} /> SELECTED</span>}</div>
              <div className={`role-icon role-icon-${index % 4}`}><ArrowRight size={18} /></div>
              <h2>{role.title}</h2><p>{role.description}</p>
              <div className="module-skill-preview"><span>CORE SKILLS</span><div>{role.skills.slice(0, 3).map((skill) => <i key={skill.name}>{skill.name}</i>)}</div></div>
              <div className="assessment-preview"><span>SELF-ASSESSMENT</span><strong>{role.skills.length} core skills to rate</strong><small>Focus areas: {role.assessment.focusAreas.join(", ")}</small></div>
              <button className={`button pathway-select-button ${selected ? "button-quiet" : "button-primary"}`} onClick={() => void toggleRole(role.id)} disabled={savingRole !== null}>
                {isSaving ? "Saving…" : selected ? "Remove pathway" : <><Plus size={14} /> Add to my plan</>}
              </button>
            </article>
          );
        })}
      </section>
    </div>
  );
}
