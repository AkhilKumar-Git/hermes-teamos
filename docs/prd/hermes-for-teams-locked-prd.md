# Hermes for Teams / TeamOS Locked PRD

> **For Hermes:** Use this as the source-of-truth scope for the first build. Do not expand into Jira/GitHub/hiring/performance-review execution during MVP. Those are vision-layer/demo-ending items only.

**Goal:** Build a working voice-first employee intelligence layer that acts like an autonomous founder/manager copilot for lean startups and agencies.

**One-line promise:** Hermes for Teams is an active agent loop for employee readiness: assign, verify, coach, score, nudge, and escalate — creating a living Player Card instead of a passive dashboard.

**Hero feature:** Voice Coaching & Readiness Check.

**Second feature:** Founder/company-style LinkedIn Rewrite Engine with cadence tracking.

**Primary buyer:** Founders and agency owners at lean startups/agencies.

**Primary pain:** Managers do not know whether people actually learned assigned material, hate manually reminding people, and struggle with inconsistent public content from the team.

---

## Product Positioning

Hermes for Teams is an autonomous founder/manager copilot that creates a living employee intelligence layer.

The MVP proves this through two loops:

1. Learning/readiness loop: assign material → voice check-in → grade understanding → correct gaps → write coaching notes → update Player Card → nudge/escalate.
2. Content/output loop: draft → rewrite in teammate/company/founder-aligned voice → explain changes → track publishing cadence → update Player Card → nudge/escalate.

The system is not positioned as HR surveillance or performance review automation. Use language like readiness, coaching, growth, confidence-to-apply, and founder-reviewed intelligence.

---

## Demo Non-Negotiables

The demo must show both features end-to-end:

1. Employee touchpoint/interface.
2. Founder/manager view.
3. Real data written to Convex.
4. Player Card updated from the agent loop.
5. Live or live-computed flagging.
6. Functional wow over dashboard polish.

If something breaks:

- Voice transcript can be replaced with a pre-captured transcript only as worst-case fallback.
- Content rewriting can be simulated if needed.
- Telegram can be replaced by generated message preview if Bot API fails.

---

## Feature 1: Voice Coaching & Readiness Check

### Purpose

The founder assigns a learning artifact and gets a confidence-to-apply signal showing whether the teammate can be trusted with a real project involving that skill.

### Learning Artifact Inputs

Accept one of:

- YouTube link.
- Video transcript.
- SRT file.
- Markdown document with reference material.

The founder also provides a markdown question/rubric bank containing:

- Why/what/how questions.
- Ideal answers.
- Nudge patterns.
- Point-add/point-remove rubric.
- Misunderstanding correction patterns.

### Voice Agent Personality

For demo, the agent should feel like Akhil/BuildableLabs coaching the teammate: structured, fun, high-energy, brain-stretching.

Optional: use Akhil's cloned voice if ready. Do not block MVP on cloning.

### Conversation Behavior

The call should be 1–2 minutes for demo reliability.

Preferred flow:

1. Greet teammate by name.
2. State assigned material/topic.
3. Ask a why question.
4. Ask a what/how application question.
5. Probe edge case / “why this, not that?”
6. Identify a misunderstanding.
7. Correct it.
8. Ask a brief follow-up to check whether correction landed.
9. End with “I’ll turn this into your readiness score and coaching notes.”

### Scoring Dimensions

Grade across:

- Fact recall.
- Why-it-matters understanding.
- Real-work application.
- Risks / misunderstanding detection.
- Ability to teach it back.
- Edge-case reasoning.
- Logic/reasoning quality.
- Directness vs. circumvention/faking.
- Thinking style.

### Score Bands

- 85+ = confident.
- 70–84 = partial understanding.
- <70 = needs follow-up.

Score is founder/manager-only.

Transcript and coaching notes are visible to teammate.

### Grading Output Schema

```json
{
  "score": 82,
  "band": "partial_understanding",
  "confidence_to_apply": "Can support a real project with human review",
  "summary": "Understands the big idea but needs more precision on implementation tradeoffs.",
  "strengths": ["Explains why the concept matters"],
  "gaps": ["Weak on edge cases and implementation sequencing"],
  "weaknesses": ["Tends to answer broadly before giving concrete examples"],
  "thinking_style": "Conceptual, pattern-first, needs more operational specificity",
  "logic_reasoning_score": 76,
  "directness_score": 81,
  "possible_circumvention": false,
  "misunderstandings_corrected": ["Confused X with Y; corrected during call"],
  "spaced_repetition_prompts": ["Ask again how X differs from Y in the next learning call"],
  "recommended_next_step": "Assign follow-up video and require one applied example before project deployment.",
  "coaching_notes_markdown": "# Coaching Notes..."
}
```

Do not store raw grading prompts.

Store transcript, score, grading JSON, coaching notes, and spaced-repetition prompts.

### After Bad Score

If <70:

- Notify founder.
- Mark “Needs human review.”
- Generate coaching notes markdown.
- Recommend follow-up video/material.
- Add corrected topics to future spaced-repetition prompts.

---

## ElevenLabs Integration Decision

Verified from ElevenLabs docs:

- ElevenLabs widget can be embedded with:

```html
<elevenlabs-convai agent-id="agent_id"></elevenlabs-convai>
<script src="https://unpkg.com/@elevenlabs/convai-widget-embed" async type="text/javascript"></script>
```

- The widget supports dynamic variables, e.g. teammate name and assignment metadata.
- The widget supports runtime overrides including `override-prompt`, `override-first-message`, and `override-voice-id`.
- Widgets currently require public agents with authentication disabled, but allowed domains can be configured.
- ElevenLabs supports post-call webhooks, including `post_call_transcription`, after call analysis is complete.
- Webhooks should return HTTP 200 and can be verified using HMAC signature via `elevenlabs-signature`.

### Recommended Demo Path

Use ElevenLabs Conversational AI widget, not hand-rolled STT/TTS.

Use:

- A single base “Hermes Readiness Coach” public agent.
- Widget dynamic variables for teammate name, assignment ID, video title, and Player Card context.
- Runtime prompt override if enabled, containing the current teammate soul.md + transcript/rubric summary.
- Post-call transcription webhook to Next.js API route or Convex HTTP action.
- OpenAI grading after webhook arrives.

### Fallback Path

If runtime prompt override is unreliable:

- Preconfigure one demo agent with the demo transcript/rubric in the knowledge base.
- Use dynamic variables only for teammate name and assignment ID.
- Grade via post-call webhook.

If webhook fails:

- Use a “Complete demo call” fallback button that submits a seeded transcript to the same grading function.
- Keep grading and Player Card update real.

---

## Feature 2: Founder/Brand-Driven LinkedIn Rewrite Engine

### Purpose

Help teammates publish more consistent, company-aligned LinkedIn content that builds personal brand, company brand, and sales credibility.

### Inputs

- Teammate original draft.
- Persona lean chosen during onboarding:
  - builder-in-public
  - technical educator
  - operator/founder
  - contrarian analyst
  - customer storyteller
- Teammate creator references they follow.
- Company voice/values doc.
- Founder/marketing team suggestions.

### Output

- Rewritten LinkedIn post.
- Explanation of what changed and why.
- Suggested image concept for the post.
- Distribution-readiness score delta.

Do not call this “virality delta” in UI.

Use:

- “Distribution-readiness score.”
- “Post quality delta.”
- Subscores:
  - hook strength
  - specificity
  - clarity
  - credibility
  - CTA strength
  - founder/company voice match

### Publishing Logic

Published count only increments when teammate shares a LinkedIn post link and the agent verifies that the LinkedIn post content matches the rewritten/accepted content.

For MVP if LinkedIn verification is too slow:

- Teammate pastes post URL.
- App stores URL.
- Mark as “verified manually/simulated” only if needed, clearly labeled.

### Cadence Logic

- Monthly target is per teammate.
- Monthly post bar tracks marked published posts.
- “Posting: behind pace” triggers when no published post exists in X days.
- “Content: awaiting publish” triggers when a rewritten/accepted post is not published within the configured window.

---

## Player Card

Founder-only for MVP.

No teammate self-view for demo.

### MVP Sections

- Teammate profile header.
- Role / persona lean / monthly post target.
- Current readiness score.
- Readiness band.
- Learning status.
- Latest voice check-in summary.
- Transcript link/view.
- Coaching notes link/view.
- Spaced repetition topics.
- Content cadence bar.
- Latest rewrite before/after.
- Distribution-readiness delta.
- Published/unpublished state.
- Active flags.
- Mocked v2 signals clearly labeled:
  - Jira velocity.
  - GitHub/passive POCs.
  - Skill graph/project fit.

### Demo Profiles

1. Ananya — clean/on-track.
   - Recent voice check-in.
   - Score 88+.
   - Posting on pace.
   - No active flags.

2. Vatsal — double flagged.
   - Learning overdue.
   - Posting behind pace.
   - Founder escalation visible.

3. Aditi — low score but on-time.
   - Recent voice check-in.
   - Score <70.
   - Needs follow-up/human review.
   - Useful edge case if time permits.

---

## Core Data Model

Canonical object: `teammate`.

Player Card is the rendered intelligence layer over teammate-linked events.

### `teammates`

- name
- role
- personaLean
- monthlyPostTarget
- maxDaysWithoutPost
- founderNotes
- soulMarkdown
- createdAt

### `learningAssignments`

- teammateId
- videoUrl
- videoTitle
- sourceType: youtube | transcript | srt | markdown
- sourceTranscript
- rubricMarkdown
- assignedAt
- expectedCompleteBy
- status: assigned | in_progress | completed | overdue | needs_review

### `voiceCheckins`

- teammateId
- assignmentId
- elevenLabsConversationId
- transcript
- score
- band
- gradingJson
- coachingNotesMarkdown
- spacedRepetitionPrompts
- createdAt

### `contentDrafts`

- teammateId
- originalDraft
- acceptedDraft
- rewrittenDraft
- personaLean
- styleInputs
- scoresBefore
- scoresAfter
- explanation
- suggestedImageConcept
- status: drafted | rewritten | accepted | published
- linkedInUrl
- createdAt
- acceptedAt
- publishedAt

### `flags`

For MVP, compute live via Convex function instead of persisting flag history.

Computed flags:

- Learning: overdue
- Learning: low confidence
- Learning: needs human review
- Posting: behind pace
- Content: awaiting publish
- Coach: needs follow-up

Flag history is not required for MVP.

---

## Telegram

Outbound only.

No reply handling.

Founder chat is known.

Teammates use web interface; no teammate Telegram IDs required for MVP unless available.

### Message Types

1. Assignment nudge to teammate if chat exists, otherwise portal copy.
2. Overdue learning reminder.
3. Founder learning escalation.
4. Content cadence reminder.
5. Founder content escalation.

### Founder Escalation Must Include

- Teammate name.
- Reason.
- Latest score/status.
- Link to Player Card.
- Recommended action.

Tone: human, direct, Hermes-brained.

---

## Nudge Copy

### Assignment Nudge

“Hey {{name}} — Akhil assigned you a quick readiness check on **{{videoTitle}}**. Watch/read the material, then do a 2-minute voice check-in with Hermes. Goal: make sure you can actually apply this, not just remember it. Start here: {{link}}”

### Learning Reminder

“Quick poke, {{name}} — your readiness check for **{{videoTitle}}** is still open. Hermes needs one short voice conversation to close the loop. Do it here: {{link}}”

### Founder Learning Escalation

“Learning flag: {{name}} has not completed **{{videoTitle}}** by the expected window. Status: Learning overdue. Recommended action: either nudge personally or reassign/simplify the material. Player Card: {{link}}”

### Low Confidence Escalation

“Readiness flag: {{name}} scored {{score}} on **{{skill/topic}}**. Band: {{band}}. Main gap: {{topGap}}. Recommended next step: {{recommendedNextStep}}. Player Card: {{link}}”

### Content Reminder

“Hey {{name}} — your rewritten LinkedIn post is ready but not published yet. You’re behind your cadence window. Review, edit if needed, and paste the LinkedIn URL once it’s live: {{link}}”

### Founder Content Escalation

“Posting flag: {{name}} has no published post in the last {{xDays}} days. Status: Posting behind pace. Latest rewrite is still unpublished. Player Card: {{link}}”

---

## Demo Script

1. Akhil logs in as founder.
2. Founder sees Player Cards for Ananya, Vatsal, Aditi.
3. Vatsal is already double-flagged from live-computed Convex timestamps.
4. Founder assigns a learning artifact to Ananya or Aditi.
5. Teammate opens portal voice widget.
6. 1–2 minute voice readiness check happens.
7. Transcript arrives via webhook or fallback transcript submission.
8. OpenAI grades transcript.
9. Player Card updates with readiness score, summary, coaching notes, and next steps.
10. Teammate enters LinkedIn draft.
11. Hermes rewrites in blended teammate/company/founder voice.
12. UI shows before/after, explanation, image suggestion, and distribution-readiness score delta.
13. Published toggle/URL state updates cadence.
14. Founder view shows active intelligence, not static dashboard.
15. End with future Team OS: Jira/GitHub signals, skill graph, project/pod matching, hiring benchmark — clearly marked roadmap.

---

## Future Team OS Direction

Not MVP execution, but pitch-ending vision:

Hermes for Teams becomes a living employee intelligence layer that understands:

- What someone has learned.
- What they can apply.
- What they have shipped.
- Where they are improving.
- Where they need coaching.
- Who is ready for which project.
- Which pod can execute with low ramp-up anxiety.

Core future concept:

- Skill claimed.
- Skill learned.
- Skill demonstrated.
- Skill trusted.

Avoid creepy positioning. Frame as mutual benefit:

- Employees get clearer coaching and growth paths.
- Founders get less anxiety assigning work.
- Teams get better project fit.
- Agencies get client trust artifacts.

Use founder-reviewed, auditable intelligence — not black-box HR judgment.

---

## Final Build Decisions

Recommendations accepted and locked:

1. Learning artifact input: accept YouTube URL, transcript, SRT, or markdown. For demo reliability, immediately extract/cache the YouTube transcript and use the cached transcript as the grading/voice grounding source. Do not rely on live YouTube extraction during the stage demo.
2. Voice: ElevenLabs widget with dynamic variables and prompt override where available.
3. Webhook: Next.js API route first, then Convex mutation.
4. Flag logic: computed Convex query/action, no persisted flag history for MVP.
5. Content publishing: teammate pastes LinkedIn URL; store it. If verification is too slow, mark verification as manual/simulated and label clearly.
6. Demo profiles: seed Ananya, Vatsal, and Aditi; rely on Ananya + Vatsal if time is tight.
7. Posting cadence default: `maxDaysWithoutPost = 7` unless overridden per teammate.
8. Teammate onboarding must include current role.

## Remaining Inputs Needed From Akhil

1. Demo learning artifact: transcript, SRT, or markdown.
2. Reference questionnaire/rubric markdown.
3. Company voice/values doc.
4. 3–5 style reference posts or creator examples.
5. Teammate onboarding values for Ananya, Vatsal, and Aditi, including current role.
6. ElevenLabs agent ID once created.
7. ElevenLabs webhook secret once configured.
