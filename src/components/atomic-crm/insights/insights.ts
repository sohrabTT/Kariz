import type {
  Contact,
  ContactAnalysis,
  ContactNote,
  Complaint,
  CustomerInsight,
  Deal,
  ProductRequest,
  SalesReport,
  Sentiment,
  Task,
} from "../types";
import { formatMoney } from "@/lib/formatMoney";

const POSITIVE_WORDS = [
  "happy",
  "great",
  "excellent",
  "satisfied",
  "pleased",
  "impressed",
  "thanks",
  "thank",
  "good",
  "love",
  "recommend",
  "responsive",
  "helpful",
  "professional",
  "fast",
  "quality",
  "smooth",
  "delighted",
  "amazing",
  "positive",
  "appreciated",
  "reliable",
  "effective",
  "value",
  // Persian
  "رضایت",
  "خوب",
  "عالی",
  "عالیه",
  "خوشحال",
  "مثبت",
  "قبول",
  "موفق",
  "ممنون",
  "سپاس",
  "حرفه‌ای",
  "سریع",
  "کیفیت",
  "مناسب",
  "پسندید",
  "حل شد",
  "استقبال",
];

const NEGATIVE_WORDS = [
  "bad",
  "unhappy",
  "disappointed",
  "poor",
  "late",
  "delay",
  "delayed",
  "broken",
  "defect",
  "issue",
  "issues",
  "problem",
  "problems",
  "complaint",
  "refund",
  "angry",
  "failed",
  "failure",
  "frustrating",
  "unresponsive",
  "cancelled",
  "cancel",
  "wrong",
  "error",
  "errors",
  "slow",
  "rude",
  "unacceptable",
  "disappointing",
  "negative",
  "concern",
  "concerns",
  "missed",
  "overdue",
  // Persian
  "تأخیر",
  "دیر",
  "مشکل",
  "مشکلات",
  "ایراد",
  "خطا",
  "شکایت",
  "نقص",
  "آسیب",
  "ناراضی",
  "نارضایتی",
  "معیوب",
  "قطع",
  "بازگشت",
  "خسارت",
  "ضعیف",
  "نامطلوب",
  "دیرکرد",
  "نگران",
  "بی‌پاسخ",
];

const TOPIC_KEYWORDS: Record<string, string[]> = {
  pricing: [
    "price",
    "pricing",
    "cost",
    "expensive",
    "budget",
    "invoice",
    "قیمت",
    "هزینه",
    "گران",
    "بودجه",
    "فاکتور",
    "پیش‌فاکتور",
    "تخفیف",
    "صورتحساب",
  ],
  delivery: [
    "delivery",
    "shipment",
    "shipping",
    "lead time",
    "lead-time",
    "deadline",
    "schedule",
    "late",
    "تحویل",
    "ارسال",
    "حمل",
    "زمان‌بندی",
    "دیرکرد",
    "موعد",
  ],
  quality: [
    "quality",
    "defect",
    "defects",
    "standard",
    "inspection",
    "warranty",
    "کیفیت",
    "نقص",
    "معیوب",
    "استاندارد",
    "بازرسی",
    "گارانتی",
  ],
  support: [
    "support",
    "service",
    "assistance",
    "help",
    "response",
    "follow-up",
    "پشتیبانی",
    "پاسخ‌گویی",
    "کمک",
    "راهنمایی",
    "سرویس",
  ],
  features: [
    "feature",
    "features",
    "improvement",
    "improve",
    "enhancement",
    "قابلیت",
    "ویژگی",
    "بهبود",
    "ارتقا",
    "افزودن",
  ],
  integration: [
    "integration",
    "integrate",
    "api",
    "software",
    "system",
    "platform",
    "tool",
    "اتصال",
    "یکپارچه",
    "سامانه",
    "نرم‌افزار",
    "سیستم",
    "پلتفرم",
    "ابزار",
  ],
  volume: [
    "volume",
    "capacity",
    "capacity",
    "supply",
    "stock",
    "order",
    "orders",
    "حجم",
    "ظرفیت",
    "موجودی",
    "سفارش",
  ],
  contract: [
    "contract",
    "renewal",
    "renew",
    "agreement",
    "terms",
    "terms",
    "قرارداد",
    "تمدید",
    "توافق",
    "شروط",
    "شرایط",
  ],
};

const toLowerCase = (text: string) => text.toLowerCase();

export const analyzeSentiment = (
  text: string,
): { score: number; sentiment: Sentiment } => {
  if (!text) return { score: 0, sentiment: "neutral" };
  const words = toLowerCase(text);
  let score = 0;
  for (const word of POSITIVE_WORDS) {
    if (words.includes(word)) score += 1;
  }
  for (const word of NEGATIVE_WORDS) {
    if (words.includes(word)) score -= 1;
  }
  if (score > 0) return { score, sentiment: "positive" };
  if (score < 0) return { score, sentiment: "negative" };
  return { score: 0, sentiment: "neutral" };
};

export const extractTopics = (texts: string[]): string[] => {
  const combined = toLowerCase(texts.join(" \n"));
  return Object.entries(TOPIC_KEYWORDS)
    .filter(([, keywords]) =>
      keywords.some((keyword) => combined.includes(keyword)),
    )
    .map(([topic]) => topic);
};

const daysSince = (date: string | null | undefined): number | null => {
  if (!date) return null;
  const diff = Date.now() - new Date(date).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
};

export const analyzeContact = (
  insight: CustomerInsight,
  currency = "USD",
): ContactAnalysis => {
  const {
    contact,
    complaints,
    productRequests,
    salesReports,
    notes,
    deals,
    tasks,
  } = insight;

  const allTexts: string[] = [
    ...notes.map((note: ContactNote) => note.text),
    ...salesReports.map((report: SalesReport) => report.report_text),
    ...complaints.map((complaint: Complaint) => complaint.description),
    ...productRequests.map((request: ProductRequest) => request.description),
  ];

  const sentiments = allTexts.map((text) => analyzeSentiment(text).sentiment);
  const positiveCount = sentiments.filter((s) => s === "positive").length;
  const negativeCount = sentiments.filter((s) => s === "negative").length;
  const sentimentScore =
    allTexts.length === 0
      ? 0
      : (positiveCount - negativeCount) / allTexts.length;

  const sentiment: Sentiment =
    sentimentScore > 0.15
      ? "positive"
      : sentimentScore < -0.15
        ? "negative"
        : "neutral";

  const openComplaints = complaints.filter(
    (complaint) =>
      complaint.status !== "resolved" && complaint.status !== "closed",
  );
  const criticalComplaints = complaints.filter(
    (complaint) => complaint.severity === "critical",
  ).length;
  const lastSeenDays = daysSince(contact.last_seen);

  let churnScore = 0;
  churnScore += Math.max(0, negativeCount) * 2;
  churnScore += openComplaints.length * 3;
  churnScore += criticalComplaints * 2;
  if (lastSeenDays !== null && lastSeenDays > 90) churnScore += 4;
  if (lastSeenDays !== null && lastSeenDays > 30) churnScore += 2;
  if (openComplaints.some((c) => c.severity === "critical")) churnScore += 3;
  if (
    deals.some(
      (deal) =>
        deal.archived_at &&
        daysSince(deal.archived_at) !== null &&
        (daysSince(deal.archived_at) ?? 0) < 30,
    )
  ) {
    churnScore += 2;
  }

  const churnRisk: ContactAnalysis["churnRisk"] =
    churnScore >= 8 ? "high" : churnScore >= 4 ? "medium" : "low";

  const activeDeals = deals.filter((deal) => !deal.archived_at);
  const pipelineValue = activeDeals.reduce(
    (sum, deal) => sum + (deal.amount ?? 0),
    0,
  );
  const recentActivity = [
    ...notes.map((note) => note.date),
    ...salesReports.map((report) => report.report_date),
  ].filter(Boolean);

  let leadScore = 0;
  leadScore += Math.min(40, pipelineValue / 10000);
  leadScore += Math.min(30, recentActivity.length * 3);
  leadScore += positiveCount * 2;
  leadScore += (sentimentScore + 1) * 10;
  leadScore += tasks.filter((task) => !task.done_date).length ? 5 : 0;
  leadScore = Math.max(0, Math.min(100, Math.round(leadScore)));

  const engagementLevel: ContactAnalysis["engagementLevel"] =
    recentActivity.length >= 6
      ? "high"
      : recentActivity.length >= 2
        ? "medium"
        : "low";

  const topics = extractTopics(allTexts);
  const needsAttention = churnRisk === "high" || openComplaints.length > 0;

  const summary = buildSummary({
    contactName: `${contact.first_name} ${contact.last_name}`,
    companyName: insight.company?.name,
    deals,
    openComplaints,
    negativeCount,
    productRequests,
    salesReports,
    sentiment,
    lastSeenDays,
    currency,
  });

  return {
    sentiment,
    sentimentScore,
    churnRisk,
    leadScore,
    engagementLevel,
    summary,
    topics,
    needsAttention,
  };
};

const buildSummary = ({
  contactName,
  companyName,
  deals,
  openComplaints,
  negativeCount,
  productRequests,
  salesReports,
  sentiment,
  lastSeenDays,
  currency = "USD",
}: {
  contactName: string;
  companyName?: string;
  deals: Deal[];
  openComplaints: Complaint[];
  negativeCount: number;
  productRequests: ProductRequest[];
  salesReports: SalesReport[];
  sentiment: Sentiment;
  lastSeenDays: number | null;
  currency?: string;
}): string => {
  const parts: string[] = [];
  const company = companyName ? `${companyName}` : "یک حساب کاربری";
  const openDeals = deals.filter((deal) => !deal.archived_at);
  const pipelineValue = openDeals.reduce(
    (sum, deal) => sum + (deal.amount ?? 0),
    0,
  );
  const formatAmount = (value: number) => formatMoney(value, currency);

  const sentimentLabel =
    sentiment === "positive"
      ? "مثبت"
      : sentiment === "negative"
        ? "منفی"
        : "خنثی";

  parts.push(
    `${contactName} متعلق به ${company} است. روحیه کلی رابطه ${sentimentLabel} است و ${negativeCount} تعامل منفی ثبت شده است.`,
  );

  if (openDeals.length > 0) {
    parts.push(
      `${openDeals.length} معامله باز به ارزش ${formatAmount(pipelineValue)} در خط لوله وجود دارد.`,
    );
  } else {
    parts.push("هیچ معامله بازی در خط لوله وجود ندارد.");
  }

  if (openComplaints.length > 0) {
    parts.push(
      `${openComplaints.length} شکایت هنوز در انتظار حل شدن است — پیگیری را در اولویت قرار دهید.`,
    );
  }

  if (productRequests.length > 0) {
    parts.push(
      `${productRequests.length} درخواست محصول ثبت شده است که ورودی مفیدی برای نقشه راه محصول است.`,
    );
  }

  if (salesReports.length > 0) {
    parts.push(`${salesReports.length} گزارش فروش از میدان کار ثبت شده است.`);
  }

  if (lastSeenDays !== null) {
    parts.push(
      lastSeenDays > 90
        ? `به مدت ${lastSeenDays} روز فعالیتی از مشتری نبوده است — در معرض از دست رفتن است.`
        : lastSeenDays > 30
          ? `آخرین فعالیت ${lastSeenDays} روز پیش بوده است.`
          : `در ${lastSeenDays} روز اخیر فعال بوده است.`,
    );
  }

  return parts.join(" ");
};

export const answerCustomerQuestion = (
  insight: CustomerInsight,
  analysis: ContactAnalysis,
  question: string,
  currency = "USD",
): string => {
  const { contact, company, complaints, productRequests, salesReports, deals } =
    insight;
  const q = question.toLowerCase();
  const formatAmount = (value: number) => formatMoney(value, currency);

  const openComplaints = complaints.filter(
    (c) => c.status !== "resolved" && c.status !== "closed",
  );

  const intentAnswers: Array<{ match: string[]; answer: string }> = [
    {
      match: ["churn", "risk", "leave", "lose", "ریزش", "از دست رفتن", "ترک"],
      answer: `ریسک ریزش برای ${contact.first_name} ${contact.last_name} ${analysis.churnRisk === "high" ? "بالاست" : analysis.churnRisk === "medium" ? "متوسط است" : "پایین است"}. ${
        analysis.churnRisk === "high"
          ? "این مشتری نیاز به توجه فوری دارد: تماس بگیرید و شکایت‌های باز را حل کنید."
          : analysis.churnRisk === "medium"
            ? "این حساب را رصد کنید و موارد باز را به‌صورت پیشگیرانه پیگیری کنید."
            : "این حساب پایدار به نظر می‌رسد. پیگیری منظم را حفظ کنید."
      }`,
    },
    {
      match: ["complaint", "issue", "problem", "شکایت", "مشکل", "ایراد"],
      answer: `در مجموع ${complaints.length} شکایت ثبت شده که ${openComplaints.length} مورد هنوز باز است. ${
        complaints.length > 0
          ? `جدیدترین‌ها: ${complaints
              .slice(0, 3)
              .map(
                (c) =>
                  `«${c.subject}» (${c.status === "resolved" ? "حل‌شده" : c.status === "closed" ? "بسته" : "باز"})`,
              )
              .join("، ")}.`
          : ""
      }`,
    },
    {
      match: [
        "product",
        "request",
        "wants",
        "need",
        "feature",
        "محصول",
        "درخواست",
        "امکانات",
      ],
      answer: `${contact.first_name} ${contact.last_name} ${productRequests.length} درخواست محصول ثبت کرده است. ${
        productRequests.length > 0
          ? `درخواست‌های فعلی: ${productRequests
              .slice(0, 3)
              .map((r) => `«${r.title}»`)
              .join("، ")}.`
          : ""
      }`,
    },
    {
      match: [
        "deal",
        "pipeline",
        "sales",
        "revenue",
        "amount",
        "معامله",
        "فروش",
        "درآمد",
        "مبلغ",
      ],
      answer: `${deals.filter((d) => !d.archived_at).length} معامله باز برای ${
        company?.name ?? "این مشتری"
      } با مجموع ${formatAmount(deals.filter((d) => !d.archived_at).reduce((s, d) => s + (d.amount ?? 0), 0))} وجود دارد.`,
    },
    {
      match: ["report", "recent", "update", "field", "گزارش", "به‌روزرسانی"],
      answer: `${salesReports.length} گزارش فروش ثبت شده است. ${
        salesReports.length > 0
          ? `آخرین گزارش: ${salesReports.slice(-1)[0].title}.`
          : ""
      }`,
    },
    {
      match: [
        "sentiment",
        "mood",
        "feel",
        "happy",
        "unhappy",
        "روحیه",
        "احساس",
        "رضایت",
      ],
      answer: `روحیه رابطه ${analysis.sentiment === "positive" ? "مثبت" : analysis.sentiment === "negative" ? "منفی" : "خنثی"} است (امتیاز ${(analysis.sentimentScore * 100).toFixed(0)}٪).`,
    },
  ];

  const match = intentAnswers.find(({ match }) =>
    match.some((keyword) => q.includes(keyword)),
  );
  if (match) return match.answer;

  return analysis.summary;
};

export const buildCompanyFallback = ({
  companyName,
  nbContacts,
  nbDeals,
  openDeals,
  openComplaints,
  pipelineValue,
  currency = "USD",
}: {
  companyName: string;
  nbContacts: number;
  nbDeals: number;
  openDeals: Deal[];
  openComplaints: Complaint[];
  pipelineValue: number;
  currency?: string;
}): string => {
  const formatAmount = (value: number) => formatMoney(value, currency);
  const parts: string[] = [];
  parts.push(
    `${companyName} با ${nbContacts} مخاطب و ${nbDeals} معامله ثبت شده است.`,
  );
  if (openDeals.length > 0) {
    parts.push(
      `${openDeals.length} معامله باز به ارزش ${formatAmount(pipelineValue)} در خط لوله دارد.`,
    );
  } else {
    parts.push("هیچ معامله فعالی در خط لوله ندارد.");
  }
  if (openComplaints.length > 0) {
    parts.push(
      `${openComplaints.length} شکایت باز دارد که نشانه خطر و نیاز به پیگیری است.`,
    );
  } else {
    parts.push("شکایت باز قابل توجهی ندارد.");
  }
  return parts.join(" ");
};

export const buildDealFallback = ({
  dealName,
  stage,
  amount,
  expectedClosingDate,
  contactCount,
  currency = "USD",
}: {
  dealName: string;
  stage: string;
  amount: number;
  expectedClosingDate: string;
  contactCount: number;
  currency?: string;
}): string => {
  const formatAmount = (value: number) => formatMoney(value, currency);
  const closing = expectedClosingDate ? new Date(expectedClosingDate) : null;
  const isOverdue = closing && closing.getTime() < Date.now();
  const parts: string[] = [];
  parts.push(
    `معامله «${dealName}» در مرحله «${stage}» با مبلغ ${formatAmount(amount)} قرار دارد و ${contactCount} مخاطب درگیر آن است.`,
  );
  if (isOverdue) {
    parts.push("تاریخ بسته‌شدن آن گذشته است؛ پیگیری فوری پیشنهاد می‌شود.");
  } else if (closing) {
    parts.push(
      `تاریخ بسته‌شدن پیش‌بینی‌شده آن ${closing.toLocaleDateString("fa-IR")} است.`,
    );
  }
  return parts.join(" ");
};

export const buildComplaintFallback = ({
  subject,
  description,
  severity,
  status,
}: {
  subject: string;
  description: string;
  severity: string;
  status: string;
}): string => {
  const severityLabel =
    severity === "critical"
      ? "بحرانی"
      : severity === "high"
        ? "بالا"
        : severity === "medium"
          ? "متوسط"
          : "پایین";
  const statusLabel =
    status === "resolved"
      ? "حل‌شده"
      : status === "closed"
        ? "بسته"
        : status === "in_progress"
          ? "در حال پیگیری"
          : "باز";
  const parts: string[] = [];
  parts.push(
    `شکایت «${subject}» با شدت ${severityLabel} در وضعیت «${statusLabel}» ثبت شده است.`,
  );
  if (description) {
    parts.push(
      `شرح: ${description.slice(0, 200)}${description.length > 200 ? "…" : ""}`,
    );
  }
  if (status === "open" || status === "in_progress") {
    if (severity === "critical" || severity === "high") {
      parts.push(
        "با توجه به شدت بالا، حل این شکایت را در اولویت قرار دهید و با مشتری تماس بگیرید.",
      );
    } else {
      parts.push("پیگیری و اطلاع‌رسانی وضعیت به مشتری پیشنهاد می‌شود.");
    }
  } else {
    parts.push(
      "این شکایت بسته است؛ در صورت تمایل می‌توانید رضایت مشتری را پس از حل بررسی کنید.",
    );
  }
  return parts.join(" ");
};

export const buildSalesReportFallback = ({
  title,
  reportText,
  sentiment,
}: {
  title: string;
  reportText: string;
  sentiment: Sentiment;
}): string => {
  const sentimentLabel =
    sentiment === "positive"
      ? "مثبت"
      : sentiment === "negative"
        ? "منفی"
        : "خنثی";
  const parts: string[] = [];
  parts.push(`گزارش «${title}» با روحیه ${sentimentLabel} ثبت شده است.`);
  if (reportText) {
    parts.push(
      `خلاصه: ${reportText.slice(0, 200)}${reportText.length > 200 ? "…" : ""}`,
    );
  }
  if (sentiment === "negative") {
    parts.push(
      "روحیه گزارش منفی است؛ بررسی وضعیت مشتری و پیگیری فعال پیشنهاد می‌شود.",
    );
  } else if (sentiment === "positive") {
    parts.push("این گزارش فرصت خوبی برای توسعه رابطه و ارتقا نشان می‌دهد.");
  }
  return parts.join(" ");
};

export const buildTasksFallback = (tasks: Task[]): string => {
  const openTasks = tasks.filter((task) => !task.done_date);
  if (openTasks.length === 0) {
    return "هیچ وظیفه بازی وجود ندارد؛ همه چیز به‌روز است.";
  }
  const overdue = openTasks.filter(
    (task) => task.due_date && new Date(task.due_date).getTime() < Date.now(),
  );
  const dueSoon = openTasks
    .filter(
      (task) =>
        task.due_date &&
        new Date(task.due_date).getTime() >= Date.now() &&
        new Date(task.due_date).getTime() - Date.now() <
          3 * 24 * 60 * 60 * 1000,
    )
    .slice(0, 3);
  const parts: string[] = [];
  if (overdue.length > 0) {
    parts.push(
      `${overdue.length} وظیفه عقب‌افتاده دارید که باید فوراً بررسی شوند.`,
    );
  }
  if (dueSoon.length > 0) {
    parts.push(`وظایف نزدیک: ${dueSoon.map((t) => `«${t.text}»`).join("، ")}.`);
  }
  parts.push(`در مجموع ${openTasks.length} وظیفه باز در انتظار شماست.`);
  return parts.join(" ");
};

export const buildDailySummaryFallback = ({
  openDeals,
  pipelineValue,
  openComplaints,
  openTasks,
  negativeReports,
  atRiskContacts,
  currency = "USD",
}: {
  openDeals: Deal[];
  pipelineValue: number;
  openComplaints: Complaint[];
  openTasks: Task[];
  negativeReports: SalesReport[];
  atRiskContacts: Contact[];
  currency?: string;
}): string => {
  const formatAmount = (value: number) => formatMoney(value, currency);
  const parts: string[] = [];
  parts.push(
    `امروز ${openDeals.length} معامله باز به ارزش ${formatAmount(pipelineValue)} در خط لوله دارید.`,
  );
  if (openComplaints.length > 0) {
    parts.push(`${openComplaints.length} شکایت باز نیاز به پیگیری دارد.`);
  }
  if (openTasks.length > 0) {
    parts.push(`${openTasks.length} وظیفه در انتظار انجام است.`);
  }
  if (atRiskContacts.length > 0) {
    parts.push(
      `${atRiskContacts.length} مشتری در معرض ریسک شناسایی شده‌اند؛ پیشنهاد می‌شود امروز با آن‌ها تماس بگیرید.`,
    );
  }
  if (negativeReports.length > 0) {
    parts.push(
      `${negativeReports.length} گزارش با روحیه منفی ثبت شده است که نیاز به بررسی دارد.`,
    );
  }
  if (parts.length === 0) {
    return "داده کافی برای خلاصه روزانه وجود ندارد؛ هنوز معامله، شکایت یا وظیفه‌ای ثبت نشده است.";
  }
  return parts.join(" ");
};

export const buildForecastFallback = ({
  openDeals,
  currency = "USD",
}: {
  openDeals: Deal[];
  currency?: string;
}): string => {
  const formatAmount = (value: number) => formatMoney(value, currency);
  const soon = openDeals.filter(
    (d) =>
      d.expected_closing_date &&
      new Date(d.expected_closing_date).getTime() - Date.now() <
        30 * 24 * 60 * 60 * 1000,
  );
  const soonValue = soon.reduce((s, d) => s + (d.amount ?? 0), 0);
  const totalValue = openDeals.reduce((s, d) => s + (d.amount ?? 0), 0);
  return `در ۳۰ روز آینده ${soon.length} معامله با موعد نزدیک به ارزش ${formatAmount(soonValue)} وجود دارد. مجموع خط لوله باز ${formatAmount(totalValue)} است. پیش‌بینی: با پیگیری منظم، بخشی از این مبلغ تا پایان ماه نهایی خواهد شد.`;
};

export const buildTodayPriorityFallback = ({
  overdueTasks,
  criticalComplaints,
  deals,
  currency = "USD",
}: {
  overdueTasks: Task[];
  criticalComplaints: Complaint[];
  deals: Deal[];
  currency?: string;
}): string => {
  const formatAmount = (value: number) => formatMoney(value, currency);
  if (criticalComplaints.length > 0) {
    return `اولویت امروز: پیگیری شکایت بحرانی «${criticalComplaints[0].subject}». این شکایت بیشترین ریسک از دست دادن مشتری را دارد.`;
  }
  if (overdueTasks.length > 0) {
    return `اولویت امروز: انجام وظیفه عقب‌افتاده «${overdueTasks[0].text}». دیرکرد آن باعث کاهش اعتماد مشتری می‌شود.`;
  }
  const highest = [...deals]
    .filter((d) => !d.archived_at)
    .sort((a, b) => b.amount - a.amount)[0];
  if (highest) {
    return `اولویت امروز: پیگیری معامله «${highest.name}» به ارزش ${formatAmount(highest.amount)} — بزرگ‌ترین فرصت درآمدی خط لوله شماست.`;
  }
  return "امروز مورد فوری‌ای برای پیگیری ندارید؛ می‌توانید روی توسعه ارتباطات و تماس با مشتریان تمرکز کنید.";
};

export const buildSmartAlertsFallback = ({
  openComplaints,
  overdueTasks,
  atRiskContacts,
}: {
  openComplaints: Complaint[];
  overdueTasks: Task[];
  atRiskContacts: Contact[];
}): string => {
  const alerts: string[] = [];
  if (openComplaints.length > 0) {
    alerts.push(
      `⚠️ ${openComplaints.length} شکایت باز در انتظار حل است (بحرانی‌ترین: ${openComplaints[0].subject}).`,
    );
  }
  if (overdueTasks.length > 0) {
    alerts.push(
      `⚠️ ${overdueTasks.length} وظیفه عقب‌افتاده نیاز به اقدام فوری دارد.`,
    );
  }
  if (atRiskContacts.length > 0) {
    alerts.push(
      `🚨 ${atRiskContacts.length} مشتری در معرض ریسک ریزش هستند؛ پیشنهاد تماس امروز.`,
    );
  }
  if (alerts.length === 0) {
    return "هیچ هشدار فعالی وجود ندارد. وضعیت سالم است.";
  }
  return alerts.join("\n");
};

export const buildAtRiskReason = ({
  analysis,
  complaints,
  salesReports,
  tasks,
}: {
  analysis: ContactAnalysis;
  complaints: Complaint[];
  salesReports: SalesReport[];
  tasks: Task[];
}): string => {
  const openComplaints = complaints.filter(
    (c) => c.status !== "resolved" && c.status !== "closed",
  );
  const negativeReports = salesReports.filter(
    (r) => r.sentiment === "negative",
  );
  const overdueTasks = tasks.filter(
    (t) =>
      !t.done_date && t.due_date && new Date(t.due_date).getTime() < Date.now(),
  );
  const reasons: string[] = [];
  if (openComplaints.length > 0) {
    reasons.push(
      `${openComplaints.length} شکایت باز (بحرانی‌ترین: ${openComplaints[0].subject})`,
    );
  }
  if (negativeReports.length > 0) {
    reasons.push(`${negativeReports.length} گزارش با روحیه منفی`);
  }
  if (overdueTasks.length > 0) {
    reasons.push(`${overdueTasks.length} وظیفه عقب‌افتاده`);
  }
  if (reasons.length === 0) {
    if (analysis.churnRisk === "medium") {
      reasons.push("کاهش فعالیت و تعامل در هفته‌های اخیر");
    } else {
      reasons.push("نشانه‌های هشدار ترکیبی در رفتار مشتری");
    }
  }
  return `ریسک ${analysis.churnRisk === "high" ? "بالا" : "متوسط"}: ${reasons.join("، ")}`;
};
