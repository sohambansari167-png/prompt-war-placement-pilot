import { UserRound } from "lucide-react";
import { StudentProfileForm } from "../components/StudentProfileForm";
import { useAuth } from "../contexts/AuthContext";

export function ProfilePage() {
  const { profile, user, saveProfile } = useAuth();

  if (!profile) {
    return <div className="page-loading" role="status">Loading your profile…</div>;
  }

  return (
    <div className="profile-page">
      <div className="module-heading">
        <div className="module-icon"><UserRound size={21} /></div>
        <div><p className="panel-kicker">PRIVATE STUDENT ACCOUNT</p><h1>My profile</h1><p>Keep your education details, career direction, and placement links up to date.</p></div>
      </div>
      <div className="profile-account-email"><span>Signed in as</span><strong>{user?.email}</strong><span>Your email is managed by Supabase Auth.</span></div>
      <section className="profile-editor panel">
        <StudentProfileForm initialProfile={profile} onSave={saveProfile} submitLabel="Save profile changes" />
      </section>
    </div>
  );
}
