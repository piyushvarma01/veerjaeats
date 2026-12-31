import { queryOptions } from "@tanstack/react-query";

import { getSiteSettings } from "./storefront.functions";

/** The one place the site logo and contact settings are read from; every page shares this cached query. */
export const siteSettingsQuery = queryOptions({ queryKey: ["storefront-settings"], queryFn: () => getSiteSettings() });
