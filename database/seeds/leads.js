// Free audit, free consultation, digital marketing and practical guides.
// Used by the seed (new pages) and by the one-time upgrade that wires them into existing sites.
// Guides contain general, well-established practice only: no invented statistics, results or testimonials.

const p = (t) => `<p>${t}</p>`;
const h2 = (t) => `<h2>${t}</h2>`;
const h3 = (t) => `<h3>${t}</h3>`;
const ul = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const ol = (items) => `<ol>${items.map((i) => `<li>${i}</li>`).join('')}</ol>`;

const LEAD_CTA = {
  heading: 'Want an expert to look at your website?',
  text: 'Run the free instant check, or ask for a full manual audit with a clear, prioritised action plan.',
  cta: { label: 'Get a Free Website Audit', url: '/free-website-audit' },
};

/* ------------------------------------------------------------------ */
/* Guides                                                              */
/* ------------------------------------------------------------------ */
export const NEW_GUIDES = [
  {
    slug: 'how-to-rank-your-website-on-google',
    title: 'How to Improve Your Website and Rank Higher on Google',
    category: 'SEO',
    intro: 'A practical, step-by-step checklist for getting more of the right visitors from Google — without tricks.',
    meta: 'Practical SEO guide: keyword research, search intent, titles, content, internal links, page speed, Core Web Vitals, local SEO and measuring results in Search Console.',
    html:
      p(
        'Google ranks pages that answer a searcher’s question well, load quickly, work on phones and are trusted by other websites. There are no shortcuts that last, but there is a clear process. Work through these steps in order.',
      ) +
      h2('1. Choose the right keywords') +
      p(
        'List the questions and phrases your customers type into Google, for example “wedding photographer in Lahore” or “how much does a website cost”. Check them with free tools such as Google Search Console (the Queries tab), Google Trends and the “People also ask” box. Prefer specific phrases with clear intent over broad single words.',
      ) +
      h2('2. Match the search intent') +
      p(
        'Search the keyword yourself and look at the top results. If they are guides, write a guide; if they are product or service pages, create a service page. A page that does not match what searchers want rarely ranks, however well it is written.',
      ) +
      h2('3. Write titles and descriptions people want to click') +
      ul([
        'Put the main keyword near the start of the page title and keep it to roughly 50–60 characters.',
        'Write a meta description of about 120–160 characters that explains the benefit of clicking.',
        'Use one clear H1 heading per page and logical H2/H3 subheadings.',
      ]) +
      h2('4. Publish genuinely helpful content') +
      p(
        'Answer the question fully, in plain language, with real examples, steps, prices or comparisons where you can. Show who wrote it and why they know the subject. Update important pages when things change. Thin pages that repeat what everyone else says are unlikely to rank.',
      ) +
      h2('5. Link your pages together') +
      p(
        'Link from related pages using descriptive anchor text (for example “website maintenance checklist”, not “click here”). Internal links help Google discover pages and understand which ones matter most.',
      ) +
      h2('6. Make the site fast and mobile-friendly') +
      ul([
        'Aim for good Core Web Vitals: Largest Contentful Paint under 2.5 s, Interaction to Next Paint under 200 ms and Cumulative Layout Shift under 0.1.',
        'Compress and resize images (WebP or AVIF), and lazy-load images below the fold.',
        'Use HTTPS, a mobile viewport and readable text sizes on phones.',
      ]) +
      h2('7. Help Google understand your business') +
      ul([
        'Submit an XML sitemap in Google Search Console.',
        'Add structured data (schema.org) for your organisation, services, articles and FAQs.',
        'For local customers, create and complete a Google Business Profile and keep your name, address and phone consistent everywhere.',
      ]) +
      h2('8. Earn links and mentions') +
      p(
        'Links from relevant, reputable websites remain a strong signal. Earn them with useful content, partnerships, local directories, suppliers, industry associations and press mentions. Avoid buying links — it breaks Google’s spam policies and can lead to penalties.',
      ) +
      h2('9. Measure and improve') +
      p(
        'In Google Search Console, watch impressions, clicks, click-through rate and average position for each page. Pages with many impressions but few clicks usually need a better title and description; pages on positions 8–20 often need more depth and more internal links.',
      ) +
      p('SEO takes time — usually months, not days — and no one can honestly guarantee a #1 ranking. Consistent, helpful work is what compounds.'),
  },
  {
    slug: 'google-search-console-guide',
    title: 'Google Search Console: A Practical Step-by-Step Guide',
    category: 'Google Search Console',
    intro: 'Set up Search Console, read the reports that matter and fix indexing problems — in plain language.',
    meta: 'Step-by-step Google Search Console guide: verify your site, submit a sitemap, use the Performance report, URL Inspection, Pages (indexing) and Core Web Vitals reports.',
    html:
      p(
        'Google Search Console is Google’s free tool for website owners. It shows which searches bring people to your site, which pages are indexed and what problems Google found. Here is how to use it, step by step.',
      ) +
      h2('Step 1: Add and verify your website') +
      ol([
        'Go to search.google.com/search-console and sign in with a Google account.',
        'Choose a property type. A <strong>Domain</strong> property covers every version of your site (http, https, www and sub-domains) and is verified with a DNS TXT record at your domain provider. A <strong>URL-prefix</strong> property covers one exact address and can be verified with an HTML file, a meta tag, Google Analytics or Google Tag Manager.',
        'Follow the instructions and click Verify. DNS changes can take a little while to apply.',
      ]) +
      h2('Step 2: Submit your sitemap') +
      p(
        'Open <strong>Sitemaps</strong>, enter your sitemap address (often <code>sitemap.xml</code>) and click Submit. Search Console then reports whether it could read the sitemap and how many pages it found.',
      ) +
      h2('Step 3: Read the Performance report') +
      ul([
        '<strong>Clicks</strong> — how many times people clicked through to your site from Google.',
        '<strong>Impressions</strong> — how many times your pages appeared in results.',
        '<strong>CTR</strong> — clicks divided by impressions.',
        '<strong>Average position</strong> — the average ranking of your pages for those searches.',
      ]) +
      p(
        'Switch between the Queries, Pages, Countries and Devices tabs, and use the date filter’s Compare option to see what changed. Data usually appears with a delay of a day or two, and up to 16 months of history is kept.',
      ) +
      h3('Quick wins from this report') +
      ul([
        'Queries with high impressions and low CTR: rewrite the page title and meta description.',
        'Pages ranking around positions 8–20: improve the content and add internal links to them.',
        'Queries you did not expect: create a dedicated page that answers them properly.',
      ]) +
      h2('Step 4: Check indexing with URL Inspection') +
      p(
        'Paste any page address into the search bar at the top. You will see whether the page is on Google, when it was last crawled and which canonical URL Google chose. After publishing or fixing a page, click <strong>Request indexing</strong> to ask Google to recrawl it.',
      ) +
      h2('Step 5: Fix problems in the Pages report') +
      ul([
        '<strong>Not found (404)</strong> — fix broken links or redirect old addresses to the right page.',
        '<strong>Excluded by ‘noindex’ tag</strong> — remove the noindex tag if the page should be in Google.',
        '<strong>Duplicate without user-selected canonical</strong> — set a canonical URL on the preferred version.',
        '<strong>Crawled / Discovered – currently not indexed</strong> — usually a quality or importance signal: improve the content and link to it from other pages.',
      ]) +
      p('After fixing an issue, click <strong>Validate fix</strong> so Google rechecks the affected pages.') +
      h2('Step 6: Watch Core Web Vitals and security') +
      p(
        'The <strong>Core Web Vitals</strong> report groups pages as Good, Needs improvement or Poor, based on real visitors. <strong>Security issues</strong> and <strong>Manual actions</strong> should both say no issues detected — if not, fix them first.',
      ) +
      h2('A simple monthly routine') +
      ol([
        'Compare the last 28 days with the previous period in Performance.',
        'Review new issues in the Pages report.',
        'Request indexing for new or updated pages.',
        'Pick two pages to improve based on the data.',
      ]),
  },
  {
    slug: 'how-to-use-chatgpt-for-business',
    title: 'How to Use ChatGPT for Your Business',
    category: 'AI for Business',
    intro: 'Practical ways small businesses use ChatGPT to save time — with prompts, safeguards and limits to know.',
    meta: 'How to use ChatGPT for business: content, emails, customer support, summaries, planning and data analysis, with prompt tips and privacy and accuracy safeguards.',
    html:
      p(
        'ChatGPT is an AI assistant that can draft, summarise, explain and organise information in seconds. Used well, it saves hours every week. Used carelessly, it can produce confident mistakes. Here is how to get the benefits safely.',
      ) +
      h2('Useful everyday tasks') +
      ul([
        '<strong>Writing first drafts</strong> — emails, social posts, product descriptions, website copy and proposals that you then edit.',
        '<strong>Customer support</strong> — drafting replies and building an FAQ from common customer questions.',
        '<strong>Summaries</strong> — turning long documents, meeting notes or reports into short action lists.',
        '<strong>Planning</strong> — content calendars, project checklists, onboarding steps and standard operating procedures.',
        '<strong>Ideas</strong> — campaign angles, blog topics, names and offers to test.',
        '<strong>Spreadsheets and data</strong> — explaining formulas or analysing an uploaded file (on plans that support file uploads).',
      ]) +
      h2('How to write a good prompt') +
      p('Better instructions give better results. Include:') +
      ol([
        '<strong>Role</strong> — “Act as an experienced marketing copywriter.”',
        '<strong>Context</strong> — who your business is, who the customer is and what you sell.',
        '<strong>Task</strong> — exactly what you want, e.g. “Write 3 versions of a 120-word product description.”',
        '<strong>Format</strong> — bullet points, a table, a tone of voice, a word limit.',
        '<strong>Examples</strong> — paste an example you like so it can match the style.',
      ]) +
      p('Then refine: “Make it shorter”, “More formal”, “Add a call to action”. Treat it as a conversation.') +
      h3('Example prompt') +
      p(
        '<em>“You are a customer service manager for a small online clothing store. Write a friendly, 80-word reply to a customer whose order is 3 days late. Apologise, explain we are checking with the courier, and offer to update them within 24 hours.”</em>',
      ) +
      h2('Safeguards every business should follow') +
      ul([
        '<strong>Protect private data.</strong> Do not paste customer personal data, passwords or confidential documents unless your plan and settings allow it under your privacy obligations. Check the data and training settings of the plan you use.',
        '<strong>Check facts.</strong> AI can state wrong facts, figures or laws convincingly. Verify anything important.',
        '<strong>Keep a human in charge.</strong> Review everything before it reaches a customer.',
        '<strong>Add your own expertise.</strong> Generic AI text reads as generic. Your experience and examples make it valuable — and helpful, original content is what ranks.',
      ]) +
      h2('Going further: AI inside your website and workflows') +
      p(
        'Beyond chat, AI can be connected to your own systems: a website assistant that answers from your FAQs, automatic lead summaries, document processing or internal tools. This needs careful design — clear limits, human review and privacy protection — and is where a development partner can help.',
      ),
  },
  {
    slug: 'facebook-and-instagram-ads-guide',
    title: 'Facebook & Instagram Ads: A Beginner’s Guide for Small Businesses',
    category: 'Digital Marketing',
    intro: 'How Meta ads work, how to set up your first campaign and which numbers to watch — explained simply.',
    meta: 'Beginner guide to Facebook and Instagram ads: Meta Ads Manager, campaign objectives, audiences, placements, Reels creatives, Meta Pixel, budgets and key metrics.',
    html:
      p(
        'Facebook and Instagram ads are both run from Meta Ads Manager. One campaign can show your ads across Facebook, Instagram, Messenger and Meta’s partner apps. Here is the setup that works for most small businesses.',
      ) +
      h2('Before you start') +
      ul([
        'Create a Facebook Page and an Instagram professional account, and connect them in Meta Business Suite.',
        'Install the <strong>Meta Pixel</strong> on your website (and, ideally, the Conversions API) so you can measure enquiries and sales from ads.',
        'Decide one clear goal and one offer for the first campaign.',
      ]) +
      h2('1. Choose the right campaign objective') +
      ul([
        '<strong>Awareness</strong> — reach as many relevant people as possible.',
        '<strong>Traffic</strong> — send people to your website or app.',
        '<strong>Engagement</strong> — messages, video views, post engagement.',
        '<strong>Leads</strong> — collect enquiries with an instant form, messages or your website form.',
        '<strong>Sales</strong> — online purchases or other valuable website actions.',
      ]) +
      p('Pick the objective that matches the result you actually want; Meta optimises delivery towards it.') +
      h2('2. Define your audience') +
      ul([
        '<strong>Location, age and interests</strong> for a broad starting audience.',
        '<strong>Custom audiences</strong> — website visitors, customer lists or people who engaged with your page.',
        '<strong>Lookalike audiences</strong> — people similar to your best customers.',
      ]) +
      p('Broad audiences often work well because Meta’s delivery system finds likely responders — especially once the Pixel has data.') +
      h2('3. Create ads people stop scrolling for') +
      ul([
        'Use vertical video (9:16) for Reels and Stories; keep the key message in the first 3 seconds.',
        'Show the product or result clearly, add captions (many people watch without sound) and one clear call to action.',
        'Test 2–3 creatives at a time and keep the winners.',
      ]) +
      h2('4. Set a budget and test') +
      p(
        'Start with a daily budget you are comfortable testing with for a couple of weeks, avoid changing campaigns every day, and let the ads exit the learning phase before judging them.',
      ) +
      h2('5. Watch the right numbers') +
      ul([
        '<strong>Cost per result</strong> — what you pay for each lead, message or sale.',
        '<strong>CTR (click-through rate)</strong> — how compelling the ad is.',
        '<strong>CPM</strong> — cost per 1,000 impressions, a sign of competition for your audience.',
        '<strong>ROAS</strong> — revenue divided by ad spend, for online sales.',
      ]) +
      p('The best signal is always the business result: real enquiries and customers, not likes.') +
      h2('Common mistakes to avoid') +
      ul([
        'Boosting posts without a clear objective.',
        'Sending ad clicks to a slow or confusing landing page.',
        'Judging results after one or two days.',
        'Ignoring Meta’s advertising policies, which can lead to rejected ads.',
      ]),
  },
];

export const guidePageFor = (g) => ({
  slug: g.slug,
  title: g.title,
  category: g.category,
  publish: true,
  system: false,
  metaDescription: g.meta,
  sections: [
    { id: 'header', type: 'page_header', data: { eyebrow: g.category, heading: g.title, intro: g.intro } },
    { id: 'article', type: 'rich_text', data: { heading: '', html: g.html } },
    {
      id: 'more',
      type: 'article_list',
      data: { eyebrow: '', heading: 'Keep Reading', intro: '', limit: '3', showSearch: false, cta: { label: 'All guides', url: '/blog' }, tone: 'alt' },
    },
    { id: 'cta', type: 'cta_banner', data: LEAD_CTA },
  ],
});

// Categories for the existing guides and articles (applied only when a page has none yet).
export const ARTICLE_CATEGORIES = {
  'how-much-does-a-website-cost': 'Web Development',
  'how-long-does-it-take-to-build-a-website': 'Web Development',
  'ai-website-builder-vs-custom-website': 'AI for Business',
  'website-builder-vs-custom-website': 'Web Development',
  'what-to-prepare-before-hiring-a-web-developer': 'Web Development',
  'does-my-business-need-a-website': 'Business',
  'website-maintenance-checklist': 'Web Development',
  'how-to-plan-an-ecommerce-website': 'E-commerce',
  'how-to-hire-a-remote-web-developer': 'Business',
  'signs-your-website-needs-a-redesign': 'SEO',
  'building-scalable-web-applications': 'Web Development',
  'why-your-business-needs-a-custom-web-app': 'Business',
  'cloud-solutions-for-growing-businesses': 'Cloud',
};

/* ------------------------------------------------------------------ */
/* Lead pages                                                          */
/* ------------------------------------------------------------------ */
export const LEAD_PAGES = [
  {
    slug: 'free-website-audit',
    title: 'Free Website Audit',
    publish: true,
    system: false,
    metaTitle: 'Free Website Audit — Instant Check + Expert Review | TopTechSolutions',
    metaDescription:
      'Check your website free: an instant scan of speed, SEO basics, mobile setup and security, plus an optional manual audit by our team with a prioritised action plan.',
    sections: [
      {
        id: 'header',
        type: 'page_header',
        data: {
          eyebrow: '',
          heading: 'Free Website Audit',
          intro: 'Find out what is holding your website back. Run the instant check now, or ask our team for a full manual review — both are free.',
        },
      },
      { id: 'audit', type: 'audit_tool', data: { eyebrow: '', heading: '', intro: '' } },
      {
        id: 'covers',
        type: 'rich_text',
        data: {
          heading: 'What the full manual audit covers',
          html:
            ul([
              '<strong>Google visibility (SEO)</strong> — titles, content, headings, indexing, sitemap, structured data and internal links.',
              '<strong>Speed and Core Web Vitals</strong> — what slows your pages down on phones and desktops.',
              '<strong>Mobile experience</strong> — layout, tap targets, readability and forms.',
              '<strong>Conversions</strong> — calls to action, trust signals and how easily visitors can contact or buy.',
              '<strong>Security and technical health</strong> — HTTPS, broken links, redirects and errors.',
            ]) + p('You receive a clear, prioritised list of fixes in plain language. There is no obligation to hire us.'),
        },
      },
      {
        id: 'cta',
        type: 'cta_banner',
        data: {
          heading: 'Prefer to talk it through?',
          text: 'Book a free consultation and get honest advice before you spend.',
          cta: { label: 'Book a Free Consultation', url: '/free-consultation' },
        },
      },
    ],
  },
  {
    slug: 'free-consultation',
    title: 'Free Consultation',
    publish: true,
    system: false,
    metaTitle: 'Free Consultation — Website, Software & Digital Marketing | TopTechSolutions',
    metaDescription: 'Book a free, no-obligation consultation about your website, web app, SEO or digital marketing. Choose a preferred day and time and we will confirm by email.',
    sections: [
      {
        id: 'header',
        type: 'page_header',
        data: {
          eyebrow: '',
          heading: 'Consult Free Before Failure',
          intro: 'A free, no-obligation conversation about your website, software or marketing — before you spend money on the wrong thing.',
        },
      },
      {
        id: 'book',
        type: 'consultation_form',
        data: {
          eyebrow: '',
          heading: 'Book your free consultation',
          intro: 'Tell us when suits you. We will confirm the time by email and meet online.',
          points: [
            { text: 'Talk through your goals and your current website or idea' },
            { text: 'Get honest advice on the right approach — website, web app, SEO or digital marketing' },
            { text: 'Leave with a clear next step and, if you want one, a tailored quote' },
            { text: 'No pressure and no obligation' },
          ],
        },
      },
      { id: 'cta', type: 'cta_banner', data: LEAD_CTA },
    ],
  },
];

export const HOME_LEAD_CHOICES = {
  id: 'free',
  type: 'lead_choices',
  visible: true,
  data: {
    eyebrow: '',
    heading: 'Two Free Ways to Get Started',
    intro: 'No cost and no obligation — find out what is holding your website back, or talk it through with us.',
    audit: {
      icon: 'search',
      title: 'Free Website Audit',
      text: 'Run an instant check of your website in seconds, or get a full manual review from our team with a clear, prioritised action plan.',
      ctaLabel: 'Audit My Website Free',
      url: '/free-website-audit',
    },
    consult: {
      icon: 'calendar',
      title: 'Free Consultation',
      text: 'Talk through your goals — website, software, SEO or digital marketing — and get honest advice before you spend.',
      ctaLabel: 'Book a Free Consultation',
      url: '/free-consultation',
    },
    tone: 'light',
  },
};

export const HOME_GUIDES_SECTION = {
  id: 'blog',
  type: 'article_list',
  visible: true,
  data: {
    eyebrow: '',
    heading: 'Latest Guides & Articles',
    intro: 'Practical guides on ranking your website, Google Search Console, AI for business and digital marketing.',
    limit: '4',
    showSearch: false,
    cta: { label: 'All guides & articles', url: '/blog' },
    tone: 'light',
  },
};

export const BLOG_LIST_SECTION = (heading) => ({
  id: 'articles',
  type: 'article_list',
  visible: true,
  data: { eyebrow: '', heading, intro: '', limit: 'all', showSearch: true, cta: { label: '', url: '' }, tone: 'light' },
});

/* ------------------------------------------------------------------ */
/* Digital marketing                                                   */
/* ------------------------------------------------------------------ */
const svcHtml = (intro, items) =>
  p(intro) +
  h2('What we can deliver') +
  ul(items) +
  h2('How we work') +
  p('We start with your goals and audience, agree a clear plan and budget, then create, launch, measure and improve — with simple reports in plain language.');

export const MARKETING_SERVICES = [
  {
    slug: 'facebook-ads',
    title: 'Facebook Ads Management',
    icon: 'zap',
    summary: 'Facebook ad campaigns that reach the right people and turn them into enquiries and sales.',
    items: [
      'Campaign strategy and objectives',
      'Audience targeting and retargeting',
      'Ad creatives and copywriting',
      'Meta Pixel and conversion tracking',
      'Testing, optimisation and reports',
    ],
  },
  {
    slug: 'instagram-ads',
    title: 'Instagram Ads Management',
    icon: 'star',
    summary: 'Scroll-stopping Instagram ads in Feed, Stories and Reels, built around your goals.',
    items: [
      'Feed, Stories and Reels placements',
      'Creative concepts for vertical video',
      'Lead and sales campaigns',
      'Retargeting website and profile visitors',
      'Clear monthly reporting',
    ],
  },
  {
    slug: 'reels-production',
    title: 'Reels & Short-Video Content',
    icon: 'sparkles',
    summary: 'Short vertical videos for Reels, Stories and ads that show what makes your business different.',
    items: [
      'Content ideas and scripts',
      'Editing with captions, music and branding',
      'Formats for Reels, Stories and TikTok',
      'Hooks designed for the first 3 seconds',
      'Ad-ready versions',
    ],
  },
  {
    slug: 'social-media-management',
    title: 'Content & Social Media Management',
    icon: 'messages',
    summary: 'Consistent, on-brand posts and a content calendar managed for you.',
    items: ['Monthly content calendar', 'Post design and captions', 'Scheduling and publishing', 'Community replies (as agreed)', 'Monthly insights report'],
  },
].map((s) => ({ ...s, detailsHtml: svcHtml(s.summary, s.items) }));

const pkg = (name, tagline, features, highlighted = false) => ({
  group: 'marketing',
  name,
  tagline,
  price: 'Custom quote',
  priceNote: '',
  features: features.join('\n'),
  highlighted,
  ctaLabel: 'Book a Free Consultation',
  ctaUrl: '/free-consultation',
});

export const MARKETING_PACKAGES = [
  pkg('Social Starter', 'Consistent posting for businesses getting started on social media.', [
    'Monthly content calendar',
    'Branded post designs and captions',
    'Scheduling on Facebook and Instagram',
    'Profile set-up and optimisation',
    'Monthly summary report',
  ]),
  pkg(
    'Ads Growth',
    'Facebook and Instagram ads managed to bring in enquiries and sales.',
    ['Campaign strategy and set-up', 'Audience targeting and retargeting', 'Ad creatives and copy', 'Meta Pixel and conversion tracking', 'Ongoing optimisation and reports'],
    true,
  ),
  pkg('Reels & Content Pro', 'Short-video content plus full social media management.', [
    'Reels and short-video production',
    'Everything in Social Starter',
    'Ad-ready video versions',
    'Content ideas and scripts',
    'Monthly performance review',
  ]),
];

export const MARKETING_PACKAGES_TEXT = {
  marketingLabel: 'Digital Marketing',
  marketingIntro: 'Facebook and Instagram ads, Reels and social media management. Ad spend is paid separately to Meta.',
};

export const LEAD_NAV = [
  ['footer_quick', 'Free Website Audit', '/free-website-audit'],
  ['footer_quick', 'Free Consultation', '/free-consultation'],
];

export const leadPages = () => [...LEAD_PAGES, ...NEW_GUIDES.map(guidePageFor)];
