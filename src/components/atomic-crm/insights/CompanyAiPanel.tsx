import { useMemo } from "react";
import { useGetList, useRecordContext, type Identifier } from "ra-core";
import type { Company, Complaint, Contact, Deal } from "../types";
import { buildCompanyFallback } from "./insights";
import { useAnalysis } from "./useAnalysis";
import { AiInsightCard } from "./AiInsightCard";
import { useConfigurationContext } from "../root/ConfigurationContext";

export const CompanyAiPanel = ({ title }: { title: string }) => {
  const { currency } = useConfigurationContext();
  const company = useRecordContext<Company>();
  const companyId = company?.id;

  const { data: contacts = [] } = useGetList<Contact>(
    "contacts_summary",
    {
      pagination: { page: 1, perPage: 1000 },
      sort: { field: "last_name", order: "ASC" },
      filter: { company_id: companyId },
    },
    { enabled: Boolean(companyId) },
  );

  const { data: allDeals = [] } = useGetList<Deal>(
    "deals",
    {
      pagination: { page: 1, perPage: 1000 },
      sort: { field: "updated_at", order: "DESC" },
      filter: { company_id: companyId },
    },
    { enabled: Boolean(companyId) },
  );

  const { data: allComplaints = [] } = useGetList<Complaint>(
    "complaints",
    {
      pagination: { page: 1, perPage: 1000 },
      sort: { field: "created_at", order: "DESC" },
    },
    { enabled: Boolean(companyId) },
  );

  const { openDeals, pipelineValue, openComplaints } = useMemo(() => {
    const openDeals = allDeals.filter((d) => !d.archived_at);
    const contactIds = contacts.map((c) => c.id);
    const openComplaints = allComplaints.filter(
      (c) =>
        contactIds.includes(c.contact_id as Identifier) &&
        c.status !== "resolved" &&
        c.status !== "closed",
    );
    return {
      openDeals,
      pipelineValue: openDeals.reduce((s, d) => s + (d.amount ?? 0), 0),
      openComplaints,
    };
  }, [allDeals, contacts, allComplaints]);

  const fallback = useMemo(
    () =>
      company
        ? buildCompanyFallback({
            companyName: company.name,
            nbContacts: contacts.length,
            nbDeals: allDeals.length,
            openDeals,
            openComplaints,
            pipelineValue,
            currency,
          })
        : "",
    [
      company,
      contacts,
      allDeals,
      openDeals,
      openComplaints,
      pipelineValue,
      currency,
    ],
  );

  const context = useMemo(
    () => ({
      company: company?.name ?? null,
      nbContacts: contacts.length,
      openDeals: openDeals.map((d) => ({
        name: d.name,
        stage: d.stage,
        amount: d.amount,
        expectedClosingDate: d.expected_closing_date,
      })),
      openComplaints: openComplaints.map((c) => ({
        subject: c.subject,
        severity: c.severity,
        status: c.status,
      })),
      contacts: contacts.map((c) => ({
        name: `${c.first_name} ${c.last_name}`,
        status: c.status,
      })),
    }),
    [company, contacts, openDeals, openComplaints],
  );

  const { analysis, loading, error, regenerate } = useAnalysis(
    "company",
    context,
    fallback,
  );

  if (!company) return null;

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
