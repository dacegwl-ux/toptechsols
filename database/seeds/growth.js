// SEO growth content: industry landing pages, guides and hub pages (worldwide / remote positioning).
// Rules: genuinely useful, page-specific content; no invented prices, timeframes, statistics,
// client results or credentials. Everything is editable afterwards in Admin → Pages.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ul = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const p = (t) => `<p>${t}</p>`;
const h2 = (t) => `<h2>${esc(t)}</h2>`;
const h3 = (t) => `<h3>${esc(t)}</h3>`;

const QUOTE_CTA = {
  heading: 'Let’s Discuss Your Project',
  text: 'Tell us what you need, and we’ll get back to you with a tailored proposal. We work remotely with businesses worldwide.',
  cta: { label: 'Get a Free Quote', url: '/contact' },
};

/* ------------------------------------------------------------------ */
/* Industries                                                          */
/* ------------------------------------------------------------------ */
export const INDUSTRIES = [
  {
    slug: 'restaurant-website-design',
    icon: 'sparkles',
    short: 'Restaurants & Cafés',
    title: 'Restaurant Website Design',
    keywords: ['restaurant website design', 'cafe website', 'restaurant website with online ordering', 'menu website'],
    intro: 'Websites for restaurants, cafés, bakeries and food brands that make it easy to see the menu, find you and book a table or order.',
    meta: 'Custom restaurant and café website design: mobile menus, table reservations, online ordering and Google Maps. Built remotely for restaurants worldwide by TopTechSolutions.',
    needs: [
      'A fast, mobile-first menu that is easy to update (no PDF menus that are hard to read on phones)',
      'Clear opening hours, location with a map, and one-tap calling',
      'Table reservations or a booking request form',
      'Online ordering or links to the delivery platforms you already use',
      'Appetising photo galleries and a story about your kitchen',
    ],
    pages: ['Home', 'Menu', 'Reservations', 'Order online', 'About / our story', 'Gallery', 'Contact & location'],
    integrations: ['Reservation systems', 'Online ordering and delivery platforms', 'Google Maps and Google Business Profile', 'Instagram feeds', 'Payment gateways'],
    project: { name: 'Bellavista Restaurant', url: '/portfolio/bellavista-restaurant' },
    faqs: [
      ['Can I update the menu myself?', 'Yes. Menus, prices, dishes and opening hours can be made editable from a simple admin area, so changes do not need a developer.'],
      [
        'Can customers order or book from the website?',
        'Yes. A website can include a reservation form or booking system and online ordering, or link to the ordering and delivery services you already use.',
      ],
    ],
  },
  {
    slug: 'salon-spa-website-design',
    icon: 'star',
    short: 'Salons, Spas & Beauty',
    title: 'Salon & Spa Website Design',
    keywords: ['salon website design', 'spa website', 'beauty salon website with booking', 'barber website'],
    intro: 'Websites for hair salons, barbers, spas, nail and beauty studios that show your work and let clients book appointments online.',
    meta: 'Salon, spa and beauty website design with online appointment booking, service menus, prices and galleries. Built remotely for beauty businesses worldwide.',
    needs: [
      'Online appointment booking with services, staff and time slots',
      'A clear service and price list',
      'Before-and-after and portfolio galleries',
      'Team profiles so clients can choose their stylist or therapist',
      'Gift cards, packages and promotions',
    ],
    pages: ['Home', 'Services & prices', 'Book an appointment', 'Gallery', 'Our team', 'Contact & location'],
    integrations: ['Appointment booking systems', 'Payment and deposit collection', 'WhatsApp and SMS reminders', 'Instagram', 'Google Business Profile'],
    project: { name: 'IQRA Signature Salon', url: '/portfolio/iqra-signature-salon' },
    faqs: [
      ['Can clients book appointments online?', 'Yes. A booking system can show your services, staff and available times so clients book without calling.'],
      ['Can I show my prices and services?', 'Yes. Service menus with prices, durations and descriptions can be edited at any time from the admin area.'],
    ],
  },
  {
    slug: 'education-website-development',
    icon: 'file-text',
    short: 'Schools, Academies & Online Courses',
    title: 'Education Website Development',
    keywords: ['school website design', 'academy website', 'online course website', 'tutoring website', 'e-learning website development'],
    intro: 'Websites for schools, academies, tutors, language centres and online course creators — from enrolment pages to full learning platforms.',
    meta: 'Website development for schools, academies, tutors and online courses: course pages, enrolment forms, student portals and e-learning. Built remotely worldwide.',
    needs: [
      'Course and programme pages with clear outcomes, schedules and fees',
      'Enrolment and admission forms',
      'Student or parent portals and login areas',
      'Online lessons, video courses and quizzes (e-learning)',
      'News, events and announcements',
    ],
    pages: ['Home', 'Courses / programmes', 'Admissions & enrolment', 'Teachers / faculty', 'Events & news', 'Contact'],
    integrations: ['Learning management systems (LMS)', 'Online payments for fees', 'Video platforms', 'Email newsletters', 'Calendars'],
    project: { name: 'UzEngu – English Learning', url: '/portfolio/uzengu-english-learning' },
    faqs: [
      ['Can students pay fees and enrol online?', 'Yes. Enrolment forms can be combined with online payments so students or parents can register and pay in one place.'],
      ['Can you build an online course platform?', 'Yes. Course pages, video lessons, progress tracking and student logins can be built as part of a custom e-learning website.'],
    ],
  },
  {
    slug: 'ecommerce-website-development',
    icon: 'shopping-cart',
    short: 'Online Stores & E-commerce',
    title: 'E-commerce Website Development',
    keywords: ['ecommerce website development', 'online store website', 'custom ecommerce website', 'shopify alternative', 'sell products online'],
    intro: 'Online stores for brands and retailers that want a fast, trustworthy shopping experience — from a few products to large catalogues.',
    meta: 'Custom e-commerce website development: product catalogues, secure checkout, payments, inventory and order management. Online stores built remotely for businesses worldwide.',
    needs: [
      'A fast product catalogue with search, filters and categories',
      'A simple, secure cart and checkout',
      'Payment gateways and multiple currencies for international customers',
      'Inventory, orders, shipping and tax settings',
      'Product reviews, discounts and email notifications',
    ],
    pages: ['Home', 'Shop / categories', 'Product pages', 'Cart & checkout', 'Customer account', 'Shipping & returns policy', 'Contact'],
    integrations: ['Payment gateways', 'Shipping and courier services', 'Inventory and accounting tools', 'Email marketing', 'Analytics'],
    faqs: [
      [
        'Can you build a store that sells internationally?',
        'Yes. A store can support multiple currencies, international payment methods and shipping rules for different countries.',
      ],
      [
        'Custom store or a platform like Shopify?',
        'Both are possible. A hosted platform is quick to start; a custom store gives full control over design, features and costs as you grow. We help you choose based on your needs.',
      ],
    ],
  },
  {
    slug: 'healthcare-clinic-website-design',
    icon: 'shield-check',
    short: 'Clinics & Healthcare',
    title: 'Clinic & Healthcare Website Design',
    keywords: ['clinic website design', 'doctor website', 'dental website design', 'healthcare website development', 'medical practice website'],
    intro: 'Websites for clinics, doctors, dentists, therapists and healthcare practices that build trust and make booking easy.',
    meta: 'Clinic and healthcare website design: doctor profiles, services, online appointment requests and clear patient information. Built remotely for practices worldwide.',
    needs: [
      'Clear service and treatment pages written for patients',
      'Doctor and practitioner profiles with qualifications',
      'Appointment requests or online booking',
      'Location, hours and contact information that is easy to find',
      'Careful handling of patient information and privacy',
    ],
    pages: ['Home', 'Services / treatments', 'Our doctors', 'Book an appointment', 'Patient information', 'Contact & location'],
    integrations: ['Appointment booking systems', 'Patient forms', 'Maps and Google Business Profile', 'Telehealth links'],
    faqs: [
      [
        'Can patients book appointments on the website?',
        'Yes. Appointment request forms or a full booking system can be added, depending on how your practice schedules patients.',
      ],
      [
        'How is patient information protected?',
        'The website uses secure HTTPS, minimal data collection and access-controlled admin areas. Specific legal requirements depend on your country and should be confirmed for your practice.',
      ],
    ],
  },
  {
    slug: 'real-estate-website-design',
    icon: 'map-pin',
    short: 'Real Estate & Property',
    title: 'Real Estate Website Design',
    keywords: ['real estate website design', 'property listing website', 'realtor website', 'real estate agency website'],
    intro: 'Websites for real-estate agents, agencies, developers and property managers with searchable listings and lead capture.',
    meta: 'Real estate website design with property listings, search filters, maps, galleries and enquiry forms. Built remotely for agents and agencies worldwide.',
    needs: [
      'Property listings with photos, details, prices and status',
      'Search and filters by location, type, price and size',
      'Maps and neighbourhood information',
      'Enquiry and viewing-request forms for every listing',
      'Agent profiles',
    ],
    pages: ['Home', 'Properties for sale / rent', 'Property detail pages', 'Agents', 'Sell / list with us', 'Contact'],
    integrations: ['Maps', 'Property feeds and listing tools', 'CRM for leads', 'WhatsApp and email'],
    faqs: [
      ['Can I add and edit property listings myself?', 'Yes. Listings, photos and statuses can be managed from an admin area without technical knowledge.'],
      ['Can visitors search properties?', 'Yes. Filters for location, type, price range and other details help visitors find relevant properties quickly.'],
    ],
  },
  {
    slug: 'startup-saas-website-design',
    icon: 'rocket',
    short: 'Startups, SaaS & AI Products',
    title: 'Startup & SaaS Website Design',
    keywords: ['saas website design', 'startup website development', 'ai startup website', 'landing page for app', 'product website'],
    intro: 'Websites and landing pages for startups, SaaS companies, apps and AI products that explain the product clearly and turn visitors into sign-ups.',
    meta: 'Startup, SaaS and AI product website design: conversion-focused landing pages, pricing pages, documentation and sign-up flows. Built remotely for founders worldwide.',
    needs: [
      'A clear value proposition and product explanation above the fold',
      'Feature, pricing and comparison pages',
      'Sign-up, waitlist or demo-request flows',
      'Documentation, changelog and blog',
      'Fast pages that score well on Core Web Vitals',
    ],
    pages: ['Home / landing page', 'Features', 'Pricing', 'Docs / help centre', 'Blog', 'About', 'Contact / book a demo'],
    integrations: ['Analytics and product tracking', 'Email and CRM tools', 'Payment and subscription billing', 'Chat and support widgets'],
    faqs: [
      [
        'Can you build a landing page for an AI product?',
        'Yes. Landing pages for AI tools and apps focus on explaining what the product does, showing it in action and collecting sign-ups or demo requests.',
      ],
      ['Can the website connect to our app?', 'Yes. Sign-up flows, pricing and account links can be connected to your product and billing system.'],
    ],
  },
  {
    slug: 'small-business-website-design',
    icon: 'globe',
    short: 'Small Businesses & Local Services',
    title: 'Small Business Website Design',
    keywords: ['small business website design', 'website for small business', 'local business website', 'affordable business website'],
    intro: 'Professional websites for small businesses and local service providers — plumbers, cleaners, contractors, shops and more — that help customers find and contact you.',
    meta: 'Small business website design: professional, mobile-friendly websites with services, contact forms and local SEO. Built remotely for small businesses worldwide.',
    needs: [
      'A professional first impression that builds trust',
      'Clear services, service areas and contact options',
      'Quote or call-back request forms',
      'Local SEO basics so customers can find you on Google',
      'An easy way to update content yourself',
    ],
    pages: ['Home', 'Services', 'About', 'Projects / gallery', 'Reviews (from real customers)', 'Contact / get a quote'],
    integrations: ['Google Business Profile', 'WhatsApp and click-to-call', 'Contact and quote forms', 'Email notifications'],
    faqs: [
      [
        'Does a small business really need a website?',
        'A website gives customers one trusted place to see your services, check you are legitimate and contact you, and it helps you appear in Google searches.',
      ],
      ['Can I edit the website myself?', 'Yes. Text, images, services and contact details can be edited from a simple admin area.'],
    ],
  },
  {
    slug: 'professional-services-website-design',
    icon: 'lock',
    short: 'Law, Accounting & Consulting',
    title: 'Professional Services Website Design',
    keywords: ['law firm website design', 'accountant website', 'consultant website design', 'agency website'],
    intro: 'Websites for law firms, accountants, consultants and agencies that communicate expertise and generate qualified enquiries.',
    meta: 'Website design for law firms, accountants, consultants and agencies: practice-area pages, team profiles, insights and enquiry forms. Built remotely worldwide.',
    needs: [
      'Practice-area or service pages that answer clients’ real questions',
      'Team profiles that show expertise and credentials',
      'Articles and insights that build authority (and SEO)',
      'Secure, simple enquiry and consultation-booking forms',
      'A calm, credible design',
    ],
    pages: ['Home', 'Services / practice areas', 'Team', 'Insights / articles', 'About', 'Contact / book a consultation'],
    integrations: ['Consultation booking', 'CRM', 'Email newsletters', 'Document request forms'],
    faqs: [
      [
        'How does a website help a professional firm get clients?',
        'Clear service pages and helpful articles answer the questions potential clients search for, which builds trust and brings qualified enquiries.',
      ],
      ['Can clients book a consultation online?', 'Yes. A consultation form or calendar booking can be added to any page.'],
    ],
  },
  {
    slug: 'fitness-gym-website-design',
    icon: 'zap',
    short: 'Gyms, Fitness & Wellness',
    title: 'Gym & Fitness Website Design',
    keywords: ['gym website design', 'fitness website', 'personal trainer website', 'yoga studio website'],
    intro: 'Websites for gyms, studios, personal trainers, yoga and wellness businesses with class schedules, memberships and online sign-up.',
    meta: 'Gym, fitness and wellness website design: class schedules, memberships, trainer profiles, online booking and payments. Built remotely for fitness businesses worldwide.',
    needs: [
      'Class timetables and online class booking',
      'Membership plans and online sign-up',
      'Trainer and coach profiles',
      'Online programmes, video workouts or coaching packages',
      'Free trial and lead capture forms',
    ],
    pages: ['Home', 'Classes & timetable', 'Memberships / pricing', 'Trainers', 'Online coaching', 'Contact'],
    integrations: ['Class booking systems', 'Membership and subscription payments', 'Video platforms', 'Email and WhatsApp'],
    faqs: [
      ['Can members book classes online?', 'Yes. A timetable with online booking lets members reserve spots from their phones.'],
      ['Can I sell online programmes or coaching?', 'Yes. Programmes, coaching packages and memberships can be sold online with recurring payments.'],
    ],
  },
  {
    slug: 'hotel-travel-website-design',
    icon: 'calendar',
    short: 'Hotels, Travel & Tourism',
    title: 'Hotel & Travel Website Design',
    keywords: ['hotel website design', 'travel agency website', 'tour booking website', 'guest house website'],
    intro: 'Websites for hotels, guest houses, tour operators and travel agencies that showcase the experience and take direct bookings.',
    meta: 'Hotel, travel and tourism website design: room and tour pages, galleries, direct booking and enquiry forms. Built remotely for hospitality businesses worldwide.',
    needs: [
      'Rooms, packages or tours with photos and details',
      'Direct booking or enquiry forms (fewer third-party fees)',
      'Location, attractions and travel information',
      'Multi-language and multi-currency options for international guests',
      'Fast, image-rich pages that still load quickly',
    ],
    pages: ['Home', 'Rooms / tours', 'Booking', 'Gallery', 'Location & things to do', 'Contact'],
    integrations: ['Booking engines', 'Payment gateways', 'Maps', 'Reviews from real guests', 'Email and WhatsApp'],
    faqs: [
      ['Can guests book directly on our website?', 'Yes. A booking engine or enquiry form lets guests book or request availability directly.'],
      ['Can the website support several languages?', 'Yes. Multi-language content can be added for international visitors.'],
    ],
  },
  {
    slug: 'nonprofit-website-design',
    icon: 'handshake',
    short: 'Nonprofits & Charities',
    title: 'Nonprofit & Charity Website Design',
    keywords: ['nonprofit website design', 'charity website', 'ngo website', 'donation website'],
    intro: 'Websites for nonprofits, charities, NGOs and community organisations that tell your story and make donating and volunteering easy.',
    meta: 'Nonprofit, charity and NGO website design: donation pages, campaigns, volunteer sign-up, events and impact stories. Built remotely for organisations worldwide.',
    needs: [
      'Clear mission, programmes and impact stories',
      'Simple, secure online donations',
      'Volunteer and membership sign-up',
      'Events, campaigns and news',
      'Accessible design so everyone can use it',
    ],
    pages: ['Home', 'About / mission', 'Programmes', 'Donate', 'Get involved / volunteer', 'News & events', 'Contact'],
    integrations: ['Donation and payment platforms', 'Email newsletters', 'Event registration', 'Social media'],
    faqs: [
      ['Can people donate online?', 'Yes. Secure donation pages with one-off and recurring options can be added.'],
      ['Is the website accessible?', 'Accessibility is built in: readable contrast, keyboard navigation and screen-reader-friendly structure.'],
    ],
  },
  {
    slug: 'portfolio-personal-brand-website',
    icon: 'user',
    short: 'Personal Brands & Creators',
    title: 'Portfolio & Personal Brand Websites',
    keywords: ['portfolio website design', 'personal brand website', 'creator website', 'freelancer website', 'photographer website'],
    intro: 'Websites for freelancers, creators, coaches, photographers and professionals who want a strong personal brand online.',
    meta: 'Portfolio and personal brand website design for freelancers, creators, coaches and photographers: showcase work, build trust and get enquiries. Built remotely worldwide.',
    needs: [
      'A striking portfolio or work showcase',
      'A clear story about who you are and what you offer',
      'Services or packages with an easy way to enquire or book',
      'A blog, newsletter or content hub',
      'Links to your social profiles and channels',
    ],
    pages: ['Home', 'Portfolio / work', 'About', 'Services', 'Blog', 'Contact / book a call'],
    integrations: ['Booking calendars', 'Newsletter tools', 'Payment links', 'Social media and video embeds'],
    faqs: [
      [
        'Why have my own website instead of only social media?',
        'Your own website is a professional home you control, it appears in Google searches, and it is not affected by changes to social media platforms.',
      ],
      ['Can I sell services or products?', 'Yes. Services, packages, digital products or bookings can be added.'],
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Guides                                                              */
/* ------------------------------------------------------------------ */
export const GUIDES = [
  {
    slug: 'how-much-does-a-website-cost',
    icon: 'badge-dollar',
    title: 'How Much Does a Website Cost?',
    keywords: ['how much does a website cost', 'website cost', 'website development price', 'cost to build a website'],
    intro: 'What actually decides the price of a website, and how to get an accurate quote.',
    meta: 'How much does a website cost? The factors that decide the price of a business website, e-commerce store or web app, and how to get an accurate quote.',
    html:
      p(
        '<strong>Short answer:</strong> the cost of a website depends on its size, features, design and content. A simple informational website costs far less than an online store or a custom web application. The most reliable way to know is a quote based on your requirements.',
      ) +
      h2('What affects the cost of a website') +
      ul([
        '<strong>Number of pages and content</strong> — more pages and more content to write or organise take more time.',
        '<strong>Features</strong> — bookings, online payments, user accounts, search, multi-language and integrations add work.',
        '<strong>Design</strong> — a custom design takes longer than adapting a template.',
        '<strong>E-commerce</strong> — products, checkout, shipping, taxes and inventory add significant scope.',
        '<strong>Content management</strong> — an admin area so you can edit the site yourself.',
        '<strong>Ongoing costs</strong> — hosting, domain, maintenance, updates and security.',
      ]) +
      h2('Template, website builder or custom website?') +
      p(
        'Website builders and templates are the quickest way to start. A custom website costs more upfront but gives full control over design, speed, features and SEO, and it can grow with your business. See <a href="/website-builder-vs-custom-website">website builder vs custom website</a>.',
      ) +
      h2('How to get an accurate quote') +
      ul(['Describe your business and goals', 'List the pages and features you need', 'Share examples of websites you like', 'Mention your deadline and budget range']) +
      p('Send these through our <a href="/contact">free quote form</a> and you will receive a tailored proposal.'),
  },
  {
    slug: 'how-long-does-it-take-to-build-a-website',
    icon: 'clock',
    title: 'How Long Does It Take to Build a Website?',
    keywords: ['how long does it take to build a website', 'website development timeline', 'how long to make a website'],
    intro: 'The stages of a website project and what speeds it up or slows it down.',
    meta: 'How long does it take to build a website? The stages of a website project — discuss, design, develop, launch — and what speeds it up or slows it down.',
    html:
      p(
        '<strong>Short answer:</strong> it depends on the size of the website, the features it needs and how quickly content and feedback are ready. A realistic schedule is agreed before work begins.',
      ) +
      h2('The four stages of a website project') +
      ul([
        '<strong>Discuss</strong> — understand your goals, audience, pages and features.',
        '<strong>Design</strong> — create the look and layout, then refine it with your feedback.',
        '<strong>Develop</strong> — build a fast, secure and responsive website and connect any integrations.',
        '<strong>Launch</strong> — test on phones and computers, go live, and support you afterwards.',
      ]) +
      h2('What makes a project faster') +
      ul(['Content (text, photos, logos) ready early', 'Clear decisions and quick feedback', 'A focused first version, with extras added later']) +
      h2('What makes a project slower') +
      ul(['Content arriving late', 'Changing requirements during development', 'Complex integrations with other systems']),
  },
  {
    slug: 'ai-website-builder-vs-custom-website',
    icon: 'sparkles',
    title: 'AI Website Builder vs a Custom Website',
    keywords: ['ai website builder vs custom website', 'can ai build my website', 'ai generated website', 'website built with ai', 'claude ai website'],
    intro: 'What AI website builders and AI coding tools do well, where they fall short, and when a developer still makes the difference.',
    meta: 'AI website builder vs a custom website: what AI tools like Claude, ChatGPT and AI builders do well, where they fall short, and when you still need a web developer.',
    html:
      p(
        '<strong>Short answer:</strong> AI tools can produce a first draft of a website very quickly. A production website for a real business still needs decisions about design, content accuracy, security, hosting, speed, SEO and long-term maintenance — which is where an experienced developer adds value.',
      ) +
      h2('What AI website tools do well') +
      ul(['Generate layouts, starter code and draft text quickly', 'Help explore design ideas', 'Speed up repetitive development work']) +
      h2('Where AI-only websites often fall short') +
      ul([
        '<strong>Accuracy</strong> — AI can invent facts, prices or claims that are not true for your business.',
        '<strong>Security</strong> — forms, logins, payments and admin areas need careful, tested security.',
        '<strong>SEO and performance</strong> — fast loading, structured data and indexable pages need deliberate setup.',
        '<strong>Hosting and maintenance</strong> — someone has to deploy, back up, update and fix the site.',
        '<strong>Brand and originality</strong> — generic output can look like every other site.',
      ]) +
      h2('The practical approach') +
      p(
        'Modern developers use AI tools to work faster, while reviewing, testing and taking responsibility for the result. That combines the speed of AI with the reliability a business website needs.',
      ) +
      p('Have an idea or an AI-generated draft? <a href="/contact">Send it to us</a> and we can turn it into a production-ready website.'),
  },
  {
    slug: 'website-builder-vs-custom-website',
    icon: 'layers',
    title: 'Website Builder vs Custom Website',
    keywords: ['wix vs custom website', 'wordpress vs custom website', 'website builder vs web developer', 'custom website benefits'],
    intro: 'Wix, Squarespace, WordPress templates or a custom-built website — how to choose.',
    meta: 'Website builder (Wix, Squarespace, WordPress templates) vs a custom website: pros, cons and how to choose the right option for your business.',
    html:
      p(
        '<strong>Short answer:</strong> website builders are a good way to start quickly with a simple site. A custom website is better when you need a unique design, specific features, top performance or full control as you grow.',
      ) +
      h2('Website builders: pros and cons') +
      ul([
        '<strong>Pros:</strong> quick to start, templates, hosting included',
        '<strong>Cons:</strong> limited flexibility, ongoing platform fees, harder to customise, performance and SEO limits',
      ]) +
      h2('Custom website: pros and cons') +
      ul([
        '<strong>Pros:</strong> unique design, any feature you need, speed, full ownership, scalable',
        '<strong>Cons:</strong> higher upfront investment, needs a developer for larger changes',
      ]) +
      h2('How to choose') +
      ul([
        'Just need a simple online presence quickly? A builder may be enough.',
        'Need bookings, e-commerce, integrations or a strong brand? Consider custom.',
        'Planning to grow? Custom avoids rebuilding later.',
      ]),
  },
  {
    slug: 'what-to-prepare-before-hiring-a-web-developer',
    icon: 'check',
    title: 'What to Prepare Before Hiring a Web Developer',
    keywords: ['how to hire a web developer', 'what to prepare for a website', 'website requirements checklist', 'website brief'],
    intro: 'A simple checklist that saves time, avoids surprises and gets you an accurate quote.',
    meta: 'What to prepare before hiring a web developer: a checklist of goals, pages, features, content, examples and budget to get an accurate quote and a smoother project.',
    html:
      p('<strong>Short answer:</strong> prepare your goals, the pages and features you need, your content, a few examples you like, and your budget and deadline.') +
      h2('Website brief checklist') +
      ul([
        '<strong>Goal</strong> — what should the website achieve? (enquiries, bookings, sales, information)',
        '<strong>Audience</strong> — who are your customers and where are they?',
        '<strong>Pages</strong> — list the pages you think you need.',
        '<strong>Features</strong> — booking, payments, accounts, blog, languages, integrations.',
        '<strong>Content</strong> — logo, brand colours, photos, text.',
        '<strong>Examples</strong> — websites you like and why.',
        '<strong>Domain and hosting</strong> — do you already have them?',
        '<strong>Budget and timeline</strong>.',
      ]) +
      p('Ready? Use our <a href="/contact">free quote form</a>.'),
  },
  {
    slug: 'does-my-business-need-a-website',
    icon: 'globe',
    title: 'Does My Business Need a Website?',
    keywords: ['does my business need a website', 'why a business needs a website', 'website vs facebook page', 'benefits of a business website'],
    intro: 'Why a website still matters when you already have social media, and what it does for your business.',
    meta: 'Does my business need a website? Why a website still matters alongside social media, and how it helps customers find, trust and contact your business.',
    html:
      p(
        '<strong>Short answer:</strong> yes, for most businesses. A website is the one place online you fully control, it helps you appear in Google and AI search results, and it gives customers a trusted way to learn about you and get in touch.',
      ) +
      h2('What a website does that social media cannot') +
      ul([
        'Appears in Google searches for your services',
        'Is fully under your control — no algorithm or platform changes',
        'Builds credibility with a professional presence',
        'Lets customers book, buy or enquire directly',
        'Collects enquiries you own',
      ]) +
      h2('Website vs a social media page') +
      p(
        'Social media is great for reach and engagement. A website is your permanent, professional home. The two work best together: social posts bring people to your website, where they can act.',
      ),
  },
  {
    slug: 'website-maintenance-checklist',
    icon: 'wrench',
    title: 'Website Maintenance Checklist',
    keywords: ['website maintenance checklist', 'what is website maintenance', 'website maintenance services', 'website updates and security'],
    intro: 'What keeping a website healthy involves after launch: updates, security, backups and performance.',
    meta: 'Website maintenance checklist: software updates, security, backups, performance checks, content updates and monitoring to keep your website healthy after launch.',
    html:
      p(
        '<strong>Short answer:</strong> website maintenance keeps a site secure, fast and up to date after launch — updates, security checks, backups, monitoring and content changes.',
      ) +
      h2('Regular maintenance tasks') +
      ul([
        'Update software, plugins and dependencies',
        'Check security and renew SSL certificates',
        'Take and test backups',
        'Monitor uptime and fix errors',
        'Check speed and Core Web Vitals',
        'Update content, prices and contact details',
        'Review forms and integrations still work',
      ]) +
      h2('Why it matters') +
      p(
        'Unmaintained websites become slow, insecure and outdated, which hurts trust and search rankings. See our <a href="/services/website-maintenance">website maintenance service</a>.',
      ),
  },
  {
    slug: 'how-to-plan-an-ecommerce-website',
    icon: 'shopping-cart',
    title: 'How to Plan an E-commerce Website',
    keywords: ['how to start an online store', 'ecommerce website planning', 'how to sell online', 'ecommerce website requirements'],
    intro: 'A step-by-step plan for launching an online store that customers trust.',
    meta: 'How to plan an e-commerce website: products, payments, shipping, policies, design and marketing — a step-by-step plan for launching an online store.',
    html:
      p('<strong>Short answer:</strong> decide what you sell and to whom, then plan products, payments, shipping, policies and how customers will find your store.') +
      h2('Step-by-step plan') +
      ul([
        '<strong>Products</strong> — categories, variants (size, colour), photos and descriptions.',
        '<strong>Payments</strong> — which payment methods and currencies your customers use.',
        '<strong>Shipping</strong> — zones, rates, couriers, and digital delivery if relevant.',
        '<strong>Policies</strong> — returns, refunds, privacy and terms.',
        '<strong>Platform</strong> — hosted platform or custom store.',
        '<strong>Design</strong> — fast, trustworthy product and checkout pages.',
        '<strong>Marketing</strong> — SEO, social media, email and analytics.',
      ]) +
      p('See <a href="/ecommerce-website-development">e-commerce website development</a>.'),
  },
  {
    slug: 'how-to-hire-a-remote-web-developer',
    icon: 'messages',
    title: 'How to Hire a Remote Web Developer',
    keywords: ['hire remote web developer', 'hire web developer online', 'freelance web developer', 'offshore web development'],
    intro: 'How remote website projects work, and how to choose a developer you can trust from anywhere in the world.',
    meta: 'How to hire a remote web developer: what to look for, how remote website projects work, communication, payments and ownership — for businesses worldwide.',
    html:
      p(
        '<strong>Short answer:</strong> look for a clear portfolio, direct communication, a transparent process and written agreement on scope, timeline, payments and ownership.',
      ) +
      h2('What to look for') +
      ul([
        'Real portfolio projects you can check',
        'Clear, prompt communication in your language',
        'A transparent process and milestones',
        'Experience with the features you need',
        'Agreement that you own your website and content',
      ]) +
      h2('How remote projects work') +
      ul([
        'Video calls and messaging for discussion and feedback',
        'Shared previews of designs and work in progress',
        'Online payments by milestone',
        'Handover of access, code and documentation',
      ]) +
      p('We work remotely with businesses worldwide — <a href="/contact">tell us about your project</a>.'),
  },
  {
    slug: 'signs-your-website-needs-a-redesign',
    icon: 'refresh',
    title: 'Signs Your Website Needs a Redesign',
    keywords: ['website redesign', 'when to redesign a website', 'outdated website', 'website redesign services'],
    intro: 'How to tell when a website is holding your business back, and what a redesign should fix.',
    meta: 'Signs your website needs a redesign: slow loading, poor mobile experience, outdated design, low enquiries and hard-to-update content — and what a redesign should fix.',
    html:
      p(
        '<strong>Short answer:</strong> if your website is slow, hard to use on phones, looks outdated, is difficult to update or does not bring enquiries, it is time for a redesign.',
      ) +
      h2('Common signs') +
      ul([
        'Slow loading, especially on mobile',
        'Not mobile-friendly',
        'Outdated design that no longer matches your brand',
        'Hard or impossible to update yourself',
        'Few enquiries or sales',
        'Poor visibility in Google',
        'Security warnings or old software',
      ]) +
      h2('What a redesign should deliver') +
      ul(['Modern, responsive design', 'Faster performance', 'Clear calls to action', 'Better SEO structure', 'An easy admin area for updates']),
  },
];

/* ------------------------------------------------------------------ */
/* Page builders                                                       */
/* ------------------------------------------------------------------ */
function industryHtml(i) {
  return (
    h2(`Key features for ${i.short}`) +
    ul(i.needs) +
    h2('Pages most websites in this industry include') +
    ul(i.pages) +
    h2('Useful integrations') +
    ul(i.integrations) +
    h2('How we work') +
    p(
      'Every project follows four steps — <strong>Discuss</strong>, <strong>Design</strong>, <strong>Develop</strong> and <strong>Launch</strong>. We work remotely with clients worldwide, communicate directly, and build fast, secure, responsive websites with an admin area so you can update content yourself.',
    ) +
    (i.project ? p(`Related project: <a href="${i.project.url}">${esc(i.project.name)}</a>.`) : '') +
    h2('Frequently asked questions') +
    i.faqs.map(([q, a]) => h3(q) + p(esc(a))).join('')
  );
}

export function industryPage(i) {
  return {
    slug: i.slug,
    title: i.title,
    publish: true,
    metaDescription: i.meta,
    sections: [
      { id: 'header', type: 'page_header', data: { eyebrow: `Websites for ${i.short}`, heading: i.title, intro: i.intro } },
      { id: 'details', type: 'rich_text', data: { heading: '', html: industryHtml(i) } },
      { id: 'services', type: 'services', data: { eyebrow: 'What we do', heading: 'Our Services', intro: 'Complete web solutions to take your business online' } },
      { id: 'cta', type: 'cta_banner', data: QUOTE_CTA },
    ],
  };
}

export function guidePage(g) {
  return {
    slug: g.slug,
    title: g.title,
    publish: true,
    metaDescription: g.meta,
    sections: [
      { id: 'header', type: 'page_header', data: { eyebrow: 'Guide', heading: g.title, intro: g.intro } },
      { id: 'article', type: 'rich_text', data: { heading: '', html: g.html } },
      {
        id: 'more',
        type: 'link_grid',
        data: {
          eyebrow: 'Keep reading',
          heading: 'More Guides',
          intro: '',
          items: GUIDES.filter((x) => x.slug !== g.slug)
            .slice(0, 3)
            .map((x) => ({ icon: x.icon, title: x.title, text: x.intro, url: `/${x.slug}` })),
          cta: { label: 'All guides', url: '/guides' },
        },
      },
      { id: 'cta', type: 'cta_banner', data: QUOTE_CTA },
    ],
  };
}

export const industryCards = (list = INDUSTRIES) => list.map((i) => ({ icon: i.icon, title: i.short, text: i.intro, url: `/${i.slug}` }));
export const guideCards = (list = GUIDES) => list.map((g) => ({ icon: g.icon, title: g.title, text: g.intro, url: `/${g.slug}` }));

export const HUB_PAGES = [
  {
    slug: 'industries',
    title: 'Industries',
    publish: true,
    metaTitle: 'Website Design & Development for Every Industry | TopTechSolutions',
    metaDescription:
      'Website design and development for every type of business — restaurants, salons, education, e-commerce, healthcare, real estate, startups and more. Worldwide, remote.',
    sections: [
      {
        id: 'header',
        type: 'page_header',
        data: {
          eyebrow: 'Industries',
          heading: 'Websites for Every Type of Business',
          intro: 'We design and build websites for businesses of every kind, working remotely with clients worldwide.',
        },
      },
      { id: 'industries', type: 'link_grid', data: { eyebrow: '', heading: '', intro: '', items: industryCards(), cta: { label: '', url: '' } } },
      {
        id: 'cta',
        type: 'cta_banner',
        data: {
          ...QUOTE_CTA,
          heading: 'Don’t see your industry?',
          text: 'We build websites for any type of business. Tell us what you need and we’ll propose the right solution.',
        },
      },
    ],
  },
  {
    slug: 'guides',
    title: 'Website Guides',
    publish: true,
    metaTitle: 'Website Guides for Business Owners | TopTechSolutions',
    metaDescription:
      'Practical website guides for business owners: costs, timelines, AI website builders vs custom websites, e-commerce planning, maintenance and hiring a remote web developer.',
    sections: [
      {
        id: 'header',
        type: 'page_header',
        data: { eyebrow: 'Guides', heading: 'Website Guides for Business Owners', intro: 'Straight answers to the questions people ask before building a website.' },
      },
      { id: 'guides', type: 'link_grid', data: { eyebrow: '', heading: '', intro: '', items: guideCards(), cta: { label: '', url: '' } } },
      { id: 'cta', type: 'cta_banner', data: QUOTE_CTA },
    ],
  },
];

// system: false — these are ordinary pages that can be edited, unpublished or deleted in the admin.
export const growthPages = () => [...HUB_PAGES, ...INDUSTRIES.map(industryPage), ...GUIDES.map(guidePage)].map((page) => ({ ...page, system: false }));

// Homepage section linking to the most important industry pages (internal links help them rank).
export const HOME_INDUSTRIES_SECTION = {
  id: 'industries',
  type: 'link_grid',
  visible: true,
  data: {
    eyebrow: 'Industries',
    heading: 'Websites for Every Type of Business',
    intro: 'We work remotely with businesses worldwide — whatever you do, we can build the website for it.',
    items: industryCards(INDUSTRIES.slice(0, 6)),
    cta: { label: 'View all industries', url: '/industries' },
  },
};

export const WORLDWIDE_SEO = {
  defaultTitle: 'TopTechSolutions — Custom Website Design & Development Worldwide',
  homeMetaTitle: 'Custom Website Design & Development Worldwide | TopTechSolutions',
  homeMetaDescription:
    'TopTechSolutions designs and builds custom, fast and responsive websites for businesses worldwide: website development, UI/UX design, e-commerce stores and website maintenance — delivered remotely.',
  defaultDescription:
    'Custom website design and development for businesses worldwide — websites, e-commerce, UI/UX design and maintenance, delivered remotely by TopTechSolutions.',
};

export const GROWTH_NAV = [
  ['footer_quick', 'Industries', '/industries'],
  ['footer_quick', 'Guides', '/guides'],
];
