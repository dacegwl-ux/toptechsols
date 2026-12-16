import { isDeepStrictEqual } from 'node:util';
import { sanitizeContent } from '../../../shared/sections.js';

// Match the exact starter section created by the managed-redesign upgrade.
// Do not remove customized sections or force a runtime override of admin visibility.
const starter = sanitizeContent({ sections: [{
  id: 'custom-systems-preview', type: 'link_grid', visible: true,
  data: {
    eyebrow: '', heading: 'Built around your business.', intro: '', tone: 'light',
    items: [{ title: 'Customized systems', text: 'Software designed around your workflows.', icon: 'layers', url: '/custom-solutions', image: { mediaId: null, alt: '' } }],
    cta: { label: '', url: '' },
  },
}] }, { sanitizeHtml: value => value }).content.sections[0];

const serviceTypes = new Set(['solution_grid', 'services', 'services_detail']);
export function hideRedundantHomePreview(sections) {
  if (!sections.some(s => s.visible !== false && serviceTypes.has(s.type))) return sections;
  return sections.map(s => isDeepStrictEqual(s, starter) ? { ...s, visible: false } : s);
}
