import { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Coffee,
  Brain,
  Moon,
  Music,
  CheckCircle2,
  Award,
  X,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useUserContext } from "../../context/userContext";
import api from "../../utils/api";
import { useMusic } from "../../context/MusicContext";

const BEATS = [
  {
    id: "beat_1",
    name: "Upbeat Hip-Hop",
    url: "https://cdn.pixabay.com/download/audio/2022/11/22/audio_febc508520.mp3",
  },
  {
    id: "beat_2",
    name: "Chill Lo-Fi",
    url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3",
  },
  {
    id: "beat_3",
    name: "Afrobeat Groove",
    url: "https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3",
  },
];

const DEFAULT_DURATIONS = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

const DURATION_STORAGE_KEYS = {
  focus: "focusTime",
  shortBreak: "shortBreak",
  longBreak: "longBreak",
};

const readDuration = (key, fallback) => {
  try {
    const value = Number(localStorage.getItem(key));

    if (!Number.isFinite(value) || value < 1) {
      return fallback;
    }

    return Math.min(180, Math.round(value));
  } catch {
    return fallback;
  }
};

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
};

export default function FocusTime() {
  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const [isRunning, setIsRunning] = useState(false);
  const [activeMode, setActiveMode] = useState("focus");

  const [showSuccess, setShowSuccess] = useState(false);
  const [isStartingSession, setIsStartingSession] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const { user } = useUserContext();

  const [hasActiveSession, setHasActiveSession] = useState(false);

  const [durations, setDurations] = useState(() => ({
    focus: readDuration("focusTime", DEFAULT_DURATIONS.focus),
    shortBreak: readDuration(
      "shortBreak",
      DEFAULT_DURATIONS.shortBreak
    ),
    longBreak: readDuration(
      "longBreak",
      DEFAULT_DURATIONS.longBreak
    ),
  }));

  const [timeLeft, setTimeLeft] = useState(
    () => readDuration("focusTime", DEFAULT_DURATIONS.focus) * 60
  );

  // --------------------------------------------------
  // REFS
  // --------------------------------------------------

  const sessionIdRef = useRef(null);
  const completionInProgressRef = useRef(false);
  const successTimeoutRef = useRef(null);
  const messageTimeoutRef = useRef(null);

  // --------------------------------------------------
  // USER TASK
  // --------------------------------------------------

  const taskStorageKey = user?._id
    ? `noted-focus-task:${user._id}`
    : null;

  const [focusTask, setFocusTask] = useState("");
  const [loadedTaskKey, setLoadedTaskKey] = useState(null);

  // --------------------------------------------------
  // MUSIC
  // --------------------------------------------------

  const {
    isPlaying: isBeatPlaying,
    currentBeat,
    playBeat,
    pauseBeat,
  } = useMusic();

  // --------------------------------------------------
  // TIMER HELPERS
  // --------------------------------------------------

  const getTimeForMode = (mode) => {
    const duration = Number(durations[mode]);

    const safeDuration =
      Number.isFinite(duration) && duration >= 1
        ? Math.min(180, duration)
        : DEFAULT_DURATIONS[mode];

    return safeDuration * 60;
  };

  const getModeLabel = (mode) => {
    if (mode === "focus") return "Focus Session";
    if (mode === "shortBreak") return "Short Break";
    return "Long Break";
  };

  const notify = (message) => {
    setStatusMessage(message);

    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }

    messageTimeoutRef.current = setTimeout(() => {
      setStatusMessage("");
    }, 5000);
  };

  // --------------------------------------------------
  // LOAD AND SAVE FOCUS TASK
  // --------------------------------------------------

  useEffect(() => {
    if (!taskStorageKey) {
      setFocusTask("");
      setLoadedTaskKey(null);
      return;
    }

    try {
      const savedTask = localStorage.getItem(taskStorageKey) || "";

      setFocusTask(savedTask);
      setLoadedTaskKey(taskStorageKey);
    } catch (error) {
      console.error("Could not load focus task:", error);
      setLoadedTaskKey(taskStorageKey);
    }
  }, [taskStorageKey]);

  useEffect(() => {
    if (!taskStorageKey || loadedTaskKey !== taskStorageKey) {
      return;
    }

    try {
      localStorage.setItem(taskStorageKey, focusTask);
    } catch (error) {
      console.error("Could not save focus task:", error);
    }
  }, [taskStorageKey, loadedTaskKey, focusTask]);

  // --------------------------------------------------
  // SAVE TIMER SETTINGS
  // --------------------------------------------------

  useEffect(() => {
    try {
      Object.entries(DURATION_STORAGE_KEYS).forEach(
        ([mode, storageKey]) => {
          localStorage.setItem(
            storageKey,
            String(durations[mode])
          );
        }
      );
    } catch (error) {
      console.error("Could not save timer settings:", error);
    }
  }, [durations]);

  // --------------------------------------------------
  // CANCEL BACKEND SESSION
  // --------------------------------------------------

  const cancelActiveFocusSession = async () => {
    const sessionId = sessionIdRef.current;

    // Clear the reference immediately to prevent duplicate requests.
    sessionIdRef.current = null;
    setHasActiveSession(false);

    if (!sessionId) return;

    try {
      await api.post("/ai/focus-session/cancel", {
        sessionId,
      });
    } catch (error) {
      console.error("Failed to cancel focus session:", error);
    }
  };

  // --------------------------------------------------
  // COMPLETE FOCUS SESSION
  // --------------------------------------------------

  const handleFocusComplete = async () => {
    const sessionId = sessionIdRef.current;

    if (!sessionId) {
      notify("This session could not be verified. Please start again.");
      setTimeLeft(getTimeForMode("focus"));
      return;
    }

    try {
      const response = await api.post("/ai/focus-complete", {
        sessionId,
      });

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Focus session could not be completed."
        );
      }

      const result = response.data.data || {};

      // Update the locally cached user information safely.
      try {
        let userInfo = {};

        const savedUserInfo = localStorage.getItem("userInfo");

        if (savedUserInfo) {
          const parsed = JSON.parse(savedUserInfo);

          if (parsed && typeof parsed === "object") {
            userInfo = parsed;
          }
        }

        if (result.xp !== undefined) {
          userInfo.xp = result.xp;
        }

        if (result.level !== undefined) {
          userInfo.level = result.level;
        }

        localStorage.setItem(
          "userInfo",
          JSON.stringify(userInfo)
        );
      } catch (storageError) {
        console.error("Could not update local user information:", storageError);
      }

      setShowSuccess(true);

      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
      }

      successTimeoutRef.current = setTimeout(() => {
        setShowSuccess(false);
      }, 5000);
    } catch (error) {
      console.error("Failed to complete focus session:", error);

      notify(
        error.response?.data?.message ||
          error.message ||
          "Focus session validation failed."
      );
    } finally {
      sessionIdRef.current = null;
      setHasActiveSession(false);

      // Reset the timer so another session can start.
      setTimeLeft(getTimeForMode("focus"));
    }
  };

  // --------------------------------------------------
  // TIMER
  // --------------------------------------------------

  useEffect(() => {
    if (!isRunning) return undefined;

    const interval = setInterval(() => {
      setTimeLeft((previousTime) =>
        Math.max(previousTime - 1, 0)
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  // --------------------------------------------------
  // TIMER COMPLETION
  // --------------------------------------------------

  useEffect(() => {
    if (!isRunning || timeLeft !== 0) return;

    setIsRunning(false);

    if (activeMode === "focus") {
      if (completionInProgressRef.current) return;

      completionInProgressRef.current = true;

      handleFocusComplete().finally(() => {
        completionInProgressRef.current = false;
      });
    } else {
      const completedMode = getModeLabel(activeMode);

      setActiveMode("focus");
      setTimeLeft(getTimeForMode("focus"));

      notify(`${completedMode} completed. Ready to focus again?`);
    }
  }, [timeLeft, isRunning, activeMode]);

  // --------------------------------------------------
  // CLEANUP
  // --------------------------------------------------

  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
      }

      if (messageTimeoutRef.current) {
        clearTimeout(messageTimeoutRef.current);
      }

      // Cancel an unfinished server session when leaving this page.
      const activeSessionId = sessionIdRef.current;

      if (activeSessionId) {
        sessionIdRef.current = null;

        api
          .post("/ai/focus-session/cancel", {
            sessionId: activeSessionId,
          })
          .catch((error) => {
            console.error(
              "Could not cancel session during cleanup:",
              error
            );
          });
      }
    };
  }, []);

  // --------------------------------------------------
  // START / PAUSE TIMER
  // --------------------------------------------------

  const handleRunToggle = async () => {
    if (isStartingSession) return;

    // PAUSE
    if (isRunning) {
      setIsRunning(false);

      if (activeMode === "focus" && sessionIdRef.current) {
        setIsStartingSession(true);

        try {
          // Cancel the server session as well as pausing the frontend.
          await cancelActiveFocusSession();

          // The backend accepts whole minutes.
          // Round remaining time up before the next start.
          setTimeLeft((currentTime) => {
            return Math.max(
              60,
              Math.ceil(Math.max(currentTime, 1) / 60) * 60
            );
          });

          notify("Focus timer paused.");
        } finally {
          setIsStartingSession(false);
        }
      } else {
        notify("Timer paused.");
      }

      return;
    }

    // START OR RESUME
    const secondsToStart =
      timeLeft > 0 ? timeLeft : getTimeForMode(activeMode);

    // Focus sessions must be registered with the backend.
    if (activeMode === "focus") {
      const durationMinutes = Math.max(
        1,
        Math.ceil(secondsToStart / 60)
      );

      setIsStartingSession(true);

      try {
        const response = await api.post(
          "/ai/focus-session/start",
          {
            durationMinutes,
          }
        );

        const newSessionId = response.data?.data?.sessionId;

        if (!newSessionId) {
          throw new Error(
            "The server did not return a focus session ID."
          );
        }

        sessionIdRef.current = newSessionId;
        setHasActiveSession(true);

        // Keep the displayed timer aligned with the server duration.
        setTimeLeft(durationMinutes * 60);
      } catch (error) {
        console.error("Could not start focus session:", error);

        notify(
          error.response?.data?.message ||
            error.message ||
            "Could not start the focus session."
        );

        return;
      } finally {
        setIsStartingSession(false);
      }
    } else if (secondsToStart !== timeLeft) {
      setTimeLeft(secondsToStart);
    }

    setIsRunning(true);
    setStatusMessage("");
  };

  // --------------------------------------------------
  // CHANGE MODE
  // --------------------------------------------------

  const handleModeChange = async (mode) => {
    if (isStartingSession || mode === activeMode) return;

    setIsRunning(false);

    await cancelActiveFocusSession();

    setActiveMode(mode);
    setTimeLeft(getTimeForMode(mode));
    setStatusMessage("");
  };

  // --------------------------------------------------
  // RESET TIMER
  // --------------------------------------------------

  const handleReset = async () => {
    if (isStartingSession) return;

    setIsRunning(false);

    await cancelActiveFocusSession();

    setTimeLeft(getTimeForMode(activeMode));
    notify("Timer reset.");
  };

  // --------------------------------------------------
  // SKIP SESSION
  // --------------------------------------------------

  const handleSkip = async () => {
    if (isStartingSession) return;

    setIsRunning(false);

    await cancelActiveFocusSession();

    setTimeLeft(getTimeForMode(activeMode));

    notify(
      activeMode === "focus"
        ? "Focus session skipped. No XP was awarded."
        : "Break skipped."
    );
  };

  // --------------------------------------------------
  // TIMER MODES
  // --------------------------------------------------

  const modes = [
    {
      id: "focus",
      label: "Focus",
      icon: Brain,
    },
    {
      id: "shortBreak",
      label: "Short Break",
      icon: Coffee,
    },
    {
      id: "longBreak",
      label: "Long Break",
      icon: Moon,
    },
  ];

  const settingsLocked =
    isRunning || hasActiveSession || isStartingSession;

  const currentModeColor =
    activeMode === "focus"
      ? "bg-brand"
      : activeMode === "shortBreak"
      ? "bg-electric"
      : "bg-flame";

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="relative min-h-screen w-full bg-[#F4F5F7] dark:bg-background transition-colors duration-300">

      {/* SUCCESS NOTIFICATION */}
      {showSuccess && (
        <div
          role="status"
          className="fixed right-4 top-6 z-50 flex items-center gap-3 rounded-xl bg-green-500 px-6 py-4 text-white shadow-2xl md:right-6"
        >
          <Award className="h-6 w-6 shrink-0" />

          <div>
            <p className="font-bold">
              Focus Session Complete!
            </p>

            <p className="text-sm">
              +15 XP Awarded
            </p>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl space-y-8 p-4 md:p-8">

        {/* PAGE HEADER */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="mb-2 inline-block rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
              PRODUCTIVITY STUDIO
            </span>

            <h1 className="text-3xl font-display font-bold tracking-tight text-foreground md:text-4xl">
              Focus Time
            </h1>

            <p className="mt-2 text-sm text-muted-foreground md:text-base">
              Protect your attention. Make progress one session at a time.
            </p>
          </div>
        </div>

        {/* STATUS MESSAGE */}
        {statusMessage && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground"
          >
            <span>{statusMessage}</span>

            <button
              type="button"
              onClick={() => setStatusMessage("")}
              aria-label="Dismiss message"
              className="rounded-lg p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* MAIN TIMER AREA */}
          <div className="space-y-6 lg:col-span-2">

            {/* MODE SELECTOR */}
            <div className="flex w-full gap-2 overflow-x-auto rounded-xl border border-border bg-card p-1.5 shadow-sm sm:w-fit">
              {modes.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => handleModeChange(mode.id)}
                  disabled={isStartingSession}
                  aria-pressed={activeMode === mode.id}
                  className={`flex min-w-fit items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 md:px-4 ${
                    activeMode === mode.id
                      ? "bg-brand text-brand-foreground shadow-md"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  }`}
                >
                  <mode.icon className="h-4 w-4" />

                  <span>{mode.label}</span>

                  <span className="text-xs opacity-70">
                    {durations[mode.id]}m
                  </span>
                </button>
              ))}
            </div>

            {/* TIMER CARD */}
            <div className="relative flex min-h-[390px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-border bg-card p-8 shadow-soft md:p-14">

              {/* BACKGROUND EFFECT */}
              <div
                className={`absolute inset-0 opacity-10 blur-3xl transition-colors ${currentModeColor}`}
              />

              <div className="relative z-10 w-full max-w-xl space-y-8 text-center">

                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    {getModeLabel(activeMode)}
                  </p>

                  <p className="mt-2 text-xs text-muted-foreground">
                    {isRunning
                      ? "Stay focused. Keep going."
                      : "Ready when you are."}
                  </p>
                </div>

                {/* TIME DISPLAY */}
                <h2
                  className={`font-display text-7xl font-bold tracking-tighter tabular-nums transition-colors sm:text-8xl md:text-9xl ${
                    activeMode === "focus"
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
                  aria-live="off"
                  aria-label={`${Math.floor(timeLeft / 60)} minutes and ${
                    timeLeft % 60
                  } seconds remaining`}
                >
                  {formatTime(timeLeft)}
                </h2>

                {/* TIMER CONTROLS */}
                <div className="flex items-center justify-center gap-5">

                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={isStartingSession}
                    title="Reset timer"
                    aria-label="Reset timer"
                    className="rounded-full p-3 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
                  >
                    <RotateCcw className="h-6 w-6" />
                  </button>

                  <button
                    type="button"
                    onClick={handleRunToggle}
                    disabled={isStartingSession}
                    aria-label={
                      isRunning ? "Pause timer" : "Start timer"
                    }
                    className={`rounded-full p-6 shadow-lg transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 ${
                      activeMode === "focus"
                        ? "bg-brand text-brand-foreground shadow-brand/30 hover:bg-brand/90"
                        : "bg-electric text-electric-foreground shadow-electric/30 hover:bg-electric/90"
                    }`}
                  >
                    {isStartingSession ? (
                      <span className="block h-8 w-8 animate-spin rounded-full border-4 border-current border-t-transparent" />
                    ) : isRunning ? (
                      <Pause
                        className="h-8 w-8"
                        fill="currentColor"
                      />
                    ) : (
                      <Play
                        className="ml-1 h-8 w-8"
                        fill="currentColor"
                      />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleSkip}
                    disabled={isStartingSession}
                    title="Skip session"
                    aria-label="Skip session"
                    className="rounded-full p-3 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
                  >
                    <SkipForward className="h-6 w-6" />
                  </button>

                </div>

                {/* CURRENT TASK */}
                <div className="pt-3 text-left">

                  <label
                    htmlFor="focus-task"
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    CURRENT FOCUS TASK
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 transition-colors focus-within:border-brand">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-muted-foreground" />

                    <input
                      id="focus-task"
                      type="text"
                      value={focusTask}
                      onChange={(event) =>
                        setFocusTask(event.target.value)
                      }
                      maxLength={120}
                      placeholder="What are you focusing on right now?"
                      className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                    />

                    {focusTask && (
                      <button
                        type="button"
                        onClick={() => setFocusTask("")}
                        aria-label="Clear focus task"
                        className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>
                      Your task is saved for your account.
                    </span>

                    <span>{focusTask.length}/120</span>
                  </div>

                </div>
              </div>
            </div>

            {/* XP INFORMATION */}
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="rounded-xl bg-brand/10 p-3">
                <Award className="h-6 w-6 text-brand" />
              </div>

              <div>
                <h3 className="font-semibold text-foreground">
                  Earn XP by completing focus sessions
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  Complete a verified focus session to receive 15 XP.
                  Skipped sessions do not earn XP.
                </p>
              </div>
            </div>

          </div>

          {/* RIGHT SIDEBAR */}
          <div className="space-y-6">

            {/* BACKGROUND MUSIC */}
            <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm">

              <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
                <Music className="h-5 w-5 text-purple-500" />
                Background Music
              </h3>

              <p className="text-xs text-muted-foreground">
                Play music while you work. Your music can continue across pages.
              </p>

              <div className="flex items-center gap-3">

                <select
                  value={currentBeat?.id || ""}
                  onChange={(event) => {
                    const selectedBeat = BEATS.find(
                      (beat) => beat.id === event.target.value
                    );

                    if (selectedBeat) {
                      playBeat(selectedBeat);
                    }
                  }}
                  aria-label="Choose background music"
                  className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Select a beat...</option>

                  {BEATS.map((beat) => (
                    <option key={beat.id} value={beat.id}>
                      {beat.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => {
                    if (isBeatPlaying) {
                      pauseBeat();
                    } else if (currentBeat) {
                      playBeat(currentBeat);
                    }
                  }}
                  disabled={!currentBeat}
                  aria-label={
                    isBeatPlaying ? "Pause music" : "Play music"
                  }
                  className={`rounded-full p-3 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                    isBeatPlaying
                      ? "bg-purple-500 text-white"
                      : "bg-muted text-muted-foreground hover:bg-purple-500/10 hover:text-purple-500"
                  }`}
                >
                  {isBeatPlaying ? (
                    <Pause className="h-5 w-5" fill="currentColor" />
                  ) : (
                    <Play className="h-5 w-5" fill="currentColor" />
                  )}
                </button>

              </div>

              {currentBeat && (
                <p className="text-xs text-muted-foreground">
                  Selected: {currentBeat.name}
                </p>
              )}

            </div>

            {/* SESSION SETTINGS */}
            <div className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">

              <div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Session Settings
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  Manage your timer preferences.
                </p>
              </div>

              <div className="space-y-4">

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    Focus Duration
                  </span>

                  <span className="rounded bg-brand/10 px-2 py-1 text-sm font-bold text-brand">
                    {durations.focus}m
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    Short Break
                  </span>

                  <span className="rounded bg-electric/10 px-2 py-1 text-sm font-bold text-electric">
                    {durations.shortBreak}m
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    Long Break
                  </span>

                  <span className="rounded bg-flame/10 px-2 py-1 text-sm font-bold text-flame">
                    {durations.longBreak}m
                  </span>
                </div>

              </div>

              <div className="border-t border-border pt-4">

                {settingsLocked ? (
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">
                      Settings temporarily locked
                    </span>

                    <p className="mt-1 text-xs">
                      Finish, pause, or reset your current session before changing timer settings.
                    </p>
                  </div>
                ) : (
                  <Link
                    to="/studentSetting"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:opacity-80"
                  >
                    Manage timer settings
                    <span aria-hidden="true">→</span>
                  </Link>
                )}

              </div>
            </div>

            {/* QUICK TIP */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <Brain className="h-5 w-5 text-brand" />

                <h3 className="font-semibold text-foreground">
                  Focus Tip
                </h3>
              </div>

              <p className="text-sm leading-relaxed text-muted-foreground">
                Choose one clear task before starting. Avoid switching
                between unrelated activities during your focus session.
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}