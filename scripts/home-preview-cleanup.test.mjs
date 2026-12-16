import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeContent } from '../shared/sections.js';
import { hideRedundantHomePreview } from '../server/src/cli/home-preview-cleanup.js';
const sections = () => sanitizeContent({ sections: [
  { id: 'services', type: 'solution_grid', visible: true, data: { heading: 'Our Services' } },
  { id: 'custom-systems-preview', type: 'link_grid', visible: true, data: { heading: 'Built around your business.', items: [{ title: 'Customized systems', text: 'Software designed around your workflows.', icon: 'layers', url: '/custom-solutions', image: { mediaId: null, alt: '' } }], tone: 'light' } },
  { id: 'another', type: 'link_grid', visible: true, data: { heading: 'Other content' } },
] }, { sanitizeHtml: v => v }).content.sections;
test('hide redundant exact starter without mutating original or other sections', () => {
  const input = sections(); const original = structuredClone(input); const output = hideRedundantHomePreview(input);
  assert.deepEqual(input, original);
  assert.deepEqual(output, [original[0], { ...original[1], visible: false }, original[2]]);
  assert.deepEqual(hideRedundantHomePreview(output), output);
});
test('preserve customized starter and custom images and additional cards', () => {
  for (const edit of [s => s.data.heading = 'Custom heading', s => s.data.items[0].image.mediaId = 10, s => s.data.items.push({ ...s.data.items[0], title: 'ERP' }), s => s.data.items[0].text = 'My copy', s => s.data.tone = 'dark']) {
    const input = sections(); edit(input[1]); assert.deepEqual(hideRedundantHomePreview(input), input);
  }
});
test('keep preview when the main grid is absent or hidden', () => {
  const input = sections(); input[0].visible = false; assert.deepEqual(hideRedundantHomePreview(input), input);
  assert.deepEqual(hideRedundantHomePreview(input.slice(1)), input.slice(1));
});
