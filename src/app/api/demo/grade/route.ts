import { NextRequest, NextResponse } from "next/server";
import { gradeTranscript } from "@/lib/grading";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const result = await gradeTranscript({ transcript: body.transcript || "", teammateName: body.teammateName });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown grade failure";
    console.error("TeamOS grade failure", { message });
    return NextResponse.json({ error: "grade_failed", detail: message }, { status: 502 });
  }
}
