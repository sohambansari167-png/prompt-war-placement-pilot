import { lazy, Suspense, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AppShell } from "./layouts/AppShell";
import { LandingPage } from "./pages/LandingPage";
import { getCurrentRoute } from "./utils/navigation";
import { useAuth } from "./contexts/AuthContext";
import { careerRoles } from "./data/roles";
import type { StudentProfile } from "./types";
import type { User } from "@supabase/supabase-js";

const DashboardPage = lazy(() =>
  import("./pages/DashboardPage").then((module) => ({ default: module.DashboardPage })),
);
const PreviewDashboardPage = lazy(() =>
  import("./pages/PreviewDashboardPage").then((module) => ({ default: module.PreviewDashboardPage })),
);
const ModulePage = lazy(() =>
  import("./pages/ModulePage").then((module) => ({ default: module.ModulePage })),
);
const AuthPage = lazy(() =>
  import("./pages/AuthPage").then((module) => ({ default: module.AuthPage })),
);
const OnboardingPage = lazy(() =>
  import("./pages/OnboardingPage").then((module) => ({ default: module.OnboardingPage })),
);
const ProfilePage = lazy(() =>
  import("./pages/ProfilePage").then((module) => ({ default: module.ProfilePage })),
);

const privateRoutes = new Set([
  "dashboard",
  "pathways",
  "assessment",
  "roadmap",
  "interviews",
  "progress",
  "profile",
  "onboarding",
  "update-password",
]);
const authRoutes = new Set(["login", "register", "forgot-password"]);

export default function App() {
  const [currentRoute, setCurrentRoute] = useState(getCurrentRoute);
  const { user, profile, isLoading, isPasswordRecovery, profileError, signOut, reloadProfile, updateProfile, saveSkillRatings } = useAuth();

  useEffect(() => {
    const handleRouteChange = () => setCurrentRoute(getCurrentRoute());
    window.addEventListener("hashchange", handleRouteChange);
    return () => window.removeEventListener("hashchange", handleRouteChange);
  }, []);

  useEffect(() => {
    if (isLoading) return;
    if (currentRoute === "update-password") {
      if (!user || !isPasswordRecovery) window.location.hash = "#/login";
      return;
    }
    if (!user) {
      if (privateRoutes.has(currentRoute)) window.location.hash = "#/login";
      return;
    }
    if (profileError) return;
    if (!profile?.profileComplete && currentRoute !== "onboarding") {
      window.location.hash = "#/onboarding";
    } else if (profile?.profileComplete && (currentRoute === "onboarding" || authRoutes.has(currentRoute))) {
      window.location.hash = "#/dashboard";
    }
  }, [currentRoute, isLoading, isPasswordRecovery, profile, profileError, user]);

  if (currentRoute === "home") return <LandingPage isAuthenticated={Boolean(user)} />;

  if (currentRoute === "preview") {
    return (
      <AppShell currentRoute="dashboard" isPreview>
        <Suspense fallback={<div className="page-loading" role="status">Loading preview…</div>}>
          <PreviewDashboardPage />
        </Suspense>
      </AppShell>
    );
  }

  if (authRoutes.has(currentRoute)) {
    if (isLoading) return <div className="page-loading" role="status">Checking your account…</div>;
    if (user && profile?.profileComplete) {
      return (
        <AuthenticatedShell currentRoute="dashboard" profile={profile} userLabel={profile.fullName} onSignOut={signOut}>
          <Suspense fallback={<div className="page-loading" role="status">Loading workspace…</div>}><DashboardPage profile={profile} /></Suspense>
        </AuthenticatedShell>
      );
    }
    const mode = currentRoute === "register" ? "register" : currentRoute === "forgot-password" ? "forgot-password" : "login";
    return <Suspense fallback={<div className="page-loading" role="status">Loading account…</div>}><AuthPage mode={mode} /></Suspense>;
  }

  if (isLoading) return <div className="page-loading" role="status">Loading your saved profile…</div>;

  if (!user) {
    return <Suspense fallback={<div className="page-loading" role="status">Loading account…</div>}><AuthPage mode="login" /></Suspense>;
  }

  if (currentRoute === "update-password") {
    return <Suspense fallback={<div className="page-loading" role="status">Loading account…</div>}><AuthPage mode="update-password" /></Suspense>;
  }

  if (profileError) {
    return (
      <AuthenticatedShell currentRoute={currentRoute} profile={profile} userLabel={profile?.fullName ?? getUserDisplayName(user) ?? "Student"} onSignOut={signOut}>
        <section className="profile-load-error panel" role="alert">
          <h1>We couldn’t load your profile</h1>
          <p>{profileError}</p>
          <button className="button button-primary" onClick={() => void reloadProfile()}>Try again</button>
        </section>
      </AuthenticatedShell>
    );
  }

  if (!profile?.profileComplete || currentRoute === "onboarding") {
    return <Suspense fallback={<div className="page-loading" role="status">Loading profile setup…</div>}><OnboardingPage /></Suspense>;
  }

  return (
    <AuthenticatedShell currentRoute={currentRoute} profile={profile} userLabel={profile.fullName} onSignOut={signOut}>
      <Suspense fallback={<div className="page-loading" role="status">Loading workspace…</div>}>
        {currentRoute === "dashboard"
          ? <DashboardPage profile={profile} />
          : currentRoute === "profile"
            ? <ProfilePage />
            : <ModulePage route={currentRoute} profile={profile} onUpdateProfile={updateProfile} onSaveSkillRatings={saveSkillRatings} />}
      </Suspense>
    </AuthenticatedShell>
  );
}

function AuthenticatedShell({
  currentRoute,
  profile,
  userLabel,
  onSignOut,
  children,
}: {
  currentRoute: string;
  profile: StudentProfile | null;
  userLabel: string;
  onSignOut: () => Promise<void>;
  children: ReactNode;
}) {
  const primaryRole = careerRoles.find((role) => role.id === profile?.targetRoleIds[0])?.title;
  return (
    <AppShell
      currentRoute={currentRoute}
      userLabel={userLabel}
      primaryRole={primaryRole}
      targetRoleCount={profile?.targetRoleIds.length ?? 0}
      onSignOut={onSignOut}
    >
      {children}
    </AppShell>
  );
}

function getUserDisplayName(user: User): string | null {
  const fullName = user.user_metadata.full_name;
  if (typeof fullName === "string") return fullName;
  const name = user.user_metadata.name;
  return typeof name === "string" ? name : null;
}
