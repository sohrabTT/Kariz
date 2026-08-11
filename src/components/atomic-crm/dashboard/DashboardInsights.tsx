import { useMemo } from "react";
import { useGetList, useTranslate, type Identifier } from "ra-core";
import { Link } from "react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3, AlertTriangle, Flame, ThumbsUp } from "lucide-react";

import { analyzeContact, buildAtRiskReason } from "../insights/insights";
import type {
  Complaint,
  Contact,
  ContactNote,
  Deal,
  ProductRequest,
  SalesReport,
  Task,
} from "../types";

const categoryLabels = (resource: string) => `resources.${resource}.categories`;

export const DashboardInsights = () => {
  const translate = useTranslate();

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

  const sentimentMix = useMemo(() => {
    const counts = { positive: 0, neutral: 0, negative: 0 };
    salesReports.forEach((report) => {
      if (report.sentiment in counts) {
        counts[report.sentiment as keyof typeof counts]++;
      }
    });
    return counts;
  }, [salesReports]);

  const complaintsByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    complaints.forEach((complaint) => {
      counts.set(complaint.category, (counts.get(complaint.category) ?? 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [complaints]);

  const topRequests = useMemo(() => {
    const counts = new Map<string, number>();
    productRequests.forEach((request) => {
      counts.set(request.category, (counts.get(request.category) ?? 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [productRequests]);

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
        const complaintsForContact = complaintsBy.get(contact.id) ?? [];
        const reportsForContact = reportsBy.get(contact.id) ?? [];
        const tasksForContact = tasksBy.get(contact.id) ?? [];
        const analysis = analyzeContact({
          contact,
          company: null,
          complaints: complaintsForContact,
          productRequests: requestsBy.get(contact.id) ?? [],
          salesReports: reportsForContact,
          notes: notesBy.get(contact.id) ?? [],
          deals: dealsBy.get(contact.id) ?? [],
          tasks: tasksForContact,
        });
        return {
          contact,
          analysis,
          complaints: complaintsForContact,
          salesReports: reportsForContact,
          tasks: tasksForContact,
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

  const totalSentiment = salesReports.length;
  const openComplaints = complaints.filter(
    (c) => c.status !== "resolved" && c.status !== "closed",
  ).length;

  const pct = (value: number) =>
    totalSentiment === 0 ? 0 : Math.round((value / totalSentiment) * 100);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <ThumbsUp className="size-4 text-emerald-600" />
              <span className="text-sm font-medium">
                {translate("crm.insights.sentiment_mix")}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {(["positive", "neutral", "negative"] as const).map((key) => (
                <div key={key} className="flex items-center gap-2">
                  <span className="text-xs w-16">
                    {translate(`crm.insights.${key}`)}
                  </span>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        key === "positive"
                          ? "bg-emerald-500"
                          : key === "negative"
                            ? "bg-rose-500"
                            : "bg-slate-400"
                      }`}
                      style={{ width: `${pct(sentimentMix[key])}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-8 text-end">
                    {sentimentMix[key]}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="size-4 text-primary" />
              <span className="text-sm font-medium">
                {translate("crm.insights.complaints_by_category")}
              </span>
            </div>
            {complaintsByCategory.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {translate("crm.insights.no_data")}
              </p>
            ) : (
              <ol className="flex flex-col gap-2">
                {complaintsByCategory.map(([category, count]) => (
                  <li
                    key={category}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm">
                      {translate(`${categoryLabels("complaints")}.${category}`)}
                    </span>
                    <Badge variant="secondary">{count}</Badge>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="size-4 text-amber-500" />
              <span className="text-sm font-medium">
                {translate("crm.insights.top_product_requests")}
              </span>
            </div>
            {topRequests.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {translate("crm.insights.no_data")}
              </p>
            ) : (
              <ol className="flex flex-col gap-2">
                {topRequests.map(([category, count]) => (
                  <li
                    key={category}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm">
                      {translate(
                        `${categoryLabels("product_requests")}.${category}`,
                      )}
                    </span>
                    <Badge variant="secondary">{count}</Badge>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="size-4 text-rose-500" />
            <span className="text-sm font-medium">
              {translate("crm.insights.at_risk_customers")}
            </span>
            <Badge variant="outline" className="ms-auto">
              {openComplaints} {translate("crm.insights.open_complaints")}
            </Badge>
          </div>
          {atRiskContacts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {translate("crm.insights.no_data")}
            </p>
          ) : (
            <ul className="flex flex-col">
              {atRiskContacts.map(
                ({ contact, analysis, complaints, salesReports, tasks }) => (
                  <li key={contact.id}>
                    <Link
                      to={`/customers/${contact.id}`}
                      className="flex items-center justify-between py-2 hover:bg-muted/50 rounded-md px-2 -mx-2"
                    >
                      <span className="flex flex-col gap-1 min-w-0">
                        <span className="text-sm font-medium">
                          {contact.first_name} {contact.last_name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {buildAtRiskReason({
                            analysis,
                            complaints,
                            salesReports,
                            tasks,
                          })}
                        </span>
                      </span>
                      <Badge
                        variant="outline"
                        className={
                          analysis.churnRisk === "high"
                            ? "border-rose-400 text-rose-600"
                            : "border-amber-400 text-amber-600"
                        }
                      >
                        {translate(`crm.insights.${analysis.churnRisk}`)}
                      </Badge>
                    </Link>
                  </li>
                ),
              )}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
