import type {Page} from 'playwright';
export async function enterPromiseChoices(p:Page){
 let advanced=false;for(let i=0;i<4&&await p.locator('[data-mode=puzzle][data-puzzle-phase=story]').count();i++){await p.locator('[data-story-next]').click();advanced=true;}
 if(await p.locator('[data-mode=puzzle][data-puzzle-phase]').count())await p.locator('[data-mode=puzzle][data-puzzle-phase=choose],[data-mode=puzzle][data-puzzle-phase=solved]').waitFor();
 if(advanced&&await p.locator('[data-puzzle-phase=choose]').count())await p.waitForFunction(()=>document.activeElement?.hasAttribute('data-puzzle-content'));
}
