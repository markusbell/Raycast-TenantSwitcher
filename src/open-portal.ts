import { open } from "@raycast/api";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { BrowserProfile, Tenant } from "./tenants";

const execFileAsync = promisify(execFile);

export type Portal =
  | "Microsoft Partner Center"
  | "Microsoft 365 Admin Center"
  | "Microsoft Entra"
  | "Azure Portal";

export function getPortalUrl(portal: Portal, tenantId: string): string {
  const encodedTenantId = encodeURIComponent(tenantId);
  switch (portal) {
    case "Microsoft Partner Center":
      return "https://partner.microsoft.com/en-us/dashboard/home";
    case "Microsoft 365 Admin Center":
      return "https://admin.microsoft.com";
    case "Microsoft Entra":
      return tenantId
        ? `https://entra.microsoft.com/?tenant=${encodedTenantId}`
        : "https://entra.microsoft.com/";
    case "Azure Portal":
      return tenantId
        ? `https://portal.azure.com/${encodedTenantId}`
        : "https://portal.azure.com/";
  }
}

export async function openPortal(
  tenant: Tenant,
  portal: Portal,
): Promise<void> {
  const url = getPortalUrl(portal, tenant.tenantId.trim());
  if (tenant.browser === "default") {
    await open(url);
    return;
  }

  const browserProfile = tenant.browserProfile.trim();
  if (!browserProfile) {
    throw new Error(`Für ${tenant.name} ist kein Browserprofil eingetragen.`);
  }

  await openInChromiumProfile(tenant.browser, browserProfile, url);
}

async function openInChromiumProfile(
  browser: BrowserProfile,
  profile: string,
  url: string,
): Promise<void> {
  if (browser === "default") {
    throw new Error("Ein Browserprofil benötigt einen konkreten Browser.");
  }
  await execFileAsync("open", [
    "-n",
    "-a",
    browser,
    "--args",
    `--profile-directory=${profile}`,
    url,
  ]);
}
