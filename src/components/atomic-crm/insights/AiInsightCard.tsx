import { Loader2, Sparkles, RefreshCw, AlertTriangle } from "lucide-react";
import { useTranslate } from "ra-core";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isAIEnabled } from "./aiProvider";

export const AiInsightCard = ({
  title,
  analysis,
  loading,
  error,
  onRegenerate,
}: {
  title: string;
  analysis: string;
  loading: boolean;
  error: string | null;
  onRegenerate: () => void;
}) => {
  const translate = useTranslate();
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          {title}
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
            <AlertTriangle className="inline size-4 me-1" />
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
            onClick={onRegenerate}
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
