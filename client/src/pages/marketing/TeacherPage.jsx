import {
  ArrowRight,
  BarChart3,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  KeyRound,
  ShieldCheck,
  Trophy,
  Users,
  WifiOff,
} from "lucide-react";
import { Link } from "react-router-dom";
import MarketingLayout from "./MarketingLayout";
import UnsplashCredit from "../../components/UnsplashCredit";

const photo = (id, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

const teacherFeatures = [
  {
    icon: BrainCircuit,
    title: "AI Test Generation",
    description:
      "Turn lesson notes and learning materials into multiple-choice questions with AI. Review and edit the generated questions before creating your assessment.",
    image: "photo-1434030216411-0b793f4b4173",
    imageAlt: "Teacher preparing lesson notes",
  },
  {
    icon: FileText,
    title: "Manual Question Creation",
    description:
      "Create your own assessments by writing questions, adding answer options, and configuring the correct answers.",
    image: "photo-1456324504439-367cee3b3c32",
    imageAlt: "Notebook and study materials",
  },
  {
    icon: ClipboardCheck,
    title: "Online CBT",
    description:
      "Conduct computer-based tests with access codes, time limits, pass marks, and assessment settings that suit your class.",
    image: "photo-1516321318423-f06f85e504b3",
    imageAlt: "Student working on a computer",
  },
  {
    icon: ShieldCheck,
    title: "Assessment Controls",
    description:
      "Configure test rules, monitor tab switching, disable right-click during tests, and set automatic submission limits.",
    image: "photo-1509062522246-3755977927d7",
    imageAlt: "Teacher supervising students",
  },
  {
    icon: WifiOff,
    title: "Offline CBT",
    description:
      "Give students another way to take CBT tests when internet connectivity is unavailable.",
    image: "photo-1503676260728-1c00da094a0b",
    imageAlt: "Student studying at a desk",
  },
  {
    icon: KeyRound,
    title: "Student Access Codes",
    description:
      "Share assessment codes with students so they can access their assigned tests directly.",
    image: "photo-1427504494785-3a9ca7044f45",
    imageAlt: "Students learning together",
  },
  {
    icon: Trophy,
    title: "Kahoot",
    description:
      "Host interactive quiz sessions, share individual student access codes, and follow participation during live classroom activities.",
    image: "photo-1517486808906-6ca8b3f04846",
    imageAlt: "Students participating in a classroom activity",
  },
  {
    icon: Users,
    title: "Quiz Game Show",
    description:
      "Create team-based classroom competitions with live scoring and question-stealing rounds.",
    image: "photo-1529390079861-591de354faf5",
    imageAlt: "Students collaborating in a classroom",
  },
  {
    icon: BarChart3,
    title: "Results and Reports",
    description:
      "Review student submissions, inspect individual question responses, and export assessment results.",
    image: "photo-1523050854058-8df90110c9f1",
    imageAlt: "Students reviewing academic work",
  },
];

const steps = [
  {
    number: "01",
    title: "Prepare your assessment",
    description:
      "Generate questions with AI or create your own questions manually.",
    image: "photo-1434030216411-0b793f4b4173",
    imageAlt: "Lesson notes being prepared",
  },
  {
    number: "02",
    title: "Choose how students participate",
    description:
      "Set up an online CBT, offline CBT, Kahoot session, or Game Show.",
    image: "photo-1516321318423-f06f85e504b3",
    imageAlt: "Student using a computer",
  },
  {
    number: "03",
    title: "Share and review",
    description:
      "Give students their access codes, conduct the assessment, and review the results.",
    image: "photo-1529390079861-591de354faf5",
    imageAlt: "Students reviewing their work",
  },
];

export default function TeacherPage() {
  return (
    <MarketingLayout>
      {/* HERO */}
      <section className="relative isolate flex min-h-[min(700px,calc(100svh-4rem))] overflow-hidden bg-slate-950">
        <img
          src={photo("photo-1509062522246-3755977927d7", 2000)}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-slate-950/25" />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
              <BookOpen className="h-4 w-4" />
              Noted AI for Teachers
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-7xl">
              Spend less time preparing tests. Make more time for teaching.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/85 sm:text-xl">
              Create assessments with AI, conduct online and offline CBT,
              host interactive classroom games, and review student results
              with one connected teaching platform.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-soft transition hover:bg-white/90"
              >
                Get started
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Contact our team
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/90">
              {[
                "AI test generation",
                "Online and offline CBT",
                "Kahoot and Game Show",
                "Student results",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        <UnsplashCredit className="absolute bottom-4 right-5 z-10 text-white/80 hover:text-white" />
      </section>

      {/* WORKFLOW */}
      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">
              Your teaching workflow
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              From lesson material to student assessment.
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <article
                key={step.number}
                className="landing-interactive group overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-52 overflow-hidden bg-muted">
                  <img
                    src={photo(step.image)}
                    alt={step.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 to-transparent" />

                  <span className="absolute bottom-4 left-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/90 text-sm font-bold text-brand shadow-soft">
                    {step.number}
                  </span>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-semibold text-foreground">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-5 text-right text-xs text-muted-foreground">
            <UnsplashCredit plural />
          </p>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">
            Teacher tools
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            More control over how you teach and assess.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-muted-foreground">
            Prepare questions, run different types of assessments, engage
            your students, and review their performance.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {teacherFeatures.map(
            ({ icon: Icon, title, description, image, imageAlt }) => (
              <article
                key={title}
                className="landing-interactive group overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-44 overflow-hidden bg-muted">
                  <img
                    src={photo(image)}
                    alt={imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent" />

                  <div className="absolute bottom-4 left-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/90 text-brand shadow-soft">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="mb-2 text-xl font-semibold text-foreground">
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
          <UnsplashCredit plural />
        </p>
      </section>

      {/* CBT FEATURE */}
      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">
              Digital assessments
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Conduct CBT without the usual assessment stress.
            </h2>

            <p className="mt-5 text-lg leading-8 text-muted-foreground">
              Prepare online and offline CBT tests, configure assessment
              settings, share student access codes, and review submissions
              from your teacher tools.
            </p>

            <ul className="mt-6 space-y-4">
              {[
                "AI-assisted and manual question creation",
                "Configurable time limits and pass marks",
                "Tab-switch monitoring and right-click disabling",
                "Offline CBT support",
                "Student submissions and result review",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                  <span className="text-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="group relative isolate min-h-[380px] overflow-hidden rounded-[30px] bg-slate-950 shadow-soft">
            <img
              src={photo("photo-1516321318423-f06f85e504b3", 1400)}
              alt="Student using a computer for an assessment"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-7 text-white sm:p-9">
              <h3 className="text-2xl font-bold">
                One platform for different assessment needs.
              </h3>

              <p className="mt-3 leading-7 text-white/85">
                Use online CBT, offline CBT, Kahoot, and Game Show activities
                to support different classroom situations.
              </p>
            </div>

            <UnsplashCredit className="absolute right-4 top-4 z-10 text-white/80 hover:text-white" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="relative isolate overflow-hidden rounded-[30px] bg-slate-950 px-6 py-14 text-center shadow-2xl sm:px-10 sm:py-16">
          <img
            src={photo("photo-1523240795612-9a054b0db644", 1800)}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-slate-950/75" />

          <div className="relative z-10 mx-auto max-w-3xl text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/75">
              For teachers and educators
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Make assessment preparation and classroom learning more connected.
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-lg leading-7 text-white/85">
              Start using Noted AI to prepare assessments, run CBT, and
              engage your students.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-slate-950 shadow-soft transition hover:bg-white/90"
              >
                Get started
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-full border border-white/40 bg-white/10 px-8 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Contact our team
              </Link>
            </div>
          </div>

          <UnsplashCredit className="absolute bottom-4 right-5 z-10 text-white/80 hover:text-white" />
        </div>
      </section>
    </MarketingLayout>
  );
}