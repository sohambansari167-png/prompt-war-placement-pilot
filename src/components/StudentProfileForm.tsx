import { ArrowRight, BookOpenCheck, GraduationCap, MapPin, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { careerRoles } from "../data/roles";
import { engineeringBranches, type EngineeringBranch, type StudentProfile, type StudentProfileInput } from "../types";
import { getAuthErrorMessage } from "../services/auth";

interface StudentProfileFormProps {
  initialProfile: StudentProfile | null;
  initialName?: string;
  onSave: (profile: StudentProfileInput) => Promise<void>;
  submitLabel: string;
}

interface FormValues {
  fullName: string;
  collegeName: string;
  branch: EngineeringBranch;
  graduationYear: string;
  cgpa: string;
  targetRoleIds: string[];
  preferredLocations: string;
  weeklyStudyHours: string;
  resumeUrl: string;
  linkedInUrl: string;
  githubUrl: string;
}

const currentYear = new Date().getFullYear();

function getInitialValues(profile: StudentProfile | null, initialName: string): FormValues {
  return {
    fullName: profile?.fullName ?? initialName,
    collegeName: profile?.collegeName ?? "",
    branch: profile?.branch ?? engineeringBranches[0],
    graduationYear: String(profile?.graduationYear ?? currentYear + 1),
    cgpa: profile?.cgpa === null || profile?.cgpa === undefined ? "" : String(profile.cgpa),
    targetRoleIds: profile?.targetRoleIds ?? [],
    preferredLocations: profile?.preferredLocations.join(", ") ?? "",
    weeklyStudyHours: String(profile?.weeklyStudyHours ?? 6),
    resumeUrl: profile?.resumeUrl ?? "",
    linkedInUrl: profile?.linkedInUrl ?? "",
    githubUrl: profile?.githubUrl ?? "",
  };
}

export function StudentProfileForm({ initialProfile, initialName = "", onSave, submitLabel }: StudentProfileFormProps) {
  const [values, setValues] = useState<FormValues>(() => getInitialValues(initialProfile, initialName));
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setValues(getInitialValues(initialProfile, initialName));
  }, [initialProfile, initialName]);

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function toggleRole(roleId: string) {
    const isSelected = values.targetRoleIds.includes(roleId);
    if (isSelected && values.targetRoleIds.length === 1) {
      setError("Keep at least one target pathway selected for your placement plan.");
      return;
    }
    if (!isSelected && values.targetRoleIds.length >= 3) {
      setError("Choose up to three career pathways so your plan stays focused.");
      return;
    }
    setError(null);
    update("targetRoleIds", isSelected
      ? values.targetRoleIds.filter((selectedId) => selectedId !== roleId)
      : [...values.targetRoleIds, roleId]);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (values.targetRoleIds.length === 0) {
      setError("Choose at least one target career pathway.");
      return;
    }
    if (values.fullName.trim().length < 2 || values.collegeName.trim().length < 2) {
      setError("Enter your full name and college or university.");
      return;
    }

    const cgpa = values.cgpa.trim() === "" ? null : Number(values.cgpa);
    if (cgpa !== null && (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10)) {
      setError("CGPA must be between 0 and 10.");
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        fullName: values.fullName.trim(),
        collegeName: values.collegeName.trim(),
        branch: values.branch,
        graduationYear: Number(values.graduationYear),
        cgpa,
        targetRoleIds: values.targetRoleIds,
        preferredLocations: values.preferredLocations.split(",").map((location) => location.trim()).filter(Boolean),
        weeklyStudyHours: Number(values.weeklyStudyHours),
        resumeUrl: values.resumeUrl.trim(),
        linkedInUrl: values.linkedInUrl.trim(),
        githubUrl: values.githubUrl.trim(),
      });
    } catch (saveError) {
      setError(getAuthErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="student-profile-form" onSubmit={handleSubmit}>
      <section className="profile-form-section">
        <div className="profile-form-section-heading"><div className="profile-section-icon"><UserRound size={17} /></div><div><h2>About you</h2><p>Help us personalize your campus placement plan.</p></div></div>
        <div className="form-grid">
          <label className="form-field"><span>Full name</span><input value={values.fullName} onChange={(event) => update("fullName", event.target.value)} autoComplete="name" maxLength={80} required /></label>
          <label className="form-field"><span>College or university</span><input value={values.collegeName} onChange={(event) => update("collegeName", event.target.value)} placeholder="Your institution" maxLength={120} required /></label>
          <label className="form-field"><span>Engineering branch</span><select value={values.branch} onChange={(event) => { const branch = engineeringBranches.find((item) => item === event.target.value); if (branch) update("branch", branch); }} required>{engineeringBranches.map((branch) => <option key={branch}>{branch}</option>)}</select></label>
          <label className="form-field"><span>Expected graduation year</span><select value={values.graduationYear} onChange={(event) => update("graduationYear", event.target.value)} required>{Array.from({ length: 8 }, (_, index) => currentYear - 1 + index).map((year) => <option key={year} value={year}>{year}</option>)}</select></label>
          <label className="form-field"><span>Current CGPA <em>optional</em></span><input type="number" min="0" max="10" step="0.01" value={values.cgpa} onChange={(event) => update("cgpa", event.target.value)} placeholder="Out of 10" /></label>
          <label className="form-field"><span>Weekly preparation goal</span><div className="input-suffix"><input type="number" min="1" max="40" step="1" value={values.weeklyStudyHours} onChange={(event) => update("weeklyStudyHours", event.target.value)} required /><span>hours / week</span></div></label>
        </div>
      </section>

      <section className="profile-form-section">
        <div className="profile-form-section-heading"><div className="profile-section-icon"><GraduationCap size={18} /></div><div><h2>Career direction</h2><p>Choose up to three roles to compare and plan for.</p></div></div>
        <div className="profile-role-options">
          {careerRoles.map((role) => (
            <label className={`profile-role-option ${values.targetRoleIds.includes(role.id) ? "profile-role-selected" : ""}`} key={role.id}>
              <input type="checkbox" checked={values.targetRoleIds.includes(role.id)} onChange={() => toggleRole(role.id)} />
              <span><strong>{role.title}</strong><small>{role.category} · {role.skills.length} core skills</small></span>
            </label>
          ))}
        </div>
        <label className="form-field location-field"><span><MapPin size={14} /> Preferred job locations <em>optional</em></span><input value={values.preferredLocations} onChange={(event) => update("preferredLocations", event.target.value)} placeholder="e.g. Pune, Bengaluru, Remote" maxLength={200} /><small>Separate locations with commas.</small></label>
      </section>

      <section className="profile-form-section">
        <div className="profile-form-section-heading"><div className="profile-section-icon"><BookOpenCheck size={17} /></div><div><h2>Career links</h2><p>Add links you want to keep with your placement profile. These are private to your account.</p></div></div>
        <div className="form-grid">
          <label className="form-field"><span>Resume URL <em>optional</em></span><input type="url" value={values.resumeUrl} onChange={(event) => update("resumeUrl", event.target.value)} placeholder="https://" /></label>
          <label className="form-field"><span>LinkedIn profile <em>optional</em></span><input type="url" value={values.linkedInUrl} onChange={(event) => update("linkedInUrl", event.target.value)} placeholder="https://linkedin.com/in/…" /></label>
          <label className="form-field"><span>GitHub profile <em>optional</em></span><input type="url" value={values.githubUrl} onChange={(event) => update("githubUrl", event.target.value)} placeholder="https://github.com/…" /></label>
        </div>
      </section>

      {error && <div className="form-alert form-alert-error" role="alert">{error}</div>}
      <div className="profile-form-footer"><span>Your information is saved to your private student profile.</span><button className="button button-primary" type="submit" disabled={isSaving}>{isSaving ? "Saving…" : submitLabel}<ArrowRight size={15} /></button></div>
    </form>
  );
}
