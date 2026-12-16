// Brand and team content (TopTechSolutions). Used by the seed for new installs and by the
// one-time upgrade in server/src/cli/upgrades.js for sites that were seeded before the rebrand.

export const OLD = {
  name: 'Sikandar Iqbal',
  defaultTitle: 'Sikandar Iqbal — Web Developer & Designer',
  titleTemplate: '%s | Sikandar Iqbal',
  footerBlurb: 'I help businesses build a strong online presence with modern, reliable and result-driven websites.',
  aboutHeading: 'Hi, I’m Sikandar Iqbal',
  aboutBody:
    'A Web Developer & Designer who creates modern, responsive and user-friendly websites for businesses, institutions and brands. I focus on clean design, strong performance and real business results.',
  aboutPageHeading: 'About Sikandar Iqbal',
};

export const BRAND = {
  name: 'TopTechSolutions',
  tagline: 'Full Stack Web Development & Design',
  description: 'TopTechSolutions creates modern, responsive and user-friendly websites for businesses, institutions and brands.',
};

export const SEO = {
  defaultTitle: 'TopTechSolutions — Web Development & Design',
  titleTemplate: '%s | TopTechSolutions',
};

export const FOOTER_BLURB = 'We help businesses build a strong online presence with modern, reliable and result-driven websites.';

export const ABOUT = {
  eyebrow: 'About us',
  heading: 'Hi, we’re TopTechSolutions',
  body: 'A web development and design team that creates modern, responsive and user-friendly websites for businesses, institutions and brands. We focus on clean design, strong performance and real business results.',
  ctaLabel: 'More About Us',
};

export const ABOUT_PAGE_HEADER = { eyebrow: 'About', heading: 'About TopTechSolutions', intro: 'Full Stack Web Development & Design' };

export const TEAM_SECTION = { id: 'team', type: 'team', visible: true, data: { eyebrow: 'Our team', heading: 'Meet the Team', intro: 'The people behind TopTechSolutions.' } };

// Only facts that were given: names, and Sikandar Iqbal's approved title. Add the rest in Admin → Team.
export const TEAM_MEMBERS = [
  { name: 'Sikandar Iqbal', role: 'Full Stack Developer & Designer' },
  { name: 'Muhammad Jamshaid', role: '' },
];

export const META = {
  home: { metaTitle: SEO.defaultTitle },
  about: {
    metaDescription: 'About TopTechSolutions, a web development and design team creating modern, responsive and user-friendly websites for businesses, institutions and brands.',
  },
  services: { metaDescription: 'Website Development, UI/UX Design, E-commerce Solutions and Website Maintenance by TopTechSolutions.' },
  portfolio: { metaDescription: 'A selection of recent website projects by TopTechSolutions.' },
};
