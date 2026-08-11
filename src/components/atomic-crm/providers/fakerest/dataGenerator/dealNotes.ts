import { datatype, random } from "faker/locale/en_US";

import type { Db } from "./types";
import { randomDate } from "./utils";
import { dealNoteTemplates } from "./persianData";

export const generateDealNotes = (db: Db) => {
  return Array.from(Array(300).keys()).map((id) => {
    const deal = random.arrayElement(db.deals);
    return {
      id,
      deal_id: deal.id,
      text: Array.from(Array(datatype.number({ min: 1, max: 3 })).keys())
        .map(() => random.arrayElement(dealNoteTemplates))
        .join(" "),
      date: randomDate(
        new Date(db.deals[deal.id as number].created_at),
      ).toISOString(),
      sales_id: deal.sales_id,
    };
  });
};
