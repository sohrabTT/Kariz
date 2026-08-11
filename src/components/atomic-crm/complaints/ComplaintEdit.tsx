import { Edit, SimpleForm } from "@/components/admin";

import { ComplaintInputs } from "./ComplaintInputs";

export const ComplaintEdit = () => (
  <Edit>
    <SimpleForm>
      <ComplaintInputs />
    </SimpleForm>
  </Edit>
);
