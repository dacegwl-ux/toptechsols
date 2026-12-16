// Defensive public rendering for older databases with the legacy duplicate label.
// Navigation order, publication, visibility and custom labels remain CMS-owned.
export function distinctHeaderLabels(links) {
  const isSolutions = item => String(item.label).trim().toLowerCase() === 'solutions';
  const hasSolutions = links.some(item => item.url === '/solutions' && isSolutions(item));
  return hasSolutions ? links.map(item => item.url === '/services' && isSolutions(item) ? {...item,label:'Services'} : item) : links;
}
