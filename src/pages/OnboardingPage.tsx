import { LogOut, Sparkles } from "lucide-react";
import { useState } from "react";
import { Brand } from "../components/Brand";
import { StudentProfileForm } from "../components/StudentProfileForm";
import { useAuth } from "../contexts/AuthContext";
import { getAuthErrorMessage } from "../services/auth";

export function OnboardingPage() {
  const { profile, user, saveProfile, signOut } = useAuth();
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const metadataName = user?.user_metadata.full_name ?? user?.user_metadata.name;
  const initialName = typeof metadataName === "string" ? metadataName : "";

  async function completeOnboarding(input: Parameters<typeof saveProfile>[0]) {
    await saveProfile(input);
    window.location.hash = "#/dashboard";
  }

  async function handleSignOut() {
    setSignOutError(null);
    try {
      await signOut();
      window.location.hash = "#/";
    } catch (error) {
      setSignOutError(getAuthErrorMessage(error));
    }
  }

  return (
    <main className="onboarding-page">
      <header className="onboarding-header"><Brand /><button className="button button-quiet" onClick={() => void handleSignOut()}><LogOut size={14} /> Sign out</button></header>
      <div className="onboarding-content">
        <div className="onboarding-intro">
          <div className="hero-badge"><span /> YOUR PLACEMENT PLAN STARTS HERE</div>
          <h1>Let’s make your<br /><span>next step personal.</span></h1>
          <p>Share a few details so your workspace can reflect your engineering path, career goals, and time for preparation.</p>
          <div className="onboarding-note"><Sparkles size={16} /><span>Your profile stays private to your account. You can update it any time.</span></div>
        </div>
        <section className="onboarding-form-card">
          <div className="onboarding-form-heading"><span>01 / STUDENT PROFILE</span><h2>Build your placement profile</h2><p>Required fields are marked in the form. Optional links can be added later.</p></div>
          {signOutError && <div className="form-alert form-alert-error" role="alert">{signOutError}</div>}
          <StudentProfileForm initialProfile={profile} initialName={initialName} onSave={completeOnboarding} submitLabel="Save profile and continue" />
        </section>
      </div>
    </main>
  );
}
