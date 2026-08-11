import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { required } from "ra-core";
import { AutocompleteInput, DateInput, ReferenceInput, TextInput } from "@/components/admin";

import { analyzeSentiment } from "../insights/insights";

export const SalesReportInputs = () => {
  const { setValue } = useFormContext();
  const reportText = useWatch({ name: "report_text" });

  useEffect(() => {
    if (reportText) {
      setValue("sentiment", analyzeSentiment(reportText).sentiment, {
        shouldDirty: false,
      });
    }
  }, [reportText, setValue]);

  return (
    <>
      <ReferenceInput source="contact_id" reference="contacts">
        <AutocompleteInput validate={required()} />
      </ReferenceInput>
      <TextInput source="title" validate={required()} />
      <TextInput source="report_text" multiline validate={required()} />
      <DateInput source="report_date" />
    </>
  );
};
