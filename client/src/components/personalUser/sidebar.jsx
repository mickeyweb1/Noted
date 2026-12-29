import {
  Home,
  Library,
  Brain,
  Settings,
  LogOut,
  X,
  Clock,
  Repeat,
  Trophy,
  Sparkles,
  RotateCw,
  Bot,
  Zap,
  GraduationCap,
  CalendarDays,
  BookOpen,
  Swords,
  Users,
  CircleHelp,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useUserContext } from "../../context/userContext";
import { useEffect, useState } from "react";
import api from "../../utils/api";

export default function StudentSideBar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const context = useUserContext() || {};
  const { user, logout } = context;

  const [dueCount, setDueCount] = useState(0);

  useEffect(() => {
    const refreshRevisionCount = () => {
      api
        .get("/revision/stats")
        .then((response) => {
          setDueCount(response.data?.data?.dueCount || 0);
        })
        .catch(() => {});
    };

    refreshRevisionCount();

    window.addEventListener("revision-updated", refreshRevisionCount);

    return () => {
      window.removeEventListener("revision-updated", refreshRevisionCount);
    };
  }, []);

  const handleLogout = () => {
    if (typeof logout === "function") {
      logout();
    }

    navigate("/login");
  };

  const navSections = [
    {
      title: "Overview",
      items: [
        { to: "/dashboard", label: "Dashboard", icon: Home },
        { to: "/reminder", label: "Schedule", icon: CalendarDays },
      ],
    },
    {
      title: "Learning",
      items: [
        { to: "/ai-teacher", label: "AI Teacher", icon: Bot },
        { to: "/study-sets", label: "Study Sets", icon: BookOpen },
        { to: "/quiz", label: "Quizzes", icon: Brain },
        { to: "/ai-flashcards", label: "AI Flashcards", icon: RotateCw },
        { to: "/revision", label: "Revision", icon: Repeat, badge: dueCount },
        {
          to: "/academic-progress",
          label: "Academic Progress",
          icon: GraduationCap,
        },
        { to: "/focusTime", label: "Focus Time", icon: Clock },
      ],
    },
    {
      title: "AI Studio",
      items: [
        { to: "/ai", label: "AI Studio", icon: Sparkles },
        { to: "/myLibrary", label: "My Library", icon: Library },
      ],
    },
    {
      title: "Community",
      items: [
        { to: "/battle-arena", label: "Battle Arena", icon: Swords },
        { to: "/leaderboard", label: "Leaderboard", icon: Trophy },
        { to: "/directory", label: "Student Directory", icon: Users },
      ],
    },
    {
      title: "Account",
      items: [
        { to: "/studentSetting", label: "Settings", icon: Settings },
        { to: "/help/student", label: "Student Guide", icon: CircleHelp },
        { to: "/support", label: "Contact Support", icon: CircleHelp },
      ],
    },
  ];

  const currentLevel = user?.level || 1;
  const currentXP = user?.xp || 0;
  const xpProgress = currentXP % 100;

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-full w-64 shrink-0 flex-col border-r border-border bg-background transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
        <span className="font-display text-lg font-bold text-foreground">
          Noted
        </span>

        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-2 hover:bg-accent md:hidden"
          aria-label="Close student menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Categorized Navigation */}
      <nav
        className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3"
        aria-label="Student navigation"
      >
        {navSections.map((section) => (
          <div key={section.title} className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              {section.title}
            </p>

            {section.items.map(({ to, label, icon: Icon, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/dashboard"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-brand/10 text-brand"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" />

                <span className="flex-1">{label}</span>

                {badge > 0 && (
                  <span className="min-w-5 rounded-full bg-brand px-1.5 py-0.5 text-center text-[10px] font-bold text-brand-foreground">
                    {badge > 99 ? "99+" : badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* XP and Profile */}
      <div className="shrink-0 space-y-4 border-t border-border p-4">
        <div className="rounded-xl border border-brand/20 bg-gradient-to-r from-brand/10 to-brand/5 p-3">
          <div className="mb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 fill-brand text-brand" />
              <span className="text-xs font-bold text-brand">
                Level {currentLevel}
              </span>
            </div>

            <span className="text-xs font-medium text-muted-foreground">
              {currentXP} XP
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-1.5 rounded-full bg-brand transition-all duration-500"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand/10 font-bold text-brand">
            {user?.fullName?.charAt(0).toUpperCase() || "S"}
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-semibold text-foreground">
              {user?.fullName || "Student"}
            </span>

            <span className="truncate text-xs text-muted-foreground">
              {user?.email || "student@noted.com"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}