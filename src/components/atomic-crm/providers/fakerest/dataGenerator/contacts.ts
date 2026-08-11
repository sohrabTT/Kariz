import { datatype, random } from "faker/locale/en_US";

import { defaultNoteStatuses } from "../../../root/defaultConfiguration";
import { contactGender } from "../../../contacts/contactModel";
import type { Company, Contact } from "../../../types";
import type { Db } from "./types";
import { randomDate } from "./utils";
import {
  contactBackgrounds,
  contactNoteTemplates,
  emailFromName,
  femaleFirstNames,
  jobTitles,
  lastNames,
  maleFirstNames,
  mobilePhone,
  landlinePhone,
} from "./persianData";

const maxContacts = {
  1: 1,
  10: 4,
  50: 12,
  250: 25,
  500: 50,
};

const getRandomContactDetailsType = () =>
  random.arrayElement(["Work", "Home", "Other"]) as "Work" | "Home" | "Other";

export const generateContacts = (db: Db, size = 500): Required<Contact>[] => {
  return Array.from(Array(size).keys()).map((id) => {
    const gender = random.arrayElement(contactGender).value;
    const first_name = random.arrayElement(
      gender === "female" ? femaleFirstNames : maleFirstNames,
    );
    const last_name = random.arrayElement(lastNames);
    const email_jsonb = [
      {
        email: emailFromName(first_name, last_name),
        type: getRandomContactDetailsType(),
      },
    ];
    const phone_jsonb = [
      {
        number: mobilePhone(),
        type: getRandomContactDetailsType(),
      },
      {
        number: landlinePhone(),
        type: getRandomContactDetailsType(),
      },
    ];
    const avatar = { src: undefined };
    const title = random.arrayElement(jobTitles);

    // choose company with people left to know
    let company: Company;
    do {
      company = random.arrayElement(db.companies);
    } while ((company.nb_contacts ?? 0) >= maxContacts[company.size]);
    company.nb_contacts = (company.nb_contacts ?? 0) + 1;

    const first_seen = randomDate(new Date(company.created_at)).toISOString();
    const last_seen = first_seen;

    return {
      id,
      first_name,
      last_name,
      gender,
      title,
      company_id: company.id,
      company_name: company.name,
      email_jsonb,
      phone_jsonb,
      background: random.arrayElement(contactBackgrounds),
      acquisition: random.arrayElement(["inbound", "outbound"]),
      avatar,
      first_seen: first_seen,
      last_seen: last_seen,
      has_newsletter: datatype.boolean(),
      status: random.arrayElement(defaultNoteStatuses).value,
      tags: random
        .arrayElements(db.tags, random.arrayElement([0, 0, 0, 1, 1, 2]))
        .map((tag) => tag.id), // finalize
      sales_id: company.sales_id!,
      nb_tasks: 0,
      linkedin_url: null,
    };
  });
};

export const randomContactNoteText = (): string =>
  random.arrayElement(contactNoteTemplates);
