import { lazy, Suspense, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AppShell } from "./layouts/AppShell";
import { LandingPage } from "./pages/LandingPage";
import { getCurrentRoute } from "./utils/navigation";
import { useStudentProfile } from "./contexts/StudentProfileContext";
import { careerRoles } from "./data/roles";
import type { StudentProfile } from "./types";

const DashboardPage = lazy(() =>
  import("./pages/DashboardPage").then((module) => ({ default: module.DashboardPage })),
);
const PreviewDashboardPage = lazy(() =>
  import("./pages/PreviewDashboardPage").then((module) => ({ default: module.PreviewDashboardPage })),
);
const ModulePage = lazy(() =>
  import("./pages/ModulePage").then((module) => ({ default: module.ModulePage })),
);
const OnboardingPage = lazy(() =>
  import("./pages/OnboardingPage").then((module) => ({ default: module.OnboardingPage })),
);
const ProfilePage = lazy(() =>
  import("./pages/ProfilePage").then((module) => ({ default: module.ProfilePage })),
);

const obsoleteAuthRoutes = new Set(["login", "register", "forgot-password", "update-password"]);

export default function App() {
  const [currentRoute, setCurrentRoute] = useState(getCurrentRoute);
  const { profile, isLoading, profileError, reloadProfile, updateProfile, saveSkillRatings } = useStudentProfile();

  useEffect(() => {
    const handleRouteChange = () => setCurrentRoute(getCurrentRoute());
    window.addEventListener("hashchange", handleRouteChange);
    return () => window.removeEventListener("hashchange", handleRouteChange);
  }, []);

  useEffect(() => {
    if (isLoading || profileError) return;
    if (!profile && currentRoute !== "home" && currentRoute !== "preview" && currentRoute !== "onboarding") {
      window.location.hash = "#/onboarding";
    } else if (profile && (currentRoute === "onboarding" || obsoleteAuthRoutes.has(currentRoute))) {
      window.location.hash = "#/dashboard";
    }
  }, [currentRoute, isLoading, profile, profileError]);

  if (currentRoute === "home") return <LandingPage hasProfile={Boolean(profile)} />;

  if (currentRoute === "preview") {
    return (
      <AppShell currentRoute="dashboard" isPreview>
        <Suspense fallback={<div className="page-loading" role="status">Loading preview…</div>}>
          <PreviewDashboardPage />
        </Suspense>
      </AppShell>
    );
  }

  if (isLoading) return <div className="page-loading" role="status">Loading your browser profile…</div>;

  if (profileError) {
    return (
      <AppShell currentRoute={currentRoute} userLabel={profile?.fullName ?? "Student"}>
        <section className="profile-load-error panel" role="alert">
          <h1>We couldn’t load your local profile</h1>
          <p>{profileError}</p>
          <button className="button button-primary" onClick={() => void reloadProfile()}>Try again</button>
        </section>
      </AppShell>
    );
  }

  if (obsoleteAuthRoutes.has(currentRoute)) {
    return <div className="page-loading" role="status">Opening your local planner…</div>;
  }

  if (!profile || currentRoute === "onboarding") {
    return <Suspense fallback={<div className="page-loading" role="status">Loading profile setup…</div>}><OnboardingPage /></Suspense>;
  }

  return (
    <StudentWorkspaceShell currentRoute={currentRoute} profile={profile}>
      <Suspense fallback={<div className="page-loading" role="status">Loading workspace…</div>}>
        {currentRoute === "dashboard"
          ? <DashboardPage profile={profile} />
          : currentRoute === "profile"
            ? <ProfilePage />
            : <ModulePage route={currentRoute} profile={profile} onUpdateProfile={updateProfile} onSaveSkillRatings={saveSkillRatings} />}
      </Suspense>
    </StudentWorkspaceShell>
  );
}

function StudentWorkspaceShell({
  currentRoute,
  profile,
  children,
}: {
  currentRoute: string;
  profile: StudentProfile;
  children: ReactNode;
}) {
  const primaryRole = careerRoles.find((role) => role.id === profile.targetRoleIds[0])?.title;
  return (
    <AppShell
      currentRoute={currentRoute}
      userLabel={profile.fullName}
      primaryRole={primaryRole}
      targetRoleCount={profile.targetRoleIds.length}
    >
      {children}
    </AppShell>
  );
}
