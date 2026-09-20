import {
  BrowserCacheLocation,
  InteractionRequiredAuthError,
  PublicClientApplication,
  type AccountInfo,
} from "@azure/msal-browser";
import type { MeetingColor } from "../types.js";

const TENANT_ID = "fa7b1b5a-7b34-4387-94ae-d2c178decee1";
const CLIENT_ID = "748d8a32-b68d-47f8-8032-5a4b4cb444ca";
const GRAPH_SCOPES = ["User.Read", "Calendars.Read"];
const GRAPH_BASE_URL = "https://graph.microsoft.com/v1.0";
const MEETING_COLORS: MeetingColor[] = ["green", "gold", "coral", "purple"];

const msal = new PublicClientApplication({
  auth: {
    clientId: CLIENT_ID,
    authority: `https://login.microsoftonline.com/${TENANT_ID}`,
    redirectUri: new URL("/", window.location.origin).href,
  },
  cache: {
    cacheLocation: BrowserCacheLocation.SessionStorage,
  },
});

let initialization: Promise<void> | undefined;

export interface OutlookAccount {
  name: string;
  username: string;
}

export interface OutlookMeeting {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  color: MeetingColor;
  projectId: null;
  isAllDay: boolean;
  location: string;
  webLink: string;
}

interface GraphEvent {
  id: string;
  subject?: string;
  isAllDay?: boolean;
  isCancelled?: boolean;
  webLink?: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  location?: { displayName?: string };
}

interface GraphEventResponse {
  value?: GraphEvent[];
  "@odata.nextLink"?: string;
}

async function ensureInitialized(): Promise<void> {
  initialization ??= msal.initialize();
  await initialization;
  if (!msal.getActiveAccount()) {
    msal.setActiveAccount(msal.getAllAccounts()[0] ?? null);
  }
}

function toOutlookAccount(account: AccountInfo): OutlookAccount {
  return {
    name: account.name || account.username,
    username: account.username,
  };
}

function toLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toLocalTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function parseGraphDateTime(value: string, timeZone: string): Date {
  const hasOffset = /(?:Z|[+-]\d{2}:\d{2})$/i.test(value);
  return new Date(!hasOffset && timeZone.toUpperCase() === "UTC" ? `${value}Z` : value);
}

function mapEvent(event: GraphEvent, index: number): OutlookMeeting | null {
  const start = parseGraphDateTime(event.start.dateTime, event.start.timeZone);
  const end = parseGraphDateTime(event.end.dateTime, event.end.timeZone);
  if (event.isCancelled || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }

  return {
    id: event.id,
    title: event.subject?.trim() || "Untitled meeting",
    date: toLocalDate(start),
    startTime: toLocalTime(start),
    endTime: toLocalTime(end),
    color: MEETING_COLORS[index % MEETING_COLORS.length],
    projectId: null,
    isAllDay: Boolean(event.isAllDay),
    location: event.location?.displayName?.trim() || "",
    webLink: event.webLink || "",
  };
}

async function getAccessToken(interactive: boolean): Promise<string> {
  await ensureInitialized();
  let account = msal.getActiveAccount();
  if (!account) {
    if (!interactive) {
      throw new InteractionRequiredAuthError("login_required");
    }
    const login = await msal.loginPopup({ scopes: GRAPH_SCOPES, prompt: "select_account" });
    account = login.account;
    msal.setActiveAccount(account);
    return login.accessToken;
  }

  try {
    return (await msal.acquireTokenSilent({ scopes: GRAPH_SCOPES, account })).accessToken;
  } catch (error) {
    if (!interactive || !(error instanceof InteractionRequiredAuthError)) {
      throw error;
    }
    return (await msal.acquireTokenPopup({ scopes: GRAPH_SCOPES, account })).accessToken;
  }
}

export async function getConnectedOutlookAccount(): Promise<OutlookAccount | null> {
  await ensureInitialized();
  const account = msal.getActiveAccount();
  return account ? toOutlookAccount(account) : null;
}

export async function connectOutlookCalendar(): Promise<OutlookAccount> {
  await ensureInitialized();
  const result = await msal.loginPopup({ scopes: GRAPH_SCOPES, prompt: "select_account" });
  msal.setActiveAccount(result.account);
  return toOutlookAccount(result.account);
}

export async function disconnectOutlookCalendar(): Promise<void> {
  await ensureInitialized();
  const account = msal.getActiveAccount();
  if (account) {
    await msal.clearCache({ account });
  }
  msal.setActiveAccount(null);
}

export async function fetchOutlookMeetings(
  rangeStart: Date,
  rangeEnd: Date,
  interactive = false
): Promise<OutlookMeeting[]> {
  const accessToken = await getAccessToken(interactive);
  const params = new URLSearchParams({
    startDateTime: rangeStart.toISOString(),
    endDateTime: rangeEnd.toISOString(),
    $select: "id,subject,start,end,isAllDay,isCancelled,location,webLink",
    $orderby: "start/dateTime",
    $top: "250",
  });
  let nextUrl: string | undefined = `${GRAPH_BASE_URL}/me/calendarView?${params.toString()}`;
  const events: GraphEvent[] = [];

  while (nextUrl) {
    const response = await fetch(nextUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Prefer: 'outlook.timezone="UTC"',
      },
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Microsoft Graph returned ${response.status}: ${detail || response.statusText}`);
    }
    const page = (await response.json()) as GraphEventResponse;
    events.push(...(page.value ?? []));
    nextUrl = page["@odata.nextLink"];
  }

  return events
    .map(mapEvent)
    .filter((meeting): meeting is OutlookMeeting => meeting !== null);
}
