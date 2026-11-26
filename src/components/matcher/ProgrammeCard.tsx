import {
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Info,
  MapPin,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UniversityMatch } from "@/lib/universityMatcher";
import { cn } from "@/lib/utils";

interface ProgrammeCardProps {
  match: UniversityMatch;
  germanGrade: number;
  saved: boolean;
  onToggleSave: () => void;
}

const STATUS_CONTENT = {
  strong: { label: "Strong grade fit", icon: CheckCircle2 },
  eligible: { label: "Grade requirement met", icon: CheckCircle2 },
  review: { label: "Full review needed", icon: Info },
  "not-met": { label: "Cut-off not met", icon: XCircle },
} as const;

export function ProgrammeCard({ match, germanGrade, saved, onToggleSave }: ProgrammeCardProps) {
  const { programme, status, gradeMargin } = match;
  const statusContent = STATUS_CONTENT[status];
  const StatusIcon = statusContent.icon;

  const gradeExplanation = () => {
    if (status === "review") {
      return "Your grade is not enough to determine eligibility here; review the full selection process.";
    }
    if (status === "not-met") {
      return `Your converted grade of ${germanGrade.toFixed(2)} does not meet the published ${programme.minimumGermanGrade?.toFixed(1)} cut-off.`;
    }
    if (gradeMargin !== null && gradeMargin > 0) {
      return `Your grade is ${gradeMargin.toFixed(2)} points better than the published ${programme.minimumGermanGrade?.toFixed(1)} cut-off.`;
    }
    return `Your grade exactly meets the published ${programme.minimumGermanGrade?.toFixed(1)} cut-off.`;
  };

  return (
    <Card className={cn("overflow-hidden transition-shadow hover:shadow-md", status === "not-met" && "border-destructive/30")}>
      <CardContent className="p-0">
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={status === "not-met" ? "destructive" : status === "strong" ? "default" : "secondary"}
                  className="gap-1"
                >
                  <StatusIcon className="h-3.5 w-3.5" />
                  {statusContent.label}
                </Badge>
                <Badge variant="outline">{programme.degreeLevel === "master" ? "Master's" : "Bachelor's"}</Badge>
              </div>
              <div>
                <h3 className="font-serif text-2xl font-semibold leading-tight text-foreground">
                  {programme.programme}
                </h3>
                <p className="mt-1 font-medium text-foreground">{programme.university}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onToggleSave}
              aria-label={saved ? `Remove ${programme.programme} from shortlist` : `Save ${programme.programme} to shortlist`}
              aria-pressed={saved}
              className="shrink-0"
            >
              {saved ? <BookmarkCheck className="h-5 w-5 text-primary" /> : <Bookmark className="h-5 w-5" />}
            </Button>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" /> {programme.city}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-4 w-4" /> {programme.duration}
            </span>
            <span>{programme.degree}</span>
            <span>{programme.language}</span>
          </div>

          <div className="rounded-lg border bg-accent/40 p-4">
            <p className="text-sm font-semibold text-foreground">Published grade requirement</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{programme.gradeRequirement}</p>
            <p className="mt-2 text-sm font-medium text-foreground">{gradeExplanation()}</p>
          </div>

          <div>
            <p className="text-sm font-semibold text-foreground">Also checked by the university</p>
            <ul className="mt-2 space-y-1.5">
              {programme.additionalRequirements.map((requirement) => (
                <li key={requirement} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{requirement}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-4 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Tuition</p>
              <p className="mt-1 text-sm text-foreground">{programme.tuition}</p>
            </div>
            <Button asChild variant="outline" className="shrink-0">
              <a href={programme.daadUrl} target="_blank" rel="noreferrer">
                View on DAAD <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            DAAD 2026/2027 listing · Requirements checked {programme.verifiedAt}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
