import type { APIRoute } from "astro";
import { legalDocuments, siteOrigin } from "../../../../site.config.mjs";

export const prerender = true;

const entry = ({ version, effectiveDate, path }: { version: string; effectiveDate: string; path: string }) =>
  ({ version, effectiveDate, url: new URL(path, siteOrigin).href });

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({ privacy: entry(legalDocuments.voiceOfSelf2Privacy), terms: entry(legalDocuments.voiceOfSelf2Terms) }, null, 2),
    { headers: { "Content-Type": "application/json; charset=utf-8" } },
  );
