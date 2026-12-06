import type { MetadataRoute } from "next";
import { site } from "./lib/site";
import { institutionalPages } from "./lib/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }, ...Object.keys(institutionalPages).map((page) => ({ url: `${site.url}/${page}` }))];
}
