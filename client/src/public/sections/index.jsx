import { pageBreadcrumbs } from '../../../../shared/technicalSeo.js';
import { useSite } from '../site.jsx';
import { PageDesignContext, pageDesign } from '../ui/PageDesign.jsx';
import { ArchitectureDiagram, ProcessRoadmap } from '../ui/JourneyDiagrams.jsx';
import { SolutionGrid } from '../ui/SolutionGrid.jsx';
import { About, Capabilities, Differentiators, Hero, Process, Projects, Services, Tools } from './home.jsx';
import { ArticleList, AuditTool, Consultation, LeadChoices } from './leads.jsx';
import { Mission, TeamProfiles } from './WhoWeAre.jsx';
import { Breadcrumbs, ContactDetails, CtaBanner, Faq, ImageText, PageHeader, Quote, RichText, ServicesDetail, Team, LinkGrid, Packages } from './more.jsx';

// Section type → component. Keys match shared/sections.js.
const COMPONENTS = {
  hero: Hero,
  solution_grid: SolutionGrid,
  architecture_diagram: ArchitectureDiagram,
  process_roadmap: ProcessRoadmap,
  capabilities: Capabilities,
  services: Services,
  services_detail: ServicesDetail,
  projects: Projects,
  differentiators: Differentiators,
  process: Process,
  tools: Tools,
  about: About,
  team: (props) => (props.data?.layout === 'profiles' ? <TeamProfiles {...props} /> : <Team {...props} />),
  mission: Mission,
  link_grid: LinkGrid,
  packages: Packages,
  quote: Quote,
  faq: Faq,
  audit_tool: AuditTool,
  consultation_form: Consultation,
  article_list: ArticleList,
  lead_choices: LeadChoices,
  page_header: PageHeader,
  rich_text: RichText,
  image_text: ImageText,
  cta_banner: CtaBanner,
  contact_details: ContactDetails,
};

export function SectionBlock({section,preview=false}) {const Component=COMPONENTS[section.type];return Component ? <Component id={section.id} data={section.data} headingTag="h2" preview={preview}/> : null;}

const H1_TYPES = new Set(['hero', 'page_header', 'mission']);

// Renders a page's ordered, visible sections. Exactly one section owns the <h1>;
// if none can, the page title is rendered as the <h1>.
export function PageSections({ page, preview = false }) {
  const site = useSite();
  const design = pageDesign(page, site);
  const sections = (page.sections ?? []).filter((s) => s.visible !== false && COMPONENTS[s.type]);
  const h1Index = sections.findIndex((s) => H1_TYPES.has(s.type));
  const crumbs = page.slug === 'home' ? null : [{label:'Home',to:'/'},...pageBreadcrumbs(page,site).map((c,i,a)=>({label:c.name,...(i<a.length-1?{to:c.path}:{})}))];
  return (
    <PageDesignContext.Provider value={design}>
    <div className={`tts-inner-page tts-page-${design.kind}`} data-page={page.slug}>
      {crumbs && sections[h1Index]?.type==='hero' && <div className="page-container pt-4"><Breadcrumbs items={crumbs}/></div>}
      {h1Index === -1 ? (
        <PageHeader data={{heading:page.title,intro:page.metaDescription}} crumbs={crumbs} />
      ) : null}
      {sections.map((section, index) => {
        const Component = COMPONENTS[section.type];
        return (
          <Component
            key={section.id}
            id={section.id}
            data={section.data}
            headingTag={index === h1Index ? 'h1' : 'h2'}
            crumbs={index === h1Index ? crumbs : null}
            preview={preview}
          />
        );
      })}
    </div>
    </PageDesignContext.Provider>
  );
}
