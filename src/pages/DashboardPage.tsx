import { ArrowRight, ArrowUpRight, CalendarDays, Check, Clock3, Compass, Target } from "lucide-react";
import { ProgressBar } from "../components/ProgressBar";
import { StatCard } from "../components/StatCard";
import { careerRoles } from "../data/roles";
import type { DemoMetric, StudentProfile } from "../types";
import { getRoleSkillGaps, getRoleSkillMatch } from "../utils/skillGap";

interface DashboardPageProps {
  profile: StudentProfile;
}

export function DashboardPage({ profile }: DashboardPageProps) {
  const firstName = profile.fullName.split(/\s+/)[0] || "Student";
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date()).toUpperCase();
  const targetRoles = careerRoles.filter((role) => profile.targetRoleIds.includes(role.id));
  const primaryRole = targetRoles[0];
  const skillGaps = primaryRole ? getRoleSkillGaps(primaryRole, profile.skillRatings) : [];
  const assessedSkills = skillGaps.filter((skill) => skill.rating !== null).length;
  const firstUnassessedSkill = skillGaps.find((skill) => skill.rating === null);
  const skillMatch = primaryRole ? getRoleSkillMatch(primaryRole, profile.skillRatings) : null;

  const metrics: DemoMetric[] = [
    { label: "Target pathways", value: String(profile.targetRoleIds.length), change: "Saved to your profile", trend: "steady", icon: "layers" },
    { label: "Skills self-assessed", value: `${assessedSkills}/${skillGaps.length}`, change: primaryRole?.title ?? "Select a pathway", trend: "steady", icon: "target" },
    { label: "Weekly prep goal", value: `${profile.weeklyStudyHours} hrs`, change: "Your chosen study time", trend: "steady", icon: "flame" },
    { label: "Graduation year", value: String(profile.graduationYear), change: profile.branch, trend: "steady", icon: "message" },
  ];

  const nextSteps = [
    { title: "Complete your placement profile", detail: `${profile.collegeName} · ${profile.branch}`, done: profile.profileComplete, href: "#/profile" },
    { title: firstUnassessedSkill ? `Assess ${firstUnassessedSkill.name}` : "Review your skill assessment", detail: primaryRole?.title ?? "Choose a pathway", done: Boolean(primaryRole && !firstUnassessedSkill), href: "#/assessment" },
    { title: "Review your focus plan", detail: "Based on your selected role and self-ratings", done: false, href: "#/roadmap" },
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <div className="welcome-date"><CalendarDays size={14} /> {today} <span className="student-data-tag">YOUR PROFILE</span></div>
          <h1>Welcome, {firstName} <span>✦</span></h1>
          <p>Your placement plan is based on the information and skill ratings you save.</p>
        </div>
        <a className="button button-primary" href="#/assessment"><Target size={16} /> Assess your skills <ArrowRight size={15} /></a>
      </div>

      <div className="stats-grid">
        {metrics.map((metric, index) => <StatCard metric={metric} index={index} key={metric.label} />)}
      </div>

      <section className="dashboard-grid">
        <article className="panel pathway-panel">
          <div className="panel-heading">
            <div><p className="panel-kicker">YOUR PRIMARY TARGET</p><h2>Career pathway</h2></div>
            <a href="#/pathways" className="text-link compact-link">Edit pathways <ArrowRight size={14} /></a>
          </div>
          {primaryRole ? (
            <>
              <div className="pathway-card">
                <div className="pathway-icon"><Compass size={19} /></div>
                <div className="pathway-text"><span>{primaryRole.category.toUpperCase()}</span><strong>{primaryRole.title}</strong><small>{primaryRole.skills.length} configured core skills</small></div>
                <span className="pathway-score">{skillMatch === null ? "—" : `${skillMatch}%`}</span>
              </div>
              <ProgressBar value={skillMatch ?? 0} />
              <div className="pathway-progress-label"><span>Self-assessed skill match</span><strong>{assessedSkills} of {skillGaps.length} assessed</strong></div>
              <div className="skill-list">
                {skillGaps.slice(0, 4).map((skill, index) => (
                  <div className="skill-row" key={skill.name}>
                    <div className={`skill-dot skill-dot-${index % 3}`} />
                    <span>{skill.name}</span>
                    <span className="skill-rating-label">{skill.rating ?? "Not assessed"}</span>
                    <strong>{skill.matchPercent === null ? "—" : `${skill.matchPercent}%`}</strong>
                  </div>
                ))}
              </div>
              <a href="#/assessment" className="panel-link">Update your self-assessment <ArrowRight size={14} /></a>
            </>
          ) : (
            <div className="dashboard-empty-state"><Compass size={22} /><p>Choose a target pathway to start planning.</p><a href="#/pathways">Explore career pathways <ArrowRight size={14} /></a></div>
          )}
        </article>

        <article className="panel next-steps-panel">
          <div className="panel-heading"><div><p className="panel-kicker">A PLAN BUILT AROUND YOU</p><h2>Your next steps</h2></div><a href="#/roadmap" className="text-link compact-link">Open roadmap <ArrowRight size={14} /></a></div>
          <div className="next-steps-list">
            {nextSteps.map((step, index) => (
              <a className={`next-step ${step.done ? "next-step-done" : ""}`} href={step.href} key={step.title}>
                <div className="step-check">{step.done ? <Check size={14} /> : <span>{index + 1}</span>}</div>
                <div className="step-copy"><strong>{step.title}</strong><span>{step.detail}</span></div>
                <ArrowRight className="step-link-arrow" size={14} />
              </a>
            ))}
          </div>
          <div className="next-steps-footer"><span><Clock3 size={14} /> Your weekly goal: {profile.weeklyStudyHours} hours</span><a href="#/profile">Adjust goal <ArrowRight size={13} /></a></div>
        </article>

        <article className="panel readiness-panel">
          <div className="panel-heading"><div><p className="panel-kicker">BASED ON YOUR SELF-RATINGS</p><h2>Skill profile snapshot</h2></div></div>
          <div className="readiness-content">
            <div className="readiness-score"><span>ROLE SKILL MATCH</span><div><strong>{skillMatch === null ? "—" : skillMatch}</strong>{skillMatch !== null && <small>/100</small>}</div><p>{skillMatch === null ? "Rate skills to calculate" : `${assessedSkills} skills rated`}</p></div>
            <div className="readiness-divider" />
            <div className="readiness-quote"><div className="quote-icon"><Target size={15} /></div><p>{firstUnassessedSkill ? <>Start by rating <strong>{firstUnassessedSkill.name}</strong> for {primaryRole?.title ?? "your target role"}.</> : "Your self-assessment is up to date. Review the focus list to decide what to practice next."}</p><span>This is a planning aid, not a hiring prediction or AI recommendation.</span></div>
          </div>
          <a href="#/progress" className="panel-link">View your skill profile <ArrowRight size={14} /></a>
        </article>

        <article className="panel student-details-panel">
          <div className="panel-heading"><div><p className="panel-kicker">YOUR PLACEMENT PROFILE</p><h2>Student details</h2></div><a href="#/profile" className="text-link compact-link">Edit profile <ArrowRight size={14} /></a></div>
          <div className="student-detail-list">
            <div><span>College</span><strong>{profile.collegeName}</strong></div>
            <div><span>Branch</span><strong>{profile.branch}</strong></div>
            <div><span>Graduating</span><strong>{profile.graduationYear}</strong></div>
            <div><span>Preferred locations</span><strong>{profile.preferredLocations.length ? profile.preferredLocations.join(", ") : "Not added yet"}</strong></div>
          </div>
          <div className="profile-link-row">
            {profile.resumeUrl && <a href={profile.resumeUrl} target="_blank" rel="noreferrer">Resume <ArrowUpRight size={12} /></a>}
            {profile.linkedInUrl && <a href={profile.linkedInUrl} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={12} /></a>}
            {profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={12} /></a>}
            {!profile.resumeUrl && !profile.linkedInUrl && !profile.githubUrl && <a href="#/profile">Add career links <ArrowRight size={12} /></a>}
          </div>
        </article>
      </section>

      <section className="role-explore-strip">
        <div className="role-strip-copy"><span>YOUR OTHER TARGETS</span><strong>{targetRoles.length > 1 ? "Compare your selected pathways" : "Explore a second direction"}</strong><small>Keep up to three career pathways in your placement plan.</small></div>
        <div className="role-strip-pills">
          {targetRoles.length > 1
            ? targetRoles.slice(1).map((role) => <a href="#/pathways" key={role.id}>{role.title}<ArrowUpRight size={13} /></a>)
            : <a href="#/pathways">Explore career pathways<ArrowUpRight size={13} /></a>}
        </div>
        <a className="role-strip-link" href="#/pathways" aria-label="Manage career pathways"><ArrowRight size={17} /></a>
      </section>

      <footer className="dashboard-footer"><span>PlacementPilot <i>·</i> CAMPUS</span><span>Private student profile · Supabase-backed</span><span>Plan from your own data</span></footer>
    </div>
  );
}
