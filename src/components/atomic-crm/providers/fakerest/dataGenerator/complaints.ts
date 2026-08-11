import { random } from "faker/locale/en_US";

import type { Complaint } from "../../../types";
import type { Db } from "./types";
import { randomDate, weightedArrayElement } from "./utils";
import { complaintDescriptions, complaintSubjects } from "./persianData";

const categories = [
  "product_quality",
  "delivery",
  "service",
  "billing",
  "other",
];
const categoryWeights = [35, 25, 20, 10, 10];
const severities = ["low", "medium", "high", "critical"];
const severityWeights = [25, 45, 25, 5];
const statuses = ["open", "in_progress", "resolved", "closed"];
const statusWeights = [15, 20, 40, 25];

export const generateComplaints = (db: Db, size = 500): Complaint[] => {
  return Array.from(Array(size).keys()).map((id) => {
    const contact = random.arrayElement(db.contacts);
    const status = weightedArrayElement(statuses, statusWeights);
    const resolved = status === "resolved" || status === "closed";
    const date = randomDate(new Date(contact.first_seen));
    return {
      id,
      contact_id: contact.id,
      company_id: contact.company_id ?? null,
      subject: random.arrayElement(complaintSubjects),
      description: random.arrayElement(complaintDescriptions),
      category: weightedArrayElement(categories, categoryWeights) as string,
      severity: weightedArrayElement(severities, severityWeights) as string,
      status: status as string,
      resolution_date: resolved
        ? randomDate(date, new Date()).toISOString()
        : null,
      sales_id: contact.sales_id ?? undefined,
      created_at: date.toISOString(),
    };
  });
};
