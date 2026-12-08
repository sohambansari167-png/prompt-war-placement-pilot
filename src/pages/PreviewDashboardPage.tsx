import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  Flame,
  Play,
  Sparkles,
  Target,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { ProgressBar } from "../components/ProgressBar";
import { StatCard } from "../components/StatCard";
import { demoMetrics, nextSteps, skillReadiness, weeklyProgress } from "../data/demo";
import { careerRoles } from "../data/roles";

export function PreviewDashboardPage() {
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date()).toUpperCase();

  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <div className="welcome-date"><CalendarDays size={14} /> {today} <span className="demo-tag">DEMO DATA</span></div>
          <h1>Good morning, Aarav <span>✦</span></h1>
          <p>Small, consistent steps are moving you closer to your next opportunity.</p>
        </div>
        <a className="button button-primary" href="#/roadmap"><Sparkles size={16} /> View my roadmap <ArrowRight size={15} /></a>
      </div>

      <div className="stats-grid">
        {demoMetrics.map((metric, index) => <StatCard metric={metric} index={index} key={metric.label} />)}
      </div>

      <section className="dashboard-grid">
        <article className="panel activity-panel">
          <div className="panel-heading">
            <div><p className="panel-kicker">YOUR CONSISTENCY</p><h2>Learning activity</h2></div>
            <span className="select-label">Last 7 days</span>
          </div>
          <div className="activity-summary"><strong>17.2 <span>hrs</span></strong><span className="activity-trend"><ArrowUpRight size={14} /> 12% <small>vs last week</small></span></div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyProgress} margin={{ top: 10, right: 3, left: -24, bottom: 0 }}>
                <defs><linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8978ff" stopOpacity={0.28} /><stop offset="95%" stopColor="#8978ff" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="#202a40" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#78849d", fontSize: 11 }} dy={12} />
                <Tooltip contentStyle={{ background: "#151d30", border: "1px solid #2a3550", borderRadius: 10, color: "#f5f6ff" }} labelStyle={{ color: "#a9b1c7" }} formatter={(value) => [`${value} hrs`, "Focus time"]} />
                <Area type="monotone" dataKey="hours" stroke="#9587ff" strokeWidth={2.5} fill="url(#activityFill)" activeDot={{ r: 5, fill: "#a99eff", stroke: "#151d30", strokeWidth: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-footnote"><span><i /> Focus hours</span><span>Sample activity · Update range <ArrowRight size={13} /></span></div>
        </article>

        <article className="panel pathway-panel">
          <div className="panel-heading">
            <div><p className="panel-kicker">YOUR CURRENT FOCUS</p><h2>Career pathway</h2></div>
          </div>
          <div className="pathway-card">
            <div className="pathway-icon"><Target size={19} /></div>
            <div className="pathway-text"><span>PRIMARY PATHWAY</span><strong>Frontend Developer</strong><small>Software · CSE & IT</small></div>
            <span className="pathway-score">64%</span>
          </div>
          <ProgressBar value={64} />
          <div className="pathway-progress-label"><span>Pathway exploration</span><strong>4 of 7 skills</strong></div>
          <div className="skill-list">
            {skillReadiness.slice(0, 3).map((skill, index) => (
              <div className="skill-row" key={skill.skill}>
                <div className={`skill-dot skill-dot-${index}`} />
                <span>{skill.skill}</span>
                <div className="skill-mini-track"><span style={{ width: `${skill.value}%` }} /></div>
                <strong>{skill.value}%</strong>
              </div>
            ))}
          </div>
          <a href="#/pathways" className="panel-link">Explore pathway details <ArrowRight size={14} /></a>
        </article>

        <article className="panel next-steps-panel">
          <div className="panel-heading">
            <div><p className="panel-kicker">A LITTLE PROGRESS GOES A LONG WAY</p><h2>Your next steps</h2></div>
            <a href="#/roadmap" className="text-link compact-link">See roadmap <ArrowRight size={14} /></a>
          </div>
          <div className="next-steps-list">
            {nextSteps.map((step, index) => (
              <div className={`next-step ${step.done ? "next-step-done" : ""}`} key={step.title}>
                <div className="step-check">{step.done ? <Check size={14} /> : <span>{index + 1}</span>}</div>
                <div className="step-copy"><strong>{step.title}</strong><span>{step.detail}</span></div>
                {!step.done && <button className="step-play" aria-label={`Start ${step.title}`} onClick={() => { window.location.hash = "#/roadmap"; }}><Play size={13} fill="currentColor" /></button>}
                {step.done && <span className="step-complete-label">DONE</span>}
              </div>
            ))}
          </div>
          <div className="next-steps-footer"><span><Clock3 size={14} /> About 75 minutes planned</span><a href="#/roadmap">Adjust plan <ArrowRight size={13} /></a></div>
        </article>

        <article className="panel readiness-panel">
          <div className="panel-heading">
            <div><p className="panel-kicker">BUILDING MOMENTUM</p><h2>Readiness snapshot</h2></div>
          </div>
          <div className="readiness-content">
            <div className="readiness-score"><span>OVERALL READINESS</span><div><strong>72</strong><small>/100</small></div><p><ArrowUpRight size={13} /> +8 pts this month</p></div>
            <div className="readiness-divider" />
            <div className="readiness-quote"><div className="quote-icon"><Flame size={15} /></div><p>You’re building a strong habit. Keep your focus on <strong>problem-solving fundamentals</strong> this week.</p><span>Based on sample activity · Not an AI recommendation</span></div>
          </div>
          <a href="#/progress" className="panel-link">View progress details <ArrowRight size={14} /></a>
        </article>
      </section>

      <section className="role-explore-strip">
        <div className="role-strip-copy"><span>EXPLORE YOUR OPTIONS</span><strong>Curious about another role?</strong><small>Compare skill requirements across engineering pathways.</small></div>
        <div className="role-strip-pills">
          {careerRoles.slice(1, 4).map((role) => <a href="#/pathways" key={role.id}>{role.title}<ArrowUpRight size={13} /></a>)}
        </div>
        <a className="role-strip-link" href="#/pathways" aria-label="Explore all roles"><ArrowRight size={17} /></a>
      </section>

      <footer className="dashboard-footer"><span>PlacementPilot <i>·</i> CAMPUS</span><span>Demo workspace · Sample data is illustrative</span><span>Built for your next chapter <Sparkles size={13} /></span></footer>
    </div>
  );
}
