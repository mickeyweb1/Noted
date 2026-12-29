import { useRef, useEffect, useState } from "react";
import {
  Brain,
  CircleHelp,
  MessageSquare,
  PanelLeft,
  Search,
  Sparkles,
  Sun,
  Moon,
  Zap,
} from "lucide-react";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../../hooks/useTheme";

const pageTitles = [
  { path: "/dashboard", title: "Dashboard" },
  { path: "/reminder", title: "Schedule" },
  { path: "/ai-teacher", title: "AI Teacher" },
  { path: "/aiGenerator", title: "AI Summary" },
  { path: "/study-sets", title: "Study Sets" },
  { path: "/quiz", title: "Quizzes" },
  { path: "/ai-flashcards", title: "AI Flashcards" },
  { path: "/revision", title: "Revision" },
  { path: "/academic-progress", title: "Academic Progress" },
  { path: "/focusTime", title: "Focus Time" },
  { path: "/ai", title: "AI Studio" },
  { path: "/myLibrary", title: "My Library" },
  { path: "/battle-arena", title: "Battle Arena" },
  { path: "/leaderboard", title: "Leaderboard" },
  { path: "/directory", title: "Student Directory" },
  { path: "/studentSetting", title: "Settings" },
  { path: "/music-studio", title: "Music Studio" },
  { path: "/video-studio", title: "Video Studio" },
  { path: "/podcast", title: "Podcast Studio" },
];

export default function StudentTopBar({ onToggleSidebar }) {
  const searchInputRef = useRef(null);

  const [searchValue, setSearchValue] = useState("");

  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const currentPage = pageTitles.find(
    ({ path }) =>
      location.pathname === path ||
      (path !== "/dashboard" && location.pathname.startsWith(`${path}/`))
  );

  const pageTitle = currentPage?.title || "Noted";

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setSearchValue("");
  }, [location.pathname]);

  const handleSearch = (event) => {
    event.preventDefault();

    const query = searchValue.trim();

    if (!query) return;

    navigate(`/myLibrary?search=${encodeURIComponent(query)}`);
  };

  const closeMenu = (event) => {
    event.currentTarget.closest("details").open = false;
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md md:gap-4 md:px-6">
      <button
        type="button"
        onClick={onToggleSidebar}
        className="rounded-md p-2 text-foreground transition-colors hover:bg-accent md:hidden"
        aria-label="Open student menu"
      >
        <PanelLeft className="h-5 w-5" />
      </button>

      <div className="flex min-w-0 flex-col">
        <h2 className="truncate font-display text-lg font-semibold text-foreground">
          {pageTitle}
        </h2>

        <p className="hidden text-xs text-muted-foreground sm:block">
          {location.pathname === "/dashboard"
            ? "Welcome back. What would you like to learn today?"
            : "Your learning workspace"}
        </p>
      </div>

      <div className="flex-1" />

      {/* Search */}
      <form
        onSubmit={handleSearch}
        role="search"
        className="relative hidden w-full max-w-xs items-center sm:flex"
      >
        <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />

        <input
          ref={searchInputRef}
          type="search"
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          placeholder="Search notes, quizzes, study sets..."
          aria-label="Search Noted library"
          className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-12 text-sm transition-all placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />

        <kbd className="pointer-events-none absolute right-2 hidden h-5 select-none items-center rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground lg:flex">
          Ctrl K
        </kbd>
      </form>

      {/* Quick Actions */}
      <details className="group relative">
        <summary
          aria-label="Quick actions"
          className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent [&::-webkit-details-marker]:hidden"
        >
          <Zap className="h-4 w-4 text-brand" />
          <span className="hidden md:inline">Quick actions</span>
        </summary>

        <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-lg border border-border bg-card p-1.5 shadow-lg">
          <Link
            to="/quiz"
            onClick={closeMenu}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground hover:bg-accent"
          >
            <Brain className="h-4 w-4 text-brand" />
            Create quiz
          </Link>

          <Link
            to="/study-sets"
            onClick={closeMenu}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground hover:bg-accent"
          >
            <Sparkles className="h-4 w-4 text-brand" />
            Create Study Set
          </Link>

          <Link
            to="/focusTime"
            onClick={closeMenu}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground hover:bg-accent"
          >
            <Zap className="h-4 w-4 text-brand" />
            Start Focus
          </Link>
        </div>
      </details>

      {/* Help */}
      <details className="group relative">
        <summary
          aria-label="Help and support"
          className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent [&::-webkit-details-marker]:hidden"
        >
          <CircleHelp className="h-4 w-4 text-brand" />
          <span className="hidden md:inline">Help</span>
        </summary>

        <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-lg border border-border bg-card p-1.5 shadow-lg">
          <Link
            to="/help/student"
            onClick={closeMenu}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground hover:bg-accent"
          >
            <CircleHelp className="h-4 w-4 text-brand" />
            Student guide
          </Link>

          <Link
            to="/support"
            onClick={closeMenu}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground hover:bg-accent"
          >
            <MessageSquare className="h-4 w-4 text-brand" />
            Contact support
          </Link>
        </div>
      </details>

      {/* Theme */}
      <button
        type="button"
        onClick={toggleTheme}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-background text-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
        title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        )}
      </button>
    </header>
  );
}