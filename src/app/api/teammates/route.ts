import { NextRequest, NextResponse } from "next/server";
import { api, convexClient } from "@/lib/convex";

const personaLeans = new Set([
  "builder-in-public",
  "technical educator",
  "operator/founder",
  "contrarian analyst",
  "customer storyteller",
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const personaLean = String(body.personaLean || "");
    if (!personaLeans.has(personaLean)) {
      return NextResponse.json({ error: "Choose a creator persona for the new teammate." }, { status: 400 });
    }
    const monthlyPostTarget = Number(body.monthlyPostTarget);
    if (!Number.isInteger(monthlyPostTarget) || monthlyPostTarget < 0 || monthlyPostTarget > 31) {
      return NextResponse.json({ error: "Set a monthly post target between 0 and 31." }, { status: 400 });
    }
    const result = await convexClient().mutation(api.operations.createTeammate, {
      name: String(body.name || ""),
      currentRole: String(body.currentRole || ""),
      personaLean,
      monthlyPostTarget,
      currentSkillFocus: String(body.currentSkillFocus || ""),
      founderNotes: String(body.founderNotes || ""),
    });
    return NextResponse.json({ ok: true, teammate: result, portalUrl: `/teammate/${result.slug}` }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "teammate_create_failed" }, { status: 400 });
  }
}
