import Link from "next/link";
import { Icon } from "@/components/sidebar";
import { CountUp, Reveal } from "@/components/landing-motion";

const ticker = ["Attendance", "Expenses", "Receipts", "Wages", "Advances", "Materials", "Daily logs", "Tasks", "Reports", "Invoices"];

/* =====================================================================
   LANDING PAGE
   ===================================================================== */
export function Landing() {
  return (
    <div className="landing overflow-x-hidden bg-white text-slate-900">
      {/* If JavaScript is off, never leave scroll-reveal content hidden. */}
      <noscript><style>{".reveal{opacity:1!important;transform:none!important}"}</style></noscript>
      {/* ================= HERO ================= */}
      <header className="relative isolate overflow-hidden bg-[#0a1324] text-white">
        <HeroBackdrop />
        <Nav />

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 pb-20 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12 lg:pb-24 lg:pt-12">
          <div className="min-w-0">
            <p className="hero-in inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" /></span>
              Built for Indian construction sites
            </p>
            <h1 className="mt-6 font-black uppercase leading-[0.92] tracking-tight text-white" style={{ fontSize: "clamp(2.3rem, 4.9vw, 4.35rem)" }}>
              <span className="hero-word block" style={{ animationDelay: "80ms" }}>Construction</span>
              <span className="hero-word block" style={{ animationDelay: "200ms" }}>management</span>
              <span className="hero-word block" style={{ animationDelay: "320ms" }}>software</span>
              <span className="stamp mt-3 block w-fit rounded-md bg-amber-400 px-4 pb-1 pt-2 text-slate-950 shadow-[0_10px_40px_-8px_rgba(251,191,36,0.65)]">Platform</span>
            </h1>
            <p className="hero-in mt-7 max-w-md text-lg text-slate-300" style={{ animationDelay: "700ms" }}>
              Attendance, wages, expenses &amp; materials — <span className="text-white">every site, one app.</span>
            </p>
            <div className="hero-in mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "850ms" }}>
              <Link href="/signup" className="shine group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-amber-400 px-7 py-3.5 font-bold text-slate-950 shadow-xl shadow-amber-500/25 transition hover:-translate-y-0.5 hover:bg-amber-300">
                Start building <span className="transition group-hover:translate-x-1">→</span>
              </Link>
              <Link href="/login" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-7 py-3.5 font-semibold text-white backdrop-blur transition hover:bg-white/10">Sign in</Link>
            </div>
          </div>

          <div className="hero-in min-w-0" style={{ animationDelay: "200ms" }}>
            <ConstructionScene />
          </div>
        </div>
        <div aria-hidden className="hazard hazard-move absolute inset-x-0 bottom-0 z-10 h-3" />
      </header>

      {/* ================= TICKER ================= */}
      <div className="relative overflow-hidden bg-slate-950 py-4 text-slate-400">
        <div className="marquee flex w-max gap-10 whitespace-nowrap text-sm font-semibold uppercase tracking-[0.2em]">
          {[...ticker, ...ticker].map((item, index) => <span key={index} className="flex items-center gap-10">{item}<span className="text-amber-400">◆</span></span>)}
        </div>
      </div>

      {/* ================= NUMBERS ================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-slate-200 px-5 sm:px-8 lg:grid-cols-4 lg:divide-x">
          {[
            { node: <CountUp to={10} />, label: "user roles" },
            { node: <CountUp to={8} />, label: "expense categories" },
            { node: <><CountUp to={24} />/7</>, label: "access from any phone" },
            { node: <>₹<CountUp to={0} /></>, label: "calculator needed for wages" },
          ].map((item, index) => (
            <Reveal key={item.label} delay={index * 90} className="px-2 py-8 text-center lg:py-10">
              <p className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">{item.node}</p>
              <p className="mt-1 text-sm text-slate-500">{item.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= FEATURES (BENTO) ================= */}
      <section id="features" className="relative scroll-mt-10 py-20 sm:py-28">
        <div aria-hidden className="blueprint absolute inset-0 -z-10 opacity-70" />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal><SectionTitle eyebrow="What you get" title="Everything a site needs" /></Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Reveal delay={0}><Tile title="Attendance in one tap" icon="calendar"><AttendanceDemo /></Tile></Reveal>
            <Reveal delay={90}><Tile title="Bills & receipts" icon="receipt"><ReceiptDemo /></Tile></Reveal>
            <Reveal delay={180}><Tile title="Wages auto-calculated" icon="wallet" dark><WagesDemo /></Tile></Reveal>
            <Reveal delay={0}><Tile title="Material requests" icon="box"><BricksDemo /></Tile></Reveal>
            <Reveal delay={90}><Tile title="Live reports" icon="chart"><BarsDemo /></Tile></Reveal>
            <Reveal delay={180}><Tile title="Right access for everyone" icon="shield"><RolesDemo /></Tile></Reveal>
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how" className="scroll-mt-10 overflow-hidden bg-[#0a1324] py-20 text-white sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal><SectionTitle eyebrow="How it works" title="Plan. Build. Pay." dark /></Reveal>
          <div className="relative mt-16">
            {/* animated conveyor line */}
            <svg aria-hidden className="absolute left-[16%] right-[16%] top-9 hidden h-2 w-[68%] md:block" preserveAspectRatio="none" viewBox="0 0 100 2"><line x1="0" y1="1" x2="100" y2="1" stroke="#fbbf24" strokeWidth="2" strokeDasharray="3 3" className="dash-flow" vectorEffect="non-scaling-stroke" /></svg>
            <ol className="grid gap-12 md:grid-cols-3 md:gap-6">
              {[
                { icon: "building", title: "Plan", text: "Add sites & assign your team" },
                { icon: "clipboard", title: "Build", text: "Attendance, materials, daily logs" },
                { icon: "wallet", title: "Pay", text: "Wages, advances & expenses settled" },
              ].map((step, index) => (
                <li key={step.title}>
                  <Reveal delay={index * 180} from="zoom" className="text-center">
                    <span className="bob relative mx-auto grid h-[72px] w-[72px] place-items-center rounded-2xl bg-amber-400 text-slate-950 shadow-xl shadow-amber-500/30 ring-8 ring-[#0a1324]" style={{ animationDelay: `${index * 0.4}s` }}>
                      <Icon name={step.icon as "building"} className="h-8 w-8" />
                      <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-white text-xs font-black text-slate-950">{index + 1}</span>
                    </span>
                    <h3 className="mt-6 text-2xl font-black">{step.title}</h3>
                    <p className="mt-1 text-slate-400">{step.text}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ================= PRODUCT PREVIEW ================= */}
      <section id="roles" className="scroll-mt-10 py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
          <Reveal from="left">
            <p className="eyebrow">One app, every role</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">Your whole site.<br />In your pocket.</h2>
            <div className="mt-8 flex flex-wrap gap-2">
              {[["shield", "Owner"], ["building", "Site manager"], ["wallet", "Finance"], ["box", "Purchase"], ["users", "HR"], ["users", "Worker"]].map(([icon, text], index) => (
                <span key={text} className="pop inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold shadow-sm" style={{ animationDelay: `${index * 0.12}s` }}>
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-100 text-amber-700"><Icon name={icon as "shield"} className="h-3.5 w-3.5" /></span>{text}
                </span>
              ))}
            </div>
            <Link href="/signup" className="mt-10 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3.5 font-bold text-white transition hover:-translate-y-0.5 hover:bg-slate-800">Create your account →</Link>
          </Reveal>
          <Reveal from="right"><DeviceMockup /></Reveal>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="px-5 pb-20 sm:px-8">
        <Reveal from="zoom">
          <div className="relative mx-auto grid max-w-7xl items-center gap-8 overflow-hidden rounded-3xl bg-amber-400 px-6 py-14 sm:px-12 md:grid-cols-[1fr_auto] md:py-16">
            <div aria-hidden className="hazard-dark absolute inset-x-0 top-0 h-3" />
            <div className="relative">
              <h2 className="text-3xl font-black uppercase leading-tight tracking-tight text-slate-950 sm:text-5xl">Ready to build<br />smarter?</h2>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/signup" className="rounded-xl bg-slate-950 px-6 py-3.5 font-bold text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-slate-800">Get started free</Link>
                <Link href="/login" className="rounded-xl border-2 border-slate-950 px-6 py-3.5 font-bold text-slate-950 transition hover:bg-slate-950 hover:text-white">Sign in</Link>
              </div>
            </div>
            <BlueprintHouse />
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-slate-200 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 text-sm text-slate-500 sm:flex-row sm:px-8">
          <p className="flex items-center gap-2 font-bold text-slate-900"><span className="grid h-7 w-7 place-items-center rounded-md bg-amber-400 text-slate-950"><Icon name="building" /></span>Build<span className="-ml-2 text-amber-500">Track</span></p>
          <p>© {new Date().getFullYear()} BuildTrack</p>
        </div>
      </footer>
    </div>
  );
}

/* =====================================================================
   PIECES
   ===================================================================== */
function Nav() {
  return (
    <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
      <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 shadow-lg shadow-amber-500/30"><Icon name="building" className="h-5 w-5" /></span>
        <span>Build<span className="text-amber-400">Track</span></span>
      </Link>
      <div className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex">
        <a href="#features" className="hover:text-white">Features</a>
        <a href="#how" className="hover:text-white">How it works</a>
        <a href="#roles" className="hover:text-white">Roles</a>
      </div>
      <div className="flex items-center gap-2">
        <Link href="/login" className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 sm:inline-flex">Sign in</Link>
        <Link href="/signup" className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 hover:bg-amber-300">Get started</Link>
        <details className="group relative md:hidden">
          <summary aria-label="Open menu" className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-lg border border-white/15 bg-white/5 text-white [&::-webkit-details-marker]:hidden">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-5 w-5 group-open:hidden" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="hidden h-5 w-5 group-open:block" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </summary>
          <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 p-2 shadow-2xl backdrop-blur-xl">
            {[["Features", "#features"], ["How it works", "#how"], ["Roles", "#roles"]].map(([text, href]) => <a key={href} href={href} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10">{text}</a>)}
            <div className="my-2 border-t border-white/10" />
            <Link href="/login" className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-amber-300 hover:bg-white/10">Sign in →</Link>
          </div>
        </details>
      </div>
    </nav>
  );
}

function SectionTitle({ eyebrow, title, dark = false }: { eyebrow: string; title: string; dark?: boolean }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className={`eyebrow ${dark ? "text-amber-400" : ""}`}>{eyebrow}</p>
      <h2 className={`mt-3 text-3xl font-black tracking-tight sm:text-5xl ${dark ? "text-white" : "text-slate-950"}`}>{title}</h2>
    </div>
  );
}

function Tile({ title, icon, dark = false, children }: { title: string; icon: "calendar" | "receipt" | "wallet" | "box" | "chart" | "shield"; dark?: boolean; children: React.ReactNode }) {
  return (
    <article className={`group relative h-full overflow-hidden rounded-3xl border p-6 transition duration-300 hover:-translate-y-1 hover:shadow-2xl ${dark ? "border-slate-800 bg-slate-950 text-white" : "border-slate-200 bg-white shadow-card hover:border-amber-300"}`}>
      <div className="flex items-center gap-3">
        <span className={`grid h-10 w-10 place-items-center rounded-xl transition group-hover:rotate-[-8deg] group-hover:scale-110 ${dark ? "bg-amber-400 text-slate-950" : "bg-slate-950 text-amber-400"}`}><Icon name={icon} className="h-5 w-5" /></span>
        <h3 className="text-lg font-bold">{title}</h3>
      </div>
      <div className="mt-6 grid h-40 place-items-center">{children}</div>
    </article>
  );
}

/* ---------- tiny feature animations ---------- */
function AttendanceDemo() {
  const people = ["R", "S", "A", "M", "K", "P", "V", "D"];
  return (
    <div className="grid grid-cols-4 gap-3">
      {people.map((letter, index) => (
        <span key={letter} className="relative grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
          {letter}
          <span className="tick absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-white ring-2 ring-white" style={{ animationDelay: `${index * 0.35}s` }}>
            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
          </span>
        </span>
      ))}
    </div>
  );
}

function ReceiptDemo() {
  return (
    <div className="relative h-36 w-44">
      <div className="absolute inset-x-0 top-0 z-10 h-4 rounded-md bg-slate-800 shadow" />
      <div className="receipt absolute inset-x-3 top-2 overflow-hidden rounded-b-md border border-slate-200 bg-white px-3 pt-4 shadow-lg">
        {[["Cement", "₹8,400"], ["Steel", "₹12,600"], ["Sand", "₹3,200"]].map(([item, amount]) => <div key={item} className="flex justify-between border-b border-dashed border-slate-200 py-1.5 text-[11px]"><span className="text-slate-500">{item}</span><b>{amount}</b></div>)}
        <div className="flex justify-between py-2 text-xs font-black"><span>Total</span><span className="text-amber-600">₹24,200</span></div>
      </div>
    </div>
  );
}

function WagesDemo() {
  return (
    <div className="w-full max-w-[220px] space-y-2 text-sm">
      <div className="flex justify-between text-slate-400"><span>26 days × ₹750</span><span>₹19,500</span></div>
      <div className="flex justify-between text-slate-400"><span>Overtime</span><span className="text-emerald-400">+ ₹1,450</span></div>
      <div className="flex justify-between text-slate-400"><span>Advance</span><span className="text-red-400">− ₹2,500</span></div>
      <div className="mt-2 flex items-end justify-between border-t border-white/10 pt-3"><span className="text-xs uppercase tracking-wider text-slate-400">Net payable</span><span className="text-3xl font-black text-amber-400">₹<CountUp to={18450} duration={2000} /></span></div>
    </div>
  );
}

function BricksDemo() {
  const rows = [3, 4, 3, 4];
  return (
    <div className="flex flex-col-reverse items-center gap-1">
      {rows.map((count, row) => (
        <div key={row} className={`flex gap-1 ${row % 2 ? "" : "px-3"}`}>
          {Array.from({ length: count }).map((_, index) => <span key={index} className="brick h-6 w-11 rounded-[3px] bg-gradient-to-b from-orange-400 to-orange-600 shadow-[inset_0_-2px_0_rgba(0,0,0,0.15)]" style={{ animationDelay: `${(row * 4 + index) * 0.12}s` }} />)}
        </div>
      ))}
    </div>
  );
}

function BarsDemo() {
  const bars = [40, 65, 50, 80, 60, 95, 75];
  return (
    <div className="flex h-36 w-full max-w-[240px] items-end gap-2 border-b-2 border-slate-200 pb-0.5">
      {bars.map((height, index) => <div key={index} className="bar-loop flex-1 rounded-t-md bg-gradient-to-t from-amber-500 to-amber-300" style={{ height: `${height}%`, animationDelay: `${index * 0.15}s` }} />)}
    </div>
  );
}

function RolesDemo() {
  return (
    <div className="relative grid h-36 w-36 place-items-center">
      <span className="ring-pulse absolute inset-0 rounded-full border-2 border-amber-300" />
      <span className="ring-pulse absolute inset-0 rounded-full border-2 border-amber-300" style={{ animationDelay: "1.2s" }} />
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-slate-950 text-amber-400 shadow-xl"><Icon name="shield" className="h-8 w-8" /></span>
      {[["A", "-top-1 left-1/2 -translate-x-1/2"], ["S", "bottom-2 -left-1"], ["W", "bottom-2 -right-1"]].map(([letter, position]) => <span key={letter} className={`orbit-dot absolute grid h-9 w-9 place-items-center rounded-full bg-amber-400 text-xs font-black text-slate-950 shadow-lg ${position}`}>{letter}</span>)}
    </div>
  );
}

/* ---------- hero background ---------- */
function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "linear-gradient(#7dd3fc 1px, transparent 1px), linear-gradient(90deg, #7dd3fc 1px, transparent 1px)", backgroundSize: "56px 56px", maskImage: "radial-gradient(ellipse at 60% 40%, #000 30%, transparent 75%)", WebkitMaskImage: "radial-gradient(ellipse at 60% 40%, #000 30%, transparent 75%)" }} />
      <div className="absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-sky-500/20 blur-[120px]" />
      <div className="absolute bottom-[-30%] left-[-10%] h-[480px] w-[480px] rounded-full bg-amber-500/15 blur-[120px]" />
      {[[8, 20, 6], [18, 75, 5], [45, 12, 7], [58, 88, 6], [88, 18, 5], [30, 45, 4]].map(([x, y, s], i) => (
        <span key={i} className="bokeh absolute rounded-full bg-orange-300/50 blur-[1px]" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${i * 0.7}s` }} />
      ))}
    </div>
  );
}

/* ---------- the animated construction site ---------- */
function ConstructionScene() {
  const floors = [0, 1, 2, 3, 4];
  return (
    <svg viewBox="0 0 560 440" className="h-auto w-full drop-shadow-[0_30px_60px_rgba(0,0,0,0.45)]" role="img" aria-label="Animated construction site: a tower crane lifts a steel beam onto a building while a cement mixer drives past">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#13213d" /><stop offset="1" stopColor="#0d1830" /></linearGradient>
        <linearGradient id="floorFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#334155" /><stop offset="1" stopColor="#1e293b" /></linearGradient>
        <radialGradient id="sun"><stop offset="0" stopColor="#fbbf24" stopOpacity="0.9" /><stop offset="1" stopColor="#fbbf24" stopOpacity="0" /></radialGradient>
        <clipPath id="sceneClip"><rect x="0" y="0" width="560" height="440" rx="28" /></clipPath>
      </defs>
      <g clipPath="url(#sceneClip)">
        <rect width="560" height="440" fill="url(#sky)" />
        <circle cx="90" cy="90" r="90" fill="url(#sun)" className="sun-pulse" />
        <circle cx="90" cy="90" r="22" fill="#fcd34d" />
        {/* clouds */}
        <g className="cloud" style={{ animationDuration: "38s" }} fill="#ffffff" opacity="0.08"><ellipse cx="120" cy="150" rx="46" ry="14" /><ellipse cx="150" cy="140" rx="30" ry="14" /></g>
        <g className="cloud" style={{ animationDuration: "52s", animationDelay: "-20s" }} fill="#ffffff" opacity="0.06"><ellipse cx="380" cy="120" rx="56" ry="15" /><ellipse cx="410" cy="108" rx="32" ry="14" /></g>
        {/* far skyline */}
        <g fill="#16243f">{[[20, 300, 40, 100], [64, 270, 30, 130], [330, 290, 36, 110], [372, 250, 28, 150], [500, 280, 50, 120]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} />)}</g>

        {/* ground */}
        <rect y="392" width="560" height="48" fill="#0b1222" />
        <rect y="392" width="560" height="4" fill="#fbbf24" opacity="0.8" />
        <path d="M430 392 q20 -22 44 0z" fill="#7c5a2e" opacity="0.8" />

        {/* BUILDING — floors rise one by one */}
        {floors.map((floor) => {
          const y = 392 - 46 * (floor + 1);
          return (
            <g key={floor} className="floor" style={{ animationDelay: `${0.3 + floor * 0.35}s` }}>
              <rect x="110" y={y} width="180" height="46" fill="url(#floorFill)" stroke="#475569" strokeWidth="1.5" />
              <rect x="106" y={y + 40} width="188" height="6" fill="#64748b" />
              {[0, 1, 2, 3].map((w) => <rect key={w} x={124 + w * 42} y={y + 10} width="26" height="22" rx="2" fill="#fbbf24" className="window" style={{ animationDelay: `${2.4 + ((floor * 4 + w) % 7) * 0.45}s` }} />)}
            </g>
          );
        })}
        {/* top floor: open steel frame under construction */}
        <g className="floor" style={{ animationDelay: "2.1s" }} stroke="#fbbf24" strokeWidth="5" strokeLinecap="square">
          {[112, 170, 230, 288].map((x) => <line key={x} x1={x} y1="162" x2={x} y2="116" />)}
          <line x1="110" y1="116" x2="290" y2="116" />
          <line x1="112" y1="162" x2="170" y2="116" strokeWidth="2" opacity="0.6" />
          <line x1="230" y1="162" x2="288" y2="116" strokeWidth="2" opacity="0.6" />
        </g>
        {/* workers on the top slab */}
        <g className="floor" style={{ animationDelay: "2.4s" }}>
          <Worker x={150} y={162} />
          <Worker x={252} y={162} flip />
        </g>
        {/* welding sparks */}
        <g transform="translate(238 146)">{[0, 1, 2, 3, 4].map((i) => <circle key={i} r="2" fill="#fde68a" className="spark" style={{ animationDelay: `${i * 0.18}s`, "--sx": `${(i - 2) * 9}px`, "--sy": `${-8 - (i % 3) * 6}px` } as React.CSSProperties} />)}</g>
        {/* scaffolding */}
        <g stroke="#94a3b8" strokeWidth="2" opacity="0.7" className="floor" style={{ animationDelay: "1.2s" }}>
          <line x1="298" y1="392" x2="298" y2="170" /><line x1="318" y1="392" x2="318" y2="170" />
          {[370, 330, 290, 250, 210, 175].map((y) => <line key={y} x1="296" y1={y} x2="320" y2={y} />)}
          <line x1="298" y1="370" x2="318" y2="330" opacity="0.6" /><line x1="298" y1="290" x2="318" y2="250" opacity="0.6" />
        </g>

        {/* TOWER CRANE */}
        <g stroke="#fbbf24" strokeWidth="3" fill="none">
          <line x1="392" y1="392" x2="392" y2="60" /><line x1="410" y1="392" x2="410" y2="60" />
          {Array.from({ length: 14 }).map((_, i) => <line key={i} x1="392" y1={392 - i * 24} x2="410" y2={Math.max(392 - (i + 1) * 24, 60)} strokeWidth="1.6" />)}
          <line x1="401" y1="60" x2="401" y2="18" strokeWidth="3" />
          <line x1="140" y1="48" x2="500" y2="48" /><line x1="150" y1="60" x2="500" y2="60" />
          {Array.from({ length: 22 }).map((_, i) => <line key={i} x1={150 + i * 16} y1="60" x2={158 + i * 16} y2="48" strokeWidth="1.4" />)}
          <line x1="401" y1="18" x2="150" y2="48" strokeWidth="1.5" /><line x1="401" y1="18" x2="495" y2="48" strokeWidth="1.5" />
        </g>
        <rect x="462" y="60" width="34" height="22" rx="2" fill="#475569" />
        <rect x="384" y="62" width="34" height="22" rx="3" fill="#f59e0b" /><rect x="389" y="66" width="14" height="10" rx="1" fill="#0f172a" opacity="0.8" />
        <circle cx="401" cy="16" r="3" fill="#ef4444" className="beacon" />

        {/* trolley + hoist + steel beam */}
        <g className="trolley">
          <rect x="346" y="60" width="18" height="8" rx="1" fill="#e2e8f0" />
          <rect x="354.3" y="68" width="1.4" height="8" fill="#cbd5e1" className="cable" />
          <g className="hook">
            <path d="M350 76 h10 l-5 7z" fill="#e2e8f0" />
            <path d="M355 83 L328 98 M355 83 L382 98" stroke="#cbd5e1" strokeWidth="1.2" />
            <rect x="325" y="98" width="60" height="10" fill="#f97316" />
            <rect x="325" y="98" width="60" height="3" fill="#fb923c" />
          </g>
        </g>

        {/* cement mixer truck driving by */}
        <g className="truck">
          <g transform="translate(0 352)">
            <rect x="0" y="10" width="92" height="22" rx="3" fill="#334155" />
            <clipPath id="drumClip"><ellipse cx="44" cy="8" rx="34" ry="18" /></clipPath><ellipse cx="44" cy="8" rx="34" ry="18" fill="#e2e8f0" /><g clipPath="url(#drumClip)"><g className="drum"><path d="M4 -10 L84 26 M4 6 L84 -10 M24 -20 L64 36" stroke="#f59e0b" strokeWidth="5" /></g></g>
            <rect x="92" y="2" width="30" height="30" rx="4" fill="#f59e0b" /><rect x="100" y="7" width="16" height="11" rx="2" fill="#0f172a" />
            {[20, 64, 106].map((x) => <g key={x} className="wheel"><circle cx={x} cy="34" r="8" fill="#0f172a" /><circle cx={x} cy="34" r="3" fill="#94a3b8" /><line x1={x - 6} y1="34" x2={x + 6} y2="34" stroke="#94a3b8" strokeWidth="1.5" /></g>)}
          </g>
        </g>

        {/* progress chip */}
        <g transform="translate(22 22)">
          <rect width="150" height="44" rx="12" fill="#ffffff" opacity="0.95" />
          <text x="14" y="18" fontSize="10" fill="#64748b" fontFamily="inherit">Green Valley · Tower B</text>
          <rect x="14" y="26" width="90" height="6" rx="3" fill="#e2e8f0" />
          <rect x="14" y="26" width="90" height="6" rx="3" fill="#f59e0b" className="progress-fill" />
          <text x="112" y="33" fontSize="11" fontWeight="800" fill="#0f172a" fontFamily="inherit">72%</text>
        </g>
      </g>
    </svg>
  );
}

function Worker({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) ${flip ? "scale(-1 1)" : ""}`}>
      <g className="worker-arm"><line x1="0" y1="-19" x2="9" y2="-12" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" /></g>
      <line x1="-3" y1="0" x2="-1" y2="-10" stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round" />
      <line x1="3" y1="0" x2="1" y2="-10" stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round" />
      <rect x="-5" y="-22" width="10" height="13" rx="3" fill="#f97316" />
      <rect x="-5" y="-17" width="10" height="2" fill="#fde68a" />
      <circle cx="0" cy="-26" r="4.5" fill="#d6a77a" />
      <path d="M-6 -27 a6 6 0 0 1 12 0z" fill="#fbbf24" /><rect x="-7" y="-28" width="14" height="2" rx="1" fill="#f59e0b" />
    </g>
  );
}

/* ---------- product mockup ---------- */
function DeviceMockup() {
  const bars = [62, 80, 74, 90, 58, 86, 95];
  return (
    <div className="relative mx-auto w-full max-w-[540px] py-8">
      <div className="float-slow absolute -left-2 top-0 z-20 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 pr-4 shadow-2xl sm:-left-6">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-100 text-emerald-600"><Icon name="calendar" className="h-5 w-5" /></span>
        <div><p className="text-xs text-slate-500">Present today</p><p className="text-sm font-bold"><CountUp to={42} /> / 45</p></div>
      </div>
      <div className="float-fast absolute -right-2 bottom-0 z-20 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 pr-4 shadow-2xl sm:-right-4">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-100 text-amber-600"><Icon name="receipt" className="h-5 w-5" /></span>
        <div><p className="text-xs text-slate-500">Expense added</p><p className="text-sm font-bold">₹12,400 · Cement</p></div>
      </div>
      <div className="relative rotate-[-2deg] rounded-[28px] bg-gradient-to-b from-slate-700 to-slate-900 p-3 shadow-[0_40px_100px_-20px_rgba(15,23,42,0.55)] transition duration-500 hover:rotate-0">
        <div className="overflow-hidden rounded-[18px] bg-slate-50 text-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ml-3 truncate text-[11px] font-semibold text-slate-500">BuildTrack · Green Valley Towers</span>
          </div>
          <div className="grid grid-cols-[52px_minmax(0,1fr)] sm:grid-cols-[60px_minmax(0,1fr)]">
            <div className="flex flex-col items-center gap-3 bg-slate-950 py-4">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-amber-400 text-slate-950"><Icon name="building" className="h-4 w-4" /></span>
              {(["home", "calendar", "receipt", "box", "chart"] as const).map((name, i) => <span key={name} className={`grid h-8 w-8 place-items-center rounded-md ${i === 0 ? "bg-white/10 text-amber-400" : "text-slate-500"}`}><Icon name={name} /></span>)}
            </div>
            <div className="space-y-3 p-3 sm:p-4">
              <div className="grid grid-cols-3 gap-2">
                {[["Workers", "45"], ["Spent", "₹8.2L"], ["Budget", "64%"]].map(([label, value]) => <div key={label} className="rounded-lg border border-slate-200 bg-white p-2.5"><p className="text-[10px] text-slate-500">{label}</p><p className="mt-0.5 text-sm font-bold sm:text-base">{value}</p></div>)}
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between"><p className="text-[11px] font-semibold">Attendance this week</p><span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">+8%</span></div>
                <div className="mt-3 flex h-20 items-end gap-2">{bars.map((height, i) => <div key={i} className="bar-loop flex-1 rounded-t bg-gradient-to-t from-amber-500 to-amber-300" style={{ height: `${height}%`, animationDelay: `${i * 0.12}s` }} />)}</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white">
                {[["Ramesh K.", "Present", "bg-emerald-50 text-emerald-700"], ["Suresh P.", "Half day", "bg-amber-50 text-amber-700"], ["Anil M.", "Present", "bg-emerald-50 text-emerald-700"]].map(([name, status, tone]) => (
                  <div key={name} className="flex items-center justify-between border-b border-slate-100 px-3 py-2 last:border-0">
                    <span className="flex items-center gap-2 text-[11px] font-medium"><span className="grid h-5 w-5 place-items-center rounded-full bg-slate-200 text-[9px] font-bold text-slate-600">{name[0]}</span>{name}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${tone}`}>{status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- blueprint that draws itself ---------- */
function BlueprintHouse() {
  return (
    <svg viewBox="0 0 220 170" className="relative mx-auto h-40 w-auto text-slate-950 md:h-48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path className="draw" pathLength={1} d="M20 160 H200" />
      <path className="draw" pathLength={1} style={{ animationDelay: "0.3s" }} d="M40 160 V80 L110 25 L180 80 V160" />
      <path className="draw" pathLength={1} style={{ animationDelay: "0.9s" }} d="M90 160 V115 H130 V160" />
      <path className="draw" pathLength={1} style={{ animationDelay: "1.2s" }} d="M55 95 H80 V120 H55Z M140 95 H165 V120 H140Z" />
      <path className="draw" pathLength={1} style={{ animationDelay: "1.5s" }} d="M150 52 V30 H165 V64" />
      <path strokeWidth="1.5" strokeDasharray="4 4" d="M10 168 H210 M10 20 V168" opacity="0.35" />
    </svg>
  );
}
