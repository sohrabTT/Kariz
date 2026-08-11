import { useMemo } from "react";
import { useGetOne, useRecordContext } from "ra-core";
import type { Contact, SalesReport } from "../types";
import { buildSalesReportFallback } from "./insights";
import { useAnalysis } from "./useAnalysis";
import { AiInsightCard } from "./AiInsightCard";

export const SalesReportAiPanel = ({ title }: { title: string }) => {
  const report = useRecordContext<SalesReport>();

  const { data: contact } = useGetOne<Contact>(
    "contacts",
    { id: report?.contact_id },
    { enabled: Boolean(report?.contact_id) },
  );

  const fallback = useMemo(
    () =>
      report
        ? buildSalesReportFallback({
            title: report.title,
            reportText: report.report_text,
            sentiment: report.sentiment,
          })
        : "",
    [report],
  );

  const context = useMemo(
    () => ({
      title: report?.title ?? null,
      reportText: report?.report_text ?? null,
      sentiment: report?.sentiment ?? null,
      reportDate: report?.report_date ?? null,
      customer: contact ? `${contact.first_name} ${contact.last_name}` : null,
      customerCompany: contact?.company_name ?? null,
    }),
    [report, contact],
  );

  const { analysis, loading, error, regenerate } = useAnalysis(
    "sales_report",
    context,
    fallback,
  );

  if (!report) return null;

  return (
    <AiInsightCard
      title={title}
      analysis={analysis}
      loading={loading}
      error={error}
      onRegenerate={regenerate}
    />
  );
};
