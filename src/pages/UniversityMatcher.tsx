import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  GraduationCap,
  Info,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { ProgrammeCard } from "@/components/matcher/ProgrammeCard";
import { CountryUniversitySelector } from "@/components/shared/CountryUniversitySelector";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getGradingScaleByUniversity } from "@/data/gradingData";
import {
  DegreeLevel,
  GERMAN_PROGRAMMES,
  PROGRAMME_FIELD_LABELS,
  ProgrammeField,
} from "@/data/germanProgrammes";
import { convertToECTS } from "@/lib/conversionEngine";
import { matchUniversities, MatcherProfile } from "@/lib/universityMatcher";
import { cn } from "@/lib/utils";

const STEPS = ["Your grades", "Preferences", "Your matches"];
const PUBLISHED_THRESHOLD_COUNT = GERMAN_PROGRAMMES.filter(
  (programme) => programme.minimumGermanGrade !== null,
).length;

interface ConvertedGrade {
  numeric: number;
  letter?: string;
  method?: string;
  original?: string;
}

export default function UniversityMatcher() {
  const [step, setStep] = useState(1);
  const [gradeMode, setGradeMode] = useState<"university" | "german">("university");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState("");
  const [inputGrade, setInputGrade] = useState("");
  const [convertedGrade, setConvertedGrade] = useState<ConvertedGrade | null>(null);
  const [degreeLevel, setDegreeLevel] = useState<DegreeLevel>("master");
  const [field, setField] = useState<ProgrammeField | "all">("all");
  const [language, setLanguage] = useState<MatcherProfile["language"]>("any");
  const [city, setCity] = useState("");
  const [keyword, setKeyword] = useState("");
  const [noTuitionOnly, setNoTuitionOnly] = useState(false);
  const [showNotMet, setShowNotMet] = useState(false);
  const [shortlistOnly, setShortlistOnly] = useState(false);
  const [savedProgrammes, setSavedProgrammes] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");

  const gradingScale = selectedUniversity ? getGradingScaleByUniversity(selectedUniversity) : null;

  useEffect(() => {
    const previousTitle = document.title;
    const description = document.querySelector('meta[name="description"]');
    const previousDescription = description?.getAttribute("content") ?? "";
    document.title = "German University Matcher by Grade | Grades to ECTS";
    description?.setAttribute(
      "content",
      "Match your converted German grade to curated Bachelor's and Master's programmes using published DAAD admission requirements.",
    );
    return () => {
      document.title = previousTitle;
      description?.setAttribute("content", previousDescription);
    };
  }, []);

  const matches = useMemo(() => {
    if (!convertedGrade) return [];
    return matchUniversities({
      germanGrade: convertedGrade.numeric,
      degreeLevel,
      field,
      language,
      city,
      keyword,
      noTuitionOnly,
      showNotMet,
    });
  }, [convertedGrade, degreeLevel, field, language, city, keyword, noTuitionOnly, showNotMet]);

  const visibleMatches = shortlistOnly
    ? matches.filter((match) => savedProgrammes.has(match.programme.id))
    : matches;

  const handleGradeNext = () => {
    setError("");
    const numericInput = Number.parseFloat(inputGrade);
    if (!Number.isFinite(numericInput)) {
      setError("Enter your final grade to continue.");
      return;
    }

    if (gradeMode === "german") {
      if (numericInput < 1 || numericInput > 5) {
        setError("German grades must be between 1.0 and 5.0.");
        return;
      }
      setConvertedGrade({ numeric: Number(numericInput.toFixed(2)) });
      setStep(2);
      return;
    }

    if (!gradingScale) {
      setError("Select your country and university first.");
      return;
    }

    try {
      const conversion = convertToECTS(numericInput, gradingScale, "auto");
      setConvertedGrade({
        numeric: conversion.ectsNumeric,
        letter: conversion.ectsLetter,
        method: conversion.method,
        original: `${inputGrade} on ${gradingScale.name}`,
      });
      setStep(2);
    } catch (conversionError) {
      setError(conversionError instanceof Error ? conversionError.message : "Check your grade and try again.");
    }
  };

  const handleRestart = () => {
    setStep(1);
    setConvertedGrade(null);
    setInputGrade("");
    setError("");
    setShortlistOnly(false);
    setShowNotMet(false);
  };

  const resetPreferences = () => {
    setField("all");
    setLanguage("any");
    setCity("");
    setKeyword("");
    setNoTuitionOnly(false);
    setShowNotMet(false);
    setShortlistOnly(false);
  };

  const toggleSaved = (id: string) => {
    setSavedProgrammes((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const eligibleCount = matches.filter((match) => match.status === "strong" || match.status === "eligible").length;
  const reviewCount = matches.filter((match) => match.status === "review").length;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-16">
        <section className="border-b bg-gradient-to-br from-primary/10 via-background to-accent/30">
          <div className="container mx-auto px-4 py-12 md:py-16">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mb-5 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <a href="/" className="hover:text-primary">Home</a>
                <span>/</span>
                <span className="text-foreground">University Matcher</span>
              </div>
              <Badge variant="outline" className="mb-5 border-primary/30 bg-background/70 px-3 py-1 text-primary">
                DAAD 2026/2027 · CURATED PROGRAMME DIRECTORY
              </Badge>
              <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl">
                Find German programmes that fit your grade.
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                Convert your African university result, compare published admission thresholds, and save a sourced shortlist for your application.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-primary" />
                  {GERMAN_PROGRAMMES.length} curated programmes
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  {PUBLISHED_THRESHOLD_COUNT} published grade thresholds
                </span>
                <span>Bachelor's &amp; Master's</span>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-10 md:py-14">
          <div className="mx-auto max-w-5xl">
            <ol className="mx-auto mb-8 flex max-w-2xl items-center" aria-label="Matcher progress">
              {STEPS.map((label, index) => {
                const itemStep = index + 1;
                const complete = step > itemStep;
                const active = step === itemStep;
                return (
                  <li key={label} className={cn("flex items-center", index < STEPS.length - 1 && "flex-1")}>
                    <div className="flex flex-col items-center gap-2 text-center">
                      <span
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold",
                          active && "border-primary bg-primary text-primary-foreground",
                          complete && "border-primary bg-accent text-primary",
                          !active && !complete && "bg-card text-muted-foreground",
                        )}
                        aria-current={active ? "step" : undefined}
                      >
                        {complete ? <Check className="h-4 w-4" /> : itemStep}
                      </span>
                      <span className={cn("whitespace-nowrap text-xs sm:text-sm", active ? "font-semibold text-foreground" : "text-muted-foreground")}>
                        {label}
                      </span>
                    </div>
                    {index < STEPS.length - 1 && <span className={cn("mx-2 mb-6 h-px flex-1 bg-border", step > itemStep && "bg-primary")} />}
                  </li>
                );
              })}
            </ol>

            {step === 1 && (
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="font-serif text-2xl">Tell us about your academic result</CardTitle>
                  <CardDescription>
                    Use your university scale or enter a German grade you already have.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted/40 p-1" aria-label="Grade input type">
                    <Button
                      type="button"
                      variant={gradeMode === "university" ? "default" : "ghost"}
                      onClick={() => {
                        setGradeMode("university");
                        setInputGrade("");
                        setError("");
                      }}
                    >
                      University grade
                    </Button>
                    <Button
                      type="button"
                      variant={gradeMode === "german" ? "default" : "ghost"}
                      onClick={() => {
                        setGradeMode("german");
                        setInputGrade("");
                        setError("");
                      }}
                    >
                      German grade
                    </Button>
                  </div>

                  {gradeMode === "university" && (
                    <CountryUniversitySelector
                      selectedCountry={selectedCountry}
                      selectedUniversity={selectedUniversity}
                      onCountryChange={(value) => {
                        setSelectedCountry(value);
                        setSelectedUniversity("");
                        setInputGrade("");
                        setError("");
                      }}
                      onUniversityChange={(value) => {
                        setSelectedUniversity(value);
                        setInputGrade("");
                        setError("");
                      }}
                    />
                  )}

                  {(gradeMode === "german" || gradingScale) && (
                    <div className="space-y-2">
                      <Label htmlFor="matcher-grade">
                        {gradeMode === "german" ? "Your German grade" : "Your final university grade"}
                      </Label>
                      <Input
                        id="matcher-grade"
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min={gradeMode === "german" ? 1 : gradingScale?.minValue}
                        max={gradeMode === "german" ? 5 : gradingScale?.maxValue}
                        value={inputGrade}
                        onChange={(event) => setInputGrade(event.target.value)}
                        placeholder={
                          gradeMode === "german"
                            ? "e.g. 2.3 (1.0 is best)"
                            : `Enter ${gradingScale?.minValue}–${gradingScale?.maxValue}`
                        }
                      />
                      <p className="text-sm text-muted-foreground">
                        {gradeMode === "german"
                          ? "Use the German scale: 1.0 is best and 5.0 is a fail."
                          : `We'll estimate your German equivalent using the ${gradingScale?.name}.`}
                      </p>
                    </div>
                  )}

                  {error && (
                    <Alert variant="destructive">
                      <Info className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button type="button" size="lg" className="w-full" onClick={handleGradeNext}>
                    Continue to preferences <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            )}

            {step === 2 && convertedGrade && (
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="font-serif text-2xl">What would you like to study?</CardTitle>
                  <CardDescription>
                    Your working German grade is <strong className="text-foreground">{convertedGrade.numeric.toFixed(2)}</strong>
                    {convertedGrade.letter ? ` (ECTS ${convertedGrade.letter})` : ""}. You can go back to change it.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <Label>Degree level</Label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {(["bachelor", "master"] as DegreeLevel[]).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setDegreeLevel(level)}
                          aria-pressed={degreeLevel === level}
                          className={cn(
                            "rounded-lg border bg-card p-4 text-left transition-colors hover:border-primary",
                            degreeLevel === level && "border-primary bg-accent/60 ring-1 ring-primary",
                          )}
                        >
                          <span className="font-semibold text-foreground">{level === "bachelor" ? "Bachelor's" : "Master's"}</span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            {level === "bachelor" ? "Your first university degree" : "A postgraduate degree"}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="matcher-field">Field of study</Label>
                      <Select value={field} onValueChange={(value) => setField(value as ProgrammeField | "all")}>
                        <SelectTrigger id="matcher-field">
                          <SelectValue placeholder="Choose a field" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All fields</SelectItem>
                          {Object.entries(PROGRAMME_FIELD_LABELS).map(([value, label]) => (
                            <SelectItem key={value} value={value}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="matcher-language">Teaching language</Label>
                      <Select value={language} onValueChange={(value) => setLanguage(value as MatcherProfile["language"])}>
                        <SelectTrigger id="matcher-language">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="any">Any listed language</SelectItem>
                          <SelectItem value="English">English only</SelectItem>
                          <SelectItem value="English & German">English & German</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="matcher-city">City (optional)</Label>
                      <Input id="matcher-city" value={city} onChange={(event) => setCity(event.target.value)} placeholder="e.g. Berlin or Munich" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="matcher-keyword">Programme keyword (optional)</Label>
                      <Input id="matcher-keyword" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="e.g. data or management" />
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4">
                    <Checkbox
                      checked={noTuitionOnly}
                      onCheckedChange={(checked) => setNoTuitionOnly(checked === true)}
                      aria-label="Show only programmes with no tuition fees"
                    />
                    <span>
                      <span className="block text-sm font-medium text-foreground">No tuition fees only</span>
                      <span className="mt-1 block text-sm text-muted-foreground">Semester contributions may still apply.</span>
                    </span>
                  </label>

                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                    <Button type="button" variant="outline" onClick={() => setStep(1)}>
                      <ArrowLeft className="mr-2 h-4 w-4" /> Back
                    </Button>
                    <Button type="button" size="lg" onClick={() => setStep(3)}>
                      <Search className="mr-2 h-4 w-4" /> Find my universities
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {step === 3 && convertedGrade && (
              <div className="space-y-6">
                <Card className="border-primary/20 bg-accent/40">
                  <CardContent className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Your converted German grade</p>
                      <div className="mt-1 flex items-baseline gap-3">
                        <span className="font-serif text-4xl font-semibold text-primary">{convertedGrade.numeric.toFixed(2)}</span>
                        {convertedGrade.letter && <Badge>ECTS {convertedGrade.letter}</Badge>}
                      </div>
                      {convertedGrade.original && <p className="mt-1 text-sm text-muted-foreground">{convertedGrade.original}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" onClick={() => setStep(2)}>Edit preferences</Button>
                      <Button variant="ghost" onClick={handleRestart}>
                        <RotateCcw className="mr-2 h-4 w-4" /> Start over
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    A grade fit is not an admission offer. Universities also assess degree recognition, subject credits, language certificates, and programme-specific criteria.
                  </AlertDescription>
                </Alert>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="font-serif text-3xl font-semibold text-foreground">
                      {shortlistOnly ? "Your saved shortlist" : "Your programme matches"}
                    </h2>
                    <p className="mt-1 text-muted-foreground">
                      {shortlistOnly
                        ? `${visibleMatches.length} saved ${visibleMatches.length === 1 ? "programme" : "programmes"} in this search`
                        : `${eligibleCount} grade fits · ${reviewCount} requiring full review`}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant={shortlistOnly ? "default" : "outline"}
                    onClick={() => setShortlistOnly((current) => !current)}
                  >
                    <Bookmark className="mr-2 h-4 w-4" /> Shortlist ({savedProgrammes.size})
                  </Button>
                </div>

                {!shortlistOnly && (
                  <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                    <Checkbox
                      checked={showNotMet}
                      onCheckedChange={(checked) => setShowNotMet(checked === true)}
                      aria-label="Show programmes whose grade cut-off is not met"
                    />
                    Show programmes above my grade cut-off
                  </label>
                )}

                {visibleMatches.length > 0 ? (
                  <div className="grid gap-5">
                    {visibleMatches.map((match) => (
                      <ProgrammeCard
                        key={match.programme.id}
                        match={match}
                        germanGrade={convertedGrade.numeric}
                        saved={savedProgrammes.has(match.programme.id)}
                        onToggleSave={() => toggleSaved(match.programme.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="flex flex-col items-center px-6 py-12 text-center">
                      <Sparkles className="mb-4 h-8 w-8 text-primary" />
                      <h3 className="font-serif text-2xl font-semibold">
                        {shortlistOnly ? "No saved programmes in this search" : "No programmes match these filters"}
                      </h3>
                      <p className="mt-2 max-w-md text-muted-foreground">
                        {shortlistOnly
                          ? "Return to all matches and use the bookmark button to build your shortlist."
                          : "Try all fields, remove the city or tuition filter, or include programmes above your cut-off for comparison."}
                      </p>
                      <Button
                        className="mt-5"
                        variant="outline"
                        onClick={shortlistOnly ? () => setShortlistOnly(false) : resetPreferences}
                      >
                        {shortlistOnly ? "View all matches" : "Reset filters"}
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            <div className="mt-10 rounded-xl border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
              <strong className="text-foreground">About this directory:</strong> This is a curated starter catalogue, not the complete DAAD database. Programme requirements and fees can change; always confirm the current rules on the linked DAAD listing and the university's own website before applying.
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
