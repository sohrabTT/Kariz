import { useMemo } from "react";
import { useGetOne, useRecordContext } from "ra-core";
import type { Contact, Complaint } from "../types";
import { buildComplaintFallback } from "./insights";
import { useAnalysis } from "./useAnalysis";
import { AiInsightCard } from "./AiInsightCard";

export const ComplaintAiPanel = ({ title }: { title: string }) => {
  const complaint = useRecordContext<Complaint>();

  const { data: contact } = useGetOne<Contact>(
    "contacts",
    { id: complaint?.contact_id },
    { enabled: Boolean(complaint?.contact_id) },
  );

  const fallback = useMemo(
    () =>
      complaint
        ? buildComplaintFallback({
            subject: complaint.subject,
            description: complaint.description,
            severity: complaint.severity,
            status: complaint.status,
          })
        : "",
    [complaint],
  );

  const context = useMemo(
    () => ({
      subject: complaint?.subject ?? null,
      description: complaint?.description ?? null,
      category: complaint?.category ?? null,
      severity: complaint?.severity ?? null,
      status: complaint?.status ?? null,
      createdAt: complaint?.created_at ?? null,
      customer: contact ? `${contact.first_name} ${contact.last_name}` : null,
      customerCompany: contact?.company_name ?? null,
    }),
    [complaint, contact],
  );

  const { analysis, loading, error, regenerate } = useAnalysis(
    "complaint",
    context,
    fallback,
  );

  if (!complaint) return null;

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
