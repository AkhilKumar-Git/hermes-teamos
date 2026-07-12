import Link from "next/link";
import { api, convexClient } from "@/lib/convex";
import { scoreBand } from "@/lib/flags";

export const dynamic = "force-dynamic";

export default async function FounderPage() {
  const cards = await convexClient().query(api.operations.listPlayerCards);

  return (
    <main className="app-shell">
      <aside className="rail"><Link className="brand-mark" href="/"><span className="brand-sigil">T</span><span>TeamOS</span></Link><nav className="rail-nav" aria-label="Founder navigation"><a className="active" href="#overview">Overview</a><a href="#players">Player cards</a><a href="#loops">Coaching loops</a><a href="#roadmap">Roadmap</a></nav><div className="rail-bottom"><span className="avatar avatar-founder">A</span><div><strong>Akhil</strong><small>Founder mode</small></div></div></aside>
      <section className="app-main" id="overview"><header className="topbar"><div><p className="kicker">Sunday, 12 July</p><h1>Good morning, Akhil.</h1></div><div className="topbar-actions"><button className="search-trigger">⌘ K <span>Search team</span></button><Link className="dark-button" href="/founder/assign">Assign a loop <span>+</span></Link></div></header>
        <div className="content-wrap"><section className="command-hero"><div><p className="kicker">Founder signal</p><h2>Two loops need your attention.</h2><p>One teammate needs a human nudge. One needs coaching before she ships independently.</p></div><div className="command-hero-stat"><span>Team readiness</span><strong>78<span>/100</span></strong><small>Up 6 points this week</small></div></section>
        <section className="signal-summary" id="loops"><article><span className="signal-green" /><p>Operating clean</p><strong>1</strong><small>ready for applied work</small></article><article><span className="signal-amber" /><p>Loop stalled</p><strong>1</strong><small>needs a nudge today</small></article><article><span className="signal-red" /><p>Human review</p><strong>1</strong><small>requires coaching</small></article></section>
        <section className="workspace-heading" id="players"><div><p className="kicker">Player cards</p><h2>Intelligence you can act on.</h2></div><button className="quiet-button">Filter: all people <span>⌄</span></button></section>
        <div className="player-card-list">{cards.map(({ teammate, latestCheckin, flags }) => { const band = scoreBand(latestCheckin?.score).replaceAll("_", " "); return <Link className="player-row" href={`/founder/${teammate.slug}`} key={teammate._id}><div className={`avatar avatar-large avatar-${teammate.slug}`}>{teammate.name.slice(0, 1)}</div><div className="person-cell"><h3>{teammate.name}</h3><p>{teammate.currentRole}</p></div><div className="focus-cell"><span>Focus now</span><p>{teammate.currentSkillFocus}</p></div><div className="readiness-cell"><span>Readiness</span><strong>{latestCheckin?.score ?? "—"}</strong><p>{band}</p></div><div className="flags-cell">{flags.length ? flags.slice(0, 2).map((flag) => <span className="flag-chip" key={flag}><i />{flag.replace("Learning: ", "")}</span>) : <span className="flag-chip flag-chip-ok"><i />operating clean</span>}</div><span className="row-arrow">→</span></Link>})}</div>
        <section className="roadmap-strip" id="roadmap"><div><p className="kicker">The system expands</p><h2>From readiness signal to team operating system.</h2></div><div className="roadmap-points"><span>Skill graph</span><span>Project fit</span><span>Jira & GitHub signals</span></div></section></div>
      </section>
    </main>
  );
}
