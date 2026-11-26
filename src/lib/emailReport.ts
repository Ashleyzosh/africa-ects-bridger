export interface ReportEmailOptions {
  reportTitle: string;
  fileName: string;
  gradeSummary: string;
  institution?: string;
}

export function createReportMailto({
  reportTitle,
  fileName,
  gradeSummary,
  institution,
}: ReportEmailOptions): string {
  const subject = `My ${reportTitle} from Grades to ECTS`;
  const body = [
    "Hello,",
    "",
    `I generated my ${reportTitle.toLowerCase()} with Grades to ECTS.`,
    `Result: ${gradeSummary}`,
    institution ? `Institution: ${institution}` : "",
    "",
    `Please attach the downloaded PDF file: ${fileName}`,
    "",
    "This report is an informational grade equivalency estimate, not an official credential evaluation or admission decision.",
    "",
    "Generated at https://gradestoects.blshub.com/",
  ]
    .filter((line, index, lines) => line !== "" || lines[index - 1] !== "")
    .join("\n");

  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
