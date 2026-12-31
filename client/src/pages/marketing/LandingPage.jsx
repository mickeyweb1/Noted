
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Globe2,
  Headphones,
  KeyRound,
  Library,
  Lightbulb,
  Presentation,
  School,
  Target,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import MarketingLayout from "./MarketingLayout";

// ======================================================
// HELPERS
// ======================================================

const photo = (id, width = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=85`;

const wrap = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

const heading =
  "text-3xl font-bold tracking-tight text-foreground sm:text-4xl";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2";

const pill = `inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold transition duration-300 ${focusRing}`;

// ======================================================
// FEATURES
// ======================================================

const features = [
  {
    icon: BrainCircuit,
    title: "AI Study Companion",
    description:
      "Turn notes and learning materials into summaries, explanations, quizzes, and revision resources.",
    image: "photo-1434030216411-0b793f4b4173",
    imageAlt: "Study notes and books arranged on a desk",
  },
  {
    icon: Library,
    title: "Smart Study Materials",
    description:
      "Organise your learning resources and create materials that make difficult topics easier to understand.",
    image: "photo-1521587760476-6c12a4b040da",
    imageAlt: "Bookshelves in a library",
  },
  {
    icon: Headphones,
    title: "Audio and Visual Learning",
    description:
      "Explore different ways to learn through audio lessons, podcasts, and visual learning experiences.",
    image: "photo-1516321318423-f06f85e504b3",
    imageAlt: "Student using digital learning technology",
  },
  {
    icon: ClipboardCheck,
    title: "Online and Offline CBT",
    description:
      "Prepare and conduct computer-based tests with access codes, time limits, and assessment controls.",
    image: "photo-1516321318423-f06f85e504b3",
    imageAlt: "Student taking an online assessment",
  },
  {
    icon: Trophy,
    title: "Interactive Classroom Games",
    description:
      "Make revision engaging with Kahoot and team-based Game Show activities.",
    image: "photo-1517486808906-6ca8b3f04846",
    imageAlt: "Students participating in a classroom activity",
  },
  {
    icon: Users,
    title: "School and Teacher Tools",
    description:
      "Support school administration, teacher access, digital assessments, and student performance.",
    image: "photo-1509062522246-3755977927d7",
    imageAlt: "Teacher supporting students in a classroom",
  },
];

// ======================================================
// HOW IT WORKS
// ======================================================

const howItWorks = [
  {
    step: "01",
    icon: BookOpen,
    title: "Add your learning materials",
    description:
      "Upload or paste your class notes, textbook content, or lecture transcripts.",
    image: "photo-1434030216411-0b793f4b4173",
    imageAlt: "Handwritten study notes on a desk",
  },
  {
    step: "02",
    icon: Zap,
    title: "Let AI transform them",
    description:
      "Turn your materials into organised summaries, quizzes, audio, and visual learning resources.",
    image: "photo-1517486808906-6ca8b3f04846",
    imageAlt: "Students sharing ideas while studying",
  },
  {
    step: "03",
    icon: Headphones,
    title: "Learn your way",
    description:
      "Read, listen like a podcast, explore visual explanations, or test yourself with quizzes.",
    image: "photo-1427504494785-3a9ca7044f45",
    imageAlt: "Students learning together in a classroom",
  },
];

// ======================================================
// AUDIENCES
// ======================================================

const audiences = [
  {
    icon: School,
    title: "For Schools",
    link: "/school",
    cta: "Explore school tools",
    image: "photo-1509062522246-3755977927d7",
    alt: "Teacher supporting students in a classroom",
    text:
      "Manage teacher access, conduct online and offline CBT, and support digital assessments across your institution.",
  },
  {
    icon: Presentation,
    title: "For Teachers",
    link: "/teacher",
    cta: "Explore teacher tools",
    image: "photo-1434030216411-0b793f4b4173",
    alt: "Teacher preparing lesson materials",
    text:
      "Generate tests with AI, create assessments, host Kahoot and Game Show sessions, and review student results.",
  },
  {
    icon: GraduationCap,
    title: "For Students",
    link: "/student",
    cta: "Start studying",
    image: "photo-1523240795612-9a054b0db644",
    alt: "Students studying together",
    text:
      "Turn notes into summaries, audio lessons, quizzes, and other learning resources. Study through your school or independently.",
  },
];

// ======================================================
// NATIONAL IMPACT
// ======================================================

const impact = [
  {
    title: "Inclusive Access",
    text:
      "Accessible study options can help more students benefit from digital learning.",
  },
  {
    title: "Teacher Empowerment",
    text:
      "AI-assisted assessments and digital tools help teachers spend more time supporting students.",
  },
  {
    title: "Future Ready",
    text:
      "Students develop digital learning skills and become more confident using modern technology.",
  },
];

// ======================================================
// LEARNING BENEFITS
// ======================================================

const stats = [
  {
    value: "Summaries",
    label: "Make lengthy class notes easier to understand and review.",
  },
  {
    value: "Audio",
    label: "Listen to lessons and learning materials wherever you go.",
  },
  {
    value: "Quizzes",
    label: "Test your understanding and practise what you have learned.",
  },
];

// ======================================================
// MAIN LANDING PAGE
// ======================================================

export default function LandingPage() {
  const navigate = useNavigate();

  const [quizCode, setQuizCode] = useState("");

  const ready = quizCode.length === 10;

  // ====================================================
  // JOIN QUIZ
  // ====================================================

  const handleJoinQuiz = (e) => {
    e.preventDefault();

    const code = quizCode.trim().toUpperCase();

    if (code.length !== 10) return;

    const path = code.startsWith("K-")
      ? "/game-join"
      : "/take-quiz";

    navigate(path, {
      state: { code },
    });
  };

  return (
    <MarketingLayout>

      {/* =================================================
          HERO SECTION
      ================================================= */}

      <section className="relative isolate flex min-h-[min(760px,calc(100svh-4rem))] overflow-hidden bg-slate-950">

        <img
          src={photo("1522202176988-66273c2fd55f", 2000)}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 z-0 h-full w-full object-cover object-center motion-safe:animate-ken-burns"
        />

        <div className="absolute inset-0 z-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/20" />

        <div className="absolute inset-0 z-0 bg-gradient-to-t from-slate-950/35 via-transparent to-slate-950/10" />

        <div className={`${wrap} relative z-10 flex w-full items-center py-20 lg:py-28`}>

          <div className="max-w-3xl landing-enter">

            {/* Hero Badge */}

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-300/30 bg-violet-400/15 px-4 py-2 text-sm font-semibold text-violet-100 shadow-lg shadow-violet-950/20 backdrop-blur-md">

              <Globe2 className="h-4 w-4 text-violet-300" />

              AI Learning · Teaching · Assessment

            </div>

            {/* Main Heading */}

            <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-7xl">

              Learn smarter.

              <span className="block bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-200 bg-clip-text text-transparent">
                Teach better.
              </span>

              Assess with confidence.

            </h1>

            {/* Description */}

            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/90 sm:text-xl">

              Students turn their class notes into summaries, quizzes,
              audio lessons, and revision resources. Teachers create
              AI-powered assessments, while schools manage digital
              testing and student performance.

              Everything comes together in one connected platform.

            </p>

            <p className="mt-3 text-sm font-semibold text-violet-200">
              One Note. Many Ways to Learn.
            </p>

            {/* Hero Buttons */}

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">

              <Link
                to="/signup"
                className={`${pill} bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-950/40 hover:-translate-y-0.5 hover:brightness-110`}
              >
                Start for free
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="#join-quiz"
                className={`${pill} border border-white/30 bg-white/10 text-white backdrop-blur-md hover:bg-white/20`}
              >
                <KeyRound className="h-4 w-4" />
                I have a quiz code
              </a>

            </div>

            {/* Quick Benefits */}

            <div className="mt-8 flex flex-wrap gap-3 text-sm">

              {[
                "AI Study Tools",
                "AI Test Generation",
                "No Student Login",
                "Online & Offline CBT",
              ].map((item) => (

                <span
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-white/95 backdrop-blur-md"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  {item}
                </span>

              ))}

            </div>

          </div>

        </div>

        <a
          href="https://unsplash.com/license"
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-4 right-5 z-10 text-xs text-white/75 underline underline-offset-2"
        >
          Photo via Unsplash
        </a>

      </section>


      {/* =================================================
          QUICK QUIZ ACCESS
      ================================================= */}

      <section
        id="join-quiz"
        className="scroll-mt-20 border-y border-border bg-muted/30 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >

        <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[30px] border border-border bg-card shadow-soft lg:grid-cols-[0.9fr_1.1fr]">

          {/* Left Panel */}

          <div className="relative flex flex-col justify-between overflow-hidden border-b border-border bg-[#211b32] p-7 text-white sm:p-9 lg:border-b-0 lg:border-r lg:border-white/10 lg:p-11">

            <div className="relative z-10">

              <div className="mb-8 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/5">
                <KeyRound className="h-5 w-5" />
              </div>

              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/65">
                Quick quiz access
              </p>

              <h2 className="mt-3 max-w-sm text-3xl font-bold tracking-tight sm:text-4xl">
                Your next quiz is one code away.
              </h2>

              <p className="mt-4 max-w-sm leading-7 text-white/75">
                Enter the code shared by your teacher and go straight
                to your assessment.
              </p>

            </div>

            <div className="relative z-10 mt-8 flex flex-wrap gap-2 text-sm">

              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-white/85">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                No login needed
              </span>

            </div>

          </div>

          {/* Right Panel */}

          <div className="flex items-center p-6 sm:p-9 lg:p-11">

            <form
              onSubmit={handleJoinQuiz}
              className="w-full"
            >

              <p className="text-sm font-medium text-muted-foreground">
                Join an assessment
              </p>

              <label
                htmlFor="quiz-code"
                className="mt-1 block text-xl font-semibold text-foreground"
              >
                Enter your quiz code
              </label>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                You can find it in the instructions from your teacher.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">

                <div className="relative min-w-0 flex-1">

                  <KeyRound
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  />

                  <input
                    id="quiz-code"
                    type="text"
                    value={quizCode}
                    onChange={(e) =>
                      setQuizCode(
                        e.target.value
                          .replace(/[^a-zA-Z0-9-]/g, "")
                          .toUpperCase()
                          .slice(0, 10)
                      )
                    }
                    placeholder="e.g. T-8X92A1B3"
                    maxLength={10}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    aria-describedby="quiz-code-hint"
                    className={`h-14 w-full rounded-xl border border-border bg-background pl-11 pr-4 font-mono text-base tracking-wider text-foreground placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-muted-foreground ${focusRing}`}
                  />

                </div>

                <button
                  type="submit"
                  disabled={!ready}
                  className={`inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-soft transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-36 ${focusRing}`}
                >
                  Join quiz
                  <ArrowRight className="h-4 w-4" />
                </button>

              </div>

              <p
                id="quiz-code-hint"
                className="mt-3 min-h-5 text-sm text-muted-foreground"
                aria-live="polite"
              >
                {ready
                  ? "Code complete. Tap Join quiz."
                  : quizCode.length > 0
                    ? `${10 - quizCode.length} character${quizCode.length !== 9 ? "s" : ""} remaining`
                    : "Enter the 10-character code provided by your teacher."}
              </p>

            </form>

          </div>

        </div>

      </section>


      {/* =================================================
          FEATURES SECTION
      ================================================= */}

      <section className="border-b border-border bg-background">

        <div className={`${wrap} py-20`}>

          <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

            <div className="max-w-2xl">

              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">
                Everything in one place
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                A more useful way to study, teach, and assess.
              </h2>

            </div>

            <p className="max-w-md leading-7 text-muted-foreground sm:text-right">
              Bring learning materials, digital assessments, and classroom
              activities together with tools designed for modern education.
            </p>

          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {features.map(
              ({ icon: Icon, title, description, image, imageAlt }) => (

                <article
                  key={title}
                  className="landing-interactive group overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >

                  <div className="relative h-48 overflow-hidden bg-muted">

                    <img
                      src={photo(image, 900)}
                      alt={imageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 to-transparent" />

                    <div className="absolute bottom-4 left-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/90 text-brand shadow-soft">
                      <Icon className="h-5 w-5" />
                    </div>

                  </div>

                  <div className="p-6">

                    <h3 className="mb-2 text-lg font-semibold text-foreground">
                      {title}
                    </h3>

                    <p className="text-sm leading-6 text-muted-foreground">
                      {description}
                    </p>

                  </div>

                </article>

              )
            )}

          </div>

          <p className="mt-5 text-right text-xs text-muted-foreground">
            Photography via{" "}
            <a
              href="https://unsplash.com/license"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Unsplash
            </a>
          </p>

        </div>

      </section>


      {/* =================================================
          NATIONAL IMPACT / MISSION
      ================================================= */}

      <section className="border-y border-border bg-muted/30">

        <div className={`${wrap} py-20`}>

          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">

            {/* Mission Text */}

            <div>

              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-3 py-1.5 text-sm font-medium text-brand">
                <Target className="h-4 w-4" />
                Our Mission
              </div>

              <h2 className={heading}>
                More than an app. A tool for educational development.
              </h2>

              <p className="mt-4 text-lg leading-8 text-muted-foreground">

                We believe that a nation's greatest resource is the
                minds of its students.

                Noted AI is being built to help bridge the education
                gap, giving students, teachers, and schools access
                to modern AI-powered learning and assessment tools.

                Our vision is to make quality digital learning
                experiences more accessible, regardless of the
                type of school a student attends.

              </p>

              <ul className="mt-7 space-y-5">

                {impact.map(({ title, text }) => (

                  <li
                    key={title}
                    className="flex items-start gap-3"
                  >

                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-brand" />

                    <div>

                      <strong className="text-foreground">
                        {title}
                      </strong>

                      <p className="mt-1 leading-7 text-muted-foreground">
                        {text}
                      </p>

                    </div>

                  </li>

                ))}

              </ul>

            </div>

            {/* Mission Visual */}

            <div className="relative">

              <div className="absolute inset-0 rounded-[30px] bg-gradient-to-br from-brand/10 to-violet-400/10 blur-2xl" />

              <div className="landing-interactive group relative overflow-hidden rounded-[30px] border border-border bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-glow">

                <img
                  src={photo("1434030216411-0b793f4b4173", 1200)}
                  alt="A student writing notes beside an open textbook"
                  loading="lazy"
                  className="h-56 w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] sm:h-72"
                />

                <div className="flex items-start gap-4 p-6 sm:p-8">

                  <Lightbulb className="mt-1 h-10 w-10 shrink-0 text-brand" />

                  <div>

                    <h3 className="mb-2 text-2xl font-bold text-foreground">
                      The Future of Learning
                    </h3>

                    <p className="leading-relaxed text-muted-foreground">
                      Education should not be limited by how learning
                      materials are presented. By combining artificial
                      intelligence with different learning formats,
                      Noted AI helps make studying, teaching, and
                      assessment more flexible and engaging.
                    </p>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =================================================
          HOW IT WORKS
      ================================================= */}

      <section
        id="how-it-works"
        className={`${wrap} py-20`}
      >

        <div className="mb-12 text-center">

          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">
            Simple Workflow
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            From messy notes to mastery in 3 steps.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-muted-foreground">
            A simpler way to transform the materials you already have
            into different learning experiences.
          </p>

        </div>

        <div className="grid gap-8 md:grid-cols-3">

          {howItWorks.map(({ step, icon: Icon, title, description, image, imageAlt }) => (

            <article
              key={step}
              className="landing-interactive group overflow-hidden rounded-3xl border border-border bg-card text-center shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-glow"
            >

              <div className="relative h-44 w-full overflow-hidden">

                <img
                  src={photo(image, 800)}
                  alt={imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 to-transparent" />

                <span className="absolute bottom-3 left-4 rounded-full border border-white/20 bg-slate-950/50 px-3 py-1 text-xs font-bold tracking-widest text-white backdrop-blur-sm">
                  STEP {step}
                </span>

              </div>

              <div className="p-6">

                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-primary-foreground shadow-md">
                  <Icon className="h-6 w-6" />
                </div>

                <h3 className="mb-2 text-xl font-semibold text-foreground">
                  {title}
                </h3>

                <p className="text-sm leading-6 text-muted-foreground">
                  {description}
                </p>

              </div>

            </article>

          ))}

        </div>

      </section>


      {/* =================================================
          WHO IT'S FOR
      ================================================= */}

      <section className="border-y border-border bg-muted/30">

        <div className={`${wrap} py-20`}>

          <div className="mb-12 text-center">

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">
              Who it's for
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Built for every part of the learning ecosystem.
            </h2>

            <p className="mx-auto mt-4 max-w-2xl leading-7 text-muted-foreground">
              Whether you're managing a school, teaching a class,
              or studying independently, Noted AI brings useful
              educational tools together.
            </p>

          </div>

          <div className="grid gap-8 lg:grid-cols-3">

            {audiences.map(
              ({ icon: Icon, title, text, link, cta, image, alt }) => (

                <Link
                  key={title}
                  to={link}
                  className={`landing-interactive group flex flex-col overflow-hidden rounded-[26px] border border-border bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-glow ${focusRing}`}
                >

                  <div className="relative h-52 overflow-hidden">

                    <img
                      src={photo(image, 900)}
                      alt={alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent" />

                  </div>

                  <div className="flex flex-1 flex-col bg-background p-6">

                    <h3 className="flex items-center gap-3 text-xl font-semibold text-foreground">

                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                        <Icon className="h-5 w-5" />
                      </span>

                      {title}

                    </h3>

                    <p className="mt-4 flex-1 text-sm leading-6 text-muted-foreground">
                      {text}
                    </p>

                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand">

                      {cta}

                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />

                    </span>

                  </div>

                </Link>

              )
            )}

          </div>

        </div>

      </section>


      {/* =================================================
          LEARNING BENEFITS
      ================================================= */}

      <section className={`${wrap} py-20`}>

        <div className="grid overflow-hidden rounded-[30px] border border-border bg-card shadow-soft lg:grid-cols-2">

          {/* Visual */}

          <div className="landing-interactive group relative min-h-72 overflow-hidden sm:min-h-96">

            <img
              src={photo("1503676260728-1c00da094a0b", 1200)}
              alt="A student reading in a bright study space"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 to-transparent" />

            <span className="absolute bottom-5 left-5 rounded-full border border-white/20 bg-slate-950/40 px-4 py-2 text-sm font-medium text-white backdrop-blur-md">
              One Note. Many Ways to Learn.
            </span>

          </div>

          {/* Benefits */}

          <div className="flex flex-col justify-center p-8 lg:p-12">

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">
              Made for everyday learning
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              A little help at every step.
            </h2>

            <p className="mt-4 leading-7 text-muted-foreground">
              Learning doesn't have to happen in just one way.
              Use different formats to understand, practise,
              and revise your materials.
            </p>

            <div className="mt-8 space-y-5">

              {stats.map((stat) => (

                <div
                  key={stat.value}
                  className="flex items-start gap-4 border-b border-border pb-5 last:border-0 last:pb-0"
                >

                  <div className="min-w-28 font-display text-lg font-bold text-brand">
                    {stat.value}
                  </div>

                  <div className="text-sm leading-6 text-muted-foreground">
                    {stat.label}
                  </div>

                </div>

              ))}

            </div>

          </div>

        </div>

      </section>


      {/* =================================================
          FINAL CALL TO ACTION
      ================================================= */}

      <section className={`${wrap} pb-20`}>

        <div className="landing-interactive group relative isolate overflow-hidden rounded-[30px] bg-slate-950 px-6 py-16 shadow-glow sm:px-10 lg:px-16 lg:py-20">

          <img
            src={photo("1427504494785-3a9ca7044f45", 1800)}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 z-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />

          <div className="absolute inset-0 z-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/30" />

          <div className="relative z-10 max-w-2xl">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium text-white/90 backdrop-blur-md">

              <Zap className="h-4 w-4 text-violet-300" />
              Start learning differently

            </div>

            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">

              Ready to build the future of learning?

            </h2>

            <p className="mt-4 max-w-xl text-lg leading-8 text-white/90">

              Turn class notes into clear summaries, audio lessons,
              and practice quizzes with Noted AI.

              Make studying easier and bring smarter learning
              experiences into your classroom.

            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">

              <Link
                to="/signup"
                className={`${pill} bg-white px-8 py-4 text-brand shadow-lg hover:-translate-y-0.5 hover:bg-white/90`}
              >
                Get started for free
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/contact"
                className={`${pill} border-2 border-white/30 bg-white/10 px-8 py-4 text-white backdrop-blur-md hover:bg-white/20`}
              >
                Talk to our team
              </Link>

            </div>

          </div>

          <a
            href="https://unsplash.com/license"
            target="_blank"
            rel="noreferrer"
            className="absolute bottom-3 right-4 z-10 text-xs text-white/75 underline underline-offset-2"
          >
            Photo via Unsplash
          </a>

        </div>

      </section>

    </MarketingLayout>
  );
}
