import type { Sale } from "../../../types";
import type { Db } from "./types";
import {
  emailFromName,
  femaleFirstNames,
  lastNames,
  maleFirstNames,
} from "./persianData";
import { random } from "faker/locale/en_US";

export const generateSales = (_: Db): Sale[] => {
  const randomSales = Array.from(Array(5).keys()).map((id) => {
    const gender = random.arrayElement(["male", "female"]);
    const first_name = random.arrayElement(
      gender === "female" ? femaleFirstNames : maleFirstNames,
    );
    const last_name = random.arrayElement(lastNames);
    const email = emailFromName(first_name, last_name);

    return {
      id: id + 1,
      user_id: `${id + 1}`,
      first_name,
      last_name,
      email,
      password: "demo",
      administrator: false,
      disabled: false,
    };
  });
  return [
    {
      id: 0,
      user_id: "0",
      first_name: "سارا",
      last_name: "محمدی",
      email: "sara.mohammadi@atomic.dev",
      password: "demo",
      administrator: true,
      disabled: false,
    },
    ...randomSales,
  ];
};
