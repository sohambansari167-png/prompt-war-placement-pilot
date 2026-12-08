import { Sparkles } from "lucide-react";
import { Brand } from "../components/Brand";
import { StudentProfileForm } from "../components/StudentProfileForm";
import { useStudentProfile } from "../contexts/StudentProfileContext";

export function OnboardingPage() {
  const { profile, saveProfile } = useStudentProfile();

  async function completeOnboarding(input: Parameters<typeof saveProfile>[0]) {
    await saveProfile(input);
    window.location.hash = "#/dashboard";
  }

  return (
    <main className="onboarding-page">
      <header className="onboarding-header"><Brand /><a className="onboarding-home-link" href="#/">Back to home</a></header>
      <div className="onboarding-content">
        <div className="onboarding-intro">
          <div className="hero-badge"><span /> YOUR PLACEMENT PLAN STARTS HERE</div>
          <h1>Let’s make your<br /><span>next step personal.</span></h1>
          <p>Share a few details so your workspace can reflect your engineering path, career goals, and time for preparation.</p>
          <div className="onboarding-note"><Sparkles size={16} /><span>Your profile stays in this browser. It will not sync to another device and may be lost if site data is cleared.</span></div>
        </div>
        <section className="onboarding-form-card">
          <div className="onboarding-form-heading"><span>01 / STUDENT PROFILE</span><h2>Build your placement profile</h2><p>Required fields are marked in the form. Optional links can be added later.</p></div>
          <StudentProfileForm initialProfile={profile} onSave={completeOnboarding} submitLabel="Save profile and continue" />
        </section>
      </div>
    </main>
  );
}
