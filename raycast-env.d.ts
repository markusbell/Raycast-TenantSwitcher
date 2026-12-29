/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `switch-tenant` command */
  export type SwitchTenant = ExtensionPreferences & {}
  /** Preferences accessible in the `manage-tenants` command */
  export type ManageTenants = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `switch-tenant` command */
  export type SwitchTenant = {}
  /** Arguments passed to the `manage-tenants` command */
  export type ManageTenants = {}
}

