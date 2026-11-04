import type {StoryBeat,StoryLine} from './story';

const quiet:StoryBeat={id:'mukwoon-quiet',theme:'quiet',scene:'bowl',place:'봄그릇 · 마지막 연기가 걷힌 자리',caption:'연기 손이 멎고, 그릇 안의 작은 불빛이 드러나요.'};
const release:StoryBeat={id:'mukwoon-release',theme:'release',scene:'bowl',place:'봄그릇 · 놓아 주는 불빛',caption:'움켜쥔 손이 풀리자, 세 갈래 불빛이 고향으로 향해요.'};
const homecoming:StoryBeat={id:'mukwoon-homecoming',theme:'restore',scene:'village',place:'다온들 · 돌아오는 길',caption:'어두웠던 길 너머로, 마을의 지붕과 등불이 다시 보여요.'};

/** These scenes follow real combat/release events; reading never awards progress. */
export function mukwoonDefeatStory():StoryLine[]{return structuredClone([
 {speaker:'원정 이야기',text:'마지막 연기 손이 흩어졌어요. 그릇을 두드리던 소리도 멎었어요. 고요해진 자리에는, 작은 불빛을 감싸 쥔 묵운이 남아 있었어요.',beat:quiet},
 {speaker:'묵운',portrait:'mukwoon',text:'불이 돌아오지 않을까 봐 무서웠어. 그래서 꼭 쥐고 있었는데… 밖에서 기다리는 사람들은 보지 못했구나.',beat:quiet},
 {speaker:'호담',hero:0,text:'나도 무서우면 창을 꽉 쥐어. 그래도 친구들이 곁에 있으니 조금은 놓을 수 있었어. 우리, 여기 같이 있을게.',beat:quiet},
 {speaker:'여울',hero:1,text:'묵운, 이제 손을 펴 볼래? 기다리는 마을에 불을 나눠 주자. 네가 돌아갈 자리도 함께 밝히는 거야.',beat:quiet,continueLabel:'묵운에게'}
 ] satisfies StoryLine[]);}

export function mukwoonReleaseStory():StoryLine[]{return structuredClone([
 {speaker:'묵운',portrait:'mukwoon',text:'그럼… 놓아 줄게. 나도 저 불빛이 가는 곳을 함께 보고 싶어.',beat:release},
 {speaker:'원정 이야기',text:'묵운이 천천히 손을 폈어요. 봄그릇에서 일어난 불빛이 산길과 물길, 숲길로 흘렀어요. 검은 연기는 걷히고, 작은 구름 하나가 그 자리에 남았어요.',beat:release},
 {speaker:'솔깃',hero:2,text:'우리가 밝혀 온 길을 따라가고 있어! 저 길 끝에 세 마을이 있잖아. 돌아갈 때는 묵운에게도 하나씩 알려 주자.',beat:release},
 {speaker:'재콩',text:'그래. 혼자 지키던 불을 함께 나누게 되었구나. 이제 그 길로 돌아가 보자꾸나. 기다리던 이들에게 봄이 오는 걸 같이 보자.',beat:homecoming},
 {speaker:'호담',hero:0,text:'저기 마을이 보여. 아직 꺼진 등불도 있네. 묵운, 이번에는 우리랑 같이 불을 나눠 주자.',beat:homecoming},
 {speaker:'원정 안내',kind:'mission',scene:'village',text:'봄불을 따라 마을로 돌아왔어요. 가까운 등불부터 함께 밝혀요.',mission:{reason:'멀리까지 돌아온 불빛을 마을의 마지막 등불에도 이어 줘요.',objective:'함께 마을의 봄을 맞이해요',steps:[{title:'등불을 밝혀요',detail:'마을 등불 세 개에 불을 이어요. 친구들의 끝인사는 인물 표식에서 자유롭게 들을 수 있어요.'},{title:'깃발 아래 모여요',detail:'등불을 모두 켠 뒤 원정대 깃발 아래에서 E를 길게 눌러 여정을 마쳐요.'}]},continueLabel:'마을로'}
 ] satisfies StoryLine[]);}
