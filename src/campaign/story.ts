import {STAGES,type StageId,type Stage} from './stages';
import {PROLOGUE,chapterContext,openingBeat,aftermath,missionFor} from './narrative';
export type StoryBeat={id:string,theme:'world'|'home'|'darkening'|'journey'|'restore'|'quiet'|'release',scene:Stage['background'],place:string,caption:string,hero?:0|1|2};
export type StoryMission={reason:string,objective:string,steps:{title:string,detail:string}[],notice?:string};
export type StoryLine={speaker:string,text:string,hero?:number,portrait?:'mukwoon',continueLabel?:string,scene?:Stage['background'],kind?:'mission'|'memory'|'story'|'farewell'|'together',beat?:StoryBeat,mission?:StoryMission};
export type StoryMode='intro'|'resume'|'retry'|'replay'|'clear'|'context'|'puzzle'|'help';
export function portraitHero(speaker:string){return speaker.includes('호담')?0:speaker.includes('여울')?1:speaker.includes('솔깃')?2:undefined;}
export
const BOSS_REASON:Partial<Record<StageId,StoryLine[]>>={
 '1-3':[{speaker:'연락병',text:'저분이 성문을 지키던 돌장군입니다. 그을음이 갑옷을 덮은 뒤로 아무도 들이지 않아요. 안쪽 마을에는 돌아오지 못한 가족을 기다리는 이들이 있어요.'},{speaker:'여울',hero:1,kind:'story',text:'갑옷 사이에 검은 매듭이 엉켜 있어. 문을 지키려다가 그을음에 묶인 것 같아. 저 매듭을 풀면 돌장군도 사람들을 알아볼 수 있을 거야.'}],
 '2-3':[{speaker:'나루 장인',text:'배는 도착했지만 저 수문이 문제예요. 청동거북이 문을 잠근 채 물을 한쪽으로만 보내고 있어요. 이대로는 다음 배도 건너기 어렵습니다.'},{speaker:'여울',hero:1,kind:'story',text:'원래는 양쪽 마을에 물을 고르게 보내 주던 거북이야. 목에 감긴 그을음이 보여. 우리 물길을 지켜 주던 친구에게 이번엔 우리가 손을 내밀자.'}],
 '3-3':[{speaker:'솔깃',hero:2,text:'재콩이 말한 파수꾼이야. 저 금빛 가지 아래에 마지막 본불이 있어. 그을음을 걷어 내면 묵운의 옛이야기도 들을 수 있겠지.'},{speaker:'호담',hero:0,kind:'story',text:'가지가 우리를 막고 있지만 몸을 함부로 부수고 싶진 않아. 우리가 모은 신호를 들려주자. 저렇게 떨리는 씨앗 매듭부터 살펴보면 어떨까?'}],
 '4-2':[{speaker:'재콩',text:'묵운이 연기 갑옷으로 봄그릇을 감쌌구나. 기록에 남은 두려움이 아직 사라지지 않은 게야. 가까이 가더라도 그릇을 깨뜨리지 않도록 조심하렴.'},{speaker:'여울',hero:1,kind:'story',text:'묵운, 우리가 본 마을에서는 모두 불빛을 기다리고 있어. 되찾은 본불을 다시 나누고 싶어. 잠깐만 우리 이야기를 들어 줄래?'}]
};

export function stageStory(stage:StageId,mode:StoryMode):StoryLine[]{
 const c=STAGES[stage],convert=([speaker,text]:[string,string]):StoryLine=>({speaker,text,hero:portraitHero(speaker)});
 if(mode==='clear')return [aftermath(stage),...c.clear.map(convert)];
 const intro=mode==='intro'||mode==='replay';let lines:StoryLine[]=intro?c.intro.map(convert):[];
 if(intro){if(stage==='P-01')lines=structuredClone(PROLOGUE);else{const context=chapterContext(stage),reason=BOSS_REASON[stage];if(reason)lines=[...structuredClone(reason),...lines];else if(context)lines.unshift({...context});if(lines[0])lines[0]={...lines[0],beat:openingBeat(stage)};}}
 const mission=missionFor(stage);mission.notice=mode==='resume'?'쉼터에서 숨을 골랐어요. 마지막으로 밝힌 길부터 이어가요.':mode==='retry'?'쉼터에서 다시 준비해요. 체력과 기술이 회복되고, 이 구간의 적과 임무도 처음부터 시작해요.':undefined;
 lines.push({speaker:'원정 안내',kind:'mission',text:(mission.notice?mission.notice+' ':'')+mission.steps.map(step=>step.detail).join(' '),mission});return lines;
}
export const recoveryStory:StoryLine[]=[{speaker:'여울',hero:1,text:'조금 지쳤지? 쉼터를 찾으면 곁에서 E를 길게 눌러 봐. 처음 불을 켤 때 체력이 가득 차고 기술도 다시 준비돼.'},{speaker:'여울',hero:1,text:'이미 켠 쉼터에서는 다시 회복되지 않아. 길에서 버섯을 찾으면 E로 채취해 두자. 다쳤을 때 1번 키나 버섯 버튼으로 먹으면 체력20을 회복할 수 있어.'},{speaker:'여울',hero:1,text:'체력이 가득할 때는 버섯을 쓰지 않아. 다만 먹은 버섯은 다시 도전해도 돌아오지 않으니, 필요할 때 꺼내 먹자.'},{speaker:'원정 안내',kind:'mission',text:'지도에서 돌아오거나 새로고침하면 마지막 쉼터에서 이어가요. 「현재 쉼터 다시」를 고르면 그 구간의 적과 임무도 처음부터 시작해요.'}];
/** Discovery first, then one use at a time; the event already completed the pickup. */
export function pickupStory(event:{speaker:string,text:string,hero?:number}):StoryLine[]{
 const first:StoryLine={speaker:event.speaker,text:event.text,hero:event.hero??portraitHero(event.speaker)};
 if(event.speaker==='재콩')return [first,{speaker:'재콩',text:'2번은 나뭇가지, 3번은 마른 잎이야. 아이템 영역에서 골라 쓰렴. 꺼진 화로 곁에서 원하는 연료를 길게 누르면 된단다.'},{speaker:'원정 안내',kind:'mission',text:'불을 밝히는 동작을 마치면 연료 한 개를 사용해요. 중간에 손을 떼면 재료를 쓰지 않아요. 이미 켠 불에는 다시 넣지 않아도 돼요.'}];
 if(event.speaker==='여울')return [first,{speaker:'여울',hero:1,text:'다쳤을 때 1번 키나 버섯 버튼으로 먹으면 체력20을 회복해. 체력이 가득하면 아껴 뒀다가 나중에 먹으면 돼.'},{speaker:'원정 안내',kind:'mission',text:'버섯은 원정대의 체력만 회복해요. 등불이나 배에는 쓸 수 없고, 먹은 버섯은 재도전해도 돌아오지 않아요.'}];
 return [first];
}
export class StoryCursor{index=0;constructor(public lines:StoryLine[]){if(!lines.length)throw Error('Empty story');}get line(){return this.lines[this.index];}get last(){return this.index===this.lines.length-1;}next(){if(this.last)return false;this.index++;return true;}back(){if(this.index===0)return false;this.index--;return true;}}

export const FAREWELLS=[
 {id:'end-hodam',speaker:'호담',hero:0,text:'무서운 건 안 없어졌어. 그런데 이제 혼자 무섭지는 않아.',action:'이제 창을 잠깐 내려놓아도 되겠지? 아까는 꽉 쥐고 있느라 손이 저린 줄도 몰랐어.',reply:'다음 길에서도 너희가 곁에 있으면 좋겠어. 돌아가기 전에 깃발 아래서 만나자.'},
 {id:'end-yeoul',speaker:'여울',hero:1,text:'내가 쉬는 동안에도 너희가 곁에 있잖아. 나도 잠깐 기대어 쉴게.',action:'방패를 내려놓으니 물소리가 더 잘 들려. 이제 마을 사람들이 건너는 모습도 볼 수 있겠네.',reply:'우리처럼 지친 친구들도 쉬어 갈 수 있게 이 자리를 남겨 두자. 조금 쉬고 깃발 아래로 갈게.'},
 {id:'end-solgit',speaker:'솔깃',hero:2,text:'모르는 길은 다음에도 물어볼래. 우리 쉼터를 지도에 그려 둘게.',action:'처음에는 지도가 틀릴까 봐 숨기기까지 했는데… 함께 펼쳐 보니 몰랐던 길이 더 많이 보이네.',reply:'마지막으로 그릴 건 우리 깃발이야. 거기 모이면 돌아갈 길도 같이 골라 보자.'},
 {id:'end-jaekong',speaker:'재콩',text:'나는 작은 묵운과 등불집을 지키마. 너희는 다음에 이 길을 걸을 친구들을 도와주렴.',action:'작은 묵운을 보렴. 벌써 다음 등불을 들여다보는구나. 이제 혼자 불을 지키지 않아도 된다는 걸 아는 게지.',reply:'너희가 돌아갈 때도 이 불빛을 켜 두마. 마을 등불 셋이 모두 밝혀지면 깃발 아래로 오렴.'}
] as const;
export const farewellClosing:StoryLine[]=[{speaker:'원정대',kind:'together',text:'돌아갈 고향은 달라도 우리의 깃발은 여기에 남겨 두자. 다음에 길을 나서는 친구도 이곳에서 누군가를 만날 수 있게.'},{speaker:'재콩',kind:'together',text:'좋은 약속이구나. 마을 등불 세 개가 모두 켜지면 원정대 깃발 아래에서 E를 길게 누르렴. 함께 봄의 첫날을 맞이하자꾸나.'}];
export function farewellStory(speaker:string,text:string,all=false):StoryLine[]{const f=FAREWELLS.find(f=>f.speaker===speaker);if(!f)return [{speaker,text}];return [{speaker,hero:'hero' in f?f.hero:undefined,kind:'farewell',text:f.action},{speaker,hero:'hero' in f?f.hero:undefined,kind:'farewell',text},{speaker,hero:'hero' in f?f.hero:undefined,kind:'farewell',text:f.reply},...(all?farewellClosing:[])];}
export function farewellReplay():StoryLine[]{return [...FAREWELLS.flatMap(f=>farewellStory(f.speaker,f.text)),...farewellClosing];}
