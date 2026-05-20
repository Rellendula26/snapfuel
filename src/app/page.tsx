import Link from "next/link";

const features = [
  {
    icon: "📸",
    title: "Photo-based calorie estimates",
    desc: "Snap a meal and get instant calorie and macro estimates — built for speed, not perfection.",
  },
  {
    icon: "✏️",
    title: "Manual calorie entry",
    desc: "Log meals you already know — no photo required.",
  },
  {
    icon: "⌚",
    title: "Garmin-aware burn tracking",
    desc: "Compare what you ate against calories burned from Garmin.",
  },
  {
    icon: "🎯",
    title: "Editable estimates for better accuracy",
    desc: "Confirm or adjust every AI estimate before it counts toward your day.",
  },
  {
    icon: "📊",
    title: "Daily net calorie dashboard",
    desc: "See consumed vs burned and your net calories at a glance.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-full bg-zinc-950 text-zinc-100">
      <header className="mx-auto flex max-w-lg items-center justify-between px-4 py-6">
        <span className="text-xl font-bold text-emerald-400">SnapFuel</span>
        <Link
          href="/login"
          className="rounded-full border border-zinc-700 px-4 py-2 text-sm text-zinc-300"
        >
          Sign in
        </Link>
      </header>

      <main className="mx-auto max-w-lg px-4 pb-16 pt-4">
        <div className="rounded-3xl border border-emerald-500/20 bg-gradient-to-b from-emerald-500/10 to-transparent p-8">
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Track calories in seconds.
          </h1>
          <p className="mt-4 text-lg text-zinc-400">
            Snap a meal, confirm the estimate, and see how your intake compares to
            your Garmin burn.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-flex w-full items-center justify-center rounded-2xl bg-emerald-500 py-4 text-center text-lg font-semibold text-zinc-950"
          >
            Log your first meal
          </Link>
        </div>

        <p className="mt-6 text-center text-sm text-zinc-500">
          Fast estimation · manual confirmation · transparent confidence scoring
        </p>

        <ul className="mt-8 space-y-3">
          {features.map((f) => (
            <li
              key={f.title}
              className="flex gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4"
            >
              <span className="text-2xl">{f.icon}</span>
              <div>
                <h3 className="font-semibold text-zinc-100">{f.title}</h3>
                <p className="text-sm text-zinc-500">{f.desc}</p>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-center text-xs leading-relaxed text-zinc-600">
          SnapFuel provides fast calorie estimation, not medical-grade accuracy.
          Always confirm portions for better results.
        </p>
      </main>
    </div>
  );
}
