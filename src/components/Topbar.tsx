import { Bell, LogOut, Menu } from "lucide-react";
import { useState } from "react";
import { navigationItems } from "../utils/navigation";
import { getAuthErrorMessage } from "../services/auth";

interface TopbarProps {
  currentRoute: string;
  onMenuClick: () => void;
  userLabel?: string;
  isPreview?: boolean;
  onSignOut?: () => Promise<void>;
}

export function Topbar({ currentRoute, onMenuClick, userLabel = "Student", isPreview = false, onSignOut }: TopbarProps) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const now = new Date();
  const seasonStartYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  const campusSeason = `${seasonStartYear}–${String(seasonStartYear + 1).slice(-2)}`;
  const pageLabel = currentRoute === "profile"
    ? "My profile"
    : navigationItems.find((item) => item.id === currentRoute)?.label ?? "Overview";
  const initials = userLabel.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  async function handleSignOut() {
    if (!onSignOut) return;
    setSignOutError(null);
    try {
      await onSignOut();
      window.location.hash = "#/";
    } catch (error) {
      setSignOutError(getAuthErrorMessage(error));
    }
  }

  return (
    <header className="topbar">
      <button className="icon-button menu-button" onClick={onMenuClick} aria-label="Open navigation">
        <Menu size={21} />
      </button>
      <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{pageLabel}</strong></div>
      <div className="topbar-actions">
        <span className="semester-pill"><span /> Campus season {campusSeason}</span>
        <div className="notification-wrap">
          <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotificationsOpen((open) => !open)}>
            <Bell size={18} /><i />
          </button>
          {notificationsOpen && (
            <div className="notification-popover">
              <strong>You’re all caught up</strong>
              <p>New learning reminders will show here.</p>
            </div>
          )}
        </div>
        <a className="topbar-user" aria-label={isPreview ? "Create a student account" : "Open profile"} href={isPreview ? "#/register" : "#/profile"}>
          <span className="avatar">{initials || "S"}</span>
          <span className="topbar-user-name">{isPreview ? "Preview mode" : userLabel}</span>
        </a>
        {onSignOut && <button className="icon-button signout-button" aria-label="Sign out" title="Sign out" onClick={() => void handleSignOut()}><LogOut size={17} /></button>}
      </div>
      {signOutError && <p className="topbar-error" role="alert">{signOutError}</p>}
    </header>
  );
}
