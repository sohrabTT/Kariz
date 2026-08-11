import {
  RecordField,
  ReferenceField,
  SelectField,
  DateField,
  Show,
} from "@/components/admin";

import {
  complaintCategories,
  complaintSeverities,
  complaintStatuses,
} from "./complaintTypes";
import { ComplaintAiPanel } from "../insights/ComplaintAiPanel";
import { useTranslate } from "ra-core";

export const ComplaintShow = () => {
  const translate = useTranslate();
  return (
    <Show>
      <div className="flex flex-col gap-4 max-w-lg">
        <RecordField source="subject" />
        <RecordField source="contact_id">
          <ReferenceField
            source="contact_id"
            reference="contacts"
            link="show"
          />
        </RecordField>
        <RecordField source="description" />
        <RecordField source="category">
          <SelectField source="category" choices={complaintCategories} />
        </RecordField>
        <RecordField source="severity">
          <SelectField source="severity" choices={complaintSeverities} />
        </RecordField>
        <RecordField source="status">
          <SelectField source="status" choices={complaintStatuses} />
        </RecordField>
        <RecordField source="resolution_date">
          <DateField source="resolution_date" />
        </RecordField>
        <RecordField source="created_at">
          <DateField source="created_at" />
        </RecordField>
        <ComplaintAiPanel title={translate("crm.ai.complaint_analysis")} />
      </div>
    </Show>
  );
};
