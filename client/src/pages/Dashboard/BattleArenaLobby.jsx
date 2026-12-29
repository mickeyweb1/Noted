import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUserContext } from "../../context/userContext";
import {
  Swords,
  Users,
  Link2,
  Copy,
  Check,
  Trophy,
  ArrowRight,
  Loader2,
  RefreshCw,
  UserRound,
  BookOpen,
  Sparkles,
} from "lucide-react";
import api from "../../utils/api";

export default function BattleArenaLobby() {
  const navigate = useNavigate();
  const { user } = useUserContext();

  const storedUser = (() => {
    try {
      const value = localStorage.getItem("userInfo");
      return value && value !== "undefined" ? JSON.parse(value) : {};
    } catch {
      return {};
    }
  })();

  const currentUser = user?._id ? user : storedUser;
  const currentUserId = String(currentUser?._id || "");
  const isPersonalUser = currentUser?.role === "personal_user";

  const [classmates, setClassmates] = useState([]);
  const [libraryData, setLibraryData] = useState([]);
  const [pendingBattles, setPendingBattles] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [selectedOpponent, setSelectedOpponent] = useState("");
  const [battleTopic, setBattleTopic] = useState("");
  const [isCustomTopic, setIsCustomTopic] = useState(false);
  const [numQuestions, setNumQuestions] = useState(3);

  const [isSendingChallenge, setIsSendingChallenge] = useState(false);
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);

  const [generatedLink, setGeneratedLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");

  const inviteCode = useMemo(() => {
    if (!generatedLink) return "";

    try {
      return new URL(generatedLink).searchParams.get("invite") || "";
    } catch {
      return generatedLink.match(/[?&]invite=([^&]+)/)?.[1] || "";
    }
  }, [generatedLink]);

  const fetchLobbyData = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");

    const [classmatesResult, libraryResult, battlesResult] =
      await Promise.allSettled([
        api.get("/ai/battle/classmates"),
        api.get("/ai/library"),
        api.get("/ai/battle/pending"),
      ]);

    let hasError = false;

    if (classmatesResult.status === "fulfilled") {
      const response = classmatesResult.value.data;

      setClassmates(
        response?.success && Array.isArray(response.data)
          ? response.data
          : []
      );
    } else {
      hasError = true;
      setClassmates([]);
      console.error("Could not load classmates:", classmatesResult.reason);
    }

    if (libraryResult.status === "fulfilled") {
      const response = libraryResult.value.data;

      setLibraryData(
        response?.success && Array.isArray(response.data)
          ? response.data
          : []
      );
    } else {
      hasError = true;
      setLibraryData([]);
      console.error("Could not load library:", libraryResult.reason);
    }

    if (battlesResult.status === "fulfilled") {
      const response = battlesResult.value.data;
      const battles = Array.isArray(response?.data) ? response.data : [];

      // Only display challenges sent TO this user.
      const incoming = battles.filter(
        (battle) =>
          battle.status === "pending" &&
          String(battle.challengerId) !== currentUserId
      );

      setPendingBattles(incoming);
    } else {
      hasError = true;
      setPendingBattles([]);
      console.error("Could not load pending battles:", battlesResult.reason);
    }

    if (hasError) {
      setLoadError(
        "Some Arena information could not be loaded. You can still try refreshing."
      );
    }

    setIsLoading(false);
  }, [currentUserId]);

  useEffect(() => {
    fetchLobbyData();
  }, [fetchLobbyData]);

  const handleSendChallenge = async (event) => {
    event.preventDefault();

    if (!selectedOpponent) {
      setMessage("Please select a classmate first.");
      return;
    }

    setIsSendingChallenge(true);
    setMessage("");

    try {
      const response = await api.post("/ai/battle/challenge", {
        opponentId: selectedOpponent,
        topic: battleTopic.trim() || "General Knowledge",
        numQuestions,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Could not send challenge.");
      }

      setMessage(
        response.data.message ||
          "Challenge sent successfully. Your classmate can find it in their Arena."
      );

      setSelectedOpponent("");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          error.message ||
          "Failed to send challenge. Please try again."
      );
    } finally {
      setIsSendingChallenge(false);
    }
  };

  const handleGenerateLink = async () => {
    setIsGeneratingLink(true);
    setMessage("");
    setGeneratedLink("");

    try {
      const response = await api.post("/ai/battle/generate-link", {
        topic: battleTopic.trim() || "General Knowledge",
        numQuestions,
      });

      const link = response.data?.data?.battleLink;

      if (!response.data?.success || !link) {
        throw new Error(
          response.data?.message || "Could not generate invitation."
        );
      }

      setGeneratedLink(link);
      setCopied(false);
      setMessage("Your battle invitation is ready.");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          error.message ||
          "Failed to generate invitation. Please try again."
      );
    } finally {
      setIsGeneratingLink(false);
    }
  };

  const handleCopyLink = async () => {
    if (!generatedLink) return;

    try {
      await navigator.clipboard.writeText(generatedLink);
      setCopied(true);
      setMessage("Invitation link copied.");

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMessage("Could not copy automatically. Please copy the link manually.");
    }
  };

  const handleShareWhatsApp = () => {
    if (!generatedLink) return;

    const topic = battleTopic.trim() || "General Knowledge";

    const text = `I challenge you to a ${numQuestions}-question Noted Battle about ${topic}. Join here: ${generatedLink}`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleAcceptBattle = (battle) => {
    navigate(`/battle-arena?battleId=${encodeURIComponent(battle._id)}`);
  };

  const handleEnterAsHost = () => {
    if (!inviteCode) return;

    navigate(
      `/battle-arena?host=true&invite=${encodeURIComponent(inviteCode)}`
    );
  };

  const renderTopicSelector = () => (
    <div className="space-y-2">
      <label
        htmlFor="battle-topic"
        className="text-sm font-medium text-foreground"
      >
        Battle topic
      </label>

      <select
        id="battle-topic"
        value={isCustomTopic ? "__custom__" : battleTopic}
        onChange={(event) => {
          if (event.target.value === "__custom__") {
            setIsCustomTopic(true);
            setBattleTopic("");
          } else {
            setIsCustomTopic(false);
            setBattleTopic(event.target.value);
          }
        }}
        className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand"
      >
        <option value="">General Knowledge</option>

        {libraryData
          .filter((item) => item.type !== "quiz")
          .map((item) => (
            <option key={item._id} value={item.title}>
              {item.title}
            </option>
          ))}

        <option value="__custom__">Enter a custom topic</option>
      </select>

      {isCustomTopic && (
        <input
          type="text"
          value={battleTopic}
          onChange={(event) => setBattleTopic(event.target.value)}
          placeholder="e.g. Biology, Python, Mathematics"
          className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand"
        />
      )}
    </div>
  );

  const renderQuestionCount = () => (
    <div className="space-y-2">
      <label
        htmlFor="battle-question-count"
        className="text-sm font-medium text-foreground"
      >
        Number of questions
      </label>

      <select
        id="battle-question-count"
        value={numQuestions}
        onChange={(event) => setNumQuestions(Number(event.target.value))}
        className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand"
      >
        <option value={3}>3 Questions — Quick</option>
        <option value={5}>5 Questions — Standard</option>
        <option value={10}>10 Questions — Marathon</option>
      </select>
    </div>
  );

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-brand/10 via-card to-electric/10 p-6 sm:p-8">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
              <Swords className="h-4 w-4" />
              NOTED COMMUNITY
            </div>

            <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
              Battle Arena
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              Challenge classmates, invite friends, and test your knowledge
              through quick learning battles.
            </p>
          </div>

          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-brand/20 bg-background/70">
            <Swords className="h-10 w-10 text-brand" />
          </div>
        </div>
      </div>

      {/* Incoming challenges */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-foreground">
              Challenges waiting for you
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Accept a challenge sent by another student.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchLobbyData}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-accent disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {loadError && (
          <div
            role="alert"
            className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300"
          >
            {loadError}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center rounded-xl border border-border bg-card p-10">
            <Loader2 className="h-6 w-6 animate-spin text-brand" />
            <span className="ml-3 text-sm text-muted-foreground">
              Loading your Arena...
            </span>
          </div>
        ) : pendingBattles.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2">
            {pendingBattles.map((battle) => (
              <div
                key={battle._id}
                className="rounded-xl border border-brand/20 bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <UserRound className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">
                        {battle.challengerName || "A student"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Challenged you
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-amber-500/10 px-2 py-1 text-[10px] font-bold uppercase text-amber-600">
                    Pending
                  </span>
                </div>

                <div className="mt-4 rounded-lg bg-muted/40 p-3">
                  <p className="text-sm font-medium text-foreground">
                    {battle.topic || "General Knowledge"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {battle.questions?.length || 3} questions
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleAcceptBattle(battle)}
                  className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
                >
                  <Swords className="h-4 w-4" />
                  Accept Challenge
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <Trophy className="mx-auto h-8 w-8 text-muted-foreground" />
            <h3 className="mt-3 font-semibold text-foreground">
              No pending challenges
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              When someone challenges you, the invitation will appear here.
            </p>
          </div>
        )}
      </section>

      {/* Challenge creation */}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {!isPersonalUser && (
          <form
            onSubmit={handleSendChallenge}
            className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <Users className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  Challenge a Classmate
                </h2>
                <p className="text-xs text-muted-foreground">
                  Send a challenge directly to someone in your class.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="battle-opponent"
                className="text-sm font-medium text-foreground"
              >
                Select classmate
              </label>

              <select
                id="battle-opponent"
                value={selectedOpponent}
                onChange={(event) => setSelectedOpponent(event.target.value)}
                className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand"
                required
              >
                <option value="">Choose a classmate...</option>

                {classmates.map((classmate) => (
                  <option key={classmate._id} value={classmate._id}>
                    {classmate.fullName} · Level {classmate.level || 1}
                  </option>
                ))}
              </select>

              {classmates.length === 0 && !isLoading && (
                <p className="text-xs text-muted-foreground">
                  No classmates are available to challenge right now.
                </p>
              )}
            </div>

            {renderTopicSelector()}
            {renderQuestionCount()}

            <button
              type="submit"
              disabled={isSendingChallenge || !selectedOpponent}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSendingChallenge ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Swords className="h-4 w-4" />
              )}
              {isSendingChallenge ? "Sending challenge..." : "Send Challenge"}
            </button>
          </form>
        )}

        {/* Invitation link */}
        <div className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric/10 text-electric">
              <Link2 className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-foreground">
                Invite Someone
              </h2>
              <p className="text-xs text-muted-foreground">
                Create a battle link and share it with a friend.
              </p>
            </div>
          </div>

          {renderTopicSelector()}
          {renderQuestionCount()}

          {!generatedLink ? (
            <button
              type="button"
              onClick={handleGenerateLink}
              disabled={isGeneratingLink}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-electric px-4 text-sm font-semibold text-electric-foreground hover:bg-electric/90 disabled:opacity-50"
            >
              {isGeneratingLink ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {isGeneratingLink ? "Creating battle..." : "Generate Invitation"}
            </button>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <p className="mb-2 text-xs font-semibold text-foreground">
                  Your invitation link
                </p>

                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    value={generatedLink}
                    aria-label="Battle invitation link"
                    className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-background px-2 text-xs text-foreground"
                  />

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    aria-label="Copy invitation link"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-brand hover:bg-accent"
                  >
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="h-11 w-full rounded-lg bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700"
              >
                Share to WhatsApp
              </button>

              <button
                type="button"
                onClick={handleEnterAsHost}
                disabled={!inviteCode}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90 disabled:opacity-50"
              >
                Enter Arena and Wait
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setGeneratedLink("");
                  setCopied(false);
                }}
                className="w-full text-xs font-medium text-muted-foreground underline hover:text-foreground"
              >
                Create another invitation
              </button>
            </div>
          )}
        </div>
      </div>

      {message && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-brand/20 bg-brand/5 p-3 text-sm text-foreground"
        >
          {message}
        </div>
      )}

      {/* Footer */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <BookOpen className="h-5 w-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Your battles are designed to make learning more interactive.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/leaderboard")}
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
        >
          View Leaderboard
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}