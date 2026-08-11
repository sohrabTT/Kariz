import { random } from "faker/locale/en_US";

import type { SalesReport } from "../../../types";
import { analyzeSentiment } from "../../../insights/insights";
import type { Db } from "./types";
import { randomDate } from "./utils";
import { salesReportTemplates, salesReportTitles } from "./persianData";

export const generateSalesReports = (db: Db, size = 450): SalesReport[] => {
  return Array.from(Array(size).keys()).map((id) => {
    const contact = random.arrayElement(db.contacts);
    const report_date = randomDate(new Date(contact.first_seen));
    const report_text = random.arrayElement(salesReportTemplates);
    return {
      id,
      contact_id: contact.id,
      company_id: contact.company_id ?? null,
      title: random.arrayElement(salesReportTitles),
      report_text,
      report_date: report_date.toISOString(),
      sentiment: analyzeSentiment(report_text).sentiment,
      sales_id: contact.sales_id ?? undefined,
      created_at: report_date.toISOString(),
    };
  });
};
