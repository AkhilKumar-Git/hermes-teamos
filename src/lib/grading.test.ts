import { describe, expect, it } from "vitest";
import { GradeResultSchema } from "./grading";

describe("GradeResultSchema", () => {
  it("turns a sparse model JSON response into a usable, policy-safe grade", () => {
    const result = GradeResultSchema.parse({ score: 64 });

    expect(result.band).toBe("needs_follow_up");
    expect(result.summary).toBe("Assessment completed.");
    expect(result.gaps).toEqual([]);
    expect(result.possible_circumvention).toBe(false);
  });

  it("normalizes a model-provided band that is not one of the accepted internal values", () => {
    const result = GradeResultSchema.parse({ score: 82, band: "partial understanding" });

    expect(result.band).toBe("partial_understanding");
  });
});
