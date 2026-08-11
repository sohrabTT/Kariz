import {
  RecordField,
  ReferenceField,
  DateField,
  Show,
} from "@/components/admin";

import { SentimentBadge } from "../insight-resources/SentimentBadge";
import { SalesReportAiPanel } from "../insights/SalesReportAiPanel";
import { useTranslate } from "ra-core";

export const SalesReportShow = () => {
  const translate = useTranslate();
  return (
    <Show>
      <div className="flex flex-col gap-4 max-w-lg">
        <RecordField source="title" />
        <RecordField source="contact_id">
          <ReferenceField
            source="contact_id"
            reference="contacts"
            link="show"
          />
        </RecordField>
        <RecordField
          source="sentiment"
          render={(record: any) => (
            <SentimentBadge sentiment={record.sentiment} />
          )}
        />
        <RecordField source="report_text" />
        <RecordField source="report_date">
          <DateField source="report_date" />
        </RecordField>
        <RecordField source="created_at">
          <DateField source="created_at" />
        </RecordField>
        <SalesReportAiPanel title={translate("crm.ai.sales_report_analysis")} />
      </div>
    </Show>
  );
};
