import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HomePreview } from '../pages/HomePreview.jsx';
import { PageSections } from './index.jsx';
import { Header } from '../layout/Header.jsx';
import { Footer } from '../layout/Footer.jsx';
import { renderWithSite, site } from '../../test/fixtures.jsx';

const cta = (label, url) => ({ label, url });
const homePage = {
  slug: 'home',
  title: 'Home',
  sections: [
    {
      id: 'hero',
      type: 'hero',
      visible: true,
      data: {
        eyebrow: 'Web Development • UI/UX Design • E-commerce Solutions',
        titleLine: 'Your Business. Your Vision.',
        titleAccent: 'Our Expertise.',
        paragraph: 'I build websites that turn your ideas into a powerful online presence, helping your business connect with customers and grow.',
        primaryCta: cta('Get a Free Quote', '/#quote'),
        secondaryCta: cta('View Portfolio', '/portfolio'),
        image: { mediaId: null, alt: '', media: null },
        imageMode: 'illustration',
        comparison: {
          enabled: true,
          beforeLabel: 'Before',
          afterLabel: 'After',
          caption: 'Conceptual demo — an illustration of a redesign, not a real client result.',
          beforeImage: null,
          afterImage: null,
        },
      },
    },
    { id: 'services', type: 'services', visible: true, data: { eyebrow: 'What I do', heading: 'My Services', intro: '' } },
    {
      id: 'portfolio',
      type: 'projects',
      visible: true,
      data: { eyebrow: '', heading: 'My Recent Work', intro: '', mode: 'featured', cta: cta('View All Projects', '/portfolio') },
    },
    { id: 'secret', type: 'rich_text', visible: false, data: { heading: 'Hidden draft block', html: '<p>hidden</p>' } },
    { id: 'faq', type: 'faq', visible: true, data: { eyebrow: 'FAQ', heading: 'Frequently Asked Questions', intro: '', assurances: [] } },
  ],
};

describe('public page rendering', () => {
  it('renders the exact approved hero copy in a single <h1> with both CTAs', () => {
    renderWithSite(<PageSections page={homePage} />);
    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0].textContent).toBe('Your Business. Your Vision. Our Expertise.');
    expect(screen.getByText('I build websites that turn your ideas into a powerful online presence, helping your business connect with customers and grow.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get a Free Quote/ })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('link', { name: /View Portfolio/ })).toHaveAttribute('href', '/portfolio');
  });

  it('renders managed company points and all published tools directly on the homepage', () => {
    const page = { ...homePage, sections: [
      { id: 'about', type: 'about', data: { heading: 'Company', body: 'Connected software for bookings.', points: [{ title: 'Booking workflow', text: 'Track each request.' }] } },
      { id: 'stack', type: 'tools', data: { heading: 'Our Technology Stack' } },
    ] };
    renderWithSite(<HomePreview page={page}/>, { siteData: { ...site, tools: [
      { id: 1, label: 'React', logoKey: 'react' },
      { id: 2, label: 'Custom CMS tool', logoKey: 'generic' },
    ] } });
    expect(screen.getByText('Connected software for bookings.')).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Booking workflow' })).toBeVisible();
    expect(screen.getByText('Track each request.')).toBeVisible();
    expect(screen.getByText('React')).toBeVisible();
    expect(screen.getByText('Custom CMS tool')).toBeVisible();
  });

  it('does not render hidden sections', () => {
    renderWithSite(<PageSections page={homePage} />);
    expect(screen.queryByText('Hidden draft block')).not.toBeInTheDocument();
  });

  it('labels the before/after comparison as a conceptual demo and makes it keyboard operable', () => {
    renderWithSite(<PageSections page={homePage} />);
    const slider = screen.getByRole('slider', { name: /Before and After comparison/ });
    expect(slider).toHaveAttribute('aria-valuetext', '50% before, 50% after');
    expect(slider).toHaveAccessibleDescription(/Conceptual demo/);
    fireEvent.change(slider, { target: { value: '80' } });
    expect(slider).toHaveAttribute('aria-valuetext', '80% before, 20% after');
  });

  it('shows featured projects first, topped up to three, with a live link only when one is verified', () => {
    renderWithSite(<PageSections page={homePage} />);
    expect(screen.getByRole('link', { name: 'Bellavista Restaurant' })).toHaveAttribute('href', '/portfolio/bellavista-restaurant');
    // Fewer than three projects are featured, so the unfeatured one fills the row.
    expect(screen.getAllByText('Hidden Gem').length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: /Visit the live Bellavista/ })).not.toBeInTheDocument();
    expect(screen.getAllByText('Preview image coming soon').length).toBeGreaterThan(0);
  });

  it('hides a collection section entirely when it has nothing to show', () => {
    renderWithSite(<PageSections page={homePage} />, { siteData: { ...site, services: [], faqs: [] } });
    expect(screen.queryByRole('heading', { name: 'My Services' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Frequently Asked Questions' })).not.toBeInTheDocument();
  });

  it('falls back to the page title as <h1> when no section provides one', () => {
    renderWithSite(
      <PageSections page={{ slug: 'x', title: 'Plain Page', sections: [{ id: 'body', type: 'rich_text', visible: true, data: { heading: 'Sub', html: '<p>Text</p>' } }] }} />,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Plain Page');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Sub');
  });
});

describe('team section', () => {
  it('shows each published member with initials until a photo is uploaded', () => {
    renderWithSite(
      <PageSections
        page={{ slug: 'about', title: 'About', sections: [{ id: 'team', type: 'team', visible: true, data: { eyebrow: 'Our team', heading: 'Meet the Team', intro: '' } }] }}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Sikandar Iqbal', level: 3 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Muhammad Jamshaid', level: 3 })).toBeInTheDocument();
    expect(screen.getByText('Web Developer & Designer')).toBeInTheDocument();
    expect(screen.getByText('SI')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('MJ')).toBeInTheDocument();
  });
});

describe('FAQ accordion', () => {
  it('uses buttons with aria-expanded, keeps answers in the DOM and supports arrow keys', async () => {
    const user = userEvent.setup();
    renderWithSite(<PageSections page={homePage} />);
    const buttons = site.faqs.map((f) => screen.getByRole('button', { name: f.question }));
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'false');
    // Answers are present for crawlers even while collapsed.
    expect(screen.getByText('It depends on the scope.')).toBeInTheDocument();

    await user.click(buttons[0]);
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'true');
    const panel = document.getElementById(buttons[0].getAttribute('aria-controls'));
    expect(panel).toHaveAttribute('data-open', 'true');
    expect(panel).toHaveAttribute('aria-labelledby', buttons[0].id);

    buttons[0].focus();
    await user.keyboard('{ArrowDown}');
    expect(buttons[1]).toHaveFocus();
    await user.keyboard('{End}');
    expect(buttons[2]).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(buttons[0]).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(buttons[2]).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(buttons[2]).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(' ');
    expect(buttons[2]).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('header and footer', () => {
  it('marks the current page and exposes a keyboard-operable mobile menu', async () => {
    const user = userEvent.setup();
    renderWithSite(<Header />, { route: '/about' });
    const main = screen.getByRole('navigation', { name: 'Main' });
    expect(within(main).getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
    expect(within(main).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    expect(within(main).getByRole('link', { name: 'FAQ' })).toHaveAttribute('href', '/#faq');

    const toggle = screen.getByRole('button', { name: 'Open menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: 'Mobile' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('footer shows no social icons or contact details until they are verified', () => {
    const { unmount } = renderWithSite(<Footer />);
    expect(screen.queryByRole('link', { name: /opens in a new tab/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy Notice' })).toHaveAttribute('href', '/privacy');
    unmount();
    renderWithSite(<Footer />, {
      siteData: { ...site, social: [{ id: 1, platform: 'github', label: 'GitHub', url: 'https://github.com/example' }], contact: { email: 'hello@example.test' } },
    });
    const link = screen.getByRole('link', { name: 'GitHub (opens in a new tab)' });
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(screen.getByRole('link', { name: 'hello@example.test' })).toHaveAttribute('href', 'mailto:hello@example.test');
  });
});
