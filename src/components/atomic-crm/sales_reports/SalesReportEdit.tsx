import { Edit, SimpleForm } from "@/components/admin";

import { SalesReportInputs } from "./SalesReportInputs";

export const SalesReportEdit = () => (
  <Edit>
    <SimpleForm>
      <SalesReportInputs />
    </SimpleForm>
  </Edit>
);
