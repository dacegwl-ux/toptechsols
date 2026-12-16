// Plain-language versions of homepage copy that read as generic marketing filler.
// Only text that still matches the original word for word is replaced, so admin edits are kept.
export const PLAIN_COPY = {
  'Tell us what’s holding your business back. Our experts understand your challenges, develop intelligent solutions and help your business grow through technology.':
    'Tell us what’s holding your business back. We’ll work through the problem with you and build the website or software that solves it.',
  'We combine thoughtful design, full-stack development and intelligent automation to create digital solutions tailored to your business. From customer-facing websites to complex business applications, we build technology that simplifies operations, enhances user experiences and supports long-term growth.':
    'We design and build websites, web applications and automations for businesses. Whether you need a customer-facing website or an internal system, we build it around how your business works and keep it easy to extend as you grow.',
  'We create fast, responsive websites and intuitive applications that engage users, strengthen your digital presence and turn visitors into customers.':
    'We build fast, responsive websites and easy-to-use applications that help visitors find what they need and get in touch.',
  'Fast, responsive websites and intuitive applications.\nDesigned to engage users and turn visitors into customers.':
    'Fast, responsive websites and easy-to-use applications.\nBuilt to turn visitors into enquiries.',
  'Connected & Intelligent Systems': 'Connected, Automated Systems',
  'We connect applications, databases and business workflows through seamless integrations and intelligent automation, reducing manual work and improving efficiency.':
    'We connect your applications, databases and workflows, and automate repetitive tasks so your team spends less time on manual work.',
  'Applications, databases and workflows connected.\nIntelligent automation that reduces manual work.':
    'Applications, databases and workflows connected.\nAutomation that takes over repetitive tasks.',
  'We develop secure, flexible software and powerful management dashboards that give your team control and evolve alongside your business.':
    'We build secure, flexible software and management dashboards that give your team control and can be extended as your business changes.',
  'Tailored to your business': 'Built around how you work',
  'Solutions shaped around how your business works, not one-size-fits-all templates.': 'Software shaped around your processes, not a one-size-fits-all template.',
  'Thoughtful design and full-stack development, from the interface to the database.': 'Design and full-stack development in one place, from the interface to the database.',
  'Built for long-term growth': 'Easy to extend later',
  'Technology that simplifies operations and keeps up as your business grows.': 'Code and structure that can be extended as your business changes.',
};
const swap = (value) => {
  if (typeof value === 'string') return Object.hasOwn(PLAIN_COPY, value) ? PLAIN_COPY[value] : value;
  if (Array.isArray(value)) return value.map(swap);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, swap(v)]));
  return value;
};
export function plainCopy(sections) { return swap(sections); }
