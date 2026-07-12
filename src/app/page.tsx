import Link from "next/link";
import { teammatesSeed } from "@/data/teammates";
import { computeFlags } from "@/lib/flags";

export default function Home() {
  const teammates = teammatesSeed.teammates;
  return (
    <main className="launch-page">
      <nav className="launch-nav"><Link className="brand-mark" href="/"><span className="brand-sigil">H</span><span>Hermes</span></Link><span className="nav-context">for teams</span><Link className="nav-cta" href="/founder">Enter founder mode <span>→</span></Link></nav>
      <section className="launch-hero">
        <div className="hero-copy"><p className="kicker">TeamOS / Founder intelligence</p><h1>Know who is ready.<br /><em>Before</em> the work matters.</h1><p className="hero-subcopy">A living intelligence layer for lean teams. Hermes verifies learning by voice, coaches the gaps, and turns the signal into a Player Card you can act on.</p><div className="hero-actions"><Link className="dark-button" href="/founder">See the command view <span>→</span></Link><a className="text-button" href="#team">Explore live cards <span>↓</span></a></div></div>
        <div className="hero-visual" aria-label="Readiness signal visual"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="signal-core"><span>88</span><small>ready</small></div><div className="floating-note note-one"><i className="signal-green" /> Voice check complete</div><div className="floating-note note-two">Skill claimed <span>→</span> skill trusted</div></div>
      </section>
      <section className="loop-strip"><span>Assign</span><i>→</i><span>Listen</span><i>→</i><span>Coach</span><i>→</i><span>Trust</span><p>Not surveillance. A sharper growth loop.</p></section>
      <section className="live-team" id="team"><div className="section-intro"><p className="kicker">Live demo environment</p><h2>Three people. Three very different moments.</h2><p>Every card is a decision surface — not a passive report.</p></div><div className="team-card-grid"><Link className="command-card command-card-main" href="/founder"><div className="command-card-top"><span className="mini-label">Founder view</span><span className="arrow-disc">↗</span></div><h3>The command room</h3><p>See risks, readiness and next actions without chasing updates.</p><div className="mini-chart"><span /><span /><span /><span /><span /></div></Link>{teammates.map((teammate) => { const flags = computeFlags(teammate); return <Link className="command-card" href={`/teammate/${teammate.id}`} key={teammate.id}><div className="command-card-top"><span className={`avatar avatar-${teammate.id}`}>{teammate.name.slice(0, 1)}</span><span className={`status-chip ${flags.length ? "status-attention" : "status-ready"}`}><i />{flags.length ? `${flags.length} signals` : "On track"}</span></div><h3>{teammate.name}</h3><p>{teammate.currentRole}</p><div className="card-signal"><strong>{teammate.latestReadinessScore ?? "—"}</strong><span>Readiness</span><i>→</i></div></Link>})}</div></section>
      <footer className="launch-footer"><span>HERMES / TEAMOS</span><p>Founder-reviewed intelligence for teams that move.</p><Link href="/founder">Open workspace →</Link></footer>
    </main>
  );
}
