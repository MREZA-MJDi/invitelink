import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PREMIUM_TEMPLATES } from '../src/data/premiumTemplates.js';

assert.equal(PREMIUM_TEMPLATES.length, 12, 'exactly twelve premium templates must be registered');
const ids = new Set();
const slugs = new Set();
for (const template of PREMIUM_TEMPLATES) {
  assert.ok(template.id.startsWith('nava-'), `invalid canonical id: ${template.id}`);
  assert.equal(template.id, `nava-${template.slug}`, `id/slug mismatch: ${template.id}`);
  assert.ok(!ids.has(template.id), `duplicate id: ${template.id}`);
  assert.ok(!slugs.has(template.slug), `duplicate slug: ${template.slug}`);
  assert.ok(template.defaultConfig && typeof template.defaultConfig === 'object', `missing config: ${template.id}`);
  assert.ok(existsSync(new URL(`../public/templates/nava/${template.slug}.svg`, import.meta.url)), `missing preview asset: ${template.slug}`);
  ids.add(template.id);
  slugs.add(template.slug);
}
console.log('Validated 12 premium templates, canonical IDs, configs, and preview assets.');
