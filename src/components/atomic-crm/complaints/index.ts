import type { Complaint } from "../types";
import { ComplaintCreate } from "./ComplaintCreate";
import { ComplaintEdit } from "./ComplaintEdit";
import { ComplaintList } from "./ComplaintList";
import { ComplaintShow } from "./ComplaintShow";

export default {
  list: ComplaintList,
  show: ComplaintShow,
  edit: ComplaintEdit,
  create: ComplaintCreate,
  recordRepresentation: (record: Complaint) => record.subject,
};
