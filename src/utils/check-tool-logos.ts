import type { Tool } from '../data/types';
import { getSimpleIcon, hasLocalLogo } from './icons';

// Do not block unrelated builds on legacy entries that predate logo review.
const LOGO_POLICY_START = '2026-12-15';

type LogoFields = Pick<Tool, 'slug' | 'addedDate' | 'simpleIconsSlug' | 'logoUnavailable' | 'logoPlaceholderEmoji'>;

export function checkNewToolLogos(tools: readonly LogoFields[]): void {
  const missing = tools
    .filter((tool) => tool.addedDate >= LOGO_POLICY_START)
    .filter((tool) => !hasLocalLogo(tool.slug)
      && !getSimpleIcon(tool.slug, tool.simpleIconsSlug)
      && !(tool.logoUnavailable === true && tool.logoPlaceholderEmoji?.trim()))
    .map((tool) => tool.slug);
  if (missing.length) {
    throw new Error(`Missing project logo for: ${missing.join(', ')}. Add public/logos/<slug>.png, a valid Simple Icons slug, or explicitly mark logoUnavailable and supply a placeholder.`);
  }
}
