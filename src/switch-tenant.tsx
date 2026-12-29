import {
  Action,
  ActionPanel,
  Alert,
  Icon,
  Keyboard,
  List,
  confirmAlert,
  showToast,
  Toast,
} from "@raycast/api";
import { useEffect, useState } from "react";
import { TenantForm } from "./tenant-form";
import { openPortal, type Portal } from "./open-portal";
import {
  clearLastTenantId,
  getLastTenantId,
  getTenants,
  saveTenants,
  setLastTenantId,
  sortTenants,
  type Tenant,
} from "./tenants";

const PORTALS: Portal[] = [
  "Microsoft 365 Admin Center",
  "Microsoft Entra",
  "Azure Portal",
];

export default function SwitchTenant() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [lastTenantId, setLastTenantIdState] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([getTenants(), getLastTenantId()])
      .then(([savedTenants, lastId]) => {
        setTenants(savedTenants);
        setLastTenantIdState(lastId);
      })
      .catch((error: unknown) => {
        void showToast({
          style: Toast.Style.Failure,
          title: "Tenant-Liste konnte nicht geladen werden",
          message: String(error),
        });
      })
      .finally(() => setIsLoading(false));
  }, []);

  async function toggleFavorite(tenant: Tenant) {
    const updated = tenants.map((entry) =>
      entry.id === tenant.id ? { ...entry, favorite: !entry.favorite } : entry,
    );
    try {
      await saveTenants(updated);
      setTenants(updated);
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Favorit konnte nicht gespeichert werden",
        message: String(error),
      });
    }
  }

  async function deleteTenant(tenant: Tenant) {
    const confirmed = await confirmAlert({
      title: `„${tenant.name}“ löschen?`,
      message: "Der Tenant-Eintrag wird aus Raycast LocalStorage entfernt.",
      primaryAction: { title: "Löschen", style: Alert.ActionStyle.Destructive },
    });
    if (!confirmed) return;

    try {
      const updated = tenants.filter((entry) => entry.id !== tenant.id);
      await saveTenants(updated);
      setTenants(updated);
      if (tenant.id === lastTenantId) {
        try {
          await clearLastTenantId();
          setLastTenantIdState(undefined);
        } catch (error) {
          await showToast({
            style: Toast.Style.Failure,
            title:
              "Zuletzt verwendeter Tenant konnte nicht zurückgesetzt werden",
            message: String(error),
          });
        }
      }
      await showToast({
        style: Toast.Style.Success,
        title: "Tenant gelöscht",
        message: tenant.name,
      });
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Tenant konnte nicht gelöscht werden",
        message: String(error),
      });
    }
  }

  async function launch(tenant: Tenant, portal: Portal) {
    try {
      await openPortal(tenant, portal);
      setLastTenantIdState(tenant.id);
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Portal konnte nicht geöffnet werden",
        message: String(error),
      });
      return;
    }

    try {
      await setLastTenantId(tenant.id);
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Zuletzt verwendeter Tenant konnte nicht gespeichert werden",
        message: String(error),
      });
    }
  }

  const sortedTenants = sortTenants(tenants, lastTenantId);

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Tenant suchen …">
      {sortedTenants.map((tenant) => {
        const portals: Portal[] =
          tenant.id === "axians"
            ? ["Microsoft Partner Center", ...PORTALS]
            : PORTALS;
        return (
          <List.Item
            key={tenant.id}
            id={tenant.id}
            title={tenant.name}
            subtitle={tenant.tenantId || "Tenant-ID noch nicht eingetragen"}
            icon={tenant.favorite ? Icon.Star : Icon.Building}
            accessories={[
              ...(tenant.id === lastTenantId
                ? [{ text: "Zuletzt verwendet" }]
                : []),
              ...(tenant.browser !== "default"
                ? [{ text: `${tenant.browser} · ${tenant.browserProfile}` }]
                : [{ text: "Standardbrowser" }]),
            ]}
            actions={
              <ActionPanel>
                <ActionPanel.Section title="Portal öffnen">
                  {portals.map((portal) => (
                    <Action
                      key={portal}
                      title={portal}
                      icon={Icon.Globe}
                      onAction={() => launch(tenant, portal)}
                    />
                  ))}
                </ActionPanel.Section>
                <ActionPanel.Section>
                  <Action.Push
                    title="Tenant Bearbeiten"
                    icon={Icon.Pencil}
                    target={<TenantForm tenant={tenant} onSaved={setTenants} />}
                  />
                  <Action
                    title={
                      tenant.favorite
                        ? "Aus Favoriten Entfernen"
                        : "Zu Favoriten Hinzufügen"
                    }
                    icon={tenant.favorite ? Icon.StarDisabled : Icon.Star}
                    onAction={() => toggleFavorite(tenant)}
                  />
                  <Action.Push
                    title="Tenant Hinzufügen"
                    icon={Icon.Plus}
                    target={<TenantForm onSaved={setTenants} />}
                    shortcut={Keyboard.Shortcut.Common.New}
                  />
                  <Action
                    title="Tenant Löschen"
                    icon={Icon.Trash}
                    style={Action.Style.Destructive}
                    onAction={() => deleteTenant(tenant)}
                  />
                </ActionPanel.Section>
              </ActionPanel>
            }
          />
        );
      })}
      {!isLoading && tenants.length === 0 && (
        <List.EmptyView
          title="Keine Tenants vorhanden"
          description="Füge einen Tenant hinzu, um Microsoft-Portale zu öffnen."
          actions={
            <ActionPanel>
              <Action.Push
                title="Tenant Hinzufügen"
                icon={Icon.Plus}
                target={<TenantForm onSaved={setTenants} />}
              />
            </ActionPanel>
          }
        />
      )}
    </List>
  );
}
