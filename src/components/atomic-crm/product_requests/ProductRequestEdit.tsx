import { Edit, SimpleForm } from "@/components/admin";

import { ProductRequestInputs } from "./ProductRequestInputs";

export const ProductRequestEdit = () => (
  <Edit>
    <SimpleForm>
      <ProductRequestInputs />
    </SimpleForm>
  </Edit>
);
