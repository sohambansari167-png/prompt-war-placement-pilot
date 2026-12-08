import { ArrowRight, BookOpenCheck, ChartNoAxesCombined, Compass, MessageSquareText, type LucideIcon } from "lucide-react";
import type { SkillRatingMap, StudentProfile, StudentProfileInput } from "../types";
import { LearningRoadmapPage } from "./LearningRoadmapPage";
import { PathwaysPage } from "./PathwaysPage";
import { ProgressPage } from "./ProgressPage";
import { SkillAssessmentPage } from "./SkillAssessmentPage";

const iconMap: Record<string, LucideIcon> = {
  interviews: MessageSquareText,
};

interface ModulePageProps {
  route: string;
  profile: StudentProfile;
  onUpdateProfile: (patch: Partial<StudentProfileInput>) => Promise<void>;
  onSaveSkillRatings: (ratings: SkillRatingMap) => Promise<void>;
}

export function ModulePage({ route, profile, onUpdateProfile, onSaveSkillRatings }: ModulePageProps) {
  if (route === "pathways") {
    return <PathwaysPage selectedRoleIds={profile.targetRoleIds} onUpdateProfile={onUpdateProfile} />;
  }
  if (route === "assessment") {
    return <SkillAssessmentPage targetRoleIds={profile.targetRoleIds} ratings={profile.skillRatings} onSave={onSaveSkillRatings} />;
  }
  if (route === "roadmap") {
    return <LearningRoadmapPage targetRoleIds={profile.targetRoleIds} ratings={profile.skillRatings} weeklyStudyHours={profile.weeklyStudyHours} />;
  }
  if (route === "progress") {
    return <ProgressPage profile={profile} />;
  }

  const Icon = iconMap[route] ?? MessageSquareText;
  return (
    <div className="module-page">
      <div className="module-heading">
        <div className="module-icon"><Icon size={21} /></div>
        <div><p className="panel-kicker">PLACEMENTPILOT WORKSPACE</p><h1>Mock interviews</h1><p>Practice answering role-specific interview questions and reflect on your responses.</p></div>
      </div>
      <section className="module-placeholder panel">
        <div className="placeholder-orb"><Icon size={26} /></div>
        <span className="module-status">PLANNED MODULE</span>
        <h2>Interview practice is coming next.</h2>
        <p>Your target pathway is {profile.targetRoleIds.length ? "saved" : "not selected yet"}. A future interview module will use it to configure practice. No interview simulation or AI feedback runs in this version.</p>
        <div className="placeholder-actions">
          <a className="button button-primary" href="#/dashboard">Back to overview <ArrowRight size={15} /></a>
          <a className="button button-quiet" href="#/pathways"><Compass size={15} /> Manage pathways</a>
          <a className="button button-quiet" href="#/roadmap"><BookOpenCheck size={15} /> Open focus plan</a>
          <a className="button button-quiet" href="#/progress"><ChartNoAxesCombined size={15} /> View progress</a>
        </div>
      </section>
    </div>
  );
}
