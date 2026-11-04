import {STAGES,type StageId} from './stages';
import type {StoryLine,StoryBeat,StoryMission} from './story';
// Adapted from the user's v0.1 plan: three main fires; the ember is a guide, never a fourth fire.
export const PROLOGUE:StoryLine[]=[
 {speaker:'재콩',text:'다온들에는 산길의 산마루국, 물길의 물여울국, 별빛 숲의 별솔국이 있단다. 해마다 세 나라의 본불이 봄그릇에서 만나면, 얼었던 물길과 씨앗이 깨어나지.',beat:{id:'world',theme:'world',scene:'forest',place:'다온들 · 봄맞이 전날',caption:'서로 다른 깃발 아래, 세 나라는 봄불을 함께 지켰어요.'}},
 {speaker:'호담',hero:0,text:'산마루국에서는 파수꾼의 북이 울리면 장터에 간 이들도 돌아왔어. 이번엔 내가 봄불 심부름을 맡았지. 깃발을 높이 들었지만… 처음 가는 길이 조금 무서웠어.',beat:{id:'home-mountain',theme:'home',scene:'trail',place:'산마루국 · 호담의 고향',caption:'용기의 불 · 위험한 길에 먼저 등불을 들고 나서는 마음',hero:0}},
 {speaker:'여울',hero:1,text:'물여울국 나루에선 마지막 배가 올 때까지 자리를 남겨 둬. 나도 길에서 나눠 먹을 밥을 챙겼어. 모두를 지키고 싶은데, 혼자서는 손이 모자랄 때가 있더라.',beat:{id:'home-water',theme:'home',scene:'river',place:'물여울국 · 여울의 고향',caption:'돌봄의 불 · 가장 늦게 오는 이에게도 자리를 남기는 마음',hero:1}},
 {speaker:'솔깃',hero:2,text:'별솔국에서는 약속을 나무패에 새겨 오래 간직해. 길은 다 안다고 큰소리쳤지만, 사실 지도도 챙겨 왔어. 길을 잘못 읽어서 친구들을 잃을까 봐 걱정됐거든.',beat:{id:'home-star',theme:'home',scene:'pine',place:'별솔국 · 솔깃의 고향',caption:'약속의 불 · 서로 다른 이들이 같은 내일을 지키는 마음',hero:2}},
 {speaker:'재콩',text:'세 아이가 경계 숲에 모인 밤, 멀리 북소리가 한 번 울렸어. 산성의 봉화, 강 위의 등불, 왕도의 금빛이 차례로 꺼졌지. 돌인형들은 차가운 그을음에 묶여 길을 막았단다.',beat:{id:'lights-out',theme:'darkening',scene:'forest',place:'경계 숲 · 등불이 꺼진 밤',caption:'불빛이 사라진 길 끝에서, 닫힌 꽃봉오리는 봄을 기다렸어요.'}},
 {speaker:'재콩',text:'이 호롱에 남은 잔불이 세 고향을 가리키고 있어. 본불은 사라진 게 아니라 어딘가에 묶인 거야. 잔불은 길을 찾는 단서란다. 세 본불을 다시 나눠야 봄이 돌아와.',beat:{id:'last-ember',theme:'journey',scene:'forest',place:'등불집 · 마지막 잔불',caption:'세 갈래로 떨리는 잔불이 산성, 강나루, 왕도로 향했어요.'}},
 {speaker:'솔깃',hero:2,text:'큰 장수들은 성문과 피난길을 지켜야 해. 옛 샛길은 우리가 더 잘 알잖아. 호담, 여울, 같이 가자. 길을 잘못 들면 같이 돌아오면 되지!',beat:{id:'first-flag',theme:'journey',scene:'forest',place:'봄불 원정대 · 첫 약속',caption:'세 친구는 호롱 손잡이에 저마다의 매듭을 묶고 첫걸음을 내디뎠어요.'}}
];
const CONTEXT:Partial<Record<StageId,StoryLine>>={
 '1-1':{speaker:'호담',hero:0,text:'산성의 봉화가 꺼져서 행상들도 집으로 돌아가지 못하고 있어. 우리 깃발이 보이면 길이 살아 있다는 걸 알 거야. 끊긴 길을 돌아 봉화를 잇자.'},
 '1-2':{speaker:'여울',hero:1,text:'성문 앞에 모인 이들이 이 등불을 따라 대피하고 있어. 불이 꺼지면 뒤처진 사람들은 길을 잃을 거야. 혼자 쫓아가지 말고 이 자리를 같이 지키자.'},
 '2-1':{speaker:'여울',hero:1,text:'우리 나루의 물소리가 멎었어. 그을음 매듭이 물길과 등불을 함께 묶고 있네. 둑을 따라 매듭을 풀면 건너편 마을에도 다시 소식이 닿을 거야.'},
 '2-2':{speaker:'나루 장인',text:'저 배에는 건너편에 보낼 먹을거리와 약초가 실려 있어요. 물길이 잠깐 열렸을 때 함께 건너야 해요. 정박할 때마다 배가 안전하게 머물 자리를 지켜 주세요.'},
 '3-1':{speaker:'솔깃',hero:2,text:'별솔국의 종은 길을 잃은 이를 기다리겠다는 신호야. 별등이 꺼져 신호가 숲속에 묻혔어. 돌아오지 못한 여행자의 흔적을 따라 불빛을 이어 보자.'},
 '4-1':{speaker:'호담',hero:0,text:'세 본불을 되찾았어도 봄그릇까지 길이 이어져야 해. 산길 쉼터가 꺼지면 뒤따르는 이들이 멈춰 설 거야. 불을 지키고 세 나라가 남긴 기록으로 옛길을 열자.'}
};
const OUTCOME:Record<StageId,string>={
 'P-01':'숲길의 세 등불이 이어지자, 어둠 속에서 길을 잃었던 발걸음이 돌아오기 시작했어요. 호롱의 잔불은 다음 목적지인 산성을 가리켰어요.',
 '1-1':'봉화가 능선을 따라 이어졌어요. 연락병은 다시 성문에 소식을 전할 수 있게 되었고, 원정대도 안쪽 마을로 향할 길을 찾았어요.',
 '1-2':'마지막 대피 행렬이 등불 곁을 지났어요. 세 친구가 함께 지킨 불빛이 성문 안 돌장군의 그을음 매듭을 비추었어요.',
 '1-3':'돌장군의 매듭이 풀리고 산성의 본불이 돌아왔어요. 호담은 앞에 서는 것만이 용기가 아님을 배웠고, 세 친구는 물길로 향했어요.',
 '2-1':'물가를 묶던 매듭이 풀리자, 길등이 건너편 나루까지 이어졌어요. 이제 먹을거리와 약초를 실은 배가 강을 건널 차례예요.',
 '2-2':'배가 마지막 정박지에 닿았어요. 여울은 모든 것을 혼자 지키는 대신 친구들과 자리를 나누었고, 원정대는 닫힌 수문으로 향했어요.',
 '2-3':'청동거북이 다시 물길을 지키고, 양쪽 마을에 물과 불빛이 닿았어요. 돌봄의 본불을 품은 원정대는 별솔국의 오래된 기록을 찾아가요.',
 '3-1':'별등 아래로 여행자들이 돌아왔어요. 되살아난 종소리는 기록 정원의 약속문으로 이어졌어요.',
 '3-2':'세 고향의 신호가 문을 열었어요. 모르는 길을 친구들과 함께 읽어 낸 솔깃은, 이제 본불을 가로막은 파수꾼에게 약속을 전하러 가요.',
 '3-3':'파수꾼의 매듭이 풀리자 약속의 본불이 돌아왔어요. 세 본불이 모였고, 산꼭대기의 봄그릇으로 가는 옛길이 열렸어요.',
 '4-1':'세 나라의 기록이 산길을 이었어요. 함께 지킨 쉼터 뒤로 길이 남았고, 이제 봄그릇 앞에서 묵운의 두려움을 마주할 차례예요.',
 '4-2':'세 본불이 다시 나뉘자 마을의 등불과 씨앗이 깨어났어요. 작은 묵운은 재콩 곁의 등불지기가 되었고, 세 친구는 다음 여행자를 위한 쉼터를 남겼어요.'
};
export function openingBeat(stage:StageId):StoryBeat{return {id:stage+'-cause',theme:'darkening',scene:STAGES[stage].background,place:STAGES[stage].chapter,caption:'이 길이 멈춘 까닭 · '+STAGES[stage].title};}
export function chapterContext(stage:StageId){return CONTEXT[stage];}
export function aftermath(stage:StageId):StoryLine{return {speaker:'원정 이야기',kind:'story',text:OUTCOME[stage],beat:{id:stage+'-after',theme:'restore',scene:stage==='4-2'?'village':STAGES[stage].background,place:'불빛이 돌아온 뒤 · '+STAGES[stage].title,caption:stage==='4-2'?'정복이 아니라, 다시 나누는 일':'함께 연 길이 다음 발걸음으로 이어져요.'}};}
const TASKS:Record<StageId,StoryMission>={
 'P-01':{reason:'산성으로 가려면 잃어버린 숲길부터 다시 밝혀야 해요.',objective:'길등 세 개를 켜고 숲 출구로',steps:[{title:'잔불을 이어요',detail:'E로 연료를 줍고, 화로 곁에서 2번 키나 3번 키를 길게 눌러 넣어요.'},{title:'길을 밝혀요',detail:'그을음을 정화하고 길등 세 개를 켜요. E를 길게 눌러 조사할 수도 있어요.'},{title:'산성으로 떠나요',detail:'길등을 모두 켠 뒤 오른쪽 위 숲 출구로 걸어요.'}]},
 '1-1':{reason:'봉화가 켜져야 마을과 연락병이 서로의 위치를 알 수 있어요.',objective:'봉화 두 곳을 잇고 성문으로',steps:[{title:'샛길로 돌아요',detail:'짙은 테두리의 부서진 바닥은 피해 위쪽 길로 이동해요.'},{title:'봉화를 이어요',detail:'그을음을 정화하고 두 봉화 곁에서 E를 길게 눌러요.'},{title:'성문으로 가요',detail:'두 봉화가 켜지면 동쪽 성문 표식으로 가요. 연락병 이야기는 선택이에요.'}]},
 '1-2':{reason:'이 등불은 뒤따르는 대피 행렬이 돌아올 자리예요.',objective:'등불을 90초 지키고 남은 적 정리',steps:[{title:'같이 준비해요',detail:'등불 곁에서 E를 길게 눌러 수비를 시작해요.'},{title:'불을 지켜요',detail:'90초 동안 팀 체력과 등불 체력을 지켜요.'},{title:'길을 마저 열어요',detail:'시간이 끝난 뒤에도 남은 적을 모두 정화해요.'}]},
 '1-3':{reason:'돌장군을 부수지 않고 그을음 매듭을 풀어 마을로 가는 길을 되찾아요.',objective:'돌장군의 매듭을 풀고 정화',steps:[{title:'문 앞에서 준비해요',detail:'성문 표식에서 E를 길게 누르면 전투가 시작돼요.'},{title:'예고 뒤 반격해요',detail:'붉은 예고를 피하고 열린 갑옷 틈을 공격해요.'},{title:'불을 되돌려요',detail:'쓰러진 돌장군 곁에서 E를 길게 눌러 정화해요. 벽화는 선택 이야기예요.'}]},
 '2-1':{reason:'멈춘 물길을 열어야 양쪽 마을에 소식과 먹을거리가 닿아요.',objective:'매듭 세 개와 길등 두 개 복구',steps:[{title:'둑과 다리로 걸어요',detail:'파란 물은 빠지는 곳이에요. 흙빛 둑과 나무다리를 따라가요.'},{title:'물길을 풀어요',detail:'그을음을 정화한 뒤 매듭 세 개에서 E를 길게 눌러요.'},{title:'불빛을 건네요',detail:'길등 두 개를 살리고 동쪽 출구로 가요.'}]},
 '2-2':{reason:'먹을거리와 약초를 실은 배가 건너편에 무사히 닿아야 해요.',objective:'배를 세 정박지까지 호위',steps:[{title:'배와 출발해요',detail:'호위 표식에서 E를 길게 눌러요.'},{title:'둑을 따라 지켜요',detail:'배 체력을 지키며 둑과 다리로 함께 이동해요.'},{title:'정박지를 비워요',detail:'정박할 때마다 적을 모두 정화해요. 어느 장수로도 끝낼 수 있어요.'}]},
 '2-3':{reason:'청동거북의 매듭을 풀어 모두가 쓰는 물길을 돌려줘요.',objective:'거북을 정화하고 중앙 수문 열기',steps:[{title:'물줄기를 피해요',detail:'붉은 예고 뒤 목의 매듭을 공격해요.'},{title:'닫힌 수문을 열어요',detail:'빛나는 손잡이 곁에서 E를 길게 눌러 빈틈을 만들어요.'},{title:'물길을 되돌려요',detail:'거북 곁에서 E를 길게 눌러 정화한 뒤 중앙 수문을 열어요. 수문 기록은 선택이에요.'}]},
 '3-1':{reason:'길을 잃은 여행자들이 별등과 종소리를 따라 돌아올 수 있게 해요.',objective:'별등 세 개를 켜고 기록 정원으로',steps:[{title:'돌아올 빛을 켜요',detail:'그을음을 정화하고 별등 세 개 곁에서 E를 길게 눌러요.'},{title:'뿌리를 지나가요',detail:'별등을 켜면 막힌 숲길이 열려요.'},{title:'정원으로 가요',detail:'여행자 기록은 선택으로 읽고 동쪽 출구로 가요.'}]},
 '3-2':{reason:'세 고향이 서로를 기다리던 신호로 약속문을 열어요.',objective:'산·물·별 신호를 모아 약속문 열기',steps:[{title:'기록을 찾아요',detail:'세 단서 비석 곁에서 E를 길게 눌러요. 읽는 순서는 자유예요.'},{title:'소리를 연결해요',detail:'약속문에서 산 → 물 → 별 차례로 기록 속 소리를 골라요.'},{title:'함께 지나가요',detail:'문이 열리면 동쪽 출구로 가요. 고향 벽화는 선택 이야기예요.'}]},
 '3-3':{reason:'기억을 지키려던 파수꾼에게 세 고향의 약속을 돌려줘요.',objective:'진짜 씨앗 매듭을 찾아 본불 복구',steps:[{title:'붉은 가지를 피해요',detail:'예고를 피하면 씨앗 매듭 세 개가 나타나요.'},{title:'빛나는 매듭을 찾아요',detail:'금빛 고리의 매듭을 J나 클릭으로 공격하고, 열린 파수꾼을 3.5초 동안 공격해요.'},{title:'약속의 불을 이어요',detail:'파수꾼을 정화한 뒤 왕도의 본불을 되살려요.'}]},
 '4-1':{reason:'세 본불이 봄그릇에 닿을 수 있도록 마지막 산길을 이어요.',objective:'쉼터를 지키고 세 매듭 풀기',steps:[{title:'쉼터를 지켜요',detail:'산길 쉼터에서 수비를 시작해 30초와 남은 적을 버텨요.'},{title:'옛길을 이어요',detail:'궁수를 정화하고 E를 길게 눌러 매듭을 풀어요.'},{title:'기록을 모아요',detail:'산·물·별 비석을 모두 읽고 마지막 매듭을 풀어 봄그릇으로 가요.'}]},
 '4-2':{reason:'불을 빼앗는 대신 묵운이 다시 나눌 수 있도록 도와줘요.',objective:'두려움의 매듭을 풀고 봄불 나누기',steps:[{title:'두려움을 마주해요',detail:'붉은 예고를 피하고 열린 틈에 반격해요.'},{title:'매듭을 풀어요',detail:'드러난 세 매듭에서 E를 길게 눌러요. 그릇을 깨뜨리지 않아요.'},{title:'마을에 봄을 돌려줘요',detail:'봄불을 놓아 주고 마을 등불 세 개를 켠 뒤 깃발 아래 모여요.'}]}
};
export function missionFor(stage:StageId):StoryMission{return structuredClone(TASKS[stage]);}
