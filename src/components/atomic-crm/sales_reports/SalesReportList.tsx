import {
  CreateButton,
  DataTable,
  DateField,
  EditButton,
  ExportButton,
  List,
  ReferenceField,
  SelectInput,
  ShowButton,
} from "@/components/admin";

import { SentimentBadge } from "../insight-resources/SentimentBadge";
import { ResourceImportButton } from "../insight-resources/ResourceImportButton";
import {
  resolveContactId,
  useResourceImport,
} from "../insight-resources/useResourceImport";
import { analyzeSentiment } from "../insights/insights";
import { TopToolbar } from "../layout/TopToolbar";
import * as sampleCsv from "../insight-resources/sales_reports_sample.csv?raw";

const sentimentChoices = [
  { id: "positive", name: "resources.sales_reports.sentiment.positive" },
  { id: "neutral", name: "resources.sales_reports.sentiment.neutral" },
  { id: "negative", name: "resources.sales_reports.sentiment.negative" },
];

const SalesReportImportButton = () => {
  const processBatch = useResourceImport("sales_reports", (row, contact) => {
    const report_text = row.report_text;
    return {
      contact_id: resolveContactId(contact, row),
      company_id: contact?.company_id ?? null,
      title: row.title,
      report_text,
      report_date: row.report_date
        ? new Date(row.report_date).toISOString()
        : new Date().toISOString(),
      sentiment: analyzeSentiment(report_text ?? "").sentiment,
    };
  });

  return (
    <ResourceImportButton
      resource="sales_reports"
      importer={processBatch}
      sampleCsv={sampleCsv.default}
    />
  );
};

export const SalesReportList = () => (
  <List
    filters={[
      <SelectInput
        source="sentiment"
        choices={sentimentChoices}
        key="sentiment"
      />,
    ]}
    sort={{ field: "report_date", order: "DESC" }}
    actions={<SalesReportListActions />}
  >
    <DataTable>
      <DataTable.Col source="title" label="resources.sales_reports.fields.title" />
      <DataTable.Col
        source="contact_id"
        label="resources.sales_reports.fields.contact_id"
      >
        <ReferenceField source="contact_id" reference="contacts" link="show" />
      </DataTable.Col>
      <DataTable.Col
        source="sentiment"
        label="resources.sales_reports.fields.sentiment"
        render={(record: any) => (
          <SentimentBadge sentiment={record.sentiment} />
        )}
      />
      <DataTable.Col
        source="report_date"
        label="resources.sales_reports.fields.report_date"
      >
        <DateField source="report_date" />
      </DataTable.Col>
      <DataTable.Col label="ra.action.actions">
        <ShowButton />
        <EditButton />
      </DataTable.Col>
    </DataTable>
  </List>
);

const SalesReportListActions = () => (
  <TopToolbar>
    <SalesReportImportButton />
    <ExportButton />
    <CreateButton />
  </TopToolbar>
);
