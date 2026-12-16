import { createContext, useContext } from 'react';

// Published site-wide data (brand, navigation, services, FAQs, projects, …).
export const SiteContext = createContext(null);

// Image uploaded for a built-in card or icon (admin → Bulk image upload), or null.
export function useCardImage(key) {
  const site = useContext(SiteContext);
  return (key && site?.cardImages?.[key]) || null;
}

export function useCardImages() {
  return useContext(SiteContext)?.cardImages || {};
}

export function useSite() {
  const site = useContext(SiteContext);
  if (!site) throw new Error('useSite must be used inside <SiteContext.Provider>');
  return site;
}
