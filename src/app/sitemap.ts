import type { MetadataRoute } from "next";
import { TOOL_SUBDOMAINS } from "@/lib/site-config";

const CALC_PAGES = [
  "salary",
  "business",
  "loan",
  "deposit",
  "percent",
  "tax",
  "bmi",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const origin =
    process.env.NEXT_PUBLIC_SITE_ORIGIN || "http://localhost:3000";
  const base = origin.replace(/\/$/, "");

  const entries: MetadataRoute.Sitemap = [
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  for (const slug of TOOL_SUBDOMAINS) {
    if (slug === "calc") {
      entries.push({
        url: `${base}/sites/calc`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.9,
      });
      for (const c of CALC_PAGES) {
        entries.push({
          url: `${base}/sites/calc/${c}`,
          lastModified: new Date(),
          changeFrequency: "monthly",
          priority: 0.8,
        });
      }
    } else {
      entries.push({
        url: `${base}/sites/${slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.9,
      });
    }
  }

  return entries;
}
