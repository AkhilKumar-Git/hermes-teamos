import { NextRequest, NextResponse } from "next/server";
import { api, convexClient } from "@/lib/convex";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const mission = String(body.mission || "").trim();
    const tools = Array.isArray(body.tools) ? body.tools.map(String).filter(Boolean) : [];
    const guardrails = Array.isArray(body.guardrails) ? body.guardrails.map(String).filter(Boolean) : [];
    if (!name || !mission || !tools.length || !guardrails.length) return NextResponse.json({ error: "name, mission, at least one tool, and at least one guardrail are required" }, { status: 400 });
    const id = await convexClient().mutation(api.operations.createAgentRole, { name, mission, tools, guardrails });
    return NextResponse.json({ role: { _id: id, name, mission, tools, guardrails, isActive: true } }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "role_creation_failed" }, { status: 500 });
  }
}
