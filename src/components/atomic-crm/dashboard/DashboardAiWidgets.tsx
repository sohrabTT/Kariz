import { useMemo, useState } from "react";
import { useGetList, useTranslate, type Identifier } from "ra-core";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Sparkles,
  TrendingUp,
  Target,
  BellRing,
  Send,
  Loader2,
  RefreshCw,
} from "lucide-react";

import {
  analyzeContact,
  buildAtRiskReason,
  buildDailySummaryFallback,
  buildForecastFallback,
  buildSmartAlertsFallback,
  buildTodayPriorityFallback,
} from "../insights/insights";
import { useAnalysis } from "../insights/useAnalysis";
import { answerDashboardQuestion, isAIEnabled } from "../insights/aiProvider";
import { useConfigurationContext } from "../root/ConfigurationContext";
import { formatMoney } from "@/lib/formatMoney";
import type {
  Complaint,
  Contact,
  ContactNote,
  Deal,
  ProductRequest,
  SalesReport,
  Task,
} from "../types";

export const DashboardAiWidgets = () => {
  const { currency } = useConfigurationContext();

  const { data: contacts = [] } = useGetList<Contact>("contacts", {
    pagination: { page: 1, perPage: 1000 },
    sort: { field: "last_seen", order: "DESC" },
  });

  const { data: complaints = [] } = useGetList<Complaint>("complaints", {
    pagination: { page: 1, perPage: 1000 },
    sort: { field: "created_at", order: "DESC" },
  });

  const { data: productRequests = [] } = useGetList<ProductRequest>(
    "product_requests",
    {
      pagination: { page: 1, perPage: 1000 },
      sort: { field: "created_at", order: "DESC" },
    },
  );

  const { data: salesReports = [] } = useGetList<SalesReport>("sales_reports", {
    pagination: { page: 1, perPage: 1000 },
    sort: { field: "report_date", order: "DESC" },
  });

  const { data: notes = [] } = useGetList<ContactNote>("contact_notes", {
    pagination: { page: 1, perPage: 1000 },
    sort: { field: "date", order: "DESC" },
  });

  const { data: deals = [] } = useGetList<Deal>("deals", {
    pagination: { page: 1, perPage: 1000 },
    sort: { field: "updated_at", order: "DESC" },
  });

  const { data: tasks = [] } = useGetList<Task>("tasks", {
    pagination: { page: 1, perPage: 1000 },
    sort: { field: "due_date", order: "DESC" },
  });

  const openDeals = useMemo(() => deals.filter((d) => !d.archived_at), [deals]);
  const pipelineValue = useMemo(
    () => openDeals.reduce((s, d) => s + (d.amount ?? 0), 0),
    [openDeals],
  );
  const openComplaints = useMemo(
    () =>
      complaints.filter(
        (c) => c.status !== "resolved" && c.status !== "closed",
      ),
    [complaints],
  );
  const openTasks = useMemo(() => tasks.filter((t) => !t.done_date), [tasks]);
  const overdueTasks = useMemo(
    () =>
      openTasks.filter(
        (t) => t.due_date && new Date(t.due_date).getTime() < Date.now(),
      ),
    [openTasks],
  );
  const negativeReports = useMemo(
    () => salesReports.filter((r) => r.sentiment === "negative"),
    [salesReports],
  );

  const atRiskContacts = useMemo(() => {
    const byContact = <T extends { contact_id: Identifier }>(records: T[]) => {
      const map = new Map<Identifier, T[]>();
      records.forEach((record) => {
        const list = map.get(record.contact_id) ?? [];
        list.push(record);
        map.set(record.contact_id, list);
      });
      return map;
    };
    const complaintsBy = byContact(complaints);
    const requestsBy = byContact(productRequests);
    const reportsBy = byContact(salesReports);
    const notesBy = byContact(notes);
    const tasksBy = byContact(tasks);
    const dealsBy = new Map<Identifier, Deal[]>();
    deals.forEach((deal) => {
      deal.contact_ids.forEach((contactId) => {
        const list = dealsBy.get(contactId) ?? [];
        list.push(deal);
        dealsBy.set(contactId, list);
      });
    });

    return contacts
      .map((contact) => {
        const analysis = analyzeContact({
          contact,
          company: null,
          complaints: complaintsBy.get(contact.id) ?? [],
          productRequests: requestsBy.get(contact.id) ?? [],
          salesReports: reportsBy.get(contact.id) ?? [],
          notes: notesBy.get(contact.id) ?? [],
          deals: dealsBy.get(contact.id) ?? [],
          tasks: tasksBy.get(contact.id) ?? [],
        });
        return {
          contact,
          analysis,
          complaints: complaintsBy.get(contact.id) ?? [],
          salesReports: reportsBy.get(contact.id) ?? [],
          tasks: tasksBy.get(contact.id) ?? [],
        };
      })
      .filter(({ analysis }) => analysis.churnRisk !== "low")
      .sort(
        (a, b) =>
          Number(b.analysis.churnRisk === "high") -
            Number(a.analysis.churnRisk === "high") ||
          b.analysis.leadScore - a.analysis.leadScore,
      )
      .slice(0, 5);
  }, [
    contacts,
    complaints,
    productRequests,
    salesReports,
    notes,
    deals,
    tasks,
  ]);

  const baseContext = useMemo(
    () => ({
      openDeals: openDeals.map((d) => ({
        name: d.name,
        stage: d.stage,
        amount: d.amount,
        expectedClosingDate: d.expected_closing_date,
      })),
      openComplaints: openComplaints.map((c) => ({
        subject: c.subject,
        severity: c.severity,
      })),
      openTasks: openTasks.map((t) => ({
        text: t.text,
        dueDate: t.due_date,
        overdue: t.due_date && new Date(t.due_date).getTime() < Date.now(),
      })),
      negativeReports: negativeReports.map((r) => r.title),
      atRiskCustomers: atRiskContacts.map(({ contact, analysis }) => ({
        name: `${contact.first_name} ${contact.last_name}`,
        churnRisk: analysis.churnRisk,
        reasons: buildAtRiskReason({
          analysis,
          complaints: [],
          salesReports: [],
          tasks: [],
        }),
      })),
    }),
    [openDeals, openComplaints, openTasks, negativeReports, atRiskContacts],
  );

  return (
    <div className="flex flex-col gap-4">
      <AiDailyBriefing
        context={baseContext}
        openDeals={openDeals}
        pipelineValue={pipelineValue}
        openComplaints={openComplaints}
        openTasks={openTasks}
        negativeReports={negativeReports}
        atRiskContacts={atRiskContacts}
        currency={currency}
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <AiRevenueForecast
          context={baseContext}
          openDeals={openDeals}
          currency={currency}
        />
        <AiTodayPriority
          context={baseContext}
          overdueTasks={overdueTasks}
          criticalComplaints={openComplaints.filter(
            (c) => c.severity === "critical" || c.severity === "high",
          )}
          openDeals={openDeals}
          currency={currency}
        />
        <AiSmartAlerts
          context={baseContext}
          openComplaints={openComplaints}
          overdueTasks={overdueTasks}
          atRiskContacts={atRiskContacts}
        />
      </div>
      <AiDashboardChat
        context={baseContext}
        fallbackText={buildDailySummaryFallback({
          openDeals,
          pipelineValue,
          openComplaints,
          openTasks,
          negativeReports,
          atRiskContacts: atRiskContacts.map(({ contact }) => contact),
          currency,
        })}
      />
    </div>
  );
};

const AiDailyBriefing = ({
  context,
  openDeals,
  pipelineValue,
  openComplaints,
  openTasks,
  negativeReports,
  atRiskContacts,
  currency,
}: {
  context: Record<string, unknown>;
  openDeals: Deal[];
  pipelineValue: number;
  openComplaints: Complaint[];
  openTasks: Task[];
  negativeReports: SalesReport[];
  atRiskContacts: Array<{ contact: Contact; analysis: any }>;
  currency: string;
}) => {
  const translate = useTranslate();
  const fallback = useMemo(
    () =>
      buildDailySummaryFallback({
        openDeals,
        pipelineValue,
        openComplaints,
        openTasks,
        negativeReports,
        atRiskContacts: atRiskContacts.map(({ contact }) => contact),
        currency,
      }),
    [
      openDeals,
      pipelineValue,
      openComplaints,
      openTasks,
      negativeReports,
      atRiskContacts,
      currency,
    ],
  );
  const { analysis, loading, error, regenerate } = useAnalysis(
    "dashboard_daily",
    context,
    fallback,
  );

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          {translate("crm.ai.daily_briefing")}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            {translate("crm.ai.analyzing")}
          </div>
        ) : error ? (
          <p className="text-sm text-rose-600 dark:text-rose-400">
            {translate("crm.ai.error")}
          </p>
        ) : (
          <p className="text-sm leading-6 whitespace-pre-line">{analysis}</p>
        )}
        {isAIEnabled() && (
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={regenerate}
            disabled={loading}
          >
            <RefreshCw className="size-4 me-1" />
            {translate("crm.customer360.regenerate")}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

const AiRevenueForecast = ({
  context,
  openDeals,
  currency,
}: {
  context: Record<string, unknown>;
  openDeals: Deal[];
  currency: string;
}) => {
  const translate = useTranslate();
  const fallback = useMemo(
    () => buildForecastFallback({ openDeals, currency }),
    [openDeals, currency],
  );
  const { analysis, loading } = useAnalysis(
    "sales_forecast",
    context,
    fallback,
  );
  const soonValue = useMemo(
    () =>
      openDeals
        .filter(
          (d) =>
            d.expected_closing_date &&
            new Date(d.expected_closing_date).getTime() - Date.now() <
              30 * 24 * 60 * 60 * 1000,
        )
        .reduce((s, d) => s + (d.amount ?? 0), 0),
    [openDeals],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <TrendingUp className="size-4 text-primary" />
          {translate("crm.ai.revenue_forecast")}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold">
            {formatMoney(soonValue, currency)}
          </span>
          <span className="text-xs text-muted-foreground">
            {translate("crm.ai.next_30_days")}
          </span>
        </div>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            {translate("crm.ai.analyzing")}
          </div>
        ) : (
          <p className="text-sm leading-6 whitespace-pre-line">{analysis}</p>
        )}
      </CardContent>
    </Card>
  );
};

const AiTodayPriority = ({
  context,
  overdueTasks,
  criticalComplaints,
  openDeals,
  currency,
}: {
  context: Record<string, unknown>;
  overdueTasks: Task[];
  criticalComplaints: Complaint[];
  openDeals: Deal[];
  currency: string;
}) => {
  const translate = useTranslate();
  const fallback = useMemo(
    () =>
      buildTodayPriorityFallback({
        overdueTasks,
        criticalComplaints,
        deals: openDeals,
        currency,
      }),
    [overdueTasks, criticalComplaints, openDeals, currency],
  );
  const { analysis, loading, error } = useAnalysis(
    "today_priority",
    context,
    fallback,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Target className="size-4 text-amber-500" />
          {translate("crm.ai.today_priority")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            {translate("crm.ai.analyzing")}
          </div>
        ) : error ? (
          <p className="text-sm text-rose-600 dark:text-rose-400">
            {translate("crm.ai.error")}
          </p>
        ) : (
          <p className="text-sm leading-6 whitespace-pre-line">{analysis}</p>
        )}
      </CardContent>
    </Card>
  );
};

const AiSmartAlerts = ({
  context,
  openComplaints,
  overdueTasks,
  atRiskContacts,
}: {
  context: Record<string, unknown>;
  openComplaints: Complaint[];
  overdueTasks: Task[];
  atRiskContacts: Array<{ contact: Contact }>;
}) => {
  const translate = useTranslate();
  const fallback = useMemo(
    () =>
      buildSmartAlertsFallback({
        openComplaints,
        overdueTasks,
        atRiskContacts: atRiskContacts.map(({ contact }) => contact),
      }),
    [openComplaints, overdueTasks, atRiskContacts],
  );
  const { analysis, loading, error } = useAnalysis(
    "smart_alerts",
    context,
    fallback,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <BellRing className="size-4 text-rose-500" />
          {translate("crm.ai.smart_alerts")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            {translate("crm.ai.analyzing")}
          </div>
        ) : error ? (
          <p className="text-sm text-rose-600 dark:text-rose-400">
            {translate("crm.ai.error")}
          </p>
        ) : (
          <p className="text-sm leading-6 whitespace-pre-line">{analysis}</p>
        )}
      </CardContent>
    </Card>
  );
};

const AiDashboardChat = ({
  context,
  fallbackText,
}: {
  context: Record<string, unknown>;
  fallbackText: string;
}) => {
  const translate = useTranslate();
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
    const answer = await answerDashboardQuestion(context, q, fallbackText);
    setMessages((m) => [...m, { role: "assistant", text: answer }]);
    setLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="size-4 text-primary" />
          {translate("crm.ai.dashboard_assistant")}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 max-h-64 overflow-auto">
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground">
              {translate("crm.ai.dashboard_assistant_empty")}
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
            placeholder={translate("crm.ai.dashboard_assistant_placeholder")}
          />
          <Button onClick={ask} disabled={loading || !question.trim()}>
            <Send className="size-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
