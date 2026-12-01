import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { GuillocheBand, SectionMark } from "../components/Guilloche";
import { HeroPayoffArt } from "../components/HeroPayoffArt";
import { ProductShowcase } from "../components/ProductShowcase";
import { Reveal } from "../components/Reveal";
import { PayoffDemo } from "../components/PayoffDemo";
import { BrandMark } from "../components/BrandMark";
import { NETWORK } from "../lib/config";

const GITHUB_URL = "https://github.com/senga-alt/covault";
const X_URL = "https://x.com/covaultdev";

/* ------------------------------------------------------------------ */
/* small pieces                                                        */
/* ------------------------------------------------------------------ */

function SealButton({ to, children, className = "" }: { to: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      to={to}
      /* transparent border matches OutlineButton's 1px so the pair computes to
         the same height—without it the bordered secondary sits 2px taller */
      className={`group inline-flex items-center gap-2 rounded-[2px] border border-transparent bg-seal px-6 py-3 font-sans text-[15px] font-bold text-on-seal transition duration-200 hover:bg-seal-hi active:scale-[0.98] ${className}`}
    >
      {children}
      <ArrowRight
        size={16}
        aria-hidden
        className="transition-transform duration-200 group-hover:translate-x-0.5"
      />
    </Link>
  );
}

/* Secondary action: outline-rule per DESIGN.md's button vocabulary (seal =
   primary, outline-rule = secondary). Same metrics as SealButton so the pair
   sits on one baseline. In-page anchor, not a route—the reader who needs to
   understand first should not be sent off the page to do it. */
function OutlineButton({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2 rounded-[2px] border border-rule px-6 py-3 font-sans text-[15px] font-medium text-paper transition duration-200 hover:border-paper-dim hover:bg-ink-3 active:scale-[0.98] ${className}`}
    >
      {children}
    </a>
  );
}

function Rule({ double = false }: { double?: boolean }) {
  return <div className={double ? "double-rule h-[5px]" : "border-t border-rule"} role="presentation" />;
}

/* ------------------------------------------------------------------ */
/* sections                                                            */
/* ------------------------------------------------------------------ */

const NAV_LINKS: [string, string][] = [
  ["Why Covault", "#why"],
  ["How it works", "#how-it-works"],
  ["Product", "#product"],
  ["FAQ", "#faq"],
];

/* Standard sticky product nav - section anchors plus the app entry. */
function LandingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-rule/70 bg-ink/90 backdrop-blur-sm">
      <nav
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-0 px-4 py-3 md:h-16 md:flex-nowrap md:px-6 md:py-0"
        aria-label="Primary"
      >
        <a href="#top" className="order-1 inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight">
          <BrandMark className="h-[26px] w-[26px]" />
          <span>
            Co<span className="text-seal">vault</span>
          </span>
        </a>
        <div className="order-3 -mx-1 mt-2 flex w-full items-center gap-5 overflow-x-auto pb-0.5 md:order-2 md:mx-0 md:mt-0 md:w-auto md:gap-7 md:overflow-visible md:pb-0">
          {NAV_LINKS.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="whitespace-nowrap px-1 text-sm font-medium text-paper-dim transition-colors duration-200 hover:text-paper md:text-[15px]"
            >
              {label}
            </a>
          ))}
          <Link
            to="/docs"
            className="whitespace-nowrap px-1 text-sm font-medium text-paper-dim transition-colors duration-200 hover:text-paper md:text-[15px]"
          >
            Docs
          </Link>
        </div>
        <div className="order-2 ml-auto flex items-center gap-3 md:order-3 md:ml-0">
          {/* Between md and lg the nav is a single row and the full set
              (brand + 5 links + badge + CTA) overflows the viewport by ~42px;
              this 72px badge is the cheapest thing to drop, and the hero's
              trust line still states the network. Two-row layout below md and
              the roomier row at lg both keep it. */}
          <span className="hidden rounded-[2px] border border-rule px-2 py-0.5 font-mono text-[11px] uppercase tracking-widest text-paper-dim min-[480px]:inline-block md:hidden lg:inline-block">
            {NETWORK}
          </span>
          <Link
            to="/app"
            className="shrink-0 whitespace-nowrap rounded-[2px] bg-seal px-4 py-2 text-sm font-bold text-on-seal transition duration-200 hover:bg-seal-hi active:scale-[0.98]"
          >
            Launch app
          </Link>
        </div>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <header className="relative">
      <div className="relative mx-auto max-w-6xl overflow-hidden px-6 pb-24 pt-20 md:pb-28 md:pt-28">
        <div className="anim-float pointer-events-none absolute -right-[3%] top-6 hidden h-[420px] w-[56%] lg:block">
          <HeroPayoffArt className="h-full w-full max-w-none opacity-90 [mask-image:radial-gradient(115%_125%_at_72%_36%,black_36%,transparent_80%)]" />
        </div>
        <div className="relative z-10">
          <h1 className="anim-rise font-display text-[clamp(2.6rem,4.5vw,4.1rem)] font-extrabold leading-[1.06] tracking-[-0.02em]">
            <span className="block">Options, fully collateralized.</span>
            <span className="block text-seal">In sBTC or STX.</span>
          </h1>
          <div className="mt-10 grid items-start gap-12 md:mt-12 lg:grid-cols-[7fr_5fr] lg:gap-16">
            <div>
              <p className="anim-rise anim-rise-2 max-w-[52ch] text-xl leading-relaxed text-paper-dim">
                Every contract is backed in full by collateral locked on-chain, in sBTC or
                native STX. No margin calls, no liquidations, nothing to go insolvent.
              </p>
              <div className="anim-rise anim-rise-3 mt-9 flex flex-col items-stretch gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
                <SealButton to="/app" className="justify-center sm:justify-start">Open the markets</SealButton>
                <OutlineButton href="#how-it-works" className="justify-center sm:justify-start">
                  How it works
                </OutlineButton>
              </div>
              <p className="anim-rise anim-rise-3 mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-paper-dim">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-gain" aria-hidden /> Live on Stacks {NETWORK}
                </span>
                <span aria-hidden>·</span>
                <span>Settles in sBTC or native STX</span>
                <span aria-hidden>·</span>
                <span>Non-custodial</span>
              </p>
            </div>
            <div className="anim-rise anim-rise-3 relative lg:-mt-16">
              <PayoffDemo />
            </div>
          </div>
        </div>
      </div>

      <GuillocheBand animate className="block h-28 w-full md:h-36" />
      <Rule double />
    </header>
  );
}

const CLAIMS: { t: string; d: string }[] = [
  { t: "No margin calls", d: "Collateral is locked once, in full, the moment an option is written. Nothing can demand more later." },
  { t: "No liquidation engine", d: "There is no position to liquidate, no keeper race, no cascade. The machinery that makes derivatives dangerous simply is not here." },
  { t: "One price, once", d: "A single settlement price per series, derived on-chain from DIA's feeds after expiry. It can only ever affect its own series." },
  { t: "Nothing to go insolvent", d: "The holder's payoff and the writer's leftover are two cuts of one escrow. They sum to the collateral. Exactly, every time." },
];

/* Scroll-driven emphasis: each claim brightens as it crosses the viewport's
   middle band (Opyn-style pedagogy, engraved execution). Reduced motion or no
   IntersectionObserver: everything stays lit. */
function ClaimItem({ t, d }: { t: string; d: string }) {
  const ref = useRef<HTMLLIElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), {
      rootMargin: "-36% 0px -36% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <li
      ref={ref}
      className="border-t border-rule py-9 transition-opacity duration-300"
      style={{ opacity: on ? 1 : 0.6 }}
    >
      <h3 className="flex items-center gap-3 font-display text-2xl font-bold md:text-3xl">
        <span
          className={`inline-block h-2.5 w-2.5 shrink-0 transition-colors duration-300 ${on ? "bg-seal" : "bg-rule"}`}
          aria-hidden
        />
        {t}
      </h3>
      <p className="mt-3 max-w-[52ch] text-paper-dim">{d}</p>
    </li>
  );
}

function Invariant() {
  return (
    <section id="why" aria-labelledby="invariant" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24 md:py-32">
      <div className="grid gap-14 md:grid-cols-[5fr_6fr] md:gap-20">
        <div className="self-start md:sticky md:top-28">
          <SectionMark />
          <h2 id="invariant" className="font-display text-[clamp(1.8rem,3.5vw,2.6rem)] font-bold">
            Solvent by construction
          </h2>
          <p className="mt-6 max-w-[52ch] text-paper-dim">
            Every option locks its maximum possible payout as collateral the moment it is
            written. From that one constraint, everything dangerous falls away.
          </p>
          <p className="tnum mt-8 border-t border-rule pt-6 text-lg">
            payoff + leftover <span className="text-seal">=</span> collateral
          </p>
        </div>
        {/* the closing hairline is a terminator rule, not a claim - it sits
            outside the list so the list contains only <li> (a11y: axe "list") */}
        <div className="md:pt-1">
          <ul>
            {CLAIMS.map((c) => (
              <ClaimItem key={c.t} t={c.t} d={c.d} />
            ))}
          </ul>
          <div className="border-t border-rule" role="presentation" />
        </div>
      </div>
    </section>
  );
}

/* A real sequence - the numbers carry information, so they're earned. */
const STEPS: { n: string; t: string; d: string }[] = [
  { n: "I", t: "Write", d: "Lock collateral in sBTC or STX. Receive the option and the obligation as separate, tradable positions." },
  { n: "II", t: "Trade", d: "Sell the option for premium on the on-chain order book, or peer-to-peer. Partial fills supported." },
  { n: "III", t: "Settle", d: "After expiry, measured in Bitcoin blocks, one settlement price is recorded per series from DIA's on-chain feeds." },
  { n: "IV", t: "Exercise & reclaim", d: "The holder takes the payoff, the writer reclaims the rest. The two always sum to the escrow." },
];

function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how" className="scroll-mt-20 border-t border-rule bg-ink-2">
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <Reveal>
          <SectionMark />
          <h2 id="how" className="font-display text-[clamp(1.8rem,3.5vw,2.6rem)] font-bold">
            The life of a contract
          </h2>
        </Reveal>
        <ol className="mt-14 grid gap-px overflow-hidden rounded-[2px] border border-rule bg-rule md:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.n} className="relative overflow-hidden bg-ink-2">
              <span
                className="pointer-events-none absolute -right-1 -top-4 select-none font-display text-[92px] font-bold leading-none text-gilt opacity-[0.07]"
                aria-hidden
              >
                {s.n}
              </span>
              <Reveal delay={i * 80} className="h-full p-6 sm:p-7">
                <span className="font-display text-sm font-bold text-seal" aria-hidden>
                  {s.n}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold">{s.t}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-paper-dim">{s.d}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const FAQS: { q: string; a: string }[] = [
  {
    q: "What exactly can I lose?",
    a: "If you buy an option, at most the premium you paid. If you write one, at most the collateral you lock when writing; the amount is shown before you sign, and nothing can increase it afterward. There are no margin calls and no liquidations.",
  },
  {
    q: "What is a capped call?",
    a: "A call whose payout stops at a cap above the strike. Capping the upside is what lets the full payout be locked as cash collateral up front; it is the same payoff as a call spread, and it is why Covault can never be undercollateralized.",
  },
  {
    q: "How is the premium decided?",
    a: "By the market, not the protocol. Writers list their options at a price of their choosing on the built-in order book, and buyers fill the offers they like. Covault never sets or suggests a price.",
  },
  {
    q: "Where does the settlement price come from?",
    a: "Each series records one settlement price after it expires at a Bitcoin block height. The price is derived on-chain from DIA's BTC/USD and STX/USD feeds, and anyone can trigger it. It is taken when the first settlement lands, so settle promptly after expiry; the Settlement page in the docs explains the timing. A wrong price can only ever affect its own series.",
  },
  {
    q: "Which assets can collateralize a series?",
    a: "sBTC (Bitcoin on Stacks) or native STX, chosen when the series is created. Payoffs settle in the same asset that was locked.",
  },
  {
    q: "What does it cost to use?",
    a: "There is no protocol fee today. The contract supports a taker fee on order-book fills, hard-capped at 5% and currently set to zero. Writing, exercising, and reclaiming are never charged. You only ever pay the network's transaction fee.",
  },
  {
    q: "Do I need to exercise manually?",
    a: "After settlement, exercising and reclaiming are open forever. There is no deadline race. Holders claim their payoff and writers reclaim their leftover whenever they choose.",
  },
];

/* Accordion card in the soft-surface idiom: no border - a faint top-lit wash
   defines the plane; it brightens on hover and the answer's height animates
   (grid-rows 0fr -> 1fr, so it works without measuring). */
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div
      className={`rounded-[2px] bg-linear-to-b transition-colors duration-300 ${
        open ? "from-paper/[0.07] to-paper/[0.02]" : "from-paper/[0.045] to-paper/[0.01] hover:from-paper/[0.07]"
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="group flex w-full cursor-pointer items-start justify-between gap-6 px-6 py-5 text-left"
      >
        <span className="font-display text-lg font-bold leading-snug text-paper/85 transition-colors duration-200 group-hover:text-paper">
          {q}
        </span>
        <ChevronDown
          size={18}
          aria-hidden
          className={`mt-1 shrink-0 transition-transform duration-300 ${open ? "rotate-180 text-seal" : "text-paper-dim"}`}
        />
      </button>
      <div
        id={id}
        role="region"
        className="grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <p
            className={`max-w-[65ch] px-6 pb-6 text-paper-dim transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
          >
            {a}
          </p>
        </div>
      </div>
    </div>
  );
}

function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20 border-t border-rule bg-ink-2">
      <Reveal className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <div className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionMark />
            <h2 id="faq-heading" className="font-display text-[clamp(1.8rem,3.5vw,2.6rem)] font-bold">
              Questions, answered
            </h2>
            <p className="mt-5 max-w-[38ch] text-paper-dim">
              Still have something specific in mind? Ask us directly, and the contract
              itself is small enough to read in one sitting.
            </p>
            <a
              href={X_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-medium text-paper underline decoration-rule underline-offset-4 transition-colors duration-200 hover:text-seal-hi pointer-coarse:min-h-11"
            >
              Message us on X <ArrowUpRight size={15} aria-hidden />
            </a>
          </div>
          <div className="space-y-2.5">
            {FAQS.map((f) => (
              <FaqItem key={f.q} q={f.q} a={f.a} />
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Closing() {
  return (
    <section className="relative border-t border-rule">
      <Reveal className="mx-auto max-w-6xl px-6 py-24 text-center md:py-32">
        <GuillocheBand className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full opacity-50" />
        <SectionMark center />
        <h2 className="font-display text-[clamp(2rem,4.5vw,3.2rem)] font-extrabold">
          Write your first covered option.
        </h2>
        <p className="mx-auto mt-6 max-w-[52ch] text-paper-dim">
          Earn premium on idle sBTC, or buy downside protection with risk you can read off the
          contract, to the unit.
        </p>
        <div className="mt-10 flex justify-center px-2">
          <SealButton to="/app" className="w-full justify-center sm:w-auto">Open the markets</SealButton>
        </div>
      </Reveal>
    </section>
  );
}

/* The footer is a sibling of <main>, not nested inside a <section>: only a
   top-level <footer> earns the contentinfo landmark. */
function LandingFooter() {
  return (
    <footer className="border-t border-rule">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="grid gap-10 md:grid-cols-[2fr_1fr]">
            <div>
              <span className="inline-flex items-center gap-2.5 font-display text-xl font-bold">
                <BrandMark className="h-[26px] w-[26px]" />
                <span>
                  Co<span className="text-seal">vault</span>
                </span>
              </span>
              <p className="mt-3 max-w-[42ch] text-sm text-paper-dim">
                A fully-collateralized options clearinghouse on Stacks. Solvent by
                construction: every payoff is capped at its locked collateral.
              </p>
            </div>
            <nav aria-label="Protocol">
              <h3 className="font-display text-sm font-bold">Protocol</h3>
              <ul className="mt-3 space-y-2 text-sm text-paper-dim">
                <li><Link to="/app" className="hover:text-paper">Markets</Link></li>
                <li><Link to="/app/portfolio" className="hover:text-paper">Portfolio</Link></li>
                <li><Link to="/docs" className="hover:text-paper">Documentation</Link></li>
                <li><a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-paper">Source code</a></li>
                <li><a href={X_URL} target="_blank" rel="noreferrer" className="hover:text-paper">X</a></li>
              </ul>
            </nav>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-6 text-xs text-paper-dim">
            <span>{NETWORK === "testnet" ? "Testnet software. " : ""}Not investment advice.</span>
            <span>Built on Stacks, settled in sBTC or STX.</span>
          </div>
        </div>
    </footer>
  );
}

export function Landing() {
  return (
    <div id="top" className="min-h-dvh">
      <LandingNav />
      <main>
        <Hero />
        <Invariant />
        <HowItWorks />
        <div id="product" className="scroll-mt-20">
          <ProductShowcase />
        </div>
        <Faq />
        <Closing />
      </main>
      <LandingFooter />
    </div>
  );
}
