import { MemoryRouter } from 'react-router';
import { LazyMotion, domAnimation } from 'motion/react';
import { render } from '@testing-library/react';
import { SiteContext } from '../public/site.jsx';

export const site = {
  brand: { name: 'TopTechSolutions', tagline: 'Web Development & Design', description: 'A web development and design team.', logo: null, favicon: null },
  theme: {},
  seo: {
    baseUrl: 'https://example.test',
    defaultTitle: 'TopTechSolutions — Web Development & Design',
    titleTemplate: '%s | TopTechSolutions',
    defaultDescription: 'Default description.',
    defaultOgImage: '',
    robotsPolicy: 'index',
  },
  layout: { headerCtaLabel: 'Get a Quote', headerCtaUrl: '/#quote', footerBlurb: 'Footer blurb.', footerConnectHeading: 'Let’s Connect', footerNote: '' },
  contact: {},
  quoteForm: {
    projectTypes: ['Website Development', 'UI/UX Design'],
    budgetRanges: ['Not sure yet', 'Under $500'],
    timelines: ['Flexible'],
    privacyNote: 'Your details are stored so I can respond to your enquiry.',
    successMessage: 'Thank you — your request has been received.',
  },
  analyticsId: '',
  navigation: {
    header: [
      { id: 1, label: 'Home', url: '/', newTab: false },
      { id: 2, label: 'About', url: '/about', newTab: false },
      { id: 3, label: 'FAQ', url: '/#faq', newTab: false },
    ],
    footer_quick: [{ id: 4, label: 'Home', url: '/', newTab: false }],
    footer_services: [],
    footer_legal: [{ id: 5, label: 'Privacy Notice', url: '/privacy', newTab: false }],
  },
  social: [],
  team: [
    { id: 1, name: 'Sikandar Iqbal', role: 'Web Developer & Designer', bio: '', photo: null, photoAlt: '' },
    { id: 2, name: 'Muhammad Jamshaid', role: '', bio: '', photo: null, photoAlt: '' },
  ],
  services: [{ id: 1, title: 'Website Development', slug: 'website-development', icon: 'monitor-code', summary: 'Custom websites.', detailsHtml: '<p>Details</p>' }],
  tools: [{ id: 1, label: 'MariaDB', logoKey: 'mariadb', logo: null }],
  faqs: [
    { id: 1, question: 'How much does a website cost?', answerHtml: '<p>It depends on the scope.</p>', icon: 'badge-dollar' },
    { id: 2, question: 'Do you offer revisions?', answerHtml: '<p>Yes.</p>', icon: 'layers' },
    { id: 3, question: 'Do you provide maintenance?', answerHtml: '<p>Yes, ongoing support.</p>', icon: 'headset' },
  ],
  projects: [
    {
      id: 1,
      name: 'Bellavista Restaurant',
      slug: 'bellavista-restaurant',
      category: 'Restaurant Website',
      summary: '',
      featured: true,
      cover: null,
      coverAlt: '',
      liveUrl: '',
      tags: [],
    },
    { id: 2, name: 'Hidden Gem', slug: 'hidden-gem', category: 'Demo', summary: '', featured: false, cover: null, coverAlt: '', liveUrl: 'https://example.com/', tags: [] },
  ],
};

export function renderWithSite(ui, { route = '/', siteData = site } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <SiteContext.Provider value={siteData}>
        <LazyMotion features={domAnimation}>{ui}</LazyMotion>
      </SiteContext.Provider>
    </MemoryRouter>,
  );
}
