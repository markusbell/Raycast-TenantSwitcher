import {
  Action,
  ActionPanel,
  Icon,
  List,
  showToast,
  Toast,
} from "@raycast/api";
import { useEffect, useState } from "react";
import { TenantForm } from "./tenant-form";
import { getTenants, saveTenants, type Tenant } from "./tenants";

export default function ManageTenants() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getTenants()
      .then(setTenants)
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

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Tenant suchen …">
      {tenants.map((tenant) => (
        <List.Item
          key={tenant.id}
          title={tenant.name}
          subtitle={tenant.tenantId || "Tenant-ID noch nicht eingetragen"}
          icon={tenant.favorite ? Icon.Star : Icon.Building}
          accessories={[
            {
              text:
                tenant.browser === "default"
                  ? "Standardbrowser"
                  : `${tenant.browser} · ${tenant.browserProfile}`,
            },
          ]}
          actions={
            <ActionPanel>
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
              />
            </ActionPanel>
          }
        />
      ))}
      <List.EmptyView
        title="Keine Tenants vorhanden"
        description="Füge einen Tenant hinzu, um ihn hier zu verwalten."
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
      <List.Section title="Aktionen">
        <List.Item
          title="Tenant hinzufügen"
          icon={Icon.Plus}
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
      </List.Section>
    </List>
  );
}
