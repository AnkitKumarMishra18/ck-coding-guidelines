import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { topics, rules, findRule } from "../content/standards.ts";
import { pmd } from "../content/pmd.ts";
import {
  templates,
  quiz,
  decisions,
  checklist,
  releases,
  samples,
  releaseLinks,
} from "../content/tools.ts";

test("topics, illustrations and unique guideline IDs", () => {
  assert.equal(topics.length, new Set(topics.map((t) => t.slug)).size);
  assert.equal(rules.length, new Set(rules.map((t) => t.id)).size);
  for (const t of topics) {
    assert.ok(existsSync("public/images/" + t.slug + ".webp"), t.slug);
    assert(t.rules.length > 0);
    for (const rule of t.rules) {
      assert.match(rule.id, /^CK-[A-Z]+-\d{3}$/);
      assert(
        rule.why &&
          rule.check &&
          rule.bad &&
          rule.good &&
          rule.bad !== rule.good,
      );
      assert.equal(new URL(rule.url).protocol, "https:");
      if (rule.pmd) assert(pmd[rule.pmd], rule.pmd);
    }
  }
});
test("tools point to existing guidelines", () => {
  for (const [, , id] of checklist) assert(findRule(id));
  for (const [, api, , , , id] of releases) {
    assert(releaseLinks[api]);
    assert(findRule(id));
  }
  for (const [, , choices] of decisions)
    for (const [, , , id] of choices) assert(findRule(id));
  for (const [, options, correct, id] of quiz) {
    assert(options[correct]);
    assert(findRule(id));
  }
  assert.equal(templates.length, new Set(templates.map((t) => t[0])).size);
});
test("review fixtures have real lines and working rule references", () => {
  for (const s of samples)
    for (const [id, line] of s.findings) {
      assert(findRule(id));
      assert(s.code.split("\n")[line - 1]?.trim());
    }
});
