import { required } from "ra-core";
import {
  AutocompleteInput,
  ReferenceInput,
  SelectInput,
  TextInput,
} from "@/components/admin";

import {
  productRequestCategories,
  productRequestPriorities,
  productRequestStatuses,
} from "./productRequestTypes";

export const ProductRequestInputs = () => (
  <>
    <ReferenceInput source="contact_id" reference="contacts">
      <AutocompleteInput validate={required()} />
    </ReferenceInput>
    <TextInput source="title" validate={required()} />
    <TextInput source="description" multiline />
    <SelectInput source="category" choices={productRequestCategories} />
    <SelectInput source="priority" choices={productRequestPriorities} />
    <SelectInput source="status" choices={productRequestStatuses} />
  </>
);
