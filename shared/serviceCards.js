export const currencies = ['USD','EUR','GBP'];
export const priceUnits = ['project','month','hour'];
export function validPriceRange(min,max) {
  return typeof min === 'number' && typeof max === 'number' && Number.isFinite(min) && Number.isFinite(max) && min > 0 && max >= min && max <= 9999999999.99;
}
export function priceLabel(service) {
  if (!service.showPrice || !validPriceRange(service.priceMin,service.priceMax) || !currencies.includes(service.currency) || !priceUnits.includes(service.priceUnit)) return 'Custom quote';
  const format = n => new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
  return `${service.currency} ${format(service.priceMin)}–${format(service.priceMax)} / ${service.priceUnit}`;
}
export function readFaqItems(raw) {
  try { const items = typeof raw === 'string' ? JSON.parse(raw) : raw; return Array.isArray(items) ? items.filter(f=>f && typeof f.question==='string' && typeof f.answer==='string' && f.question.trim() && f.answer.trim()) : []; } catch { return []; }
}
export function serviceCardFields(row,{admin=false}={}) {
  const min=row.price_min==null?null:Number(row.price_min), max=row.price_max==null?null:Number(row.price_max);
  const showPrice=Boolean(Number(row.show_price)) && validPriceRange(min,max);
  return {showPrice,priceMin:admin||showPrice?min:null,priceMax:admin||showPrice?max:null,currency:row.currency||'USD',priceUnit:row.price_unit||'project',faqItems:readFaqItems(row.faq_items).filter(f=>admin||f.status==='published'),...(admin?{focusKeyword:row.focus_keyword||'',secondaryKeywords:row.secondary_keywords||''}:{})};
}
export const artFor = (value='', fallback='web') => {
  const text=String(value).toLowerCase();
  const rules=[[/slow|speed|performance|audit|rocket/,'audit'],[/facebook|instagram|reels|social|marketing|target|megaphone/,'marketing'],[/ecommerce|e-commerce|retail|shopping|store/,'store'],[/mobile|smartphone/,'mobile'],[/ai automation|\bai\b|sparkles|workflow|wrench|inefficient/,'ai'],[/cloud|devops|hosting|globe/,'cloud'],[/seo|ranking|search|google|file-text/,'seo'],[/software|saas|mvp|inventory|erp|crm|layers|database/,'software'],[/consult|team|user|contact|calendar|messages|support/,'consult']];
  return rules.find(([rule])=>rule.test(text))?.[1]||fallback;
};
export const artDescriptions={software:'Illustrative business software dashboard with navigation and charts',web:'Illustrative desktop and mobile website layouts',mobile:'Illustrative mobile application screens',ai:'Illustrative automation workflow with connected steps',store:'Illustrative online store with product listings',seo:'Illustrative search performance dashboard',cloud:'Illustrative server and cloud infrastructure',marketing:'Illustrative campaign analytics dashboard',audit:'Illustrative website audit report with a score gauge',consult:'Illustrative consultation and project planning workspace'};

// Existing records preserve their original catalogue membership until explicitly edited.
export function solutionCardVisible(service) {
  if (service.showInSolutions !== undefined && service.showInSolutions !== null) return Boolean(service.showInSolutions);
  return ['custom-software-development','web-application-development','mobile-app-development','ai-automation','ecommerce-development','seo-services','cloud-devops','digital-marketing'].includes(service.slug);
}

export function visibleServiceFaqs(service){return readFaqItems(service.faqItems).filter(f=>f.status==='published');}
