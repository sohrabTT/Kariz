import { useMemo } from "react";
import { useGetIdentity, useGetList } from "ra-core";
import type { Task } from "../types";
import { buildTasksFallback } from "./insights";
import { useAnalysis } from "./useAnalysis";
import { AiInsightCard } from "./AiInsightCard";

export const TasksAiPanel = ({ title }: { title: string }) => {
  const { identity } = useGetIdentity();

  const { data: tasks = [] } = useGetList<Task>(
    "tasks",
    {
      pagination: { page: 1, perPage: 1000 },
      sort: { field: "due_date", order: "ASC" },
      filter: { sales_id: identity?.id },
    },
    { enabled: !!identity },
  );

  const fallback = useMemo(() => buildTasksFallback(tasks), [tasks]);

  const context = useMemo(
    () => ({
      openTasks: tasks
        .filter((task) => !task.done_date)
        .map((task) => ({
          text: task.text,
          type: task.type,
          dueDate: task.due_date,
          overdue: new Date(task.due_date).getTime() < Date.now(),
        })),
    }),
    [tasks],
  );

  const { analysis, loading, error, regenerate } = useAnalysis(
    "task",
    context,
    fallback,
  );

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
