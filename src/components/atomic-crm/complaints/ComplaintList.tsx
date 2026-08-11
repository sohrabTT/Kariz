import type { ChoicesProps } from "ra-core";
import {
  CreateButton,
  DataTable,
  DateField,
  EditButton,
  ExportButton,
  List,
  ReferenceField,
  SelectField,
  SelectInput,
  ShowButton,
} from "@/components/admin";

import { ResourceImportButton } from "../insight-resources/ResourceImportButton";
import {
  resolveContactId,
  useResourceImport,
} from "../insight-resources/useResourceImport";
import { TopToolbar } from "../layout/TopToolbar";
import {
  complaintCategories,
  complaintSeverities,
  complaintStatuses,
} from "./complaintTypes";
import * as sampleCsv from "../insight-resources/complaints_sample.csv?raw";

const ComplaintImportButton = () => {
  const processBatch = useResourceImport("complaints", (row, contact) => ({
    contact_id: resolveContactId(contact, row),
    company_id: contact?.company_id ?? null,
    subject: row.subject,
    description: row.description,
    category: row.category || "other",
    severity: row.severity || "medium",
    status: row.status || "open",
    resolution_date: row.date ? new Date(row.date).toISOString() : null,
  }));

  return (
    <ResourceImportButton
      resource="complaints"
      importer={processBatch}
      sampleCsv={sampleCsv.default}
    />
  );
};

const SelectFilter = ({
  source,
  choices,
}: {
  source: string;
  choices: ChoicesProps["choices"];
}) => <SelectInput source={source} choices={choices} />;

export const ComplaintList = () => (
  <List
    filters={[
      <SelectFilter
        source="status"
        choices={complaintStatuses}
        key="status"
      />,
      <SelectFilter
        source="severity"
        choices={complaintSeverities}
        key="severity"
      />,
      <SelectFilter
        source="category"
        choices={complaintCategories}
        key="category"
      />,
    ]}
    sort={{ field: "created_at", order: "DESC" }}
    actions={<ComplaintListActions />}
  >
    <DataTable>
      <DataTable.Col
        source="subject"
        label="resources.complaints.fields.subject"
      />
      <DataTable.Col
        source="contact_id"
        label="resources.complaints.fields.contact_id"
      >
        <ReferenceField source="contact_id" reference="contacts" link="show" />
      </DataTable.Col>
      <DataTable.Col
        source="category"
        label="resources.complaints.fields.category"
      >
        <SelectField source="category" choices={complaintCategories} />
      </DataTable.Col>
      <DataTable.Col
        source="severity"
        label="resources.complaints.fields.severity"
      >
        <SelectField source="severity" choices={complaintSeverities} />
      </DataTable.Col>
      <DataTable.Col source="status" label="resources.complaints.fields.status">
        <SelectField source="status" choices={complaintStatuses} />
      </DataTable.Col>
      <DataTable.Col
        source="created_at"
        label="resources.complaints.fields.created_at"
      >
        <DateField source="created_at" />
      </DataTable.Col>
      <DataTable.Col label="ra.action.actions">
        <ShowButton />
        <EditButton />
      </DataTable.Col>
    </DataTable>
  </List>
);

const ComplaintListActions = () => (
  <TopToolbar>
    <ComplaintImportButton />
    <ExportButton />
    <CreateButton />
  </TopToolbar>
);
