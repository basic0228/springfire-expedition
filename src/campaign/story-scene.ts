import {STAGES,type StageId,type Stage} from './stages';
const scenery={
 forest:new URL('../assets/springfire/optimized/springfire-forest.webp',import.meta.url).href,
 trail:new URL('../assets/springfire/optimized/springfire-trail.webp',import.meta.url).href,
 gate:new URL('../assets/springfire/optimized/springfire-background.webp',import.meta.url).href,
 river:new URL('../assets/springfire/optimized/springfire-river.webp',import.meta.url).href,
 sluice:new URL('../assets/springfire/optimized/springfire-sluice.webp',import.meta.url).href,
 pine:new URL('../assets/springfire/optimized/springfire-pine.webp',import.meta.url).href,
 garden:new URL('../assets/springfire/optimized/springfire-garden.webp',import.meta.url).href,
 mountain:new URL('../assets/springfire/optimized/springfire-mountain.webp',import.meta.url).href,
 bowl:new URL('../assets/springfire/optimized/springfire-bowl.webp',import.meta.url).href,
 village:new URL('../assets/springfire/optimized/springfire-village.webp',import.meta.url).href,
};
export function storyScene(stage:StageId,village=false,override?:Stage['background']){return scenery[override||(village?'village':STAGES[stage].background)];}
