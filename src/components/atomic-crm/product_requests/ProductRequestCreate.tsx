import { Create, SimpleForm } from "@/components/admin";
import { useGetIdentity } from "ra-core";

import { ProductRequestInputs } from "./ProductRequestInputs";

export const ProductRequestCreate = () => {
  const { identity } = useGetIdentity();
  if (!identity) return null;

  return (
    <Create>
      <SimpleForm
        defaultValues={{
          status: "new",
          priority: "medium",
          category: "other",
          sales_id: identity.id,
        }}
      >
        <ProductRequestInputs />
      </SimpleForm>
    </Create>
  );
};
