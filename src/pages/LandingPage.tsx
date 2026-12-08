import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Layers3,
  MessageSquareText,
  Sparkles,
  Target,
} from "lucide-react";
import { Brand } from "../components/Brand";
import { careerRoles } from "../data/roles";

const benefits = [
  { icon: Target, title: "Know what to focus on", text: "Understand the skills each role expects and where to invest your time." },
  { icon: Layers3, title: "Make progress that adds up", text: "Turn a broad goal into clear, manageable learning steps." },
  { icon: MessageSquareText, title: "Practice with purpose", text: "Build confidence through structured preparation and reflection." },
];

export function LandingPage({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  const year = new Date().getFullYear();

  return (
    <div className="landing-page">
      <header className="landing-header">
        <Brand />
        <nav className="landing-nav" aria-label="Landing page navigation">
          <a href="#roles">Career pathways</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <div className="landing-actions">
          <a className="landing-login" href={isAuthenticated ? "#/dashboard" : "#/login"}>{isAuthenticated ? "Open workspace" : "Sign in"}</a>
          <a className="button button-primary button-small" href={isAuthenticated ? "#/dashboard" : "#/register"}>{isAuthenticated ? "My workspace" : "Create account"} <ArrowRight size={15} /></a>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-glow" />
          <div className="hero-copy">
            <div className="hero-badge"><span /> BUILT FOR YOUR NEXT CHAPTER</div>
            <h1>Your potential,<br />with a <span>clear direction.</span></h1>
            <p className="hero-description">
              A focused career readiness workspace for engineering students. Explore roles, understand the skills behind them, and prepare for campus placements with a plan that feels achievable.
            </p>
            <div className="hero-actions">
              <a href={isAuthenticated ? "#/dashboard" : "#/register"} className="button button-primary">{isAuthenticated ? "Open your workspace" : "Create your free account"} <ArrowRight size={16} /></a>
              <a href="#roles" className="button button-quiet">Explore career paths <ArrowUpRight size={16} /></a>
            </div>
            <a className="landing-preview-link" href="#/preview">Take a look around first</a>
            <div className="hero-trust"><div className="trust-avatars"><span>CS</span><span>EE</span><span>ME</span><span>+2</span></div><span>Designed for every engineering discipline</span></div>
          </div>
          <div className="hero-visual" aria-label="Preview of the student dashboard">
            <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
            <div className="preview-card">
              <div className="preview-topline"><span className="preview-dot" /> YOUR READINESS SNAPSHOT <span className="preview-live">SAMPLE</span></div>
              <div className="preview-greeting">Good morning, Aarav <span>✦</span></div>
              <p className="preview-caption">Here’s where your preparation stands.</p>
              <div className="preview-score-row">
                <div className="score-ring"><div><strong>72</strong><small>/100</small></div></div>
                <div><p className="score-title">Career readiness</p><p className="score-change"><ArrowUpRight size={13} /> 8 points this month</p><span className="demo-caption">Illustrative demo data</span></div>
              </div>
              <div className="preview-divider" />
              <div className="preview-path-title"><span>ACTIVE PATHWAY</span><span>64%</span></div>
              <div className="preview-path"><div className="preview-path-icon"><Compass size={17} /></div><div><strong>Frontend Developer</strong><small>4 of 7 milestones explored</small></div><ArrowRight size={15} /></div>
              <div className="preview-progress"><span /></div>
              <div className="preview-foot"><span><i /> Focus time this week</span><strong>17.2 hrs</strong></div>
            </div>
            <div className="floating-note"><span className="floating-note-icon"><Sparkles size={16} /></span><div><strong>Your next step</strong><small>Explore your skill profile</small></div><ArrowRight size={14} /></div>
          </div>
          <a href="#how-it-works" className="hero-scroll"><span /> A better way to get ready</a>
        </section>

        <section className="landing-intro" id="how-it-works">
          <div className="intro-label"><span /> CAREER READINESS, MADE PERSONAL</div>
          <div className="intro-row">
            <h2>Less guessing.<br /><span>More forward motion.</span></h2>
            <p>Placement preparation can feel like a hundred tabs open at once. PlacementPilot brings your career exploration, skill building, and practice into one calm, focused place.</p>
          </div>
          <div className="benefit-grid">
            {benefits.map(({ icon: Icon, title, text }, index) => (
              <article className="benefit-card" key={title}>
                <div className="benefit-icon"><Icon size={19} /></div>
                <span className="benefit-index">0{index + 1}</span>
                <h3>{title}</h3><p>{text}</p>
                <Check className="benefit-check" size={16} />
              </article>
            ))}
          </div>
        </section>

        <section className="roles-section" id="roles">
          <div className="roles-heading">
            <div><div className="intro-label"><span /> START WITH A DIRECTION</div><h2>Explore paths that<br /><span>fit your ambition.</span></h2></div>
            <a className="text-link" href={isAuthenticated ? "#/pathways" : "#/register"}>{isAuthenticated ? "Open all pathways" : "Build my plan"} <ArrowRight size={16} /></a>
          </div>
          <div className="role-card-grid">
            {careerRoles.map((role, index) => (
              <article className="role-card" key={role.id}>
                <div className={`role-icon role-icon-${index}`}><Compass size={19} /></div>
                <span className="role-category">{role.category}</span>
                <h3>{role.title}</h3><p>{role.description}</p>
                <div className="role-card-skills" aria-label={`${role.title} core skills`}>
                  {role.skills.slice(0, 3).map((skill) => <span key={skill.name}>{skill.name}</span>)}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-cta">
          <div className="cta-glow" />
          <div><div className="intro-label"><span /> YOUR JOURNEY, YOUR PACE</div><h2>Ready to make your<br /><span>next move?</span></h2><p>Start by exploring your PlacementPilot workspace.</p></div>
          <a className="button button-primary" href={isAuthenticated ? "#/dashboard" : "#/register"}>{isAuthenticated ? "Open your workspace" : "Create your account"} <ArrowRight size={16} /></a>
        </section>
      </main>

      <footer className="landing-footer"><Brand /><span>Thoughtful preparation for what comes next.</span><span>© {year} PlacementPilot · CAMPUS</span></footer>
    </div>
  );
}
