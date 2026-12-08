import { UserRound } from "lucide-react";
import { StudentProfileForm } from "../components/StudentProfileForm";
import { useStudentProfile } from "../contexts/StudentProfileContext";

export function ProfilePage() {
  const { profile, saveProfile } = useStudentProfile();

  if (!profile) {
    return <div className="page-loading" role="status">Loading your profile…</div>;
  }

  return (
    <div className="profile-page">
      <div className="module-heading">
        <div className="module-icon"><UserRound size={21} /></div>
        <div><p className="panel-kicker">STUDENT PROFILE</p><h1>My profile</h1><p>Keep your education details, career direction, and placement links up to date.</p></div>
      </div>
      <div className="profile-storage-note"><span>LOCAL BROWSER STORAGE</span><strong>Only available on this device</strong><span>Clearing site data will delete this profile.</span></div>
      <section className="profile-editor panel">
        <StudentProfileForm initialProfile={profile} onSave={saveProfile} submitLabel="Save profile changes" />
      </section>
    </div>
  );
}
