// Website packages: static vs dynamic. Prices are deliberately not set — each package shows
// "Custom quote" until the owner enters real prices in Admin → Pages → (Home or Packages) → Packages.

const contactCta = (name) => ({ ctaLabel: 'Get a Free Quote', ctaUrl: '/contact', name });

export const PACKAGE_ITEMS = [
  {
    group: 'static',
    ...contactCta('Landing Page'),
    tagline: 'A single, focused page for a product, campaign, event or new business.',
    price: 'Custom quote',
    priceNote: '',
    features: [
      'One-page responsive website',
      'Custom design in your brand colours',
      'Contact or enquiry form',
      'WhatsApp and social media links',
      'Basic on-page SEO setup',
      'Fast loading on phones and computers',
    ].join('\n'),
    highlighted: false,
  },
  {
    group: 'static',
    ...contactCta('Business Website'),
    tagline: 'A professional multi-page website to present your business and services.',
    price: 'Custom quote',
    priceNote: '',
    features: [
      'Multi-page website (Home, About, Services, Contact and more)',
      'Custom responsive design',
      'Contact form and Google Maps',
      'On-page SEO and sitemap',
      'Image optimisation for speed',
      'Social media integration',
    ].join('\n'),
    highlighted: true,
  },
  {
    group: 'static',
    ...contactCta('Premium Static Website'),
    tagline: 'A larger, design-led website with extra polish and content.',
    price: 'Custom quote',
    priceNote: '',
    features: [
      'Everything in Business Website',
      'More pages and custom sections',
      'Subtle animations and interactions',
      'Portfolio or gallery pages',
      'Structured data for search engines',
      'Performance and accessibility tuning',
    ].join('\n'),
    highlighted: false,
  },
  {
    group: 'dynamic',
    ...contactCta('CMS Website'),
    tagline: 'Update your own content — pages, images, services and blog — from an admin panel.',
    price: 'Custom quote',
    priceNote: '',
    features: [
      'Admin panel to edit content yourself',
      'Blog or news section',
      'Database-driven pages',
      'Media library for images',
      'Contact and quote forms saved to the database',
      'User roles for your team',
    ].join('\n'),
    highlighted: true,
  },
  {
    group: 'dynamic',
    ...contactCta('E-commerce Store'),
    tagline: 'Sell products online with a secure cart, checkout and order management.',
    price: 'Custom quote',
    priceNote: '',
    features: [
      'Product catalogue with categories and search',
      'Cart and secure checkout',
      'Online payment gateway integration',
      'Order, stock and customer management',
      'Discounts and email notifications',
      'Admin dashboard',
    ].join('\n'),
    highlighted: false,
  },
  {
    group: 'dynamic',
    ...contactCta('Custom Web Application'),
    tagline: 'Full stack development for booking systems, portals, dashboards and other custom tools.',
    price: 'Custom quote',
    priceNote: '',
    features: [
      'Full stack development — front end, back end and database',
      'User accounts and logins',
      'Dashboards and reports',
      'APIs and third-party integrations',
      'Booking, membership or portal features',
      'Secure, scalable architecture',
    ].join('\n'),
    highlighted: false,
  },
];

const BASE = {
  staticLabel: 'Static Websites',
  staticIntro: 'Fast, secure websites with fixed content — ideal for presenting your business. Content updates are handled by us.',
  dynamicLabel: 'Dynamic Websites',
  dynamicIntro: 'Database-powered websites with an admin panel — update content yourself, sell online or run custom features.',
  items: PACKAGE_ITEMS,
};

export const HOME_PACKAGES_SECTION = {
  id: 'packages',
  type: 'packages',
  visible: true,
  data: { eyebrow: 'Packages', heading: 'Choose Your Website Package', intro: 'Get your customized solutions — static or dynamic, built around your business goals.', ...BASE },
};

export const PACKAGES_PAGE = {
  slug: 'packages',
  title: 'Website Packages',
  system: false,
  publish: true,
  metaTitle: 'Website Packages — Static & Dynamic Websites | TopTechSolutions',
  metaDescription:
    'Website packages for every business: static websites (landing page, business website, premium) and dynamic websites (CMS, e-commerce, custom web applications). Get a custom quote.',
  sections: [
    {
      id: 'header',
      type: 'page_header',
      data: {
        eyebrow: 'Packages',
        heading: 'Website Packages',
        intro: 'Static and dynamic website packages. Get your customized solutions — every package is tailored to your business.',
      },
    },
    { id: 'packages', type: 'packages', data: { eyebrow: '', heading: '', intro: '', ...BASE } },
    {
      id: 'faq',
      type: 'faq',
      data: { eyebrow: 'FAQ', heading: 'Frequently Asked Questions', intro: 'Quick answers to common questions about our services, pricing, and ongoing support.', assurances: [] },
    },
    {
      id: 'cta',
      type: 'cta_banner',
      data: {
        heading: 'Not sure which package you need?',
        text: 'Consult free before failure — tell us about your business and we’ll recommend the right solution.',
        cta: { label: 'Get a Free Quote', url: '/contact' },
      },
    },
  ],
};

export const PACKAGES_NAV = [
  ['header', 'Packages', '/packages'],
  ['footer_quick', 'Packages', '/packages'],
];
