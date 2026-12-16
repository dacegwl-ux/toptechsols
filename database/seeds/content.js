// Seed content.
// Rules followed here (see MASTER_PROMPT.md and CONTENT_TODO.md):
//  - Only copy from the approved homepage reference / master prompt is published.
//  - No metrics, testimonials, prices, response-time promises, contact details or live links are invented.
//  - Anything that still needs a fact from the site owner is either left empty (and hidden by the
//    public site) or stored as a hidden / unpublished placeholder that is clearly labelled.

import { HOME_PACKAGES_SECTION, PACKAGES_PAGE } from './packages.js';
import { DESIGN_MEDIA, designPages } from './design.js';
import { leadPages } from './leads.js';
import { GROWTH_NAV, HOME_INDUSTRIES_SECTION, WORLDWIDE_SEO, growthPages } from './growth.js';
import { ABOUT, ABOUT_PAGE_HEADER, BRAND, FOOTER_BLURB, META, SEO, TEAM_MEMBERS, TEAM_SECTION } from './rebrand.js';

export { TEAM_MEMBERS };

const PLACEHOLDER = (what) => `<p><strong>[PLACEHOLDER — not published]</strong> ${what}</p>`;

const differentiators = {
  eyebrow: 'Why work with us?',
  heading: 'What Makes Us Different?',
  intro: 'A focused, reliable and client-friendly approach to deliver real results.',
  items: [
    { icon: 'handshake', title: 'Direct Communication', text: 'Clear, quick and transparent process.' },
    { icon: 'layers', title: 'Custom Solutions', text: 'Built around your business goals.' },
    { icon: 'star', title: 'Quality & Support', text: 'Clean, modern and well-maintained websites.' },
  ],
};

const processSteps = {
  eyebrow: 'Our process',
  heading: 'How We Work',
  intro: 'A simple and transparent process to turn your idea into a successful website.',
  steps: [
    { icon: 'messages', title: 'Discuss', text: 'Understand your goals and requirements.' },
    { icon: 'layers', title: 'Design', text: 'Create a modern and engaging design.' },
    { icon: 'code', title: 'Develop', text: 'Build a fast, secure and responsive website.' },
    { icon: 'rocket', title: 'Launch', text: 'Go live and support your business growth.' },
  ],
};

const tools = {
  heading: 'Tools We Use',
  intro: 'Modern and reliable tools to build high-quality, secure and scalable websites.',
};

const aboutIntro = {
  eyebrow: ABOUT.eyebrow,
  heading: ABOUT.heading,
  body: ABOUT.body,
  points: [{ text: 'Business-focused development' }, { text: 'Clean and modern design approach' }, { text: 'Reliable and transparent communication' }],
  image: { mediaId: null, alt: '' },
};

const quoteSection = {
  eyebrow: 'Get a free quote',
  heading: 'Let’s Discuss Your Project',
  intro: 'Tell us what you need, and we’ll get back to you with a tailored proposal.',
  submitLabel: 'Get My Free Quote',
};

const ctaBanner = {
  heading: 'Let’s Discuss Your Project',
  text: 'Tell us what you need, and we’ll get back to you with a tailored proposal.',
  cta: { label: 'Get a Free Quote', url: '/contact' },
};

export const seedMedia = [
  {
    key: 'hero',
    file: 'web-development-hero.webp',
    title: 'Web development illustration',
    alt: 'Illustration of a laptop and a phone on a desk displaying a website design',
  },
  {
    key: 'ecommerce',
    file: 'ecommerce-service.webp',
    title: 'E-commerce illustration (conceptual)',
    alt: 'Conceptual illustration of an online store shown on a laptop and a phone',
  },
  {
    key: 'responsive',
    file: 'responsive-design-showcase.webp',
    title: 'Responsive design illustration (conceptual)',
    alt: 'Conceptual illustration of a responsive website shown on a desktop monitor and a phone',
  },
  ...DESIGN_MEDIA,
];

export const seedSettings = {
  brand: {
    ...BRAND,
    logoMediaId: null,
    faviconMediaId: null,
  },
  seo: {
    baseUrl: '',
    defaultTitle: WORLDWIDE_SEO.defaultTitle,
    titleTemplate: SEO.titleTemplate,
    defaultDescription: WORLDWIDE_SEO.defaultDescription,
    defaultOgMediaId: null,
    robotsPolicy: 'index',
  },
  layout: {
    headerCtaLabel: 'Get a Quote',
    headerCtaUrl: '/#quote',
    footerBlurb: FOOTER_BLURB,
    footerConnectHeading: 'Let’s Connect',
    footerNote: '',
  },
  quoteForm: {
    projectTypes: ['Website Development', 'UI/UX Design', 'E-commerce Solutions', 'Website Maintenance', 'Other'],
    // Intake choices only — these are NOT published prices. Currency and ranges must be confirmed (CONTENT_TODO.md).
    budgetRanges: ['Not sure yet', 'Under $500', '$500–$1,000', '$1,000–$3,000', '$3,000+', 'Custom'],
    timelines: ['As soon as possible', 'Within 1 month', '1–3 months', 'Flexible'],
    privacyNote: 'Your details are stored so we can respond to your enquiry.',
    successMessage: 'Thank you — your request has been received. We’ll get back to you with a tailored proposal.',
  },
};

export const seedServices = [
  {
    title: 'Full Stack Web Development',
    slug: 'website-development',
    icon: 'monitor-code',
    summary: 'Custom, scalable and high-performance websites and web apps — front end to back end.',
    detailsHtml:
      '<p>Website Development means planning and building a website for your business from the ground up: custom, scalable and high-performance.</p><p>Every website follows the same four steps — Discuss, Design, Develop and Launch — and is built to be fast, secure and responsive on phones, tablets and desktops.</p>',
  },
  {
    title: 'UI/UX Design',
    slug: 'ui-ux-design',
    icon: 'pen-tool',
    summary: 'Modern, user-friendly and conversion-focused designs.',
    detailsHtml:
      '<p>UI/UX Design covers how your website looks (the user interface) and how easy it is to use (the user experience).</p><p>The goal is a modern, user-friendly and conversion-focused design, built around your business goals.</p>',
  },
  {
    title: 'E-commerce Solutions',
    slug: 'e-commerce-solutions',
    icon: 'shopping-cart',
    summary: 'Online stores that sell more and grow your brand.',
    detailsHtml:
      '<p>E-commerce Solutions are online stores that let your customers browse and buy from you on the web.</p><p>The store is planned around your products and your business goals.</p>',
  },
  {
    title: 'Website Maintenance',
    slug: 'website-maintenance',
    icon: 'rocket',
    summary: 'Updates, security and ongoing support.',
    detailsHtml:
      '<p>Website Maintenance keeps a website working well after launch: updates, security and ongoing support.</p><p>The exact maintenance arrangement is agreed based on what your website needs.</p>',
  },
];

// Answers are deliberately free of prices, durations and guarantees. Confirm or refine them before launch.
export const seedFaqs = [
  {
    question: 'How much does a website cost?',
    icon: 'badge-dollar',
    answerHtml:
      '<p>The cost depends on the scope of the project: the number of pages, the features you need and the complexity of the design. There is no fixed price list — send your requirements through the quote form and you will receive a tailored quote for your project.</p>',
  },
  {
    question: 'How long does it take to build a website?',
    icon: 'clock',
    answerHtml:
      '<p>The timeline depends on the size of the project, the features involved and how quickly content and feedback are available. A realistic schedule is agreed with you before work begins.</p>',
  },
  {
    question: 'Do you offer revisions?',
    icon: 'layers',
    answerHtml:
      '<p>Yes. Revisions are part of the design and development process. The number and scope of revision rounds are agreed in your proposal before the project starts.</p>',
  },
  {
    question: 'Do you provide website maintenance and support?',
    icon: 'headset',
    answerHtml:
      '<p>Yes. Website Maintenance is one of our services and covers updates, security and ongoing support. The exact arrangement is agreed based on what your website needs.</p>',
  },
];

export const seedTools = [
  { label: 'VS Code', logoKey: 'vscode' },
  { label: 'React', logoKey: 'react' },
  { label: 'Node.js', logoKey: 'nodejs' },
  { label: 'MariaDB', logoKey: 'mariadb' },
  { label: 'Express', logoKey: 'express' },
  { label: 'Tailwind CSS', logoKey: 'tailwindcss' },
  { label: 'Figma', logoKey: 'figma' },
  { label: 'GitHub', logoKey: 'github' },
];

// Project NAMES are approved. Screenshots, case-study facts, technology tags and live URLs are not yet
// supplied, so they are left empty and each detail page is marked noindex until real content is added.
export const seedProjects = [
  { name: 'Bellavista Restaurant', slug: 'bellavista-restaurant', category: 'Restaurant Website' },
  { name: 'UzEngu – English Learning', slug: 'uzengu-english-learning', category: 'Education Website' },
  { name: 'IQRA Signature Salon', slug: 'iqra-signature-salon', category: 'Salon & Booking Website' },
];

export const seedNavigation = [
  ['header', 'Home', '/'],
  ['header', 'About', '/about'],
  ['header', 'Services', '/services'],
  ['header', 'Packages', '/packages'],
  ['header', 'Portfolio', '/portfolio'],
  ['header', 'FAQ', '/#faq'],
  ['header', 'Contact', '/contact'],
  ['footer_quick', 'Home', '/'],
  ['footer_quick', 'About', '/about'],
  ['footer_quick', 'Services', '/services'],
  ['footer_quick', 'Portfolio', '/portfolio'],
  ['footer_quick', 'FAQ', '/#faq'],
  ['footer_quick', 'Contact', '/contact'],
  ...GROWTH_NAV,
  ['footer_quick', 'Packages', '/packages'],
  ['footer_services', 'Full Stack Development', '/services/website-development'],
  ['footer_services', 'UI/UX Design', '/services/ui-ux-design'],
  ['footer_services', 'E-commerce', '/services/e-commerce-solutions'],
  ['footer_services', 'Website Maintenance', '/services/website-maintenance'],
  ['footer_legal', 'Privacy Notice', '/privacy'],
];

// URLs are intentionally empty and unverified: nothing is shown publicly until a real URL is added AND marked verified.
export const seedSocial = [
  { platform: 'fiverr', label: 'Fiverr' },
  { platform: 'linkedin', label: 'LinkedIn' },
  { platform: 'github', label: 'GitHub' },
  { platform: 'youtube', label: 'YouTube' },
  { platform: 'instagram', label: 'Instagram' },
  { platform: 'facebook', label: 'Facebook' },
  { platform: 'whatsapp', label: 'WhatsApp' },
];

export function seedPages(media) {
  return [
    {
      slug: 'home',
      title: 'Home',
      publish: true,
      metaTitle: WORLDWIDE_SEO.homeMetaTitle,
      metaDescription: WORLDWIDE_SEO.homeMetaDescription,
      sections: [
        {
          id: 'hero',
          type: 'hero',
          data: {
            eyebrow: 'Still Don’t Have a Website?',
            titleLine: 'Your Next Customer / Is Looking Online.',
            titleAccent: 'Be Their First Choice in 2027.',
            paragraph: 'Build a stronger digital presence with professional websites, targeted digital marketing, custom software, and AI automation. We create solutions around your business goals to help you reach customers, improve operations, and support growth. Discuss your project with us for a tailored plan and quote.',
            primaryCta: { label: 'Get My Website Quote', url: '/#quote' },
            secondaryCta: { label: 'See What We Can Build', url: '/services' },
            note: 'Tell us about your business. Get a clear plan, timeline, and price before you commit.',
            image: { mediaId: media.hero ?? null, alt: 'Illustration of a laptop and a phone on a desk displaying a website design' },
            imageMode: 'illustration',
            comparison: {
              enabled: false,
              beforeLabel: 'Before',
              afterLabel: 'After',
              caption: 'Conceptual demo — an illustration of a redesign, not a real client result.',
              beforeImage: { mediaId: null, alt: '' },
              afterImage: { mediaId: null, alt: '' },
            },
          },
        },
        {
          id: 'capabilities',
          type: 'capabilities',
          data: {
            items: [
              { icon: 'monitor-code', title: 'Full Stack Development', text: 'Front end, back end & databases' },
              { icon: 'layers', title: 'Modern UI/UX', text: 'User-friendly designs' },
              { icon: 'shopping-cart', title: 'E-commerce', text: 'Sell more online' },
              { icon: 'headset', title: 'Ongoing Support', text: 'Reliable & long-term' },
            ],
          },
        },
        {
          id: 'services',
          type: 'services',
          data: { eyebrow: 'What we do', heading: 'Our Services', intro: 'Get your customized solutions — complete web solutions to take your business online.' },
        },
        HOME_PACKAGES_SECTION,
        HOME_INDUSTRIES_SECTION,
        {
          id: 'portfolio',
          type: 'projects',
          data: {
            eyebrow: 'Featured projects',
            heading: 'Our Recent Work',
            intro: 'A selection of our recent work for different businesses.',
            mode: 'featured',
            cta: { label: 'View All Projects', url: '/portfolio' },
          },
        },
        { id: 'why', type: 'differentiators', data: differentiators },
        { id: 'process', type: 'process', data: processSteps },
        { id: 'tools', type: 'tools', data: tools },
        { id: 'about', type: 'about', data: { ...aboutIntro, cta: { label: ABOUT.ctaLabel, url: '/about' } } },
        TEAM_SECTION,
        { id: 'quote', type: 'quote', data: quoteSection },
        {
          id: 'faq',
          type: 'faq',
          data: {
            eyebrow: 'FAQ',
            heading: 'Frequently Asked Questions',
            intro: 'Quick answers to common questions about our services, pricing, and ongoing support.',
            // The reference shows "Quick Response — We usually reply within 24 hours". That promise is unverified,
            // so it is not published; add it here only once it is confirmed (CONTENT_TODO.md).
            assurances: [
              { icon: 'handshake', title: 'Direct Communication', text: 'Clear, quick and transparent process.' },
              { icon: 'shield-check', title: 'No Obligation', text: 'Get expert advice and a clear quote.' },
              { icon: 'layers', title: 'Tailored Solutions', text: 'A plan that fits your business goals.' },
            ],
          },
        },
      ],
    },
    {
      slug: 'about',
      title: 'About',
      publish: true,
      metaDescription: META.about.metaDescription,
      sections: [
        { id: 'header', type: 'page_header', data: ABOUT_PAGE_HEADER },
        { id: 'intro', type: 'about', data: { ...aboutIntro, eyebrow: '', cta: { label: 'Get a Free Quote', url: '/contact' } } },
        TEAM_SECTION,
        {
          id: 'background',
          type: 'rich_text',
          visible: false,
          data: {
            heading: 'Our background',
            html: PLACEHOLDER(
              'Add a factual biography here: background, experience, expertise and the kind of projects you take on. This section is hidden until you edit it, switch it on and publish.',
            ),
          },
        },
        { id: 'why', type: 'differentiators', data: differentiators },
        { id: 'process', type: 'process', data: processSteps },
        { id: 'tools', type: 'tools', data: tools },
        { id: 'cta', type: 'cta_banner', data: ctaBanner },
      ],
    },
    {
      slug: 'services',
      title: 'Services',
      publish: true,
      metaDescription: META.services.metaDescription,
      sections: [
        {
          id: 'header',
          type: 'page_header',
          data: { eyebrow: 'What we do', heading: 'Our Services', intro: 'Get your customized solutions — complete web solutions to take your business online.' },
        },
        { id: 'details', type: 'services_detail', data: { eyebrow: '', heading: '', intro: '' } },
        { id: 'process', type: 'process', data: processSteps },
        { id: 'cta', type: 'cta_banner', data: ctaBanner },
      ],
    },
    {
      slug: 'portfolio',
      title: 'Portfolio',
      publish: true,
      metaDescription: META.portfolio.metaDescription,
      sections: [
        { id: 'header', type: 'page_header', data: { eyebrow: 'Portfolio', heading: 'Our Recent Work', intro: 'A selection of our recent work for different businesses.' } },
        { id: 'projects', type: 'projects', data: { eyebrow: '', heading: '', intro: '', mode: 'all', cta: { label: '', url: '' } } },
        { id: 'cta', type: 'cta_banner', data: ctaBanner },
      ],
    },
    {
      slug: 'contact',
      title: 'Contact',
      publish: true,
      metaDescription: 'Request a free quote for your website project. Tell us what you need and we’ll get back to you with a tailored proposal.',
      sections: [
        {
          id: 'header',
          type: 'page_header',
          data: { eyebrow: 'Contact', heading: 'Get a Free Quote', intro: 'Tell us what you need, and we’ll get back to you with a tailored proposal.' },
        },
        { id: 'details', type: 'contact_details', data: { heading: 'Contact details', intro: '' } },
        { id: 'quote', type: 'quote', data: { ...quoteSection, eyebrow: 'Quote request' } },
      ],
    },
    {
      slug: 'privacy',
      title: 'Privacy Notice',
      publish: true,
      // Kept out of search results until the owner has completed and approved the notice.
      noindex: true,
      metaDescription: 'How this website handles the information you submit through the quote form.',
      sections: [
        {
          id: 'header',
          type: 'page_header',
          data: { eyebrow: 'Privacy', heading: 'Privacy Notice', intro: 'How this website handles the information you send through the quote form.' },
        },
        {
          id: 'notice',
          type: 'rich_text',
          data: {
            heading: '',
            html: [
              '<p><strong>Pre-launch draft.</strong> This notice describes how the website works technically. The data controller’s identity and contact details, the retention period and the legal basis for processing will be added before the website is launched.</p>',
              '<h2>What information is collected</h2>',
              '<p>When you send the quote form, the website stores the details you enter: your full name, email address, phone number (if you provide one), project type, budget range and expected launch (if you choose them) and your project details.</p>',
              '<p>To help prevent spam and abuse, the website also stores the time of the request, the browser type and a one-way hashed (non-reversible) form of your IP address.</p>',
              '<h2>How the information is used</h2>',
              '<p>The information is used to review your request and respond to you about your project. Quote requests are not published and can only be viewed by authorised administrators of this website after signing in.</p>',
              '<h2>Cookies</h2>',
              '<p>Visiting the public website does not set any tracking cookies. A single essential cookie is used only for administrators who sign in to manage the website.</p>',
              '<h2>Your choices</h2>',
              '<p>You can ask for your enquiry to be corrected or deleted. Use the contact page to get in touch.</p>',
            ].join(''),
          },
        },
      ],
    },
    {
      slug: 'terms',
      title: 'Terms',
      publish: false,
      noindex: true,
      sections: [
        { id: 'header', type: 'page_header', data: { eyebrow: 'Terms', heading: 'Terms', intro: '' } },
        {
          id: 'body',
          type: 'rich_text',
          data: {
            heading: '',
            html: PLACEHOLDER('Terms have not been approved. This page is unpublished and is not reachable on the public website until you add approved content and publish it.'),
          },
        },
      ],
    },
    ...growthPages(),
    PACKAGES_PAGE,
    ...designPages(media),
    ...leadPages(),
  ];
}
