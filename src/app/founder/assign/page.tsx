import Link from "next/link";
import { LearningAssignmentForm } from "@/components/LearningAssignmentForm";
import { api, convexClient } from "@/lib/convex";

export const dynamic = "force-dynamic";

export default async function AssignLoopPage() {
  const cards = await convexClient().query(api.operations.listPlayerCards);
  const teammates = cards.map(({ teammate }) => ({ slug: teammate.slug, name: teammate.name, currentRole: teammate.currentRole }));
  return (
    <main className="assign-page">
      <header className="assign-nav">
        <Link className="brand-mark" href="/founder"><span className="brand-sigil">H</span><span>Hermes</span></Link>
        <Link className="text-button" href="/founder">← Back to command room</Link>
      </header>
      <section className="assign-shell">
        <div className="assign-intro">
          <p className="kicker">New readiness loop</p>
          <h1>Assign once.<br />Watch proof land.</h1>
          <p>The material appears in the teammate portal instantly. Their chat coach uses the transcript saved in Convex plus your rubric. The completed conversation becomes a Player Card signal.</p>
          <div className="loop-outline" aria-label="Assignment loop steps">
            <span className="is-current">01 <b>Founder assigns real material</b></span>
            <span>02 <b>Teammate learns + talks it through</b></span>
            <span>03 <b>Hermes grades and writes the Player Card</b></span>
          </div>
        </div>
        <LearningAssignmentForm teammates={teammates} />
      </section>
    </main>
  );
}
