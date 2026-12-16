import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { PageSections } from './index.jsx';
import { ServiceView, SolutionView } from '../pages/views.jsx';
import { renderWithSite, site } from '../../test/fixtures.jsx';
import { SOLUTIONS } from '../../../../shared/solutionCatalog.js';

const sample = (slug, title) => ({slug,title,sections:[{id:'header',type:'page_header',data:{heading:title,intro:'Published introduction.'}},{id:'body',type:'rich_text',data:{html:'<p>Published content.</p>'}},{id:'private',type:'rich_text',visible:false,data:{html:'<p>Hidden draft.</p>'}}]});
const hubs = ['solutions','services','custom-solutions','industries','portfolio','packages','blog','guides','about','technology','process','challenges','free-website-audit','free-consultation','contact','privacy','terms'];

describe('branded inner-page templates',()=>{
  it.each(hubs)('renders /%s with one heading and preserves published content',slug=>{
    const {container}=renderWithSite(<PageSections page={sample(slug,slug)}/>,{route:`/${slug}`});
    expect(container.querySelector('.tts-inner-page')).toBeInTheDocument();
    expect(container.querySelector('.tts-inner-hero')).toBeInTheDocument();
    expect(screen.getAllByRole('heading',{level:1})).toHaveLength(1);
    expect(screen.getByText('Published content.')).toBeInTheDocument();
    expect(screen.queryByText('Hidden draft.')).not.toBeInTheDocument();
  });
  it('preserves a published service description and details in the service layout',()=>{
    const {container}=renderWithSite(<ServiceView service={site.services[0]}/>);
    expect(container.querySelector('.tts-page-service')).toBeInTheDocument();
    expect(screen.getByText('Details')).toBeInTheDocument();
    expect(screen.getByRole('link',{name:/All services/})).toHaveAttribute('href','/services');
  });
  it.each(SOLUTIONS)('renders $title with its actual scope items',solution=>{
    const {container}=renderWithSite(<SolutionView solution={solution}/>);
    expect(container.querySelector('.tts-page-solution')).toBeInTheDocument();
    expect(screen.getByRole('heading',{level:1,name:solution.title})).toBeInTheDocument();
    for(const item of solution.items)expect(screen.getByText(item)).toBeInTheDocument();
  });
  it('uses editorial layout for a published article',()=>{
    const page=sample('test-guide','Test guide');page.sections[1].id='article';
    const {container}=renderWithSite(<PageSections page={page}/>);
    expect(container.querySelector('.tts-editorial-body')).toBeInTheDocument();
    expect(screen.getByRole('complementary',{name:'Related resources'})).toBeInTheDocument();
  });
});
