import { useMemo } from "react";
import { useGetList, useRecordContext, type Identifier } from "ra-core";
import type { Contact, Deal, DealNote } from "../types";
import { buildDealFallback } from "./insights";
import { useAnalysis } from "./useAnalysis";
import { AiInsightCard } from "./AiInsightCard";
import { useConfigurationContext } from "../root/ConfigurationContext";
import { findDealLabel } from "../deals/dealUtils";

export const DealAiPanel = ({ title }: { title: string }) => {
  const { currency, dealStages } = useConfigurationContext();
  const deal = useRecordContext<Deal>();
  const dealId = deal?.id;

  const { data: notes = [] } = useGetList<DealNote>(
    "deal_notes",
    {
      pagination: { page: 1, perPage: 100 },
      sort: { field: "date", order: "DESC" },
      filter: { deal_id: dealId },
    },
    { enabled: Boolean(dealId) },
  );

  const { data: contacts = [] } = useGetList<Contact>(
    "contacts_summary",
    {
      pagination: { page: 1, perPage: 1000 },
      sort: { field: "last_name", order: "ASC" },
    },
    { enabled: Boolean(deal?.contact_ids?.length) },
  );

  const dealContacts = useMemo(() => {
    const ids = (deal?.contact_ids ?? []) as Identifier[];
    return contacts.filter((c) => ids.includes(c.id as Identifier));
  }, [contacts, deal]);

  const fallback = useMemo(
    () =>
      deal
        ? buildDealFallback({
            dealName: deal.name,
            stage: findDealLabel(dealStages, deal.stage),
            amount: deal.amount,
            expectedClosingDate: deal.expected_closing_date,
            contactCount: dealContacts.length,
            currency,
          })
        : "",
    [deal, dealStages, dealContacts, currency],
  );

  const context = useMemo(
    () => ({
      deal: deal?.name ?? null,
      stage: deal?.stage ?? null,
      amount: deal?.amount ?? 0,
      expectedClosingDate: deal?.expected_closing_date ?? null,
      category: deal?.category ?? null,
      description: deal?.description ?? null,
      contacts: dealContacts.map((c) => `${c.first_name} ${c.last_name}`),
      notes: notes.map((n) => n.text),
    }),
    [deal, dealContacts, notes],
  );

  const { analysis, loading, error, regenerate } = useAnalysis(
    "deal",
    context,
    fallback,
  );

  if (!deal) return null;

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
