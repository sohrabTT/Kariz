import type {
  Company,
  Complaint,
  Contact,
  ContactNote,
  Deal,
  DealNote,
  ProductRequest,
  Sale,
  SalesReport,
  Tag,
  Task,
} from "../../../types";
import type { ConfigurationContextValue } from "../../../root/ConfigurationContext";

export interface Db {
  companies: Company[];
  complaints: Complaint[];
  contacts: Contact[];
  contact_notes: ContactNote[];
  deals: Deal[];
  deal_notes: DealNote[];
  product_requests: ProductRequest[];
  sales: Sale[];
  sales_reports: SalesReport[];
  tags: Tag[];
  tasks: Task[];
  configuration: Array<{ id: number; config: ConfigurationContextValue }>;
}
