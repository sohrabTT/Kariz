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
  productRequestCategories,
  productRequestPriorities,
  productRequestStatuses,
} from "./productRequestTypes";
import * as sampleCsv from "../insight-resources/product_requests_sample.csv?raw";

const ProductRequestImportButton = () => {
  const processBatch = useResourceImport("product_requests", (row, contact) => ({
    contact_id: resolveContactId(contact, row),
    company_id: contact?.company_id ?? null,
    title: row.title,
    description: row.description,
    category: row.category || "other",
    priority: row.priority || "medium",
    status: row.status || "new",
  }));

  return (
    <ResourceImportButton
      resource="product_requests"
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

export const ProductRequestList = () => (
  <List
    filters={[
      <SelectFilter
        source="status"
        choices={productRequestStatuses}
        key="status"
      />,
      <SelectFilter
        source="priority"
        choices={productRequestPriorities}
        key="priority"
      />,
      <SelectFilter
        source="category"
        choices={productRequestCategories}
        key="category"
      />,
    ]}
    sort={{ field: "created_at", order: "DESC" }}
    actions={<ProductRequestListActions />}
  >
    <DataTable>
      <DataTable.Col source="title" label="resources.product_requests.fields.title" />
      <DataTable.Col
        source="contact_id"
        label="resources.product_requests.fields.contact_id"
      >
        <ReferenceField source="contact_id" reference="contacts" link="show" />
      </DataTable.Col>
      <DataTable.Col
        source="category"
        label="resources.product_requests.fields.category"
      >
        <SelectField source="category" choices={productRequestCategories} />
      </DataTable.Col>
      <DataTable.Col
        source="priority"
        label="resources.product_requests.fields.priority"
      >
        <SelectField source="priority" choices={productRequestPriorities} />
      </DataTable.Col>
      <DataTable.Col
        source="status"
        label="resources.product_requests.fields.status"
      >
        <SelectField source="status" choices={productRequestStatuses} />
      </DataTable.Col>
      <DataTable.Col
        source="created_at"
        label="resources.product_requests.fields.created_at"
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

const ProductRequestListActions = () => (
  <TopToolbar>
    <ProductRequestImportButton />
    <ExportButton />
    <CreateButton />
  </TopToolbar>
);
