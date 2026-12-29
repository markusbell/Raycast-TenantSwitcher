import {
  Action,
  ActionPanel,
  Form,
  Icon,
  popToRoot,
  showToast,
  Toast,
} from "@raycast/api";
import { randomUUID } from "node:crypto";
import {
  getTenants,
  isBrowserProfile,
  saveTenants,
  type Tenant,
} from "./tenants";

interface TenantFormProps {
  tenant?: Tenant;
  onSaved: (tenants: Tenant[]) => void;
}

interface TenantFormValues {
  name: string;
  tenantId: string;
  favorite: boolean;
  browser: string;
  browserProfile: string;
}

export function TenantForm({ tenant, onSaved }: TenantFormProps) {
  async function handleSubmit(values: TenantFormValues) {
    const name = values.name.trim();
    if (!isBrowserProfile(values.browser)) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Ungültiger Browser ausgewählt",
      });
      return;
    }
    const browser = values.browser;
    const browserProfile = values.browserProfile.trim();
    if (!name) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Tenant-Name fehlt",
      });
      return;
    }
    if (browser !== "default" && !browserProfile) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Browserprofil fehlt",
        message:
          "Trage den Profilordner des Browsers ein, z. B. „Default“ oder „Profile 1“.",
      });
      return;
    }

    try {
      const tenants = await getTenants();
      const savedTenant: Tenant = {
        id: tenant?.id ?? randomUUID(),
        name,
        tenantId: values.tenantId.trim(),
        favorite: values.favorite,
        browser,
        browserProfile: browser === "default" ? "" : browserProfile,
      };
      const updated = tenant
        ? tenants.map((entry) => (entry.id === tenant.id ? savedTenant : entry))
        : [...tenants, savedTenant];
      await saveTenants(updated);
      onSaved(updated);
      await showToast({
        style: Toast.Style.Success,
        title: tenant ? "Tenant aktualisiert" : "Tenant hinzugefügt",
        message: name,
      });
      await popToRoot();
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Tenant konnte nicht gespeichert werden",
        message: String(error),
      });
    }
  }

  return (
    <Form
      navigationTitle={tenant ? "Tenant bearbeiten" : "Tenant hinzufügen"}
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title={tenant ? "Speichern" : "Hinzufügen"}
            icon={tenant ? Icon.Check : Icon.Plus}
            onSubmit={handleSubmit}
          />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="name"
        title="Tenant-Name"
        placeholder="z. B. Contoso"
        defaultValue={tenant?.name}
      />
      <Form.TextField
        id="tenantId"
        title="Tenant-ID oder Domäne"
        placeholder="Entra-Tenant-ID oder verifizierte Domäne"
        defaultValue={tenant?.tenantId}
        info="Für tenant-spezifische Entra- und Azure-Portal-Links. Für Microsoft 365 wird die aktuelle Browser-Sitzung verwendet."
      />
      <Form.Checkbox
        id="favorite"
        title="Favorit"
        label="In der Tenant-Auswahl priorisieren"
        defaultValue={tenant?.favorite ?? false}
      />
      <Form.Dropdown
        id="browser"
        title="Browser"
        defaultValue={tenant?.browser ?? "default"}
      >
        <Form.Dropdown.Item value="default" title="Standardbrowser" />
        <Form.Dropdown.Item value="Google Chrome" title="Google Chrome" />
        <Form.Dropdown.Item value="Microsoft Edge" title="Microsoft Edge" />
        <Form.Dropdown.Item value="Brave Browser" title="Brave Browser" />
      </Form.Dropdown>
      <Form.TextField
        id="browserProfile"
        title="Browser-Profilordner"
        placeholder="Default oder Profile 1"
        defaultValue={tenant?.browserProfile}
        info="Nur für Chrome, Edge und Brave. Den exakten Profilordner des gewählten Browsers verwenden."
      />
    </Form>
  );
}
