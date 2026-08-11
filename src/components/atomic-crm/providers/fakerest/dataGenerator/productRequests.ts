import { random } from "faker/locale/en_US";

import type { ProductRequest } from "../../../types";
import type { Db } from "./types";
import { randomDate, weightedArrayElement } from "./utils";
import {
  productRequestDescriptions,
  productRequestTitles,
} from "./persianData";

const categories = [
  "new_feature",
  "improvement",
  "support",
  "integration",
  "other",
];
const categoryWeights = [30, 30, 15, 15, 10];
const priorities = ["low", "medium", "high"];
const priorityWeights = [30, 40, 30];
const statuses = ["new", "under_review", "planned", "approved", "rejected"];
const statusWeights = [30, 25, 20, 15, 10];

export const generateProductRequests = (
  db: Db,
  size = 350,
): ProductRequest[] => {
  return Array.from(Array(size).keys()).map((id) => {
    const contact = random.arrayElement(db.contacts);
    const date = randomDate(new Date(contact.first_seen));
    return {
      id,
      contact_id: contact.id,
      company_id: contact.company_id ?? null,
      title: random.arrayElement(productRequestTitles),
      description: random.arrayElement(productRequestDescriptions),
      category: weightedArrayElement(categories, categoryWeights) as string,
      priority: weightedArrayElement(priorities, priorityWeights) as string,
      status: weightedArrayElement(statuses, statusWeights) as string,
      sales_id: contact.sales_id ?? undefined,
      created_at: date.toISOString(),
    };
  });
};
