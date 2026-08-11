import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import { Upload, Loader2 } from "lucide-react";
import { Form, useRefresh, useTranslate } from "ra-core";
import { Link } from "react-router";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormToolbar } from "@/components/admin/simple-form";
import { FileInput } from "@/components/admin/file-input";
import { FileField } from "@/components/admin/file-field";

import { usePapaParse } from "../misc/usePapaParse";
import type { ResourceImportRow } from "./useResourceImport";

type ResourceImportButtonProps = {
  resource: "complaints" | "product_requests" | "sales_reports";
  importer: (batch: ResourceImportRow[]) => Promise<void>;
  sampleCsv: string;
};

export const ResourceImportButton = ({
  resource,
  importer,
  sampleCsv,
}: ResourceImportButtonProps) => {
  const translate = useTranslate();
  const [modalOpen, setModalOpen] = useState(false);

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setModalOpen(true)}
        className="flex items-center gap-2 cursor-pointer"
      >
        <Upload />
        {translate(`resources.${resource}.action.import`)}
      </Button>
      <ResourceImportDialog
        resource={resource}
        importer={importer}
        sampleCsv={sampleCsv}
        open={modalOpen}
        onClose={handleCloseModal}
      />
    </>
  );
};

const SAMPLE_FILE_NAME: Record<string, string> = {
  complaints: "crm_complaints_sample.csv",
  product_requests: "crm_product_requests_sample.csv",
  sales_reports: "crm_sales_reports_sample.csv",
};

type ResourceImportDialogProps = {
  resource: "complaints" | "product_requests" | "sales_reports";
  importer: (batch: ResourceImportRow[]) => Promise<void>;
  sampleCsv: string;
  open: boolean;
  onClose(): void;
};

export function ResourceImportDialog({
  resource,
  importer,
  sampleCsv,
  open,
  onClose,
}: ResourceImportDialogProps) {
  const translate = useTranslate();
  const refresh = useRefresh();
  const { importer: importState, parseCsv, reset } = usePapaParse<ResourceImportRow>({
    batchSize: 10,
    processBatch: importer,
  });

  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (importState.state === "complete") {
      refresh();
    }
  }, [importState.state, refresh]);

  const handleFileChange = (file: File | null) => {
    setFile(file);
  };

  const startImport = () => {
    if (!file) return;
    parseCsv(file);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleReset = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    reset();
  };

  const SAMPLE_URL = `data:text/csv;name=${SAMPLE_FILE_NAME[resource]};charset=utf-8,${encodeURIComponent(
    sampleCsv,
  )}`;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <Form className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{translate(`resources.${resource}.import.title`)}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col space-y-2">
            {importState.state === "running" && (
              <div className="flex flex-col gap-2">
                <Alert>
                  <AlertDescription className="flex flex-row gap-4">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    {translate("crm.common.loading")}
                  </AlertDescription>
                </Alert>

                <div className="text-sm">
                  {translate("resources.contacts.import.progress", {
                    importCount: importState.importCount,
                    rowCount: importState.rowCount,
                    errorCount: importState.errorCount,
                  })}
                  {importState.remainingTime !== null && (
                    <>
                      {" "}
                      {translate("resources.contacts.import.remaining_time")}{" "}
                      <strong>
                        {millisecondsToTime(importState.remainingTime)}
                      </strong>
                      .{" "}
                      <button
                        onClick={handleReset}
                        className="text-red-600 underline hover:text-red-800"
                      >
                        {translate("resources.contacts.import.stop")}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {importState.state === "error" && (
              <Alert variant="destructive">
                <AlertDescription>
                  {translate(`resources.${resource}.import.error`)}
                </AlertDescription>
              </Alert>
            )}

            {importState.state === "complete" && (
              <Alert>
                <AlertDescription>
                  {translate(`resources.${resource}.import.complete`, {
                    importCount: importState.importCount,
                    errorCount: importState.errorCount,
                  })}
                </AlertDescription>
              </Alert>
            )}

            {importState.state === "idle" && (
              <>
                <Alert>
                  <AlertDescription className="flex flex-col gap-4">
                    {translate(`resources.${resource}.import.sample_hint`)}
                    <Button asChild variant="outline" size="sm">
                      <Link to={SAMPLE_URL} download={SAMPLE_FILE_NAME[resource]}>
                        {translate(`resources.${resource}.import.sample_download`)}
                      </Link>
                    </Button>
                  </AlertDescription>
                </Alert>

                <FileInput
                  source="csv"
                  label="resources.contacts.import.csv_file"
                  accept={{ "text/csv": [".csv"] }}
                  onChange={handleFileChange}
                >
                  <FileField source="src" title="title" target="_blank" />
                </FileInput>
              </>
            )}
          </div>
        </Form>

        <div className="flex justify-start pt-6">
          <FormToolbar>
            {importState.state === "idle" ? (
              <Button onClick={startImport} disabled={!file}>
                {translate("crm.common.loading")}
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={importState.state === "running"}
              >
                {translate("ra.action.close")}
              </Button>
            )}
          </FormToolbar>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function millisecondsToTime(ms: number) {
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (60 * 1000)) % 60);

  return `${minutes}m ${seconds}s`;
}
