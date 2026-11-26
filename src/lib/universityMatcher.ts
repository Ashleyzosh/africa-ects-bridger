import {
  DegreeLevel,
  GERMAN_PROGRAMMES,
  GermanProgramme,
  ProgrammeField,
} from "../data/germanProgrammes";

export type GradeMatchStatus = "strong" | "eligible" | "review" | "not-met";

export interface MatcherProfile {
  germanGrade: number;
  degreeLevel: DegreeLevel;
  field: ProgrammeField | "all";
  language: "any" | "English" | "English & German";
  city: string;
  keyword: string;
  noTuitionOnly: boolean;
  showNotMet: boolean;
}

export interface UniversityMatch {
  programme: GermanProgramme;
  status: GradeMatchStatus;
  gradeMargin: number | null;
}

export function assessProgrammeGrade(
  germanGrade: number,
  programme: GermanProgramme,
): Pick<UniversityMatch, "status" | "gradeMargin"> {
  if (programme.minimumGermanGrade === null) {
    return { status: "review", gradeMargin: null };
  }

  const gradeMargin = Number((programme.minimumGermanGrade - germanGrade).toFixed(2));
  if (gradeMargin < 0) return { status: "not-met", gradeMargin };
  if (gradeMargin >= 0.5) return { status: "strong", gradeMargin };
  return { status: "eligible", gradeMargin };
}

export function matchUniversities(
  profile: MatcherProfile,
  programmes: GermanProgramme[] = GERMAN_PROGRAMMES,
): UniversityMatch[] {
  if (!Number.isFinite(profile.germanGrade) || profile.germanGrade < 1 || profile.germanGrade > 5) {
    throw new Error("German grade must be between 1.0 and 5.0.");
  }

  const city = profile.city.trim().toLocaleLowerCase();
  const keyword = profile.keyword.trim().toLocaleLowerCase();
  const statusRank: Record<GradeMatchStatus, number> = {
    strong: 0,
    eligible: 1,
    review: 2,
    "not-met": 3,
  };

  return programmes
    .filter((programme) => programme.degreeLevel === profile.degreeLevel)
    .filter((programme) => profile.field === "all" || programme.fields.includes(profile.field))
    .filter((programme) => profile.language === "any" || programme.language === profile.language)
    .filter((programme) => !city || programme.city.toLocaleLowerCase().includes(city))
    .filter((programme) => !profile.noTuitionOnly || programme.tuitionCategory === "none")
    .filter((programme) => {
      if (!keyword) return true;
      return `${programme.programme} ${programme.university} ${programme.city}`
        .toLocaleLowerCase()
        .includes(keyword);
    })
    .map((programme) => ({ programme, ...assessProgrammeGrade(profile.germanGrade, programme) }))
    .filter((match) => profile.showNotMet || match.status !== "not-met")
    .sort((a, b) => {
      const rankDifference = statusRank[a.status] - statusRank[b.status];
      if (rankDifference !== 0) return rankDifference;
      if (a.gradeMargin !== null && b.gradeMargin !== null && a.gradeMargin !== b.gradeMargin) {
        return b.gradeMargin - a.gradeMargin;
      }
      return a.programme.university.localeCompare(b.programme.university);
    });
}
