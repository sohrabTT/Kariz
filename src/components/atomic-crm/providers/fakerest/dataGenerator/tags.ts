import type { Db } from "./types";
import { tagNames } from "./persianData";

const colors = [
  "#eddcd2",
  "#fff1e6",
  "#fde2e4",
  "#fad2e1",
  "#c5dedd",
  "#dbe7e4",
];

export const generateTags = (_: Db) => {
  return tagNames.map((name, index) => ({
    id: index,
    name,
    color: colors[index % colors.length],
  }));
};
