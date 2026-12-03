import { describe, expect, it } from "vitest";
import { figmaEmbed, linkLabel, linkPreview, parseLinkInput, safeHref } from "./linkEmbed";

describe("parseLinkInput", () => {
  it("keeps a plain https link", () => {
    expect(parseLinkInput("  https://www.figma.com/design/abc/App  ")).toEqual({ url: "https://www.figma.com/design/abc/App" });
  });
  it("takes the iframe src out of a pasted embed code", () => {
    const code = `<iframe src="https://claude.ai/public/artifacts/1234/embed?x=1&amp;y=2" width="100%" height="600"></iframe>`;
    expect(parseLinkInput(code)).toEqual({ url: "https://claude.ai/public/artifacts/1234/embed?x=1&y=2", embed: "https://claude.ai/public/artifacts/1234/embed?x=1&y=2" });
  });
  it("refuses anything that is not https", () => {
    expect(parseLinkInput("javascript:alert(1)")).toBeNull();
    expect(parseLinkInput("http://example.com")).toBeNull();
    expect(parseLinkInput(`<iframe src="javascript:alert(1)"></iframe>`)).toBeNull();
    expect(parseLinkInput("not a link")).toBeNull();
  });
});

describe("safeHref", () => {
  it("only lets https links through", () => {
    expect(safeHref("https://claude.ai/public/artifacts/1")).toBe("https://claude.ai/public/artifacts/1");
    expect(safeHref("javascript:alert(1)")).toBeUndefined();
    expect(safeHref("data:text/html,hi")).toBeUndefined();
  });
});

describe("figmaEmbed", () => {
  it("turns design, prototype and FigJam links into embed links and keeps the node", () => {
    expect(figmaEmbed("https://www.figma.com/design/KEY/My-App?node-id=1-2&t=x"))
      .toBe("https://embed.figma.com/design/KEY/My-App?node-id=1-2&t=x&embed-host=redekorate");
    expect(figmaEmbed("https://www.figma.com/proto/KEY/My-App?node-id=3-4")).toBe("https://embed.figma.com/proto/KEY/My-App?node-id=3-4&embed-host=redekorate");
    expect(figmaEmbed("https://figma.com/board/KEY/Workshop")).toBe("https://embed.figma.com/board/KEY/Workshop?embed-host=redekorate");
    expect(figmaEmbed("https://www.figma.com/file/KEY/Old")).toBe("https://embed.figma.com/design/KEY/Old?embed-host=redekorate");
  });
  it("leaves other Figma pages and other sites alone", () => {
    expect(figmaEmbed("https://www.figma.com/files/recents")).toBeNull();
    expect(figmaEmbed("https://www.figma.com/make/KEY/App")).toBeNull();
    expect(figmaEmbed("https://evil.com/design/KEY/App")).toBeNull();
    expect(figmaEmbed("https://figma.com.evil.com/design/KEY/App")).toBeNull();
  });
});

describe("linkPreview", () => {
  it("plays Figma, Figma Make sites and pasted embed codes inline", () => {
    expect(linkPreview({ url: "https://www.figma.com/proto/KEY/App" })).toEqual({ source: "figma", frame: "https://embed.figma.com/proto/KEY/App?embed-host=redekorate" });
    expect(linkPreview({ url: "https://sunny-app.figma.site/" })).toEqual({ source: "figma_site", frame: "https://sunny-app.figma.site/" });
    const e = "https://claude.ai/public/artifacts/1234/embed";
    expect(linkPreview({ url: e, embed: e })).toEqual({ source: "claude", frame: e });
  });
  it("shows a plain Claude link, a private Claude link and other sites as cards", () => {
    expect(linkPreview({ url: "https://claude.ai/public/artifacts/1234" })).toEqual({ source: "claude", frame: null });
    expect(linkPreview({ url: "https://claude.ai/code/artifact/abcd" })).toEqual({ source: "claude_private", frame: null });
    expect(linkPreview({ url: "https://example.com/proto" })).toEqual({ source: "web", frame: null });
  });
});

describe("linkLabel", () => {
  it("uses the title, else the Figma file name, else the host", () => {
    expect(linkLabel({ url: "https://x.com", title: " Checkout v2 " })).toBe("Checkout v2");
    expect(linkLabel({ url: "https://www.figma.com/design/KEY/Checkout-flow?node-id=1-2", title: "" })).toBe("Checkout flow");
    expect(linkLabel({ url: "https://www.example.com/a", title: "" })).toBe("example.com");
  });
});
