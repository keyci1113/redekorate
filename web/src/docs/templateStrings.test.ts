import { describe, expect, it } from "vitest";
import { EN } from "../lib/en";
import { DOC_CATEGORIES, DOC_TEMPLATES } from "./templates";
import type { DocTemplate } from "./types";

/** Templates whose every visible string is checked. Older templates predate this test; add a kind here when you touch it. */
const CHECKED = new Set(["prototype_share", "critique_brief", "design_quality_bar", "accessibility_review", "sameness_check",
  "handoff_spec", "ds_change_record", "ds_rules", "accessible_sessions", "problem_framing", "heart_metrics", "product_context",
  "prototype_brief", "self_critique", "ux_debt", "design_review_deck", "stakeholder_feedback", "impact_writeup"]);

/** Every string a template shows through T(): its card, its instructions and each section's labels. */
function strings(t: DocTemplate): string[] {
  const out = [t.name, t.description, t.purpose, t.question, ...t.instructions, t.credit];
  for (const s of t.sections) {
    out.push(s.title, s.prompt);
    if ("placeholder" in s) out.push(s.placeholder);
    if (s.type === "entries") out.push(s.nameLabel, s.bodyLabel, s.addLabel);
    if (s.type === "fields") for (const f of s.fields) out.push(f.label, f.placeholder);
  }
  return out.filter((x): x is string => !!x);
}

describe("document template translations", () => {
  it("covers every checked kind", () => {
    expect(DOC_TEMPLATES.filter((t) => CHECKED.has(t.kind)).map((t) => t.kind).sort()).toEqual([...CHECKED].sort());
  });

  it("has an English translation for every string of the checked templates and every category", () => {
    const keys = [...DOC_TEMPLATES.filter((t) => CHECKED.has(t.kind)).flatMap(strings), ...DOC_CATEGORIES.flatMap((c) => [c.id, c.blurb])];
    expect([...new Set(keys)].filter((k) => !(k in EN))).toEqual([]);
  });
});
