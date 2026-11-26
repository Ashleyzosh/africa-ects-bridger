import { useState } from "react";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createReportMailto, ReportEmailOptions } from "@/lib/emailReport";

interface EmailReportButtonProps extends Omit<ReportEmailOptions, "fileName"> {
  onDownload: () => string;
  className?: string;
}

export function EmailReportButton({
  onDownload,
  reportTitle,
  gradeSummary,
  institution,
  className,
}: EmailReportButtonProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleEmail = () => {
    const fileName = onDownload();
    const mailto = createReportMailto({ reportTitle, fileName, gradeSummary, institution });

    setIsOpening(true);
    toast.success("PDF downloaded", {
      description: "Your email app will open. Attach the downloaded PDF before sending.",
    });
    window.setTimeout(() => {
      window.location.href = mailto;
      setIsOpening(false);
    }, 250);
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleEmail}
      disabled={isOpening}
      className={className}
    >
      <Mail className="mr-2 h-4 w-4" />
      {isOpening ? "Opening email…" : "Email PDF"}
    </Button>
  );
}
