import { describe, expect, it } from "bun:test";
import { GERMAN_PROGRAMMES } from "../data/germanProgrammes";
import { assessProgrammeGrade, matchUniversities, MatcherProfile } from "./universityMatcher";

const machineLearning = GERMAN_PROGRAMMES.find((programme) => programme.id === "5634")!;
const computerScience = GERMAN_PROGRAMMES.find((programme) => programme.id === "9856")!;
const tumBachelor = GERMAN_PROGRAMMES.find((programme) => programme.id === "4718")!;

const profile: MatcherProfile = {
  germanGrade: 2.3,
  degreeLevel: "master",
  field: "computer-science",
  language: "any",
  city: "",
  keyword: "",
  noTuitionOnly: false,
  showNotMet: false,
};

describe("university grade matching", () => {
  it("accepts a grade exactly at Tübingen's published 2.0 cut-off", () => {
    expect(assessProgrammeGrade(2.0, machineLearning)).toEqual({ status: "eligible", gradeMargin: 0 });
  });

  it("marks a 1.5 grade as a strong fit for a 2.0 cut-off", () => {
    expect(assessProgrammeGrade(1.5, machineLearning)).toEqual({ status: "strong", gradeMargin: 0.5 });
  });

  it("does not match a 2.1 grade to a strict 2.0 cut-off", () => {
    expect(assessProgrammeGrade(2.1, machineLearning).status).toBe("not-met");
  });

  it("accepts a 2.5 grade at Regensburg's published 2.5 cut-off", () => {
    expect(assessProgrammeGrade(2.5, computerScience).status).toBe("eligible");
  });

  it("sends bachelor programmes without a numeric cut-off to full review", () => {
    expect(assessProgrammeGrade(1.0, tumBachelor)).toEqual({ status: "review", gradeMargin: null });
  });

  it("hides programmes whose published grade requirement is not met", () => {
    const matches = matchUniversities(profile);
    expect(matches.some((match) => match.programme.id === "5634")).toBe(false);
    expect(matches.some((match) => match.programme.id === "9856")).toBe(true);
  });

  it("can show missed cut-offs explicitly for comparison", () => {
    const matches = matchUniversities({ ...profile, showNotMet: true });
    expect(matches.find((match) => match.programme.id === "5634")?.status).toBe("not-met");
  });
});
