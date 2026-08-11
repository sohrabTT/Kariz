import { Create, SimpleForm } from "@/components/admin";
import { useGetIdentity } from "ra-core";

import { ComplaintInputs } from "./ComplaintInputs";

export const ComplaintCreate = () => {
  const { identity } = useGetIdentity();
  if (!identity) return null;

  return (
    <Create>
      <SimpleForm
        defaultValues={{
          status: "open",
          severity: "medium",
          category: "other",
          sales_id: identity.id,
        }}
      >
        <ComplaintInputs />
      </SimpleForm>
    </Create>
  );
};
