import { useCallback, useEffect, useRef, useState } from "react";
import { generateAnalysis, type AnalysisKind } from "./aiProvider";

export type { AnalysisKind } from "./aiProvider";

/**
 * Runs a per-section LLM analysis on mount and on regenerate. Always fresh:
 * never caches results between page visits. Falls back to the provided
 * rule-based Persian text when AI is disabled or the call fails.
 */
export const useAnalysis = (
  kind: AnalysisKind,
  context: Record<string, unknown>,
  fallback: string,
) => {
  const [analysis, setAnalysis] = useState<string>(fallback);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Only depend on the serialized context so re-renders with the same data
  // do not re-trigger the (always-fresh) analysis.
  const contextKey = JSON.stringify(context);
  const contextRef = useRef(context);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateAnalysis(kind, contextRef.current, fallback);
      setAnalysis(result);
    } catch {
      setError("error");
      setAnalysis(fallback);
    } finally {
      setLoading(false);
    }
  }, [kind, fallback]);

  useEffect(() => {
    contextRef.current = context;
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, contextKey, fallback]);

  return { analysis, loading, error, regenerate: run };
};
