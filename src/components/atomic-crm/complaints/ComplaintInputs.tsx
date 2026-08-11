import { required } from "ra-core";
import {
  AutocompleteInput,
  DateInput,
  ReferenceInput,
  SelectInput,
  TextInput,
} from "@/components/admin";

import {
  complaintCategories,
  complaintSeverities,
  complaintStatuses,
} from "./complaintTypes";

export const ComplaintInputs = () => (
  <>
    <ReferenceInput source="contact_id" reference="contacts">
      <AutocompleteInput validate={required()} />
    </ReferenceInput>
    <TextInput source="subject" validate={required()} />
    <TextInput source="description" multiline />
    <SelectInput source="category" choices={complaintCategories} />
    <SelectInput source="severity" choices={complaintSeverities} />
    <SelectInput source="status" choices={complaintStatuses} />
    <DateInput source="resolution_date" />
  </>
);
