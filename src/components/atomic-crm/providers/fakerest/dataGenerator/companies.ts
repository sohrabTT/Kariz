import { datatype, random } from "faker/locale/en_US";

import { randomDate } from "./utils";
import { defaultCompanySectors } from "../../../root/defaultConfiguration";
import type { Company, RAFile } from "../../../types";
import type { Db } from "./types";
import {
  cities,
  companyNames,
  formatCompanyAddress,
  landlinePhone,
  provinces,
  randomCompanySectorSuffix,
  revenueInToman,
} from "./persianData";

const sizes = [1, 10, 50, 250, 500];

const brandColors = [
  "#f47560",
  "#2ebca6",
  "#f6b93b",
  "#6c5ce7",
  "#e17055",
  "#0984e3",
  "#00b894",
  "#d63031",
  "#fd79a8",
  "#00cec9",
];

const logo = (name: string): RAFile => {
  const color = random.arrayElement(brandColors);
  const initial = name.charAt(0);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" rx="8" fill="${color}"/><text x="50%" y="54%" fill="#fff" font-family="Tahoma, sans-serif" font-size="20" font-weight="bold" text-anchor="middle" dominant-baseline="middle">${initial}</text></svg>`;
  return {
    title: name,
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
  } as RAFile;
};

export const generateCompanies = (db: Db, size = 55): Required<Company>[] => {
  return Array.from(Array(size).keys()).map((id) => {
    const name = `${random.arrayElement(companyNames)} ${randomCompanySectorSuffix()}`;
    const city = random.arrayElement(cities);
    return {
      id,
      name,
      logo: logo(name),
      sector: random.arrayElement(defaultCompanySectors).value,
      size: random.arrayElement(sizes) as 1 | 10 | 50 | 250 | 500,
      linkedin_url: `https://www.linkedin.com/company/${encodeURIComponent(
        name,
      )}`,
      website: `https://www.example-${id}.ir`,
      phone_number: landlinePhone(),
      address: formatCompanyAddress(),
      zipcode: `${datatype.number({ min: 1000000000, max: 9999999999 })}`,
      city,
      state_abbr: random.arrayElement(provinces),
      nb_contacts: 0,
      nb_deals: 0,
      // at least 1/3rd of companies for the first sales rep
      sales_id: datatype.number(2) === 0 ? 0 : random.arrayElement(db.sales).id,
      created_at: randomDate().toISOString(),
      description: `شرکت فعال در حوزه تولید و ارائه خدمات صنعتی با سابقه همکاری گسترده در بازار داخلی. دفتر مرکزی در ${city} قرار دارد و تیم فروش آن با بیش از ۱۵۰ مشتری فعال در ارتباط است.`,
      revenue: random.arrayElement(revenueInToman),
      tax_identifier: datatype
        .number({ min: 1000000000, max: 9999999999 })
        .toString(),
      country: "ایران",
      context_links: [],
    };
  });
};
