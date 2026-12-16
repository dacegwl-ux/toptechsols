import {test, expect} from '@playwright/test';

test('desktop dropdowns open on title hover, stay open while moving into them, and support keyboard dismissal', async ({page}) => {
 await page.setViewportSize({width:1600,height:900});
 await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Main',exact:true});
 const solutions=nav.locator('a[href="/solutions"]').first();
 const services=nav.locator('a[href="/services"]').first();
 await expect(solutions).toHaveText('Solutions');
 await expect(services).toHaveText('Services');
 await solutions.hover();
 const trigger=nav.getByRole('button',{name:'Solutions submenu'});
 await expect(trigger).toHaveAttribute('aria-expanded','true');
 const panel=nav.locator('.tts-nav-expanded .tts-dropdown-panel');
 await expect(panel).toBeVisible();
 await panel.getByRole('link').first().hover();
 await expect(panel).toBeVisible();
 await services.hover();
 await expect(trigger).toHaveAttribute('aria-expanded','false');
 const servicesTrigger=nav.getByRole('button',{name:'Services submenu'});
 await expect(servicesTrigger).toHaveAttribute('aria-expanded','true');
 await page.keyboard.press('Escape');
 await expect(servicesTrigger).toHaveAttribute('aria-expanded','false');
 await servicesTrigger.focus();
 await page.keyboard.press('Enter');
 await expect(servicesTrigger).toHaveAttribute('aria-expanded','true');
 await page.keyboard.press('Tab');
 await expect(nav.locator('.tts-nav-expanded .tts-dropdown-panel a').first()).toBeFocused();
 await page.keyboard.press('Escape');
 await expect(servicesTrigger).toBeFocused();
 await expect(servicesTrigger).toHaveAttribute('aria-expanded','false');
});

test('mobile submenus open by tap',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.getByRole('button',{name:'Open menu',exact:true}).click();
 const nav=page.getByRole('navigation',{name:'Mobile',exact:true});
 await expect(nav.locator('a[href="/solutions"]').first()).toHaveText('Solutions');
 await nav.getByText('Explore solutions',{exact:true}).click();
 await expect(nav.locator('details[open] a').first()).toBeVisible();
});
