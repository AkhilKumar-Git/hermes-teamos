import Link from "next/link";
import { teammatesSeed } from "@/data/teammates";
import { computeFlags } from "@/lib/flags";

const liveCapabilities = [
  { number: "01", title: "Assign real material", copy: "Send a YouTube lesson or document. Hermes stores the source, rubric, deadline, and teammate context as one durable assignment." },
  { number: "02", title: "Test applied understanding", copy: "A source-grounded chat probes decisions, edge cases, and verification—not trivia or self-reported confidence." },
  { number: "03", title: "Turn proof into action", copy: "Readiness scores, coaching notes, spaced repetition, founder alerts, and evaluation cases land automatically." },
];

const roadmap = [
  { phase: "Now", title: "Living Player Cards", copy: "Durable evidence across learning, execution, publishing, coaching, and exceptions." },
  { phase: "Next", title: "Cross-tool work signals", copy: "Bring delivery evidence from the tools where work already happens, with teammate consent and clear provenance." },
  { phase: "Later", title: "Autonomous team coaching", copy: "A manager copilot that spots readiness gaps early, assembles specialists, and escalates only true exceptions." },
];

export default function Home() {
  const teammates = teammatesSeed.teammates;
  return (
    <main className="launch-page">
      <nav className="launch-nav landing-reveal">
        <Link className="brand-mark" href="/"><span className="brand-sigil">H</span><span>Hermes</span></Link>
        <span className="nav-context">Employee intelligence for lean teams</span>
        <div className="landing-nav-links"><a href="#how-it-works">How it works</a><a href="#roadmap">Roadmap</a></div>
        <Link className="nav-cta" href="/founder">Enter live workspace <span>→</span></Link>
      </nav>

      <section className="launch-hero landing-hero">
        <div className="hero-copy landing-reveal landing-delay-1">
          <div className="landing-status"><i className="signal-green" /> Live product · real workflows</div>
          <p className="kicker">TeamOS / Founder intelligence</p>
          <h1>Know what your team can <em>actually</em> do.</h1>
          <p className="hero-subcopy">Hermes turns learning, work, and coaching into living evidence. So founders can see who is ready, where support is needed, and what should happen next—without adding another reporting ritual.</p>
          <div className="hero-actions"><Link className="dark-button" href="/founder">Explore the command room <span>→</span></Link><Link className="text-button" href="/teammate/ananya">Try the teammate flow <span>↗</span></Link></div>
          <div className="hero-proof-row"><span><b>Source-grounded</b> learning checks</span><span><b>Durable</b> Player Cards</span><span><b>Exception-only</b> escalation</span></div>
        </div>

        <div className="hero-visual landing-reveal landing-delay-2" aria-label="A living readiness signal updating from evidence">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="signal-core landing-pulse"><span>88</span><small>ready</small></div>
          <div className="floating-note note-one landing-float"><i className="signal-green" /> Evidence captured</div>
          <div className="floating-note note-two landing-float-alt"><span>Assignment</span> → chat → Player Card</div>
          <div className="landing-radar-line" />
        </div>
      </section>

      <section className="loop-strip landing-ticker" aria-label="Hermes product loop"><span>Assign</span><i>→</i><span>Ground</span><i>→</i><span>Test</span><i>→</i><span>Coach</span><i>→</i><span>Escalate exceptions</span><p>Proof, not performance theatre.</p></section>

      <section className="landing-problem">
        <p className="kicker">The management gap</p>
        <div className="landing-problem-grid"><h2>Most team systems track activity.<br />Hermes tracks <em>readiness.</em></h2><div><p>Lean teams cannot afford to discover a capability gap after the client call, launch, or deadline.</p><p>Hermes creates a continuous loop between what someone learns, how they apply it, the support they need, and the decisions a founder has to make.</p></div></div>
      </section>

      <section className="landing-workflow" id="how-it-works">
        <div className="landing-section-head"><div><p className="kicker kicker-lime">Working today</p><h2>One loop. Three useful outcomes.</h2></div><p>This is already executable in the demo—not a future-state mockup.</p></div>
        <div className="landing-capability-grid">{liveCapabilities.map((item) => <article className="landing-capability" key={item.number}><span>{item.number}</span><div className="capability-motion"><i /><i /><i /></div><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div>
        <div className="landing-flow-proof"><div><span className="mini-label">Current production loop</span><strong>YouTube / document</strong></div><i>→</i><div><span className="mini-label">Grounded interaction</span><strong>Readiness chat</strong></div><i>→</i><div><span className="mini-label">Durable intelligence</span><strong>Player Card</strong></div><i>→</i><div><span className="mini-label">Founder action</span><strong>Coach or escalate</strong></div></div>
      </section>

      <section className="live-team" id="team">
        <div className="section-intro"><div><p className="kicker">Live demo environment</p><h2>See both sides of the system.</h2></div><p>Enter as the founder to inspect team intelligence, or as a teammate to experience the learning and publishing loops.</p></div>
        <div className="team-card-grid"><Link className="command-card command-card-main" href="/founder"><div className="command-card-top"><span className="mini-label">Founder view</span><span className="arrow-disc">↗</span></div><h3>The command room</h3><p>Readiness, risks, traces, coaching actions, alerts, and evaluation loops.</p><div className="mini-chart" aria-hidden="true"><span /><span /><span /><span /><span /></div></Link>{teammates.map((teammate) => { const flags = computeFlags(teammate); return <Link className="command-card" href={`/teammate/${teammate.id}`} key={teammate.id}><div className="command-card-top"><span className={`avatar avatar-${teammate.id}`}>{teammate.name.slice(0, 1)}</span><span className={`status-chip ${flags.length ? "status-attention" : "status-ready"}`}><i />{flags.length ? `${flags.length} signals` : "On track"}</span></div><h3>{teammate.name}</h3><p>{teammate.currentRole}</p><div className="card-signal"><strong>{teammate.latestReadinessScore ?? "—"}</strong><span>Readiness</span><i>→</i></div></Link>})}</div>
      </section>

      <section className="landing-roadmap" id="roadmap">
        <div className="landing-section-head"><div><p className="kicker kicker-lime">Where TeamOS goes next</p><h2>From evidence layer<br />to operating system.</h2></div><p>We are starting with high-trust readiness loops, then expanding into the intelligence and orchestration layer for lean organizations.</p></div>
        <div className="landing-roadmap-list">{roadmap.map((item, index) => <article key={item.phase}><span>{item.phase}</span><div className="roadmap-index">0{index + 1}</div><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div>
      </section>

      <section className="landing-cta"><div className="landing-cta-orbit" aria-hidden="true"><span /><span /></div><p className="kicker kicker-lime">Test the product</p><h2>Don’t take the promise on faith.<br />Run the loop.</h2><p>Assign material, complete a grounded check, and watch the evidence land in the founder workspace.</p><div><Link className="lime-button" href="/founder/assign">Create a live assignment <span>→</span></Link><Link className="landing-ghost-link" href="/ops">Inspect operations & evals ↗</Link></div></section>

      <footer className="launch-footer"><span>HERMES / TEAMOS</span><p>Living employee intelligence for teams that move.</p><div><a href="#how-it-works">Product</a><a href="#roadmap">Roadmap</a><Link href="/founder">Open workspace →</Link></div></footer>
    </main>
  );
}
