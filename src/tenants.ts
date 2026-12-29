import { LocalStorage } from "@raycast/api";

export type BrowserProfile =
  "default" | "Google Chrome" | "Microsoft Edge" | "Brave Browser";

export function isBrowserProfile(value: string): value is BrowserProfile {
  return (
    value === "default" ||
    value === "Google Chrome" ||
    value === "Microsoft Edge" ||
    value === "Brave Browser"
  );
}

export interface Tenant {
  id: string;
  name: string;
  tenantId: string;
  favorite: boolean;
  browser: BrowserProfile;
  browserProfile: string;
}

const TENANTS_KEY = "tenants";
const LAST_TENANT_KEY = "last-tenant-id";

const DEFAULT_TENANTS: Tenant[] = [
  {
    id: "bells",
    name: "BELLS",
    tenantId: "",
    favorite: true,
    browser: "default",
    browserProfile: "",
  },
  {
    id: "axians",
    name: "Axians",
    tenantId: "",
    favorite: false,
    browser: "default",
    browserProfile: "",
  },
];

function isTenant(value: unknown): value is Tenant {
  if (typeof value !== "object" || value === null) return false;
  const tenant = value as Record<string, unknown>;
  return (
    typeof tenant.id === "string" &&
    typeof tenant.name === "string" &&
    typeof tenant.tenantId === "string" &&
    typeof tenant.favorite === "boolean" &&
    (tenant.browser === "default" ||
      tenant.browser === "Google Chrome" ||
      tenant.browser === "Microsoft Edge" ||
      tenant.browser === "Brave Browser") &&
    typeof tenant.browserProfile === "string"
  );
}

export async function getTenants(): Promise<Tenant[]> {
  const stored = await LocalStorage.getItem<string>(TENANTS_KEY);
  if (stored === undefined) {
    await saveTenants(DEFAULT_TENANTS);
    return DEFAULT_TENANTS;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch (error) {
    throw new Error("Die gespeicherte Tenant-Liste ist ungültig.", {
      cause: error,
    });
  }

  if (!Array.isArray(parsed) || !parsed.every(isTenant)) {
    throw new Error("Die gespeicherte Tenant-Liste hat ein ungültiges Format.");
  }
  return parsed;
}

export async function saveTenants(tenants: Tenant[]): Promise<void> {
  await LocalStorage.setItem(TENANTS_KEY, JSON.stringify(tenants));
}

export async function getLastTenantId(): Promise<string | undefined> {
  return LocalStorage.getItem<string>(LAST_TENANT_KEY);
}

export async function setLastTenantId(id: string): Promise<void> {
  await LocalStorage.setItem(LAST_TENANT_KEY, id);
}

export async function clearLastTenantId(): Promise<void> {
  await LocalStorage.removeItem(LAST_TENANT_KEY);
}

export function sortTenants(
  tenants: Tenant[],
  lastTenantId?: string,
): Tenant[] {
  return [...tenants].sort((a, b) => {
    if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
    if (a.id === lastTenantId && b.id !== lastTenantId) return -1;
    if (b.id === lastTenantId && a.id !== lastTenantId) return 1;
    return a.name.localeCompare(b.name);
  });
}
