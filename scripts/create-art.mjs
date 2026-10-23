import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../src/assets/iron-oath');
fs.mkdirSync(root,{recursive:true});
const C={iron:'#59636B',shadow:'#29323B',edge:'#C2C8C9',cape:'#A62F37',archer:'#648078',flag:'#D1B16D',boss:'#343943',copper:'#C27D46',skin:'#C89C78'};
function figure(role='captain',pose='idle'){
 const boss=role==='commander',archer=role==='archer',flag=role==='standard',enemy=role==='raider';
 const armor=boss?C.boss:C.iron,cloth=archer?C.archer:boss?'#702F32':C.cape;
 const stride=pose==='move'?9:0,lean=pose==='dodge'?-12:pose==='hurt'?8:0;
 let s=`<g transform="rotate(${lean} 64 88)"><ellipse cx="64" cy="122" rx="30" ry="5" fill="#182027" opacity=".35"/>
 <path d="M43 48L28 110L51 105L64 116L86 108L96 55L77 45Z" fill="${cloth}" stroke="${C.shadow}" stroke-width="3"/>
 <path d="M40 75L35 117L${51-stride} 122L58 86M69 85L${75+stride} 121L92 118L86 74" fill="${C.shadow}" stroke="${C.edge}" stroke-width="2"/>
 <path d="M34 117L54 117L54 124L30 124ZM73 117L94 117L99 124L73 124Z" fill="${C.shadow}"/>
 <path d="M43 47L84 47L91 85L79 99L47 99L35 84Z" fill="${armor}" stroke="${C.shadow}" stroke-width="3"/>
 <path d="M37 48L25 58L28 76L41 72M84 49L99 57L96 76L85 71" fill="${armor}" stroke="${C.shadow}" stroke-width="3"/>`;
 for(let y=57;y<=86;y+=9)s+=`<path d="M43 ${y}H84L82 ${y+7}H44Z" fill="${armor}" stroke="${C.edge}" stroke-width="1"/><path d="M52 ${y}V${y+7}M63 ${y}V${y+7}M74 ${y}V${y+7}" stroke="${boss?C.copper:C.flag}" stroke-width="1.5"/>`;
 s+=`<path d="M43 91H83" stroke="${C.flag}" stroke-width="5"/><rect x="58" y="87" width="12" height="9" fill="${C.shadow}" stroke="${C.copper}"/>
 <path d="M47 26H80V42Q64 58 47 42Z" fill="${C.skin}" stroke="${C.shadow}" stroke-width="2"/>
 <path d="M44 33V22Q46 10 64 10Q83 10 85 23V34L76 30H52Z" fill="${armor}" stroke="${C.shadow}" stroke-width="3"/>
 <path d="M44 31L43 49L49 52L53 32M80 32L80 51L86 47L85 31" fill="${armor}" stroke="${C.edge}" stroke-width="1.5"/>
 <path d="M52 18H78M62 11V29" stroke="${boss?C.copper:C.edge}" stroke-width="3"/>
 <path d="M54 35L60 36M69 36L75 35" stroke="${C.shadow}" stroke-width="2.6"/><path d="M64 37L62 42H66M59 47H69" stroke="#6B4435" stroke-width="1.5" fill="none"/>`;
 if(archer)s+=`<path d="M98 42Q126 72 98 108L104 75Z" fill="none" stroke="${C.flag}" stroke-width="4"/><path d="M98 42V108M66 73H119" stroke="${C.edge}" stroke-width="1.7"/><path d="M119 69L127 73L119 77Z" fill="${C.edge}"/><path d="M83 62L67 73L95 78" fill="none" stroke="${C.skin}" stroke-width="5"/>`;
 else if(flag)s+=`<path d="M102 16V123" stroke="${C.flag}" stroke-width="4"/><path d="M104 19L126 24L122 52L105 46Z" fill="${C.cape}" stroke="${C.flag}" stroke-width="2"/><path d="M109 29L115 34L121 29M109 36L115 41L121 36" stroke="${C.flag}" stroke-width="3"/>`;
 else if(pose==='attack')s+=`<path d="M85 60L101 55" stroke="${C.skin}" stroke-width="6"/><path d="M80 69L122 45" stroke="#815E43" stroke-width="4"/><path d="M113 46L127 36L122 50L116 51Z" fill="${C.edge}" stroke="${C.shadow}" stroke-width="1.5"/>`;
 else s+=`<path d="M99 25L106 122" stroke="#815E43" stroke-width="4"/><path d="M94 29L99 10L105 27L100 39Z" fill="${C.edge}" stroke="${C.shadow}" stroke-width="1.5"/><path d="M87 66L101 73" stroke="${C.skin}" stroke-width="5"/>`;
 if(pose==='hurt')s+=`<path d="M25 71L43 61L65 80" fill="none" stroke="${C.edge}" stroke-width="5"/>`;
 if(boss)s+=`<path d="M34 44L20 55L26 67L43 59M86 44L105 54L101 68L83 60" fill="${C.boss}" stroke="${C.copper}" stroke-width="3"/><path d="M48 8H81" stroke="${C.copper}" stroke-width="6"/>`;
 if(enemy)s+=`<path d="M46 53L83 91" stroke="#776653" stroke-width="5"/>`;
 return s+'</g>';
}
const entries=[];
function save(id,size,role,pose){
 const title={captain:'전위대장',archer:'척후궁수',standard:'군기수',commander:'철갑 장군',raider:'적 선봉'}[role];
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128"><title>${title} · ${pose}</title>${figure(role,pose)}</svg>\n`;
 fs.writeFileSync(path.join(root,id+'.svg'),svg);entries.push({key:id,svg:id+'.svg',width:size,height:size,origin:[.5,1]});
}
for(const pose of ['idle','move','attack','dodge','hurt'])save('player-'+pose,128,'captain',pose);
save('support-archer',128,'archer','idle');save('support-standard',128,'standard','idle');
save('mob-raider',96,'raider','idle');save('boss-commander',256,'commander','idle');
for(const [id,body] of [
 ['icon-guard',`<path d="M5 4L16 1L27 4V17L16 30L5 17Z" fill="${C.iron}" stroke="${C.edge}" stroke-width="2"/><path d="M16 6V24M9 13H23" stroke="${C.flag}" stroke-width="3"/>`],
 ['icon-standard',`<path d="M7 2V30M5 29H13" stroke="${C.edge}" stroke-width="3"/><path d="M9 4L28 7L23 21L9 18Z" fill="${C.cape}" stroke="${C.flag}" stroke-width="2"/>`]
]){fs.writeFileSync(path.join(root,id+'.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${body}</svg>\n`);entries.push({key:id,svg:id+'.svg',width:32,height:32,origin:[.5,.5]});}
let walls='';for(let x=0;x<1672;x+=92)walls+=`<path d="M${x} 290V210H${x+48}V290Z" fill="#343943"/>`;
const keyart=`<svg xmlns="http://www.w3.org/2000/svg" width="1672" height="941" viewBox="0 0 1672 941"><title>철령의 맹세 · 황혼 성문과 전위대</title><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#29323B"/><stop offset=".58" stop-color="#C27D46"/><stop offset="1" stop-color="#4B4542"/></linearGradient><linearGradient id="land" x2="0" y2="1"><stop stop-color="#6D5143"/><stop offset="1" stop-color="#29323B"/></linearGradient></defs><path fill="url(#sky)" d="M0 0H1672V941H0Z"/><circle cx="1010" cy="270" r="170" fill="#D1B16D" opacity=".6"/><path d="M0 270L320 190L600 245L950 160L1250 245L1672 210V610H0Z" fill="#29323B" opacity=".6"/>${walls}<path d="M0 285H1672V635H0Z" fill="#343943"/><path d="M690 250H1080V640H690Z" fill="#59636B"/><path d="M770 370Q885 220 1000 370V650H770Z" fill="#20272F"/><path d="M791 380Q885 260 979 380V650H791Z" fill="#29323B" stroke="#C27D46" stroke-width="10"/><path d="M0 630H1672V941H0Z" fill="url(#land)"/><path d="M880 630L410 941M900 630L1260 941M0 747H1672M0 855H1672" stroke="#C2C8C9" opacity=".12" stroke-width="5"/><path d="M620 290V620M1120 290V620" stroke="#D1B16D" stroke-width="8"/><path d="M625 305L700 320L679 449L626 420M1125 305L1200 320L1179 449L1126 420" fill="#A62F37" stroke="#D1B16D" stroke-width="5"/><g transform="translate(390 390) scale(2.8)">${figure('archer')}</g><g transform="translate(630 280) scale(4)">${figure('captain','attack')}</g><g transform="translate(1030 380) scale(2.9)">${figure('standard')}</g><path d="M0 883H1672V941H0Z" fill="#29323B" opacity=".6"/></svg>\n`;
fs.writeFileSync(path.join(root,'iron-oath-keyart.svg'),keyart);
fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify({version:'iron-oath-original-v1',status:'Original code-authored prototype; publication and historical review pending',assets:entries},null,2)+'\n');
console.log('Original SVG resources generated: 11 runtime slots + one title illustration.');
