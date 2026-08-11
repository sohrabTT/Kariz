import { useDataProvider, useGetIdentity, type Identifier } from "ra-core";
import { useCallback, useMemo } from "react";

import type { Contact } from "../types";

export type ResourceImportRow = Record<string, string>;

export type RowMapper = (
  row: ResourceImportRow,
  contact: Contact | undefined,
  salesId: Identifier | undefined,
) => Record<string, unknown>;

export function useResourceImport(resource: string, mapRow: RowMapper) {
  const today = new Date().toISOString();
  const user = useGetIdentity();
  const dataProvider = useDataProvider();

  const contactsCache = useMemo(
    () => new Map<string, Contact | undefined>(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dataProvider],
  );

  const getContacts = useCallback(
    async (names: string[]): Promise<Map<string, Contact | undefined>> => {
      const trimmedNames = [
        ...new Set(
          names.map((name) => name.trim()).filter((name) => name.length > 0),
        ),
      ];
      const missing = trimmedNames.filter((name) => !contactsCache.has(name));
      await Promise.all(
        missing.map(async (name) => {
          const [first_name, last_name = ""] = name.split(" ");
          try {
            const { data } = await dataProvider.getList<Contact>("contacts", {
              filter: { first_name, last_name },
              pagination: { page: 1, perPage: 1 },
              sort: { field: "id", order: "ASC" },
            });
            contactsCache.set(name, data[0]);
          } catch {
            contactsCache.set(name, undefined);
          }
        }),
      );
      return trimmedNames.reduce((acc, name) => {
        acc.set(name, contactsCache.get(name));
        return acc;
      }, new Map<string, Contact | undefined>());
    },
    [contactsCache, dataProvider],
  );

  const processBatch = useCallback(
    async (batch: ResourceImportRow[]) => {
      const contacts = await getContacts(batch.map((row) => row.contact ?? ""));
      await Promise.all(
        batch.map(async (row) => {
          const contact = contacts.get((row.contact ?? "").trim());
          return dataProvider.create(resource, {
            data: {
              created_at: today,
              sales_id: user?.identity?.id,
              ...mapRow(row, contact, user?.identity?.id),
            },
          });
        }),
      );
    },
    [dataProvider, getContacts, mapRow, resource, user?.identity?.id, today],
  );

  return processBatch;
}

export const resolveContactId = (
  contact: Contact | undefined,
  row: ResourceImportRow,
): Identifier | null => {
  if (contact) return contact.id;
  const contactId = row.contact_id;
  if (contactId && !Number.isNaN(Number(contactId))) return Number(contactId);
  return null;
};
