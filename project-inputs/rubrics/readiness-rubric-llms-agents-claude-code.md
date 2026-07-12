# Readiness Rubric — AI Coding Agents, Claude Code, LLMs/RAG/Agents

## Purpose

This rubric grades whether a teammate can be trusted to apply a newly learned AI/agent skill on a real project with appropriate supervision.

The score is not a trivia score.

It is a **confidence-to-apply score**.

## Score bands

- **85–100: Confident** — can be dropped into a real project stack with low anxiety and normal review.
- **70–84: Partial understanding** — can support a project, but needs human review or a narrower task boundary.
- **0–69: Needs follow-up** — should not be assigned independent project work on this skill yet.

## Grading dimensions

Total: 100 points.

### 1. Fact recall — 15 pts

Checks whether they understood the basic terms from the artifact/questionnaire.

Strong answer includes:

- Accurate definition in their own words.
- No Google-style memorized answer only.
- One concrete example.

Deduct for:

- Vague buzzwords.
- Confusing related terms.
- Not giving examples.

### 2. Why-it-matters reasoning — 15 pts

Checks whether they know why the concept exists.

Strong answer includes:

- Problem the concept solves.
- Why a founder/team should care.
- Consequence of ignoring it.

Deduct for:

- Feature lists without reasoning.
- “Because it is faster/better” with no trade-off.

### 3. Practical application — 20 pts

Checks whether they can apply the concept to a real workflow.

Strong answer includes:

- A concrete use case.
- The steps they would take.
- What output/artifact should exist at the end.
- What they would verify before calling it done.

Deduct for:

- Only explaining theory.
- No mention of testing/verification.
- No real project context.

### 4. Trade-offs and edge cases — 15 pts

Checks whether they can think beyond happy paths.

Strong answer includes:

- At least one failure mode.
- A mitigation.
- Difference between similar concepts.

Examples:

- Plan mode vs auto mode.
- RAG vs fine-tuning.
- Prompt caching vs retrieval.
- Tool calling vs pretending a function ran.
- Context window vs useful context.

Deduct for:

- Treating every tool as always good.
- Ignoring cost, latency, safety, or stale knowledge.

### 5. Teach-back clarity — 10 pts

Checks whether they can explain the idea simply to another teammate/client.

Strong answer includes:

- Simple language.
- Analogy or example.
- Clear distinction from nearby ideas.

Deduct for:

- Jargon-heavy explanation.
- Overlong answer that hides uncertainty.

### 6. Logic and directness — 10 pts

Checks whether they answer the question asked.

Strong answer includes:

- Direct answer first.
- Then explanation.
- Then example/trade-off.

Deduct for:

- Rambling.
- Circumventing.
- Repeating the question.
- Giving broad philosophy instead of the answer.

### 7. Misunderstanding recovery — 10 pts

Checks whether they can absorb correction during the call.

Strong answer includes:

- Accepts correction.
- Restates the corrected concept accurately.
- Applies the correction to a new example.

Deduct for:

- Defensiveness.
- Repeating the same mistake.
- Agreement without corrected explanation.

### 8. Project-readiness judgment — 5 pts

Checks whether they know when to ask for help.

Strong answer includes:

- Names what they can do alone.
- Names what needs review.
- Identifies risky operations: secrets, production data, permissions, external APIs, customer-facing outputs.

## Voice check question bank

Use 4–6 of these in a 1–2 minute demo call.

### Opening calibration

1. In your own words, what did this video teach you?
2. If you had to explain Claude Code to a non-technical founder, what would you say?

### Why / reasoning

3. Why does plan mode matter before letting an agent build?
4. Why is “the AI can build it” not the same as “the AI built the right thing”?
5. Why does the video say the hardest part is deciding what to build?

### Application

6. If Akhil asked you to build a simple applicant tracker with an AI coding agent, how would you brief it?
7. What five pieces of information should be in a good build prompt?
8. What would you check before saying the generated app is ready?

### Trade-offs / edge cases

9. What can go wrong if you use auto mode or bypass permissions too early?
10. How should you choose between low, medium, high, and max effort?
11. Why is more context not always better?
12. Why are tools/MCP servers different from just asking an LLM to “do research”?

### Related LLM/RAG/agent fundamentals

13. What is the difference between an LLM and an agent?
14. What extra components turn an LLM into an agent?
15. What is an agent harness?
16. What should be logged in an agent system to debug failures?
17. What is the difference between RAG and fine-tuning?
18. Where does LLM-as-judge fit in an evaluation pipeline?

### Correction/recheck prompts

19. You said the agent “knows” the latest docs. What if it is relying on old training data? How do we fix that?
20. You said prompt caching is like RAG. What is the difference?
21. You said tool calling means the model executes code. Who actually executes the tool?
22. You said bigger context is always better. Give me a case where too much context hurts.

## Demo scoring output requirements

Return JSON with:

```json
{
  "score": 0,
  "band": "confident | partial_understanding | needs_follow_up",
  "confidence_to_apply": "string",
  "summary": "string",
  "strengths": [],
  "gaps": [],
  "weaknesses": [],
  "thinking_style": "string",
  "logic_reasoning_score": 0,
  "directness_score": 0,
  "possible_circumvention": false,
  "misunderstandings_corrected": [],
  "spaced_repetition_prompts": [],
  "recommended_next_step": "string",
  "coaching_notes_markdown": "string"
}
```

## Spaced repetition logic

Any corrected misunderstanding becomes a future prompt.

Examples:

- “Ask again: what is the difference between an LLM and an agent?”
- “Ask again: why plan mode before auto mode?”
- “Ask again: who executes a tool call — model or application?”
- “Ask again: RAG vs fine-tuning for changing knowledge.”

## Founder interpretation

Use the score to decide deployment risk:

- 85+: can join a real project pod.
- 70–84: can join with review and scoped tasks.
- <70: assign follow-up learning and human review before project deployment.
