// TopTechSolutions layout (approved HTML design): images, services, industries, portfolio, blog and stack.
// Used by the seed (new pages, images) and by the one-time upgrade that applies the layout to existing sites.

const p = (t) => `<p>${t}</p>`;
const h2 = (t) => `<h2>${t}</h2>`;
const ul = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

/* ------------------------------------------------------------------ */
/* Images (files in database/seeds/assets/design). Titles are unique:   */
/* the seed uses them to import each image only once.                   */
/* ------------------------------------------------------------------ */
const img = (key, title, alt) => ({ key: `d_${key}`, file: `design/${key}.webp`, title: `Design: ${title}`, alt });
export const DESIGN_MEDIA = [
  img('hero', 'hero — developer at coding screens', 'Software developer working with multiple coding screens'),
  img('s0', 'service — custom software development', 'Laptop showing code beside an AI chip illustration'),
  img('s1', 'service — web application development', 'Web application dashboards on tablets'),
  img('s2', 'service — mobile app development', 'Hand holding a smartphone showing a mobile app'),
  img('s3', 'service — cloud & DevOps', 'Cloud icon above server racks'),
  img('s4', 'service — AI & automation', 'Glowing AI chip on a circuit board'),
  img('s5', 'service — IT consulting & support', 'Consultant reviewing data with a client'),
  img('i0', 'industry — fintech', 'Banking app on a smartphone'),
  img('i1', 'industry — healthcare', 'Doctor with a digital health icon'),
  img('i2', 'industry — education', 'Graduation cap on a stack of books'),
  img('i3', 'industry — e-commerce', 'Shopping cart on a laptop screen beside parcels'),
  img('i4', 'industry — manufacturing', 'Robotic arm in a factory'),
  img('i5', 'industry — travel & hospitality', 'Aeroplane taking off above suitcases'),
  img('p0', 'project — UzEngu mockup', 'UzEngu conceptual mockup on a laptop (illustrative, not a live screenshot)'),
  img('p1', 'project — Lernede mockup', 'Lernede conceptual mockup on a laptop (illustrative, not a live screenshot)'),
  img('p2', 'project — Vekzors mockup', 'Vekzors conceptual mockup on a laptop (illustrative, not a live screenshot)'),
  img('d0', 'process — discover', 'Two people discussing requirements at a desk'),
  img('d1', 'process — design', 'Hand sketching website wireframes'),
  img('d2', 'process — develop', 'Laptop showing code on a desk'),
  img('d3', 'process — deliver', 'Rocket launching into a blue sky'),
  img('team', 'about — team at work', 'Illustrative image of a software development team at work'),
  img('cta', 'call to action — handshake', 'Two people shaking hands across a desk'),
  img('b0', 'blog — scalable web applications', 'Code editor showing a web application'),
  img('b1', 'blog — custom web app', 'Laptop showing a business dashboard'),
  img('b2', 'blog — cloud solutions', 'Cloud symbol above a data centre'),
];

/* ------------------------------------------------------------------ */
/* Services                                                             */
/* ------------------------------------------------------------------ */
const serviceHtml = (intro, items) =>
  p(intro) +
  h2('What we can deliver') +
  ul(items) +
  h2('How we work') +
  p(
    'Every project follows four steps — <strong>Discover</strong>, <strong>Design</strong>, <strong>Develop</strong> and <strong>Deliver</strong>. We start with your requirements, define a practical scope and select technologies appropriate to your needs.',
  );

export const DESIGN_SERVICES = [
  {
    slug: 'custom-software-development',
    title: 'Custom Software Development',
    icon: 'code',
    image: 'd_s0',
    summary: 'Build reliable applications, APIs and business systems around your workflows.',
    items: ['Requirements discovery', 'Backend architecture', 'API integrations', 'Testing and deployment'],
  },
  {
    slug: 'web-application-development',
    title: 'Web Application Development',
    icon: 'monitor-code',
    image: 'd_s1',
    summary: 'Full stack, responsive websites and web applications that connect customers with your business.',
    items: ['React interfaces', 'Server-side development', 'SEO and performance', 'Content management'],
  },
  {
    slug: 'mobile-app-development',
    title: 'Mobile App Development',
    icon: 'smartphone',
    image: 'd_s2',
    summary: 'Connected mobile experiences for Android and iOS.',
    items: ['Mobile interfaces', 'Authentication', 'Backend integration', 'Device testing'],
  },
  {
    slug: 'cloud-devops',
    title: 'Cloud & DevOps',
    icon: 'globe',
    image: 'd_s3',
    summary: 'Deploy and maintain scalable applications with reliable infrastructure.',
    items: ['Deployment pipelines', 'Cloud hosting', 'Backups', 'Monitoring'],
  },
  {
    slug: 'ai-automation',
    title: 'AI & Automation',
    icon: 'sparkles',
    image: 'd_s4',
    summary: 'Streamline repetitive tasks and integrate intelligent features where they add value.',
    items: ['Workflow automation', 'AI integrations', 'Data processing', 'Human review'],
  },
  {
    slug: 'it-consulting-support',
    title: 'IT Consulting & Support',
    icon: 'headset',
    image: 'd_s5',
    summary: 'Make informed technology decisions and keep your software maintained.',
    items: ['Technical assessment', 'Security updates', 'Performance review', 'Ongoing support'],
  },
].map((s) => ({ ...s, detailsHtml: serviceHtml(s.summary, s.items) }));

// Earlier services are kept as drafts (not deleted) and their addresses redirect to the closest new service.
export const SERVICE_REDIRECTS = [
  ['/services/website-development', '/services/web-application-development'],
  ['/services/ui-ux-design', '/services/web-application-development'],
  ['/services/e-commerce-solutions', '/services/web-application-development'],
  ['/services/website-maintenance', '/services/it-consulting-support'],
];
export const OLD_SERVICE_SLUGS = SERVICE_REDIRECTS.map(([from]) => from.replace('/services/', ''));

/* ------------------------------------------------------------------ */
/* Industries (home cards). Four link to existing industry pages.       */
/* ------------------------------------------------------------------ */
export const DESIGN_INDUSTRIES = [
  { title: 'Fintech', icon: 'lock', image: 'd_i0', url: '/fintech-software-development', text: 'Secure customer portals, reporting and financial workflows.' },
  {
    title: 'Healthcare',
    icon: 'shield-check',
    image: 'd_i1',
    url: '/healthcare-clinic-website-design',
    text: 'Practice websites, appointment workflows and accessible patient interfaces.',
  },
  { title: 'Education', icon: 'file-text', image: 'd_i2', url: '/education-website-development', text: 'Learning platforms, courses, student and teacher dashboards.' },
  { title: 'E-commerce', icon: 'shopping-cart', image: 'd_i3', url: '/ecommerce-website-development', text: 'Product catalogs, online stores and checkout integrations.' },
  { title: 'Manufacturing', icon: 'wrench', image: 'd_i4', url: '/manufacturing-website-development', text: 'Business websites, product catalogs and operational dashboards.' },
  { title: 'Travel & Hospitality', icon: 'globe', image: 'd_i5', url: '/hotel-travel-website-design', text: 'Travel portals, menus, booking enquiries and customer journeys.' },
];

const CTA = {
  heading: 'Let’s build something great together',
  text: 'Tell us about your idea and explore the right technical approach.',
  cta: { label: 'Get in touch', url: '/contact' },
};
export const designCta = (media) => ({ ...CTA, image: { mediaId: media.d_cta ?? null, alt: '' } });

const industryPage = (media, { slug, title, short, image, intro, meta, needs }) => ({
  slug,
  title,
  publish: true,
  system: false,
  metaDescription: meta,
  sections: [
    { id: 'header', type: 'page_header', data: { eyebrow: 'Industries', heading: title, intro } },
    {
      id: 'details',
      type: 'image_text',
      data: {
        heading: `Digital solutions for ${short}`,
        html:
          p(intro) +
          ul(needs) +
          p('We start with your requirements, define a practical scope and select technologies appropriate to your needs. We work remotely with businesses worldwide.') +
          p('<a href="/contact">Discuss your requirements →</a>'),
        image: { mediaId: media[image] ?? null, alt: '' },
        imageSide: 'left',
      },
    },
    { id: 'services', type: 'services', data: { eyebrow: 'What we do', heading: 'Our Services', intro: 'Get your customized solutions.' } },
    { id: 'cta', type: 'cta_banner', data: designCta(media) },
  ],
});

/* ------------------------------------------------------------------ */
/* Blog                                                                  */
/* ------------------------------------------------------------------ */
export const ARTICLES = [
  {
    slug: 'building-scalable-web-applications',
    title: 'Building Scalable Web Applications',
    category: 'Development',
    image: 'd_b0',
    intro: 'How to plan a web application that keeps working well as your users and data grow.',
    html:
      p(
        'A scalable application starts with a clear understanding of its users and business workflows. Separate the user interface, application logic and data access so each layer can evolve independently.',
      ) +
      h2('Practical considerations') +
      p(
        'Use caching only where measurements show a benefit. Design database indexes around actual queries, validate inputs at the API boundary, and monitor latency and errors. Automated tests and repeatable deployments reduce the risk of changes.',
      ),
  },
  {
    slug: 'why-your-business-needs-a-custom-web-app',
    title: 'Why Your Business Needs a Custom Web App',
    category: 'Business',
    image: 'd_b1',
    intro: 'When spreadsheets, emails and repeated data entry slow you down, a focused custom app can help.',
    html:
      p(
        'A custom application can connect workflows that otherwise require spreadsheets, emails and repeated data entry. Start by identifying the most expensive manual tasks and define measurable goals.',
      ) +
      h2('Practical considerations') +
      p(
        'Build a focused first release rather than every possible feature. Gather feedback from real users, improve accessibility, and plan integrations and maintenance from the start.',
      ),
  },
  {
    slug: 'cloud-solutions-for-growing-businesses',
    title: 'Cloud Solutions for Growing Businesses',
    category: 'Cloud',
    image: 'd_b2',
    intro: 'Cloud hosting can make deployment and scaling easier — if the setup matches your workload and budget.',
    html:
      p(
        'Cloud hosting can make deployment and scaling easier, but the right architecture depends on your workload and budget. Begin with a simple hosting setup and a documented recovery plan.',
      ) +
      h2('Practical considerations') +
      p('Use least-privilege access, secure secrets, regular backups and monitoring. Review costs as traffic grows and test restoration before relying on backups in production.'),
  },
];

export const blogCards = (media) =>
  ARTICLES.map((a) => ({ icon: 'file-text', title: a.title, text: a.category, url: `/${a.slug}`, image: { mediaId: media[a.image] ?? null, alt: '' } }));

export const HOME_BLOG_SECTION = (media) => ({
  id: 'blog',
  type: 'link_grid',
  visible: true,
  data: {
    eyebrow: 'Blog',
    heading: 'Latest From Our Blog',
    intro: 'Practical insights on software development.',
    items: blogCards(media),
    cta: { label: 'All articles', url: '/blog' },
    tone: 'light',
  },
});

export function designPages(media) {
  const article = (a) => ({
    slug: a.slug,
    title: a.title,
    publish: true,
    system: false,
    metaDescription: a.intro,
    sections: [
      { id: 'header', type: 'page_header', data: { eyebrow: a.category, heading: a.title, intro: a.intro } },
      { id: 'cover', type: 'image_text', data: { heading: '', html: a.html, image: { mediaId: media[a.image] ?? null, alt: '' }, imageSide: 'right' } },
      {
        id: 'more',
        type: 'link_grid',
        data: {
          eyebrow: 'Keep reading',
          heading: 'More Articles',
          intro: '',
          items: blogCards(media).filter((c) => c.url !== `/${a.slug}`),
          cta: { label: 'All articles', url: '/blog' },
        },
      },
      { id: 'cta', type: 'cta_banner', data: designCta(media) },
    ],
  });
  return [
    {
      slug: 'blog',
      title: 'Blog',
      publish: true,
      system: false,
      metaTitle: 'Blog — Software Development Insights | TopTechSolutions',
      metaDescription: 'Ideas, guides and technology insights on web applications, custom software and cloud hosting from TopTechSolutions.',
      sections: [
        { id: 'header', type: 'page_header', data: { eyebrow: 'Blog', heading: 'Blog', intro: 'Ideas, guides and technology insights.' } },
        {
          id: 'articles',
          type: 'link_grid',
          data: { eyebrow: '', heading: 'Latest Articles', intro: '', items: blogCards(media), cta: { label: 'Website guides', url: '/guides' } },
        },
        { id: 'cta', type: 'cta_banner', data: designCta(media) },
      ],
    },
    ...ARTICLES.map(article),
    industryPage(media, {
      slug: 'fintech-software-development',
      title: 'Fintech Software & Website Development',
      short: 'Fintech',
      image: 'd_i0',
      intro: 'Secure customer portals, reporting and financial workflows.',
      meta: 'Fintech software and website development: secure customer portals, reporting dashboards and financial workflows. Remote, worldwide — TopTechSolutions.',
      needs: ['Secure customer portals and logins', 'Reporting dashboards', 'Financial workflow automation', 'Integrations with existing systems'],
    }),
    industryPage(media, {
      slug: 'manufacturing-website-development',
      title: 'Manufacturing Website & Software Development',
      short: 'Manufacturing',
      image: 'd_i4',
      intro: 'Business websites, product catalogs and operational dashboards.',
      meta: 'Websites and software for manufacturers: business websites, product catalogs and operational dashboards. Remote, worldwide — TopTechSolutions.',
      needs: ['Business website and product catalog', 'Enquiry and quote forms', 'Operational dashboards', 'Multi-language content'],
    }),
  ];
}

/* ------------------------------------------------------------------ */
/* Portfolio, stack, FAQs, navigation, settings                          */
/* ------------------------------------------------------------------ */
export const DESIGN_PROJECTS = [
  {
    slug: 'uzengu-english-learning',
    name: 'UzEngu – English Learning',
    category: 'Education Website',
    summary: 'English learning platform for Uzbek students.',
    image: 'd_p0',
    liveUrl: 'https://uzengu.com',
  },
  {
    slug: 'lernede',
    name: 'Lernede',
    category: 'Education Platform (Concept)',
    summary: 'German language learning platform concept.',
    image: 'd_p1',
    liveUrl: '',
  },
  {
    slug: 'vekzors',
    name: 'Vekzors',
    category: 'Manufacturing Website',
    summary: 'Custom sportswear and apparel manufacturing website.',
    image: 'd_p2',
    liveUrl: 'https://vekzors.com',
  },
];

export const DESIGN_TOOLS = [
  ['React', 'react'],
  ['Next.js', 'nextjs'],
  ['Node.js', 'nodejs'],
  ['Python', 'python'],
  ['MariaDB', 'mariadb'],
  ['Express', 'express'],
  ['Tailwind CSS', 'tailwindcss'],
  ['GitHub', 'github'],
  ['PostgreSQL', 'postgresql'],
  ['MongoDB', 'mongodb'],
];

export const DESIGN_FAQS = [
  { question: 'Do you work with international clients?', answerHtml: p('Yes. We collaborate remotely with businesses worldwide.'), icon: 'globe' },
  { question: 'Can you improve an existing website?', answerHtml: p('Yes. We can assess the current implementation and recommend improvements.'), icon: 'refresh' },
];

export const DESIGN_PROCESS = (media) => ({
  eyebrow: 'Our process',
  heading: 'Our Development Process',
  intro: '',
  steps: [
    { icon: 'messages', title: 'Discover', text: 'Understand goals and requirements.', image: { mediaId: media.d_d0 ?? null, alt: '' } },
    { icon: 'pen-tool', title: 'Design', text: 'Plan interfaces and user journeys.', image: { mediaId: media.d_d1 ?? null, alt: '' } },
    { icon: 'code', title: 'Develop', text: 'Build, test and iterate.', image: { mediaId: media.d_d2 ?? null, alt: '' } },
    { icon: 'rocket', title: 'Deliver', text: 'Launch and agree ongoing support.', image: { mediaId: media.d_d3 ?? null, alt: '' } },
  ],
});

export const DESIGN_NAV = {
  header: [
    ['Home', '/'],
    ['About Us', '/about'],
    ['Services', '/services'],
    ['Packages', '/packages'],
    ['Industries', '/industries'],
    ['Portfolio', '/portfolio'],
    ['Blog', '/blog'],
    ['Contact Us', '/contact'],
  ],
  footer_services: DESIGN_SERVICES.map((s) => [s.title, `/services/${s.slug}`]),
  footer_quick_add: [['Blog', '/blog']],
};

export const DESIGN_THEME = {
  from: { navy: '#0B1F3A', blue: '#1684E8', blueStrong: '#0B62CE', ice: '#EAF5FF' },
  to: { navy: '#0F4C5C', blue: '#118AA3', blueStrong: '#0E6E82', ice: '#EAF7FA' },
};

export const DESIGN_SETTINGS = {
  brandDescription: 'TopTechSolutions provides full stack software development and digital solutions for businesses worldwide.',
  footerBlurb: 'End-to-end software development and digital solutions.',
  projectTypes: [...DESIGN_SERVICES.map((s) => s.title), 'Website package (static / dynamic)', 'Other'],
};

export const DESIGN_HERO = {
  eyebrow: 'Bring your business online to survive in the future',
  titleLine: 'We build scalable software solutions',
  titleAccent: 'that drive business growth.',
  paragraph: 'From custom websites and mobile applications to intelligent automation, our full stack team turns ideas into secure, high-performance digital products.',
};

export const DESIGN_ABOUT = {
  eyebrow: 'About us',
  heading: 'Technology built around your business',
  body: 'TopTechSolutions creates modern, responsive and user-friendly digital products for businesses, institutions and brands. We focus on clean design, strong performance and direct communication.',
};

// Page titles that no longer repeat the breadcrumb. Applied only while the old heading is unchanged.
export const PAGE_TITLES = {
  about: {
    from: ['About TopTechSolutions'],
    heading: 'Who We Are',
    intro: 'A full stack development team building modern, reliable websites and software for businesses worldwide.',
  },
  services: { from: ['Our Services'], heading: 'What We Build', intro: 'Get your customized solutions — from websites and web apps to mobile, cloud and AI.' },
  packages: { from: ['Website Packages'], heading: 'Plans for Every Business' },
  industries: { from: ['Websites for Every Type of Business'], heading: 'Industries We Serve' },
  portfolio: { from: ['Our Recent Work'], heading: 'Our Work', intro: 'Selected projects and concepts we have designed and built.' },
  blog: { from: ['Blog'], heading: 'Insights & Articles', intro: 'Ideas, guides and technology insights from the TopTechSolutions team.' },
  contact: { from: [] },
};
