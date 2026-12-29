# BELLS Tenant Switcher

Raycast-Extension zum Öffnen von Microsoft-Portalen für gespeicherte Tenants. Tenant-Einträge werden in Raycasts verschlüsseltem LocalStorage gespeichert; die Extension benötigt keine Entra-App-Registrierung, Microsoft-Graph-Berechtigungen oder MSAL.

## Einrichtung

1. `npm install`
2. Im Projektordner `npm run dev` starten. Raycast importiert die Extension dabei automatisch und startet sie im Entwicklungsmodus.
3. Das Terminal mit dem laufenden Entwicklungsprozess geöffnet lassen; Änderungen werden automatisch neu geladen.
4. `Switch Microsoft Tenant` starten und BELLS/Axians bearbeiten, um ihre Tenant-ID bzw. Domäne einzutragen.
5. Kundentenants in `Manage Microsoft Tenants` hinzufügen.

`npm run build` prüft den Produktionsbuild, installiert die Extension aber nicht. Raycasts **Import Extension** für `.rayext`-Pakete ist in öffentlichen Builds nicht verfügbar; dafür ist `npm run dev` der unterstützte lokale Weg.

Tenant-IDs und Profilzuordnungen sind lokal und werden nicht mitgeliefert. BELLS und Axians werden beim ersten Start als editierbare Einträge angelegt.

Vor einer Veröffentlichung im Raycast Store muss `author` in `package.json` dem gültigen Raycast-Benutzernamen entsprechen.

## Browserprofile

Standardmäßig öffnet Raycast Links im macOS-Standardbrowser. Optional kann ein Tenant einem vorhandenen Chrome-, Edge- oder Brave-Profil zugeordnet werden. Dazu im Tenant-Formular den Browser und den exakten Profilordner wie `Default` oder `Profile 1` eintragen. Den Profilordner findest du auf der Browser-internen Versionsseite (`chrome://version`, `edge://version` oder `brave://version`) am Ende des Profilpfads. Das Öffnen eines Profils startet den Browser mit dessen `--profile-directory`-Argument; Tippfehler können dazu führen, dass der Browser ein leeres Profil anlegt.

Das Portal setzt die Authentifizierung nicht zurück und erteilt keine Berechtigungen. Entra und Azure erhalten, sofern eingetragen, den Tenant-Identifier als Portal-Kontext. Das Microsoft 365 Admin Center wird unter `admin.microsoft.com` geöffnet und richtet sich nach der bestehenden Sitzung und deren Berechtigungen (z. B. GDAP).

Für den vordefinierten Axians-Eintrag ist das Microsoft Partner Center die primäre Aktion und öffnet `https://partner.microsoft.com/en-us/dashboard/home`; die übrigen Portal-Aktionen bleiben verfügbar.
