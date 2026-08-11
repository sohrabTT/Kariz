import { Create, SimpleForm } from "@/components/admin";
import { useGetIdentity } from "ra-core";

import { SalesReportInputs } from "./SalesReportInputs";

export const SalesReportCreate = () => {
  const { identity } = useGetIdentity();
  if (!identity) return null;

  return (
    <Create>
      <SimpleForm
        defaultValues={{
          report_date: new Date().toISOString().slice(0, 10),
          sales_id: identity.id,
        }}
      >
        <SalesReportInputs />
      </SimpleForm>
    </Create>
  );
};
