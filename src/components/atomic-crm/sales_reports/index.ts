import type { SalesReport } from "../types";
import { SalesReportCreate } from "./SalesReportCreate";
import { SalesReportEdit } from "./SalesReportEdit";
import { SalesReportList } from "./SalesReportList";
import { SalesReportShow } from "./SalesReportShow";

export default {
  list: SalesReportList,
  show: SalesReportShow,
  edit: SalesReportEdit,
  create: SalesReportCreate,
  recordRepresentation: (record: SalesReport) => record.title,
};
