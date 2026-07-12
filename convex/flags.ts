import { query } from "./_generated/server";

const dayMs = 24 * 60 * 60 * 1000;

export const listPlayerCards = query({
  args: {},
  handler: async (ctx) => {
    const teammates = await ctx.db.query("teammates").collect();
    const now = Date.now();
    return Promise.all(teammates.map(async (t) => {
      const assignments = await ctx.db.query("learningAssignments").withIndex("by_teammate", q => q.eq("teammateId", t._id)).collect();
      const checkins = await ctx.db.query("voiceCheckins").withIndex("by_teammate", q => q.eq("teammateId", t._id)).collect();
      const rewrites = await ctx.db.query("rewrites").withIndex("by_teammate", q => q.eq("teammateId", t._id)).collect();
      const latestCheckin = checkins.sort((a,b) => b.createdAt.localeCompare(a.createdAt))[0];
      const latestPublished = rewrites.filter(r => r.publishedAt).sort((a,b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""))[0];
      const flags: string[] = [];
      const overdue = assignments.some(a => a.status !== "completed" && new Date(a.expectedCompleteBy).getTime() < now && !latestCheckin);
      if (overdue) flags.push("Learning: overdue");
      if (latestCheckin && latestCheckin.score < 70) flags.push("Learning: low confidence", "Learning: needs human review");
      if (!latestPublished || (now - new Date(latestPublished.publishedAt!).getTime()) / dayMs > t.maxDaysWithoutPost) flags.push("Posting: behind pace");
      return { teammate: t, latestCheckin, latestPublished, flags: Array.from(new Set(flags)) };
    }));
  },
});
