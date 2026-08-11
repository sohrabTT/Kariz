import { RecordField, ReferenceField, SelectField, DateField, Show } from "@/components/admin";

import {
  productRequestCategories,
  productRequestPriorities,
  productRequestStatuses,
} from "./productRequestTypes";

export const ProductRequestShow = () => (
  <Show>
    <div className="flex flex-col gap-4 max-w-lg">
      <RecordField source="title" />
      <RecordField source="contact_id">
        <ReferenceField source="contact_id" reference="contacts" link="show" />
      </RecordField>
      <RecordField source="description" />
      <RecordField source="category">
        <SelectField source="category" choices={productRequestCategories} />
      </RecordField>
      <RecordField source="priority">
        <SelectField source="priority" choices={productRequestPriorities} />
      </RecordField>
      <RecordField source="status">
        <SelectField source="status" choices={productRequestStatuses} />
      </RecordField>
      <RecordField source="created_at">
        <DateField source="created_at" />
      </RecordField>
    </div>
  </Show>
);
