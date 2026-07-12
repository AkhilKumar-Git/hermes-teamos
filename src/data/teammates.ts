export const teammatesSeed = {
  "demoDate": "2026-07-12",
  "defaultMaxDaysWithoutPost": 7,
  "teammates": [
    {
      "id": "ananya",
      "name": "Ananya",
      "currentRole": "AI Implementation Associate",
      "personaLean": "technical educator",
      "monthlyPostTarget": 15,
      "maxDaysWithoutPost": 7,
      "currentSkillFocus": "AI coding agents, Claude Code workflows, and client automation handoffs",
      "currentConfidence": "project-ready",
      "seedState": "clean_on_track",
      "telegramChatId": null,
      "lastVoiceCheckinAt": "2026-07-11T10:30:00+05:30",
      "latestReadinessScore": 88,
      "latestReadinessBand": "confident",
      "lastPublishedPostAt": "2026-07-10T18:00:00+05:30",
      "publishedPostsThisMonth": 6,
      "activeFlags": [],
      "latestLearningAssignment": {
        "videoTitle": "Claude Code Can Build Anything For You Now - Here's How (FREE)",
        "videoUrl": "https://youtu.be/cSOpT-vCXck?si=5K3K3YhUlSut1uiz",
        "expectedCompleteBy": "2026-07-13T18:00:00+05:30",
        "status": "completed"
      }
    },
    {
      "id": "vatsal",
      "name": "Vatsal",
      "currentRole": "Founder\u2019s Office Associate \u2014 Growth & Content Ops",
      "personaLean": "builder-in-public",
      "monthlyPostTarget": 15,
      "maxDaysWithoutPost": 7,
      "currentSkillFocus": "AI tool adoption, content cadence, and client-facing proof posts",
      "currentConfidence": "learning",
      "seedState": "double_flagged",
      "telegramChatId": null,
      "lastVoiceCheckinAt": null,
      "latestReadinessScore": null,
      "latestReadinessBand": null,
      "lastPublishedPostAt": "2026-06-28T17:00:00+05:30",
      "publishedPostsThisMonth": 1,
      "activeFlags": [
        "Learning: overdue",
        "Posting: behind pace",
        "Content: awaiting publish"
      ],
      "latestLearningAssignment": {
        "videoTitle": "Claude Code Can Build Anything For You Now - Here's How (FREE)",
        "videoUrl": "https://youtu.be/cSOpT-vCXck?si=5K3K3YhUlSut1uiz",
        "expectedCompleteBy": "2026-07-05T18:00:00+05:30",
        "status": "overdue"
      }
    },
    {
      "id": "aditi",
      "name": "Aditi",
      "currentRole": "AI Research & Evaluation Analyst",
      "personaLean": "contrarian analyst",
      "monthlyPostTarget": 10,
      "maxDaysWithoutPost": 7,
      "currentSkillFocus": "LLM evaluation, RAG trade-offs, and agent observability",
      "currentConfidence": "learning",
      "seedState": "low_score_on_time",
      "telegramChatId": null,
      "lastVoiceCheckinAt": "2026-07-12T09:15:00+05:30",
      "latestReadinessScore": 64,
      "latestReadinessBand": "needs_follow_up",
      "lastPublishedPostAt": "2026-07-08T16:30:00+05:30",
      "publishedPostsThisMonth": 3,
      "activeFlags": [
        "Learning: low confidence",
        "Learning: needs human review",
        "Coach: needs follow-up"
      ],
      "latestLearningAssignment": {
        "videoTitle": "Claude Code Can Build Anything For You Now - Here's How (FREE)",
        "videoUrl": "https://youtu.be/cSOpT-vCXck?si=5K3K3YhUlSut1uiz",
        "expectedCompleteBy": "2026-07-12T18:00:00+05:30",
        "status": "needs_review"
      }
    }
  ]
} as const;
