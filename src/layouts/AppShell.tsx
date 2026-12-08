import type { ReactNode } from "react";
import { useState } from "react";
import { Sidebar } from "../components/Sidebar";
import { Topbar } from "../components/Topbar";

interface AppShellProps {
  currentRoute: string;
  children: ReactNode;
  userLabel?: string;
  primaryRole?: string;
  targetRoleCount?: number;
  isPreview?: boolean;
  onSignOut?: () => Promise<void>;
}

export function AppShell({
  currentRoute,
  children,
  userLabel,
  primaryRole,
  targetRoleCount,
  isPreview = false,
  onSignOut,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar
        currentRoute={currentRoute}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        primaryRole={primaryRole}
        targetRoleCount={targetRoleCount}
        isPreview={isPreview}
      />
      <div className="app-main">
        <Topbar currentRoute={currentRoute} onMenuClick={() => setSidebarOpen(true)} userLabel={userLabel} isPreview={isPreview} onSignOut={onSignOut} />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
