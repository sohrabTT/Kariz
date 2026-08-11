import { useTranslate } from "ra-core";
import { Badge } from "@/components/ui/badge";
import type { Sentiment } from "../types";

const sentimentColors: Record<Sentiment, string> = {
  positive: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  neutral: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  negative: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
};

export const SentimentBadge = ({ sentiment }: { sentiment: Sentiment }) => {
  const translate = useTranslate();
  return (
    <Badge className={`font-normal ${sentimentColors[sentiment]}`}>
      {translate(`resources.sales_reports.sentiment.${sentiment}`)}
    </Badge>
  );
};
