import { useMemo } from "react";
import {
  useGetList,
  useGetOne,
  useRecordContext,
  type Identifier,
} from "ra-core";
import type {
  Company,
  Complaint,
  Contact,
  ContactNote,
  Deal,
  ProductRequest,
  SalesReport,
  Task,
} from "../types";
import { analyzeContact } from "./insights";
import { useAnalysis } from "./useAnalysis";
import { AiInsightCard } from "./AiInsightCard";
import { useConfigurationContext } from "../root/ConfigurationContext";

export const ContactAiPanel = ({ title }: { title: string }) => {
  const { currency } = useConfigurationContext();
  const contact = useRecordContext<Contact>();

  const contactId = contact?.id;

  const { data: complaints = [] } = useGetList<Complaint>(
    "complaints",
    {
      pagination: { page: 1, perPage: 100 },
      sort: { field: "created_at", order: "DESC" },
      filter: { contact_id: contactId },
    },
    { enabled: Boolean(contactId) },
  );

  const { data: salesReports = [] } = useGetList<SalesReport>(
    "sales_reports",
    {
      pagination: { page: 1, perPage: 100 },
      sort: { field: "report_date", order: "DESC" },
      filter: { contact_id: contactId },
    },
    { enabled: Boolean(contactId) },
  );

  const { data: productRequests = [] } = useGetList<ProductRequest>(
    "product_requests",
    {
      pagination: { page: 1, perPage: 100 },
      sort: { field: "created_at", order: "DESC" },
      filter: { contact_id: contactId },
    },
    { enabled: Boolean(contactId) },
  );

  const { data: notes = [] } = useGetList<ContactNote>(
    "contact_notes",
    {
      pagination: { page: 1, perPage: 100 },
      sort: { field: "date", order: "DESC" },
      filter: { contact_id: contactId },
    },
    { enabled: Boolean(contactId) },
  );

  const { data: tasks = [] } = useGetList<Task>(
    "tasks",
    {
      pagination: { page: 1, perPage: 100 },
      sort: { field: "due_date", order: "DESC" },
      filter: { contact_id: contactId },
    },
    { enabled: Boolean(contactId) },
  );

  const { data: allDeals = [] } = useGetList<Deal>(
    "deals",
    {
      pagination: { page: 1, perPage: 1000 },
      sort: { field: "updated_at", order: "DESC" },
    },
    { enabled: Boolean(contactId) },
  );

  const deals = useMemo(
    () =>
      allDeals.filter((deal) =>
        deal.contact_ids?.includes(contactId as Identifier),
      ),
    [allDeals, contactId],
  );

  const { data: company } = useGetOne<Company>(
    "companies",
    { id: contact?.company_id as Identifier },
    { enabled: Boolean(contact?.company_id) },
  );

  const analysis = useMemo(
    () =>
      contact
        ? analyzeContact(
            {
              contact,
              company,
              complaints,
              productRequests,
              salesReports,
              notes,
              deals,
              tasks,
            },
            currency,
          )
        : null,
    [
      contact,
      company,
      complaints,
      productRequests,
      salesReports,
      notes,
      deals,
      tasks,
      currency,
    ],
  );

  const context = useMemo(
    () => ({
      customer: contact ? `${contact.first_name} ${contact.last_name}` : null,
      company: company?.name ?? null,
      complaints: complaints.map((c) => ({
        subject: c.subject,
        status: c.status,
        severity: c.severity,
      })),
      productRequests: productRequests.map((r) => ({
        title: r.title,
        status: r.status,
        priority: r.priority,
      })),
      salesReports: salesReports.map((r) => ({
        title: r.title,
        sentiment: r.sentiment,
      })),
      notes: notes.map((n) => n.text),
      deals: deals.map((d) => ({
        name: d.name,
        stage: d.stage,
        amount: d.amount,
      })),
    }),
    [contact, company, complaints, productRequests, salesReports, notes, deals],
  );

  const {
    analysis: text,
    loading,
    error,
    regenerate,
  } = useAnalysis("contact", context, analysis?.summary ?? "");

  if (!contact) return null;

  return (
    <AiInsightCard
      title={title}
      analysis={text}
      loading={loading}
      error={error}
      onRegenerate={regenerate}
    />
  );
};
