import { useMemo, useState } from "react";
import { useGetList, useGetOne, useTranslate, type Identifier } from "ra-core";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Send, Sparkles, ArrowLeft, Loader2 } from "lucide-react";

import { SentimentBadge } from "../insight-resources/SentimentBadge";
import { analyzeContact } from "../insights/insights";
import {
  answerCustomerQuestionAI,
  generateCustomerSummary,
  isAIEnabled,
} from "../insights/aiProvider";
import { useConfigurationContext } from "../root/ConfigurationContext";
import { formatMoneyCompact } from "@/lib/formatMoney";
import { Avatar } from "../contacts/Avatar";
import type {
  Company,
  Complaint,
  Contact,
  ContactNote,
  CustomerInsight,
  Deal,
  ProductRequest,
  SalesReport,
  Task,
} from "../types";

const churnRiskStyles: Record<string, string> = {
  low: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  high: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
};

export const Customer360Page = () => {
  const { id } = useParams<{ id: string }>();
  const translate = useTranslate();
  const { currency } = useConfigurationContext();

  const { data: contact } = useGetOne<Contact>(
    "contacts",
    { id: id as Identifier },
    { enabled: Boolean(id) },
  );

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

  const { data: productRequests = [] } = useGetList<ProductRequest>(
    "product_requests",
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

  const { data: notes = [] } = useGetList<ContactNote>(
    "contact_notes",
    {
      pagination: { page: 1, perPage: 100 },
      sort: { field: "date", order: "DESC" },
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

  const { data: tasks = [] } = useGetList<Task>(
    "tasks",
    {
      pagination: { page: 1, perPage: 100 },
      sort: { field: "due_date", order: "DESC" },
      filter: { contact_id: contactId },
    },
    { enabled: Boolean(contactId) },
  );

  const { data: company } = useGetOne<Company>(
    "companies",
    { id: contact?.company_id as Identifier },
    { enabled: Boolean(contact?.company_id) },
  );

  const insight: CustomerInsight | null = useMemo(() => {
    if (!contact) return null;
    return {
      contact,
      company,
      complaints,
      productRequests,
      salesReports,
      notes,
      deals,
      tasks,
    };
  }, [
    contact,
    company,
    complaints,
    productRequests,
    salesReports,
    notes,
    deals,
    tasks,
  ]);

  const analysis = useMemo(
    () => (insight ? analyzeContact(insight, currency) : null),
    [insight, currency],
  );

  if (!contact || !analysis) return null;

  return (
    <div className="flex flex-col gap-4 p-4 max-w-6xl mx-auto">
      <Customer360Header
        insight={insight!}
        analysis={analysis}
        aiSummary={undefined}
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="size-4" />
                {translate("crm.customer360.summary")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CustomerSummary insight={insight!} analysis={analysis} />
            </CardContent>
          </Card>
          <CustomerAssistant
            insight={insight!}
            analysis={analysis}
            key={contact.id}
          />
          <ActivityTimeline
            notes={notes}
            salesReports={salesReports}
            complaints={complaints}
          />
        </div>
        <CustomerSidebar
          insight={insight!}
          analysis={analysis}
          complaints={complaints}
          productRequests={productRequests}
          deals={deals}
        />
      </div>
    </div>
  );
};

const Customer360Header = ({
  insight,
  analysis,
}: {
  insight: CustomerInsight;
  analysis: any;
  aiSummary: string | undefined;
}) => {
  const { contact, company } = insight;
  const translate = useTranslate();
  return (
    <div className="flex items-start gap-4">
      <Button variant="ghost" size="icon" asChild>
        <Link to={`/contacts/${contact.id}/show`}>
          <ArrowLeft className="size-5" />
        </Link>
      </Button>
      <Avatar record={contact} />
      <div className="flex-1 min-w-0">
        <h1 className="text-2xl font-bold truncate">
          {contact.first_name} {contact.last_name}
        </h1>
        <p className="text-sm text-muted-foreground">{company?.name ?? "—"}</p>
      </div>
      <div className="flex flex-col items-end gap-2">
        <div className="flex gap-2">
          <SentimentBadge sentiment={analysis.sentiment} />
          <Badge
            className={`font-normal ${churnRiskStyles[analysis.churnRisk]}`}
          >
            {translate(`crm.customer360.risk_${analysis.churnRisk}`)}
          </Badge>
        </div>
        {analysis.needsAttention && (
          <Badge variant="outline" className="border-rose-400 text-rose-600">
            {translate("crm.customer360.needs_attention")}
          </Badge>
        )}
      </div>
    </div>
  );
};

const ScoreCard = ({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string | number;
  sub?: string;
  tone?: "good" | "bad" | "neutral";
}) => {
  const color =
    tone === "good"
      ? "text-emerald-600 dark:text-emerald-400"
      : tone === "bad"
        ? "text-rose-600 dark:text-rose-400"
        : "text-foreground";
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className={`text-3xl font-bold ${color}`}>{value}</p>
        {sub ? (
          <p className="text-xs text-muted-foreground mt-1">{sub}</p>
        ) : null}
      </CardContent>
    </Card>
  );
};

const CustomerSummary = ({
  insight,
  analysis,
}: {
  insight: CustomerInsight;
  analysis: any;
}) => {
  const translate = useTranslate();
  const [summary, setSummary] = useState<string>(analysis.summary);
  const [loading, setLoading] = useState(false);

  const regenerate = async () => {
    setLoading(true);
    setSummary(await generateCustomerSummary(insight, analysis));
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm">{summary}</p>
      {analysis.topics.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {analysis.topics.map((topic: string) => (
            <Badge key={topic} variant="secondary">
              {translate(`crm.customer360.topics.${topic}`, { _: topic })}
            </Badge>
          ))}
        </div>
      )}
      {isAIEnabled() && (
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={regenerate}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          {translate("crm.customer360.regenerate")}
        </Button>
      )}
    </div>
  );
};

const CustomerAssistant = ({
  insight,
  analysis,
}: {
  insight: CustomerInsight;
  analysis: any;
}) => {
  const translate = useTranslate();
  const { currency } = useConfigurationContext();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<
    Array<{ role: string; text: string }>
  >([]);
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    if (!question.trim()) return;
    const q = question.trim();
    setMessages((m) => [...m, { role: "user", text: q }]);
    setQuestion("");
    setLoading(true);
    const answer = await answerCustomerQuestionAI(
      insight,
      analysis,
      q,
      currency,
    );
    setMessages((m) => [...m, { role: "assistant", text: answer }]);
    setLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Send className="size-4" />
          {translate("crm.customer360.assistant_title")}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 max-h-64 overflow-auto">
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground">
              {translate("crm.customer360.assistant_empty")}
            </p>
          )}
          {messages.map((message, index) => (
            <div
              key={index}
              className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                message.role === "user"
                  ? "self-end bg-primary text-primary-foreground"
                  : "self-start bg-muted"
              }`}
            >
              {message.text}
            </div>
          ))}
          {loading && (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          )}
        </div>
        <div className="flex gap-2">
          <Input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ask()}
            placeholder={translate("crm.customer360.assistant_placeholder")}
          />
          <Button onClick={ask} disabled={loading || !question.trim()}>
            <Send className="size-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

const ActivityTimeline = ({
  notes,
  salesReports,
  complaints,
}: {
  notes: ContactNote[];
  salesReports: SalesReport[];
  complaints: Complaint[];
}) => {
  const translate = useTranslate();
  const items: Array<{ date: string; type: string; title: string }> = [
    ...notes.map((note) => ({
      date: note.date,
      type: translate("resources.notes.name", { smart_count: 1 }),
      title: note.text,
    })),
    ...salesReports.map((report) => ({
      date: report.report_date,
      type: translate("resources.sales_reports.name", { smart_count: 1 }),
      title: report.title,
    })),
    ...complaints.map((complaint) => ({
      date: complaint.created_at,
      type: translate("resources.complaints.name", { smart_count: 1 }),
      title: complaint.subject,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{translate("crm.customer360.activity")}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {translate("crm.customer360.no_data")}
          </p>
        ) : (
          <ol className="flex flex-col">
            {items.map((item, index) => (
              <li key={index}>
                <div className="flex flex-col pb-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <Badge variant="outline" className="shrink-0">
                      {item.type}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm mt-1 line-clamp-2">{item.title}</p>
                </div>
                {index < items.length - 1 && <Separator />}
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
};

const CustomerSidebar = ({
  insight,
  analysis,
  complaints,
  productRequests,
  deals,
}: {
  insight: CustomerInsight;
  analysis: any;
  complaints: Complaint[];
  productRequests: ProductRequest[];
  deals: Deal[];
}) => {
  const translate = useTranslate();
  const { currency } = useConfigurationContext();
  const openComplaints = complaints.filter(
    (c) => c.status !== "resolved" && c.status !== "closed",
  ).length;
  const openDeals = deals.filter((d) => !d.archived_at);
  const pipelineValue = openDeals.reduce((s, d) => s + (d.amount ?? 0), 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <ScoreCard
          label={translate("crm.customer360.lead_score")}
          value={analysis.leadScore}
          sub="/ 100"
          tone={
            analysis.leadScore >= 60
              ? "good"
              : analysis.leadScore >= 30
                ? "neutral"
                : "bad"
          }
        />
        <ScoreCard
          label={translate("crm.customer360.engagement")}
          value={translate(
            `crm.customer360.engagement_${analysis.engagementLevel}`,
          )}
          tone={analysis.engagementLevel === "high" ? "good" : "neutral"}
        />
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 p-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              {translate("resources.complaints.name", {
                smart_count: complaints.length,
              })}
            </span>
            <span>{complaints.length}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              {translate("crm.customer360.open_complaints")}
            </span>
            <span
              className={
                openComplaints > 0 ? "text-rose-600 font-semibold" : ""
              }
            >
              {openComplaints}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              {translate("resources.product_requests.name", {
                smart_count: productRequests.length,
              })}
            </span>
            <span>{productRequests.length}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              {translate("resources.deals.name", {
                smart_count: openDeals.length,
              })}
            </span>
            <span>{formatMoneyCompact(pipelineValue, currency)}</span>
          </div>
          <Separator />
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link
                to={`/complaints?filter={"contact_id":${insight.contact.id}}`}
              >
                {translate("resources.complaints.name", { smart_count: 2 })}
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link
                to={`/product_requests?filter={"contact_id":${insight.contact.id}}`}
              >
                {translate("resources.product_requests.name", {
                  smart_count: 2,
                })}
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link
                to={`/sales_reports?filter={"contact_id":${insight.contact.id}}`}
              >
                {translate("resources.sales_reports.name", { smart_count: 2 })}
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
