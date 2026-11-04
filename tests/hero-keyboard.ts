import type {Page} from 'playwright';
/** Select through the public Q/Shift+Q controls, respecting the actual shared cooldown. */
export async function selectHero(page:Page,hero:0|1|2){const current=await page.evaluate(()=>(window as any).__SPRINGFIRE_CAMPAIGN__.hero);if(current===hero)return;await page.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__.switchCd===0);await page.keyboard.press((hero-current+3)%3===1?'q':'Shift+q');await page.waitForFunction(h=>(window as any).__SPRINGFIRE_CAMPAIGN__.hero===h,hero);}
