import { TasksListByDueDate } from "./TasksListByDueDate";
import { useTranslate } from "ra-core";
import { TasksAiPanel } from "../insights/TasksAiPanel";

export const TasksListContent = () => {
  const translate = useTranslate();
  return (
    <div className="flex flex-col gap-4">
      <TasksAiPanel title={translate("crm.ai.tasks_analysis")} />
      <TasksListByDueDate
        emptyPlaceholder={
          <p className="text-sm">
            {translate("resources.tasks.empty_list_hint")}
          </p>
        }
      />
    </div>
  );
};
