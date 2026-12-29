import assert from "node:assert/strict";
import { templates } from "../src/data/templates.js";

assert.equal(templates.length, 3, "The initial NAVA catalog must contain exactly three templates.");
assert.equal(new Set(templates.map((item) => item.id)).size, 3, "Template IDs must be unique.");
for (const item of templates) {
  assert.ok(item.id && item.name && item.category && item.summary && item.tone, "Each template must include its required presentation fields.");
}
console.log("NAVA catalog validation passed: 3 unique initial templates.");
