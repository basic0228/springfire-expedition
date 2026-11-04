import {STAGES,type StageId,type Stage} from './stages';
import {PROLOGUE,chapterContext,openingBeat,aftermath,missionFor} from './narrative';
export type StoryBeat={id:string,theme:'world'|'home'|'darkening'|'journey'|'restore',scene:Stage['background'],place:string,caption:string,hero?:0|1|2};
export type StoryMission={reason:string,objective:string,steps:{title:string,detail:string}[],notice?:string};
export type StoryLine={speaker:string,text:string,hero?:number,kind?:'mission'|'memory'|'story'|'farewell'|'together',beat?:StoryBeat,mission?:StoryMission};
export type StoryMode='intro'|'resume'|'retry'|'replay'|'clear'|'context'|'puzzle'|'help';
export function portraitHero(speaker:string){return speaker.includes('호담')?0:speaker.includes('여울')?1:speaker.includes('솔깃')?2:undefined;}
export
const BOSS_REASON:Partial<Record<StageId,StoryLine[]>>={
 '1-3':[{speaker:'연락병',text:'성문이 닫힌 뒤, 돌장군은 누구도 지나가게 하지 않아요. 안쪽 마을에는 밤을 밝힐 불도, 돌아올 가족도 기다리고 있어요.'},{speaker:'여울',hero:1,kind:'memory',text:'돌장군도 이 문을 지키던 친구였대. 갑옷의 그을음 매듭이 겁에 질리게 한 거야. 부수지 말고 매듭을 풀어서, 마을로 가는 길과 첫 본불을 함께 되찾자.'}],
 '2-3':[{speaker:'나루 장인',text:'청동거북이 잠근 수문 때문에 물이 한쪽으로만 몰려요. 배에 실은 먹을거리도, 건너편 등불도 오래 버티지 못해요.'},{speaker:'여울',hero:1,kind:'memory',text:'물을 지키던 등껍질이 그을음에 묶였구나. 물줄기를 피하고 목의 매듭을 풀면, 거북도 다시 모두의 물길을 지킬 수 있을 거야.'}],
 '3-3':[{speaker:'솔깃',hero:2,text:'파수꾼의 가지가 약속문 너머의 본불을 막고 있어. 길을 잃은 친구들은 고향의 불빛을 보지 못하고 돌아서고 있어.'},{speaker:'호담',hero:0,kind:'memory',text:'뿌리를 베는 싸움은 하지 말자. 기억을 지키려던 마음이 거울 매듭에 갇혔대. 진짜 매듭을 찾아 열고, 파수꾼에게 우리가 모은 세 고향의 약속을 보여 주자.'}],
 '4-2':[{speaker:'재콩',text:'묵운은 마지막 불까지 잃을까 두려워 봄그릇을 꼭 움켜쥐었단다. 불을 한곳에 가두면 마을의 등불과 봄바람은 차갑게 식고 말아.'},{speaker:'여울',hero:1,kind:'memory',text:'우리가 지켜 온 용기와 돌봄, 약속을 보여 주자. 묵운을 부수거나 불을 빼앗는 게 아니라, 세 매듭을 풀어 함께 나눌 수 있게 돕는 거야.'}]
};

export function stageStory(stage:StageId,mode:StoryMode):StoryLine[]{
 const c=STAGES[stage],convert=([speaker,text]:[string,string]):StoryLine=>({speaker,text,hero:portraitHero(speaker)});
 if(mode==='clear')return [aftermath(stage),...c.clear.map(convert)];
 const intro=mode==='intro'||mode==='replay';let lines:StoryLine[]=intro?c.intro.map(convert):[];
 if(intro){if(stage==='P-01')lines=structuredClone(PROLOGUE);else{const context=chapterContext(stage),reason=BOSS_REASON[stage];if(reason)lines=[...structuredClone(reason),...lines];else if(context)lines.unshift({...context});if(lines[0])lines[0]={...lines[0],beat:openingBeat(stage)};}}
 const mission=missionFor(stage);mission.notice=mode==='resume'?'마지막 쉼터에서 이어가요.':mode==='retry'?'마지막 쉼터부터 다시 도전해요. 체력과 기술이 준비되고 이 구간의 적과 임무는 다시 시작해요.':undefined;
 lines.push({speaker:'원정 안내',kind:'mission',text:(mission.notice?mission.notice+' ':'')+mission.steps.map(step=>step.detail).join(' '),mission});return lines;
}
export const recoveryStory:StoryLine[]=[{speaker:'여울',hero:1,text:'쉼터는 우리의 진행을 기억하는 지점이야. 쉼터 표식 옆에서 E를 길게 눌러 처음 켜면, 체력이 가득 차고 기술도 준비돼.'},{speaker:'여울',hero:1,text:'회복은 새 쉼터를 켤 때 한 번 이루어져. 버섯 자리는 E로 채취해서 보관하는 곳이야. 다쳤을 때 1번 키나 버섯 버튼으로 먹으면 체력20을 회복해. 체력이 가득하면 쓰지 않고, 먹은 버섯은 죽거나 다시 시작해도 돌려받지 않아.'},{speaker:'원정 안내',kind:'mission',text:'지도에 나가거나 새로고침하면 마지막 쉼터에서 계속할 수 있어요. 일시정지 화면의 「현재 쉼터 다시」는 그 구간의 적과 임무도 함께 처음으로 돌려요.'}];
export class StoryCursor{index=0;constructor(public lines:StoryLine[]){if(!lines.length)throw Error('Empty story');}get line(){return this.lines[this.index];}get last(){return this.index===this.lines.length-1;}next(){if(this.last)return false;this.index++;return true;}back(){if(this.index===0)return false;this.index--;return true;}}

export const FAREWELLS=[
 {id:'end-hodam',speaker:'호담',hero:0,text:'무서운 건 안 없어졌어. 그런데 이제 혼자 무섭지는 않아.',action:'호담이 창을 내려놓고 친구들 쪽으로 몸을 돌려요.',reply:'다음 길도 함께 걸을게. 이제 깃발 아래에서 만나자.'},
 {id:'end-yeoul',speaker:'여울',hero:1,text:'같이 지킬 자리를 남겼어. 나도 잠깐 기대어 쉬어 갈게.',action:'여울이 방패를 내려놓아요. 잔잔한 물결이 마을을 감싸요.',reply:'우리도 쉬어 갈 자리를 찾았어. 깃발 아래에서 조금 기대도 괜찮겠지?'},
 {id:'end-solgit',speaker:'솔깃',hero:2,text:'모르는 길은 다음에도 물어볼래. 우리 쉼터를 지도에 그려 둘게.',action:'솔깃이 활을 접고 지도를 펼쳐요. 세 쉼터 위로 별이 반짝여요.',reply:'마지막 표시는 우리 깃발이야. 거기서 다음 길을 같이 고르자.'},
 {id:'end-jaekong',speaker:'재콩',text:'작은 묵운과 등불집을 지키마. 불이 갈 곳을 함께 지켜 주렴.',action:'재콩의 등불이 따뜻하게 밝아져요. 작은 묵운도 곁에서 불빛을 바라봐요.',reply:'네 친구의 마음이 한 불빛으로 이어졌구나. 마을 등불 셋을 켜고 깃발 아래 모이렴.'}
] as const;
export const farewellClosing:StoryLine[]=[{speaker:'원정대',kind:'together',text:'용기를 낸 발걸음, 함께 지킨 자리, 다시 물어볼 약속. 네 인사가 마을의 한 불빛으로 이어져요.'},{speaker:'재콩',kind:'together',text:'마을 등불 세 개를 모두 켠 뒤, 원정대 깃발 아래에서 E를 길게 눌러 봄의 첫날을 마무리하렴.'}];
export function farewellStory(speaker:string,text:string,all=false):StoryLine[]{const f=FAREWELLS.find(f=>f.speaker===speaker);if(!f)return [{speaker,text}];return [{speaker,hero:'hero' in f?f.hero:undefined,kind:'farewell',text:f.action},{speaker,hero:'hero' in f?f.hero:undefined,kind:'farewell',text},{speaker,hero:'hero' in f?f.hero:undefined,kind:'farewell',text:f.reply},...(all?farewellClosing:[])];}
export function farewellReplay():StoryLine[]{return [...FAREWELLS.flatMap(f=>farewellStory(f.speaker,f.text)),...farewellClosing];}
