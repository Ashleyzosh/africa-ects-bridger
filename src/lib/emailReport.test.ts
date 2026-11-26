import { describe, expect, it } from "bun:test";
import { createReportMailto } from "./emailReport";

describe("PDF report email handoff", () => {
  it("opens a blank-recipient email with the report and attachment instructions", () => {
    const url = createReportMailto({
      reportTitle: "Grade Conversion Report",
      fileName: "ECTS_Conversion_C.pdf",
      gradeSummary: "ECTS C (2.3)",
      institution: "University of Lagos",
    });

    expect(url.startsWith("mailto:?subject=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("Result: ECTS C (2.3)");
    expect(decodeURIComponent(url)).toContain("Institution: University of Lagos");
    expect(decodeURIComponent(url)).toContain("attach the downloaded PDF file: ECTS_Conversion_C.pdf");
  });
});
