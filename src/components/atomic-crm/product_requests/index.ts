import type { ProductRequest } from "../types";
import { ProductRequestCreate } from "./ProductRequestCreate";
import { ProductRequestEdit } from "./ProductRequestEdit";
import { ProductRequestList } from "./ProductRequestList";
import { ProductRequestShow } from "./ProductRequestShow";

export default {
  list: ProductRequestList,
  show: ProductRequestShow,
  edit: ProductRequestEdit,
  create: ProductRequestCreate,
  recordRepresentation: (record: ProductRequest) => record.title,
};
