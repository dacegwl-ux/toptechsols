// Copy for the home page process story. Step titles and descriptions are the same six steps
// shown on /process; diagram labels only restate them.
const BLUE = '#1565c0';
const NAVY = '#14365f';
const RED = '#d32f2f';
const PURPLE = '#7b3fe4';

export function buildProcessStory({ heading, consultHref = '/free-consultation', processHref = null, intro = null } = {}) {
  return {
    ariaLabel: 'Our development process, in three chapters',
    skip: 'Skip the process animation',
    intro: intro || {
      eyebrow: heading || 'Our Development Process',
      title: { lines: ['Six steps from', 'idea to launch.'], emphasis: 'launch.' },
      description: 'Scroll through how a project moves from the first conversation to ongoing support.',
      cta: 'See how it works',
    },
    chapters: [
      {
        kind: 'workflow',
        name: 'Discover & plan',
        tag: 'STEPS 01–02',
        title: ['Understand the goal,', 'then plan the build.'],
        description: 'We start with your business problem and the outcomes you want, then agree what gets built and in what order.',
        color: BLUE,
        status: 'Planning',
        panelLabel: 'Discovery',
        footerLabel: 'Steps 01–02',
        steps: [
          { no: '01', title: 'Discovery & Consultation', body: 'Understand the business problem and desired outcomes.' },
          { no: '02', title: 'Planning & Requirements', body: 'Agree scope, features, technology and delivery priorities.' },
        ],
        diagram: {
          gradient: [BLUE, '#2f80ed', RED],
          note: 'ILLUSTRATIVE — EVERY PLAN STARTS FROM YOUR GOALS',
          nodes: [
            { icon: 'user-round', label: 'Your business', caption: 'THE PROBLEM', x: 4, y: 38, step: 0, color: NAVY },
            { icon: 'message-square', label: 'Consultation', caption: 'DISCOVERY', x: 29, y: 15, step: 0, color: BLUE },
            { icon: 'target', label: 'Outcomes', caption: 'WHAT SUCCESS LOOKS LIKE', x: 29, y: 61, step: 0, color: RED },
            { icon: 'clipboard', label: 'Scope & features', caption: 'REQUIREMENTS', x: 54, y: 38, step: 1, color: BLUE },
            { icon: 'layers', label: 'Tech & priorities', caption: 'DELIVERY PLAN', x: 77, y: 38, step: 1, color: PURPLE },
          ],
          edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 3 }, { from: 3, to: 4 }],
        },
      },
      {
        kind: 'build',
        name: 'Design & build',
        tag: 'STEPS 03–04',
        title: ['Design it clearly,', 'build it properly.'],
        description: 'Interfaces are designed and checked against the user journey, then developed across the front end, back end and integrations.',
        color: PURPLE,
        status: 'In progress',
        footer: 'Design → development → finished website',
        steps: [
          { no: '03', title: 'UI/UX Design', body: 'Design clear interfaces and validate the user journey.' },
          { no: '04', title: 'Full-Stack Development', body: 'Develop the interface, backend and integrations.' },
        ],
        finishedSite: {
          src: '/tts/home/process-finished-vekzor.webp',
          alt: 'Preview of the Vekzor sportswear website',
          label: 'Vekzor — from our portfolio',
          width: 1400,
          height: 671,
        },
      },
      {
        kind: 'workflow',
        name: 'Launch & support',
        tag: 'STEPS 05–06',
        title: ['Launch with confidence,', 'keep improving.'],
        description: 'The application is tested and prepared for a reliable launch, and we agree how it will be maintained and improved afterwards.',
        color: RED,
        status: 'Launch',
        panelLabel: 'Release',
        footerLabel: 'Steps 05–06',
        steps: [
          { no: '05', title: 'Testing & Deployment', body: 'Test the application and prepare a reliable launch.' },
          { no: '06', title: 'Maintenance & Support', body: 'Agree ongoing maintenance and improvement needs.' },
        ],
        diagram: {
          gradient: [BLUE, PURPLE, RED],
          note: 'ILLUSTRATIVE — LAUNCH, THEN KEEP IMPROVING',
          nodes: [
            { icon: 'flask', label: 'Testing', caption: 'QUALITY CHECKS', x: 4, y: 38, step: 0, color: BLUE },
            { icon: 'shield-check', label: 'Ready to launch', caption: 'SIGN-OFF', x: 28, y: 15, step: 0, color: NAVY },
            { icon: 'rocket', label: 'Deployment', caption: 'GO LIVE', x: 52, y: 38, step: 0, color: RED },
            { icon: 'wrench', label: 'Maintenance', caption: 'ONGOING', x: 77, y: 22, step: 1, color: PURPLE },
            { icon: 'lifebuoy', label: 'Improvements', caption: 'AS YOU GROW', x: 77, y: 64, step: 1, color: BLUE },
          ],
          edges: [{ from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 }, { from: 2, to: 4 }],
        },
      },
    ],
    finale: {
      eyebrow: 'Ready to get started?',
      title: { lines: ['Let’s plan', 'your project.'], emphasis: 'your project.' },
      description: 'Tell us your goals and we’ll discuss a suitable technology approach.',
      cta: { label: 'Book a Free Consultation', href: consultHref },
      secondary: processHref ? { label: 'See the full process', href: processHref } : null,
    },
    navLabel: 'Process chapters',
    footer: { disclaimer: 'Illustrative visuals — every project is scoped to your business.', scrollHint: 'Scroll to explore' },
  };
}
