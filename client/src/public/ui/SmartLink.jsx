import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Children, isValidElement, useContext } from 'react';
import { SiteContext } from '../site.jsx';
import { isPublicLink } from '../../../../shared/publicVisibility.js';
import { publicDestination } from '../../../../shared/serviceArchitecture.js';
import { legacyHomeDestination } from '../../../../shared/routes.js';
import { isExternalUrl } from '../../../../shared/sections.js';

// One link component for CMS-managed URLs: client-side navigation for same-site paths,
// safe attributes for external links, plain anchors for mailto/tel.
export function SmartLink({ to, newTab = false, children, ...rest }) {
  const site = useContext(SiteContext);
  if (/(^|\s)btn(\s|$)/.test(rest.className || '')) {
    let arrowFound = false;
    children = Children.toArray(children).map(child => {
      if (isValidElement(child) && child.type === ArrowRight) {
        arrowFound = true;
        return <span className="tts-fluent-arrow" aria-hidden="true" key="fluent-arrow"><ArrowRight size={17}/></span>;
      }
      return child;
    });
    if (!arrowFound) children.push(<span className="tts-fluent-arrow" aria-hidden="true" key="fluent-arrow"><ArrowRight size={17}/></span>);
  }
  const url = publicDestination(legacyHomeDestination(String(to || '')),site?.publicRedirects,site?.seo?.baseUrl);
  if (to && !url) return null;
  if (url && !isPublicLink(site,url)) return null;
  if (!url) return <span {...rest}>{children}</span>;
  if (url.startsWith('/') || url.startsWith('#')) {
    return (
      <Link to={url} {...rest}>
        {children}
      </Link>
    );
  }
  const external = isExternalUrl(url);
  return (
    <a href={url} {...(external || newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      {children}
    </a>
  );
}
