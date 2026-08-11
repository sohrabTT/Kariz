import type { ContactAnalysis, CustomerInsight } from "../types";
import { answerCustomerQuestion } from "./insights";

export type AnalysisKind =
  | "contact"
  | "company"
  | "deal"
  | "task"
  | "complaint"
  | "sales_report"
  | "dashboard_daily"
  | "sales_forecast"
  | "today_priority"
  | "smart_alerts";

const SYSTEM_PROMPTS: Record<AnalysisKind, string> = {
  contact:
    "شما دستیار هوشمند فروش هستید. وضعیت این مشتری را در ۳-۵ جمله کوتاه تحلیل کنید: روحیه رابطه، ریسک‌ها، فرصت‌ها و اقدام پیشنهادی بعدی. فقط متن ساده، به فارسی، بدون نشانه‌گذاری اضافه.",
  company:
    "شما تحلیلگر حساب‌های فروش هستید. سلامت این حساب/شرکت را در ۳-۵ جمله کوتاه تحلیل کنید: وضعیت کلی، ریسک‌ها، فرصت‌های ارتقا و اقدام پیشنهادی. فقط متن ساده به فارسی.",
  deal: "شما تحلیلگر معاملات فروش هستید. این معامله را در ۲-۴ جمله تحلیل کنید: احتمال بستن، ریسک‌ها، اقدام پیشنهادی بعدی و مبلغ. فقط متن ساده به فارسی.",
  task: "شما دستیار هوشمند فروش هستید. این وظایف را از نظر فوریت و اهمیت اولویت‌بندی کنید و بگویید امروز روی کدام‌ها تمرکز شود. فقط متن ساده به فارسی.",
  complaint:
    "شما تحلیلگر پشتیبانی مشتری هستید. این شکایت را تحلیل کنید: شدت، علت احتمالی و راهکار پیشنهادی برای حل آن. فقط متن ساده به فارسی.",
  sales_report:
    "شما تحلیلگر گزارش‌های میدانی فروش هستید. نکات کلیدی این گزارش را استخراج کنید: وضعیت مشتری، فرصت‌ها و اقدام بعدی. فقط متن ساده به فارسی.",
  dashboard_daily:
    "شما مدیر فروش هوشمند هستید. بر اساس وضعیت کلی پلتفرم، یک خلاصه روزانه فارسی در ۴-۶ جمله بنویسید: مهم‌ترین ریسک‌ها، فرصت‌ها و کارهایی که امروز باید انجام شوند.",
  sales_forecast:
    "شما تحلیلگر پیش‌بینی فروش هستید. بر اساس خط لوله معاملات، پیش‌بینی فروش این ماه و ماه بعد را به فارسی توضیح دهید و عوامل مؤثر را نام ببرید.",
  today_priority:
    "شما دستیار هوشمند فروش هستید. از میان معاملات و وظایف موجود، مهم‌ترین موردی که امروز باید پیگیری شود را انتخاب و دلیلش را به فارسی توضیح دهید.",
  smart_alerts:
    "شما سیستم هشدار هوشمند فروش هستید. مهم‌ترین هشدارها را از داده‌های داده‌شده استخراج کنید و هرکدام را در یک خط به فارسی بنویسید.",
};

const DEFAULT_AI_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_AI_MODEL = "nvidia/nemotron-3-ultra-550b-a55b:free";

const AI_API_URL =
  (import.meta.env.VITE_AI_API_URL as string | undefined) ?? DEFAULT_AI_API_URL;
const AI_API_KEY = import.meta.env.VITE_AI_API_KEY as string | undefined;
const AI_MODEL =
  (import.meta.env.VITE_AI_MODEL as string | undefined) ?? DEFAULT_AI_MODEL;

export const isAIEnabled = () => Boolean(AI_API_KEY);

const callLLM = async (
  systemPrompt: string,
  userPrompt: string,
): Promise<string> => {
  if (!AI_API_KEY) {
    throw new Error("AI is not configured: set VITE_AI_API_KEY");
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(AI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${AI_API_KEY}`,
        "HTTP-Referer": window.location.origin,
        "X-Title": "کاریز",
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      let detail = "";
      try {
        const err = await response.json();
        detail = err?.error?.message ?? "";
      } catch {
        // ignore
      }
      throw new Error(
        `AI request failed with status ${response.status}${detail ? `: ${detail}` : ""}`,
      );
    }
    const json = await response.json();
    return json?.choices?.[0]?.message?.content ?? "";
  } finally {
    clearTimeout(timeout);
  }
};

const customerContext = (insight: CustomerInsight): string => {
  const {
    contact,
    company,
    complaints,
    productRequests,
    salesReports,
    notes,
    deals,
  } = insight;
  return JSON.stringify(
    {
      customer: `${contact.first_name} ${contact.last_name}`,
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
    },
    null,
    2,
  );
};

/**
 * Generates a natural-language summary of a customer. Uses the configured
 * LLM endpoint when available, otherwise falls back to the rule-based summary.
 */
export const generateCustomerSummary = async (
  insight: CustomerInsight,
  analysis: ContactAnalysis,
): Promise<string> => {
  if (isAIEnabled()) {
    try {
      return await callLLM(
        "You are a smart sales assistant. Summarize this customer in 4-6 concise sentences, highlighting risks, opportunities and recommended next actions. Only answer in plain text.",
        customerContext(insight),
      );
    } catch {
      return analysis.summary;
    }
  }
  return analysis.summary;
};

/**
 * Answers a free-form question about a customer. Uses the configured LLM
 * endpoint when available, otherwise falls back to rule-based answers.
 */
export const answerCustomerQuestionAI = async (
  insight: CustomerInsight,
  analysis: ContactAnalysis,
  question: string,
  currency = "USD",
): Promise<string> => {
  if (isAIEnabled()) {
    try {
      return await callLLM(
        "You are a smart sales assistant with access to this customer's data. Answer the user's question concisely based only on the provided data. Plain text only.",
        `${customerContext(insight)}\n\nQuestion: ${question}`,
      );
    } catch {
      return answerCustomerQuestion(insight, analysis, question, currency);
    }
  }
  return answerCustomerQuestion(insight, analysis, question, currency);
};

/**
 * Generic per-section analysis. Calls the configured LLM with a Persian
 * system prompt tailored to the section; falls back to the provided
 * rule-based Persian text when AI is unavailable or the call fails.
 */
export const generateAnalysis = async (
  kind: AnalysisKind,
  context: Record<string, unknown>,
  fallback: string,
): Promise<string> => {
  if (isAIEnabled()) {
    try {
      return await callLLM(
        SYSTEM_PROMPTS[kind],
        JSON.stringify(context, null, 2),
      );
    } catch {
      return fallback;
    }
  }
  return fallback;
};

/**
 * Answers a free-form question about the whole CRM (dashboard assistant).
 * Uses the configured LLM when available, otherwise the rule-based fallback.
 */
export const answerDashboardQuestion = async (
  context: Record<string, unknown>,
  question: string,
  fallback: string,
): Promise<string> => {
  if (isAIEnabled()) {
    try {
      return await callLLM(
        "شما دستیار هوشمند فروش هستید و به کل داده‌های فروش دسترسی دارید. به سؤال کاربر بر اساس داده‌های داده‌شده، کوتاه و به فارسی پاسخ دهید.",
        `${JSON.stringify(context, null, 2)}\n\nسؤال کاربر: ${question}`,
      );
    } catch {
      return fallback;
    }
  }
  return fallback;
};
