import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useUserContext } from "../../context/userContext";
import {
  Clock,
  BookOpen,
  Trophy,
  Zap,
  ArrowRight,
  Sparkles,
  Brain,
  Medal,
  Award,
  Swords,
  MessageCircle,
  GraduationCap,
} from "lucide-react";
import api from "../../utils/api";
import FeedbackModal from "../../components/FeedbackModal";
import PlanUpgradeBanner from "../../components/PlanUpgradeBanner";

const WEEKLY_STUDY_GOAL = 3;

export default function StudentHome() {
  const { user } = useUserContext();
  const navigate = useNavigate();

  const storedUserInfo = (() => {
    try {
      const item = localStorage.getItem("userInfo");
      return item && item !== "undefined" ? JSON.parse(item) : {};
    } catch (e) {
      return {};
    }
  })();

  const currentUser = storedUserInfo.xp !== undefined ? storedUserInfo : user || {};
  const userName = currentUser?.firstName || currentUser?.fullName || "Student";

  const [libraryData, setLibraryData] = useState([]);
const [stats, setStats] = useState({
  streak: 0,
  weeklyStudyDays: 0,
  aiCreations: 0,
  generatedQuizzes: 0,
});
  const [revisionDue, setRevisionDue] = useState(0);
  const [academicSummary, setAcademicSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [topStudents, setTopStudents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [focusData, setFocusData] = useState({ dailyMinutes: 0, totalHours: 0 });
  const [studySetInsights, setStudySetInsights] = useState({ totalSets: 0, sharedSets: 0, averageMastery: 0 });
  const [studySetRecords, setStudySetRecords] = useState([]);

  // Battle Arena States
  const [pendingBattles, setPendingBattles] = useState([]);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  useEffect(() => {
    const refresh = () => api.get('/revision/stats').then((response) => setRevisionDue(response.data?.data?.dueCount || 0)).catch(() => {});
    refresh();
    window.addEventListener('revision-updated', refresh);
    return () => window.removeEventListener('revision-updated', refresh);
  }, []);

  useEffect(() => {
    api.get('/academic/summary').then((res) => setAcademicSummary(res.data?.data)).catch(() => {});
  }, []);

  const formatTime = (minutes) => {
    if (!minutes || minutes === 0) return "0m";
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const date = new Date();
  const dateInfo = `${date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}`;
  const hours = date.getHours();
  let period = hours >= 5 && hours < 12 ? "Good morning" : hours >= 12 && hours < 17 ? "Good afternoon" : hours >= 17 && hours < 21 ? "Good evening" : "Late night Study";

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get("/ai/library");
        const allItems = response.data.success && Array.isArray(response.data.data) ? response.data.data : [];
        if (response.data.success) {
          setLibraryData(allItems);
        }

        const studySetsRes = await api.get('/study-sets');
        const studySets = Array.isArray(studySetsRes.data?.data) ? studySetsRes.data.data : [];
        setStudySetRecords(studySets);
        const masteryValues = studySets.map((set) => {
          const cards = Array.isArray(set.flashcards) ? set.flashcards : [];
          if (!cards.length) return 0;
          const mastered = cards.filter((card) => Number(card.repetitions || 0) >= 3).length;
          return Math.round((mastered / cards.length) * 100);
        });
        setStudySetInsights({
          totalSets: studySets.length,
          sharedSets: studySets.filter((set) => set.share?.isEnabled).length,
          averageMastery: masteryValues.length ? Math.round(masteryValues.reduce((sum, value) => sum + value, 0) / masteryValues.length) : 0,
        });

        const focusRes = await api.get("/auth/me");
        let focusLog = {};
        if (focusRes.data.success) {
          const userData = focusRes.data.data;
          focusLog = userData.dailyFocusLog || {};
          setFocusData({
            dailyMinutes: userData.dailyFocusLog?.[selectedDate] || 0,
            totalHours: userData.totalFocusHours || 0,
          });
        }

        const activeDays = new Set();
        allItems.forEach((item) => {
          const timestamp = new Date(item.createdAt);
          if (!Number.isNaN(timestamp.getTime())) activeDays.add(timestamp.toISOString().slice(0, 10));
        });
        Object.entries(focusLog).forEach(([day, minutes]) => {
          if (Number(minutes) > 0) activeDays.add(day);
        });

        const todayKey = new Date().toISOString().slice(0, 10);
        const shiftDay = (dayKey, amount) => {
          const shifted = new Date(`${dayKey}T00:00:00.000Z`);
          shifted.setUTCDate(shifted.getUTCDate() + amount);
          return shifted.toISOString().slice(0, 10);
        };
        let streakCursor = activeDays.has(todayKey) ? todayKey : shiftDay(todayKey, -1);
        let streak = 0;
        while (activeDays.has(streakCursor)) {
          streak++;
          streakCursor = shiftDay(streakCursor, -1);
        }

        const today = new Date();
        const weekStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
        weekStart.setUTCDate(weekStart.getUTCDate() - ((weekStart.getUTCDay() + 6) % 7));
        const weekStartKey = weekStart.toISOString().slice(0, 10);
        const weeklyStudyDays = [...activeDays].filter((day) => day >= weekStartKey && day <= todayKey).length;
        setStats({
  streak,
  weeklyStudyDays,
  aiCreations: allItems.filter(
    (item) => item.type !== "quiz"
  ).length,
  generatedQuizzes: allItems.filter(
    (item) => item.type === "quiz"
  ).length,
});

        const lbRes = await api.get("/auth/leaderboard?scope=class");
        if (lbRes.data.success) setTopStudents(lbRes.data.data.topUsers.slice(0, 3));

        const battlesRes = await api.get("/ai/battle/pending");

if (battlesRes.data.success) {
  const userId = String(user?._id || currentUser?._id || "");

  const incomingBattles = Array.isArray(battlesRes.data.data)
    ? battlesRes.data.data.filter(
        (battle) =>
          battle.status === "pending" &&
          String(battle.challengerId) !== userId
      )
    : [];

  setPendingBattles(incomingBattles);
}
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboardData();
  }, [selectedDate, user?._id, currentUser._id]);

  const studySetCards = studySetRecords.map((set) => {
    const cards = Array.isArray(set.flashcards) ? set.flashcards : [];
    const mastered = cards.filter((card) => Number(card.repetitions || 0) >= 3).length;
    const mastery = cards.length ? Math.round((mastered / cards.length) * 100) : 0;
    return { ...set, mastery, mastered, totalCards: cards.length };
  }).sort((a, b) => (b.mastery || 0) - (a.mastery || 0));

  const handleAcceptBattle = (battle) => {
    navigate(`/battle-arena?battleId=${battle._id}`);
  };

  const getRankIcon = (index) => {
    if (index === 0) return <Trophy className="w-4 h-4 text-yellow-500" />;
    if (index === 1) return <Medal className="w-4 h-4 text-gray-400" />;
    return <Award className="w-4 h-4 text-amber-700" />;
  };


  return (
    <section className="w-full max-w-7xl mx-auto space-y-5 px-3 py-4 sm:px-5 sm:py-6 lg:space-y-6 lg:px-6">
      {/* TOP SECTION: Greeting & Quick Actions */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-soft via-accent/40 to-electric-soft border border-border p-5 shadow-soft sm:p-6 lg:rounded-3xl lg:p-8">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-brand/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-electric/20 rounded-full blur-3xl" />
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="min-w-0 space-y-2">
<div className="flex flex-wrap items-center gap-2">
  <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
    <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
    {dateInfo}
  </p>

  <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
    <Zap className="h-3.5 w-3.5" />
    Level {currentUser?.level || 1}
    <span className="opacity-60">·</span>
    {currentUser?.xp || 0} XP
  </span>
</div>
            <h2 className="max-w-2xl text-2xl font-display font-bold leading-tight text-foreground sm:text-3xl lg:text-4xl">
              {period}, {userName}! <br />
              <span className="text-muted-foreground">Ready to learn something new?</span>
            </h2>
          </div>
          <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
            <NavLink to="/aiGenerator" className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground shadow-lg shadow-brand/20 transition-all hover:scale-105 hover:bg-brand/90 active:scale-95 sm:w-auto sm:px-6">
              <Sparkles className="w-4 h-4" /> Generate AI Summary
            </NavLink>
            <NavLink to="/study-sets" className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-brand/30 bg-background px-4 text-sm font-semibold text-foreground transition-all hover:scale-105 hover:bg-accent active:scale-95 sm:w-auto sm:px-6">
              <BookOpen className="w-4 h-4" /> Create Study Set
            </NavLink>
            <NavLink to="/focusTime" className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-all hover:scale-105 hover:bg-accent hover:text-accent-foreground active:scale-95 sm:w-auto sm:px-6">
              <Clock className="w-4 h-4" /> Start Focus
            </NavLink>
          </div>
        </div>
      </div>

      <PlanUpgradeBanner />

{/* Combined Study Sets Overview */}
<section
  className="space-y-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
  aria-label="Study sets overview"
>
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
        <BookOpen className="h-5 w-5" />
      </span>

      <div>
        <h2 className="font-semibold text-foreground">
          Your Study Sets
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Track your study materials and learning progress.
        </p>
      </div>
    </div>

    <NavLink
      to="/study-sets"
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-accent"
    >
      Manage Study Sets
      <ArrowRight className="h-4 w-4" />
    </NavLink>
  </div>

  {/* Study Set Statistics */}
  <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-3">
    <div className="rounded-xl border border-border bg-muted/30 p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Total Sets
      </p>
      <p className="mt-2 text-2xl font-display font-bold text-foreground">
        {studySetInsights.totalSets}
      </p>
    </div>

    <div className="rounded-xl border border-border bg-muted/30 p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Average Mastery
      </p>
      <p className="mt-2 text-2xl font-display font-bold text-foreground">
        {studySetInsights.averageMastery}%
      </p>
    </div>

    <div className="rounded-xl border border-border bg-muted/30 p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Shared Sets
      </p>
      <p className="mt-2 text-2xl font-display font-bold text-foreground">
        {studySetInsights.sharedSets}
      </p>
    </div>
  </div>

  {/* Recent Study Sets */}
  <div className="space-y-3">
    <div className="flex items-center justify-between">
      <h3 className="text-sm font-semibold text-foreground">
        Your Best Performing Sets
      </h3>
      <span className="text-xs text-muted-foreground">
        Top 3
      </span>
    </div>

    {studySetCards.length === 0 ? (
      <div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center">
        <BookOpen className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />

        <p className="font-medium text-foreground">
          No Study Sets yet
        </p>

        <p className="mt-1 text-sm text-muted-foreground">
          Create your first Study Set to start tracking your progress.
        </p>

        <NavLink
          to="/study-sets"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
        >
          Create Study Set
          <ArrowRight className="h-4 w-4" />
        </NavLink>
      </div>
    ) : (
      studySetCards.slice(0, 3).map((set) => (
        <NavLink
          key={set._id}
          to={`/study-sets/${set._id}`}
          className="block rounded-xl border border-border bg-background p-3 transition-colors hover:border-brand/30 hover:bg-accent/30"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {set.title}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {set.totalCards} flashcards · {set.mastered} mastered
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-sm font-bold text-brand">
                {set.mastery}%
              </p>
              <ArrowRight className="ml-auto mt-1 h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </div>

          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-brand transition-all"
              style={{ width: `${set.mastery}%` }}
            />
          </div>
        </NavLink>
      ))
    )}
  </div>
</section>

      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5" aria-label="Revision due">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <Brain className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-semibold text-foreground">Account-Synced Revision</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {revisionDue ? `${revisionDue} item${revisionDue === 1 ? '' : 's'} (flashcards & quiz questions) ready to review.` : 'Your spaced revision queue is clear for now.'}
            </p>
          </div>
        </div>
        <NavLink to="/revision" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground hover:bg-brand/90">
          {revisionDue ? 'Review now' : 'Open revision'} <ArrowRight className="h-4 w-4" />
        </NavLink>
      </section>

      {academicSummary?.hasTerms && (
        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5" aria-label="Academic progress">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold text-foreground">Academic Progress · {academicSummary.currentTerm?.name}</h2>
                {academicSummary.termAverage !== null && (
                  <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-bold text-brand">
                    {academicSummary.termAverage}% Avg {academicSummary.termGpa !== null ? `· ${academicSummary.termGpa} GPA` : ''}
                  </span>
                )}
                {academicSummary.cgpa !== null && (
                  <span className="rounded-full bg-purple-500/10 px-2 py-0.5 text-xs font-bold text-purple-600 dark:text-purple-400">
                    {academicSummary.cgpa} CGPA
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {academicSummary.onTrackCount} of {academicSummary.totalSubjects} subjects meeting target.
                {academicSummary.belowTargetCount > 0 ? ` ${academicSummary.belowTargetCount} subject${academicSummary.belowTargetCount === 1 ? '' : 's'} below target.` : ''}
                {academicSummary.upcomingCount > 0 ? ` ${academicSummary.upcomingCount} upcoming test/assignment${academicSummary.upcomingCount === 1 ? '' : 's'}.` : ''}
              </p>
            </div>
          </div>
          <NavLink to="/academic-progress" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-accent">
            View Gradebook <ArrowRight className="h-4 w-4" />
          </NavLink>
        </section>
      )}

      {/* BOTTOM SECTION: Stats & Recent Activity */}
      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
        {/* Left Column: Stats & Recent Notes */}
        <div className="min-w-0 space-y-5 lg:col-span-2 lg:space-y-6">
<div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4 sm:gap-4">

  {/* Study Streak */}
  <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
      <Trophy className="h-4 w-4 text-brand" />
      Study Streak
    </div>

    <span className="text-2xl font-display font-bold text-foreground">
      {isLoading
        ? "..."
        : `${stats.streak} ${stats.streak === 1 ? "Day" : "Days"}`}
    </span>

    <div className="mt-1 space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-foreground">Weekly Goal</span>
        <span className="text-muted-foreground">
          {isLoading
            ? "..."
            : `${Math.min(stats.weeklyStudyDays, WEEKLY_STUDY_GOAL)}/${WEEKLY_STUDY_GOAL} days`}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-brand transition-all"
          style={{
            width: `${Math.min(
              100,
              (stats.weeklyStudyDays / WEEKLY_STUDY_GOAL) * 100
            )}%`,
          }}
        />
      </div>

      <p className="text-xs text-muted-foreground">
        {isLoading
          ? "Loading activity..."
          : stats.weeklyStudyDays >= WEEKLY_STUDY_GOAL
            ? "Weekly goal reached!"
            : "Aim for any 3 study days this week."}
      </p>
    </div>
  </div>

  {/* AI Creations */}
  <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
      <Sparkles className="h-4 w-4 text-brand" />
      AI Creations
    </div>

    <span className="text-2xl font-display font-bold text-foreground">
      {isLoading ? "..." : stats.aiCreations}
    </span>

    <p className="text-xs text-muted-foreground">
      Your generated learning materials.
    </p>
  </div>

  {/* Generated Quizzes */}
  <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
      <Brain className="h-4 w-4 text-electric" />
      Quizzes Generated
    </div>

    <span className="text-2xl font-display font-bold text-foreground">
      {isLoading ? "..." : stats.generatedQuizzes}
    </span>

    <p className="text-xs text-muted-foreground">
      AI quizzes saved in your library.
    </p>
  </div>

  {/* Focus Time */}
  <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Clock className="h-4 w-4 text-brand" />
        Focus Time
      </div>

      <input
        type="date"
        value={selectedDate}
        max={new Date().toISOString().slice(0, 10)}
        onChange={(e) => setSelectedDate(e.target.value)}
        aria-label="Choose focus date"
        className="h-7 w-28 rounded-md border border-border bg-background px-1.5 text-[10px] text-foreground focus:outline-none focus:ring-1 focus:ring-brand"
      />
    </div>

    <span className="text-2xl font-display font-bold text-foreground">
      {isLoading ? "..." : formatTime(focusData.dailyMinutes)}
    </span>

    <p className="text-xs text-muted-foreground">
      Focus time on selected day.
    </p>

    <div className="mt-1 border-t border-border pt-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          Lifetime total
        </span>

        <span className="text-sm font-bold text-brand">
          {isLoading
            ? "..."
            : formatTime(Math.round(focusData.totalHours * 60))}
        </span>
      </div>
    </div>
  </div>
</div>

          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:p-5">
              <h3 className="font-display font-semibold text-foreground">Recent Notes</h3>
              <NavLink to="/myLibrary" className="text-xs font-medium text-brand hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </NavLink>
            </div>
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">Loading...</div>
            ) : libraryData.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No activity yet. Start creating something with Noted!</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {libraryData.slice(0, 3).map((item) => (
                  <NavLink key={item._id} to="/myLibrary" className="group flex min-w-0 items-center justify-between gap-3 p-4 transition-colors hover:bg-accent/50 sm:p-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.type === "quiz" ? "bg-electric/10 text-electric" : "bg-brand/10 text-brand"}`}>
                        {item.type === "quiz" ? <Brain className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
                      </div>
                      <div className="min-w-0">
                        <p className="max-w-[calc(100vw-9rem)] truncate text-sm font-medium text-foreground transition-colors group-hover:text-brand sm:max-w-[22rem]">{item.title}</p>
                        <p className="text-xs text-muted-foreground capitalize">{item.type} • {new Date(item.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Widgets */}
{/* Right Column: Widgets */}
<div className="min-w-0 space-y-5 lg:space-y-6">

  {/* Incoming Battle */}
  {pendingBattles.length > 0 && (
    <div className="rounded-xl border border-electric/30 bg-gradient-to-br from-electric/5 to-brand/5 p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <Swords className="h-5 w-5 text-electric" />
        <h3 className="font-display font-bold text-foreground">
          Battle Challenge
        </h3>
      </div>

      <p className="text-sm text-muted-foreground">
        {pendingBattles.length === 1
          ? "Someone has challenged you."
          : `You have ${pendingBattles.length} pending challenges.`}
      </p>

      <p className="mt-2 text-sm font-semibold text-foreground">
        {pendingBattles[0].challengerName}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        {pendingBattles[0].topic} ·{" "}
        {pendingBattles[0].questions?.length || 3} questions
      </p>

      <button
        type="button"
        onClick={() => handleAcceptBattle(pendingBattles[0])}
        className="mt-4 w-full rounded-lg bg-electric py-2.5 text-sm font-bold text-electric-foreground hover:bg-electric/90"
      >
        Accept Challenge
      </button>

      <NavLink
        to="/battle-arena"
        className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold text-brand hover:underline"
      >
        View all challenges
        <ArrowRight className="h-3.5 w-3.5" />
      </NavLink>
    </div>
  )}

  {/* Battle Arena Shortcut */}
  <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
        <Swords className="h-5 w-5" />
      </div>

      <div>
<h3 className="font-display font-semibold text-foreground">
  Recent Activity
</h3>
        <p className="text-xs text-muted-foreground">
          Challenge friends and classmates.
        </p>
      </div>
    </div>

    <NavLink
      to="/battle-arena"
      className="mt-4 flex h-10 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
    >
      Open Arena
      <ArrowRight className="h-4 w-4" />
    </NavLink>
  </div>

  {/* Class Leaderboard */}
  <div className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
    <div className="mb-4 flex items-center justify-between">
      <h3 className="flex items-center gap-2 font-display font-semibold text-foreground">
        <Trophy className="h-4 w-4 text-brand" />
        Top Students in Your Class
      </h3>

      <NavLink
        to="/leaderboard"
        className="text-xs font-medium text-brand hover:underline"
      >
        View All
      </NavLink>
    </div>

    <div className="space-y-3">
      {isLoading ? (
        <div className="py-2 text-center text-sm text-muted-foreground">
          Loading...
        </div>
      ) : topStudents.length > 0 ? (
        topStudents.map((student, index) => (
          <div
            key={student._id}
            className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-2.5 transition-colors hover:bg-muted/50"
          >
            <div className="flex w-6 shrink-0 justify-center">
              {getRankIcon(index)}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {student.fullName}
              </p>
              <p className="text-xs text-muted-foreground">
                Level {student.level}
              </p>
            </div>

            <span className="shrink-0 text-sm font-bold text-brand">
              {student.xp} XP
            </span>
          </div>
        ))
      ) : (
        <div className="py-2 text-center text-sm text-muted-foreground">
          No class data yet. Be the first!
        </div>
      )}
    </div>
  </div>
</div>
      </div>
      
      {/* ✅ FLOATING FEEDBACK BUTTON & MODAL */}
      <button 
        onClick={() => setIsFeedbackOpen(true)}
        className="fixed bottom-6 right-6 p-4 rounded-full bg-brand text-white shadow-lg hover:bg-brand/90 transition-all z-50 flex items-center justify-center group"
        aria-label="Give Feedback"
      >
        <MessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
      </button>
      
      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
    </section>
  );
}
