import { slugify } from './routes.js';
import { artFor, artDescriptions } from './serviceCards.js';
export const draftKeys=['slug','summary','metaTitle','metaDescription','focusKeyword','secondaryKeywords','imageAlt','faqItems'];
const clean=(v,n)=>String(v??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n).trim();
export const normalizeKeyword=v=>clean(v,200).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function keywordConflicts(rows){
 const groups=new Map(); for(const r of rows){const k=normalizeKeyword(r.focusKeyword);if(k) groups.set(k,[...(groups.get(k)||[]),r]);} return [...groups.entries()].filter(([,v])=>v.length>1).map(([keyword,entries])=>({keyword,entries}));
}
export function templateDraft(title,{hasImage=false,imageDescription=''}={}){
 const t=clean(title,150); if(!slugify(t)) throw new Error('Enter a title containing letters or numbers.');
 const subject=clean(t,72), short=clean(t,42);
 return {slug:slugify(t),summary:`Explore ${subject.toLowerCase()} options tailored to your requirements. Discuss scope, integration and delivery priorities before committing to a project.`,metaTitle: `${short} | TopTechSolutions`.slice(0,60),metaDescription:clean(`Explore ${subject.toLowerCase()} with TopTechSolutions. Discuss your requirements, project scope, delivery priorities and a tailored quotation.`,155),focusKeyword:clean(t.toLowerCase(),200),secondaryKeywords:`${subject.toLowerCase()} services, ${subject.toLowerCase()} consultation`,imageAlt:hasImage?clean(imageDescription,300):artDescriptions[artFor(t)],faqItems:[{question:`What does ${subject.toLowerCase()} include?`,answer:'The scope depends on your requirements. Confirm the deliverables, integrations and acceptance criteria during consultation.'},{question:'How is the cost determined?',answer:'A quotation depends on the agreed scope, complexity and any third-party costs.'},{question:'How long will the project take?',answer:'The timeline depends on requirements, dependencies and feedback. Confirm the schedule before work begins.'},{question:'How do I get started?',answer:'Share your requirements and discuss the next steps with TopTechSolutions.'}].map(f=>({...f,status:'draft'}))};
}
export function safeDraft(raw,base){
 const out={...base}; for(const [key,max] of Object.entries({summary:400,metaTitle:60,metaDescription:155,focusKeyword:200,secondaryKeywords:3000})){if(typeof raw?.[key]==='string'&&clean(raw[key],max))out[key]=clean(raw[key],max);}
 if(Array.isArray(raw?.faqItems)&&raw.faqItems.length===4&&raw.faqItems.every(f=>typeof f?.question==='string'&&typeof f?.answer==='string'&&f.question.trim()&&f.answer.trim()))out.faqItems=raw.faqItems.map(f=>({question:clean(f.question,300),answer:clean(f.answer,3000),status:'draft'}));
 return out;
}
export const isEmptyDraftField=v=>v==null||v===''||(Array.isArray(v)&&v.length===0)||(typeof v==='string'&&!v.trim());
export function mergeDraft(current,draft,replace=false){const next={...current};for(const k of draftKeys)if(Object.hasOwn(draft,k)&&(replace||isEmptyDraftField(current[k])))next[k]=draft[k];return next;}
