import type { APIRoute } from 'astro';
import { allTools } from '../data/tools/index';

// Compact lookup for the "free instead of …" finder on the home page.
// Loaded on first focus of the field, so it never weighs on first paint.
// Row: [slug, name, tagline (de), tagline (en) or '', license, stars, replaces[], featured 0/1]
export const GET: APIRoute = () => {
  const rows = allTools
    .filter((tool) => !tool.deprecatedReason)
    .map((tool) => [
      tool.slug,
      tool.name,
      tool.tagline,
      tool.taglineEn ?? '',
      tool.license,
      tool.stars ?? 0,
      tool.replacesTools,
      tool.featured ? 1 : 0,
    ]);

  return new Response(JSON.stringify(rows), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
