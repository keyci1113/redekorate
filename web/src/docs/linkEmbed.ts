/**
 * Links in a "links" section (prototypes, design files, Claude artifacts) and how each one previews.
 *
 * - Figma design, prototype, FigJam and Slides links play live through Figma's embed host (embed.figma.com).
 * - Published Figma Make sites (*.figma.site) are ordinary pages and load as they are.
 * - Claude artifacts only play inside another site through the embed code Claude gives when an artifact is
 *   published ("Get embed code"), and only on the domains its owner allows. Pasting that code stores its iframe src.
 * - Anything else shows as a card; a screenshot uploaded by the person serves as its preview.
 */

export interface LinkItem {
  id: string;
  url: string;
  title: string;
  note: string;
  /** iframe src taken from a pasted embed code. */
  embed?: string;
  /** Screenshot URL uploaded in the app, shown when the link can't play inline. */
  image?: string;
}

export type LinkSource = "figma" | "figma_site" | "claude" | "claude_private" | "web";

export interface LinkPreview {
  source: LinkSource;
  /** What the iframe loads, or null when the link shows as a card. */
  frame: string | null;
}

/** The embed host Figma asks embedders to name. */
export const FIGMA_EMBED_HOST = "redekorate";
const FIGMA_KINDS = new Set(["design", "proto", "board", "slides", "deck", "file"]);

const https = (raw: string): URL | null => {
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" ? u : null;
  } catch {
    return null;
  }
};

/** The link itself when it is https, so a link written through the API (not pasted here) can't run script on click. */
export const safeHref = (raw: string): string | undefined => https(raw)?.toString();

/** What the person pasted: an embed code gives its iframe src as `embed` and as the link itself. */
export function parseLinkInput(raw: string): { url: string; embed?: string } | null {
  const text = raw.trim();
  const src = text.match(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i)?.[1]?.replace(/&amp;/g, "&");
  if (src) return https(src) ? { url: src, embed: src } : null;
  return https(text) ? { url: text } : null;
}

/** Figma's live embed URL for a design, prototype, FigJam or Slides link; null for anything else. */
export function figmaEmbed(raw: string): string | null {
  const u = https(raw);
  if (!u) return null;
  if (u.hostname === "embed.figma.com") return u.toString();
  if (u.hostname !== "figma.com" && u.hostname !== "www.figma.com") return null;
  const [kind, ...rest] = u.pathname.split("/").filter(Boolean);
  if (!FIGMA_KINDS.has(kind) || !rest.length) return null;
  const out = new URL(`https://embed.figma.com/${kind === "file" ? "design" : kind}/${rest.join("/")}`);
  u.searchParams.forEach((v, k) => out.searchParams.set(k, v));
  out.searchParams.set("embed-host", FIGMA_EMBED_HOST);
  return out.toString();
}

export function linkPreview(item: Pick<LinkItem, "url" | "embed">): LinkPreview {
  const u = https(item.url);
  const host = u?.hostname ?? "";
  const claude = host === "claude.ai" || host.endsWith(".claude.ai") || host === "claude.site" || host.endsWith(".claude.site");
  const source: LinkSource = host === "figma.com" || host.endsWith(".figma.com") ? "figma"
    : host.endsWith(".figma.site") ? "figma_site"
    : claude ? (u!.pathname.startsWith("/public/") || item.embed ? "claude" : "claude_private")
    : "web";
  if (item.embed && https(item.embed)) return { source, frame: item.embed };
  if (source === "figma") return { source, frame: figmaEmbed(item.url) };
  if (source === "figma_site") return { source, frame: u!.toString() };
  return { source, frame: null };
}

/** A readable name for a link nobody titled: the Figma file name, else the host. */
export function linkLabel(item: Pick<LinkItem, "url" | "title">): string {
  if (item.title.trim()) return item.title.trim();
  const u = https(item.url);
  if (!u) return item.url;
  const parts = u.pathname.split("/").filter(Boolean);
  if ((u.hostname === "figma.com" || u.hostname.endsWith(".figma.com")) && parts.length >= 3) return decodeURIComponent(parts[2]).replace(/-/g, " ");
  return u.hostname.replace(/^www\./, "");
}
