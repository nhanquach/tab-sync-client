import { IDatabaseUpdatePayload } from "../interfaces/IDatabaseUpdate";
import { ITab } from "../interfaces/iTab";
import { IBookmarkSnapshot } from "../interfaces/iBookmark";
import * as supabaseClient from "./supabaseClient";

let backend: typeof supabaseClient;

const getClient = async () => {
  if (backend) {
    return backend;
  }

  backend = supabaseClient;
  return backend;
};

export const signIn = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}) => {
  return (await getClient()).signIn({ email, password });
};

export const signUp = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}) => {
  return (await getClient()).signUp({ email, password });
};

export const resendConfirmationEmail = async (email: string) => {
  return (await getClient()).resendConfirmationEmail(email);
};

export const getUser = async () => {
  return (await getClient()).getUser();
};

export const changePassword = async ({
  newPassword,
}: {
  newPassword: string;
}) => {
  return (await getClient()).changePassword({ newPassword });
};

export const resetPassword = async ({ email }: { email: string }) => {
  return (await getClient()).resetPassword({ email });
};

export const deleteAccount = async () => {
  return (await getClient()).deleteAccount();
}

export const getOpenTabs = async (
  page?: number,
  limit?: number,
  searchString?: string,
  deviceName?: string,
  orderBy?: string
) => {
  return (await getClient()).getOpenTabs(
    page,
    limit,
    searchString,
    deviceName,
    orderBy
  );
};

export const getArchivedTabs = async (
  page?: number,
  limit?: number,
  searchString?: string,
  deviceName?: string,
  orderBy?: string
) => {
  return (await getClient()).getArchivedTabs(
    page,
    limit,
    searchString,
    deviceName,
    orderBy
  );
};

export const sendTab = async (
  tab: Omit<ITab, "uid"> & { uid?: string }
): Promise<{ data: ITab; error?: { message: string } }> => {
  return (await getClient()).sendTab(tab);
};

export const removeTab = async (uids: string[], table?: string) => {
  return (await getClient()).removeTab(uids, table);
};

export const archiveTab = async (tab: ITab[]) => {
  return (await getClient()).archiveTab(tab);
};

export const getFavicons = async (hashes: string[]) => {
  return (await getClient()).getFavicons(hashes);
};

export const onOpenTabChange = async (
  callback: (payload: IDatabaseUpdatePayload) => void
) => {
  return (await getClient()).onOpenTabChange(callback);
};

export const onArchivedTabChange = async (
  callback: (payload: IDatabaseUpdatePayload) => void
) => {
  return (await getClient()).onArchivedTabChange(callback);
};

export const archiveOpenTabs = async (deviceName?: string) => {
  return (await getClient()).archiveOpenTabs(deviceName);
};
export const removeArchivedTabs = async (deviceName?: string) => {
  return (await getClient()).removeArchivedTabs(deviceName);
};

export const getBookmarkSnapshots = async () => {
  return (await getClient()).getBookmarkSnapshots();
};

export const getBookmarkNodes = async (
  snapshot: Pick<IBookmarkSnapshot, "device_id" | "gen">,
  onProgress?: (loaded: number) => void
) => {
  return (await getClient()).getBookmarkNodes(snapshot, onProgress);
};

// Notes, organized by browser (archive is a state).

export const getDevices = async () => {
  return (await getClient()).getDevices();
};

export const getNotes = async (options?: { archived?: boolean }) => {
  return (await getClient()).getNotes(options);
};

export const getNotesCount = async () => {
  return (await getClient()).getNotesCount();
};

export const addNote = async (input: { deviceId: string; body: string; url?: string | null; title?: string | null }) => {
  return (await getClient()).addNote(input);
};

export const updateNote = async (id: string, patch: { body?: string; url?: string | null; title?: string | null }) => {
  return (await getClient()).updateNote(id, patch);
};

export const setNoteArchived = async (id: string, archived: boolean) => {
  return (await getClient()).setNoteArchived(id, archived);
};

export const deleteNote = async (id: string) => {
  return (await getClient()).deleteNote(id);
};

// Command palette search (server-side, a few rows per group).

export const searchEverything = async (
  query: string,
  options?: { notes?: boolean; signal?: AbortSignal }
) => {
  return (await getClient()).searchEverything(query, options);
};

export const getPaletteDevices = async () => {
  return (await getClient()).getPaletteDevices();
};
