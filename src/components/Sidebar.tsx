import {
  ArrowUpRight,
  BarChart3,
  BookOpenCheck,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ClipboardCheck,
  Compass,
  LayoutDashboard,
  MessageSquareText,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { Brand } from "./Brand";
import { navigationItems } from "../utils/navigation";
import type { NavigationItem } from "../types";

const iconMap = {
  layout: LayoutDashboard,
  compass: Compass,
  clipboard: ClipboardCheck,
  map: BookOpenCheck,
  messages: MessageSquareText,
  chart: ChartNoAxesCombined,
} satisfies Record<NavigationItem["icon"], LucideIcon>;

interface SidebarProps {
  currentRoute: string;
  isOpen: boolean;
  onClose: () => void;
  primaryRole?: string;
  targetRoleCount?: number;
  isPreview?: boolean;
}

export function Sidebar({ currentRoute, isOpen, onClose, primaryRole, targetRoleCount = 0, isPreview = false }: SidebarProps) {
  return (
    <>
      {isOpen && <button className="sidebar-backdrop" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <Brand />
          <button className="icon-button mobile-close" onClick={onClose} aria-label="Close menu">
            <X size={19} />
          </button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navigationItems.map((item) => {
            const Icon = iconMap[item.icon];
            const active = currentRoute === item.id || (currentRoute === "home" && item.id === "dashboard");
            return (
              <a
                className={`nav-link ${active ? "nav-link-active" : ""}`}
                href={`#/${item.id}`}
                key={item.id}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="career-card">
            <div className="career-card-icon"><BriefcaseBusiness size={17} /></div>
            <p className="career-card-title">Your next role</p>
            <p className="career-card-role">{primaryRole ?? "Choose a pathway"}</p>
            {isPreview && <div className="career-card-progress"><span /></div>}
            <div className="career-card-meta"><span>{isPreview ? "Sample progress" : "Target pathways"}</span><strong>{isPreview ? "64%" : targetRoleCount}</strong></div>
            <a href="#/pathways" className="career-card-link">View pathway <ArrowUpRight size={14} /></a>
          </div>
          <a className={`nav-link profile-link ${currentRoute === "profile" ? "nav-link-active" : ""}`} href="#/profile" onClick={onClose}>
            <UserRound size={18} />
            <span>My profile</span>
          </a>
          <div className="sidebar-version"><BarChart3 size={14} /> CAMPUS EDITION <span>{isPreview ? "PREVIEW" : "STUDENT"}</span></div>
        </div>
      </aside>
    </>
  );
}
