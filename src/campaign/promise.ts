import type {StoryLine} from './story';

export const PROMISES=[
 {id:'stone-mountain',motif:'산',sound:'북 둥',speaker:'호담',hero:0,memory:'북이 둥 하고 울리면, 산성 밖에 있던 친구들도 돌아갈 길을 알았어. 이 산 무늬는 누군가를 기다리는 신호였구나.'},
 {id:'stone-water',motif:'물',sound:'물방울 또록',speaker:'여울',hero:1,memory:'나루에선 물방울이 또록 하고 떨어지는 소리를 들으며 배를 기다렸어. 늦게 오는 친구의 자리도 비워 두자는 약속이었지.'},
 {id:'stone-star',motif:'별',sound:'종 딩',speaker:'솔깃',hero:2,memory:'별솔의 종이 딩 하고 울리면, 길을 잃은 친구가 불빛을 찾아왔어. 혼자 돌아오라는 뜻이 아니라, 여기서 기다리겠다는 신호야.'}
] as const;

export function promiseClueStory(id:string,allFound=false):StoryLine[]{
 const clue=PROMISES.find(p=>p.id===id);if(!clue)return [];
 return [{speaker:clue.speaker,hero:clue.hero,kind:'memory',text:clue.memory},
  {speaker:'솔깃',hero:2,text:`${clue.motif} 무늬와 ‘${clue.sound}’를 수첩에 적었어. `+(allFound?'세 고향의 신호가 다 모였네. 약속문에 새겨진 차례로 이어 보자.':'나머지 기록에도 다른 고향의 신호가 남아 있을 거야.')}];
}

export const promiseDoorStory:StoryLine[]=[
 {speaker:'호담',hero:0,text:'밀어도 꿈쩍하지 않네. 문 너머 본불로 가야 하는데… 산, 물, 별 모양의 고리만 남아 있어.'},
 {speaker:'여울',hero:1,text:'세 마을이 서로의 귀가를 알리던 문이잖아. 우리가 기록에서 찾은 신호를 이어 주면, 기다리던 친구가 왔다는 걸 알 거야.'},
 {speaker:'솔깃',hero:2,text:'세 고향의 신호로 약속문을 열어 보자.'}
];

export function promiseFeedback(index:number,accepted:boolean,solved=false){
 if(solved)return '세 고리에 불이 켜지고, 문틈으로 따뜻한 바람이 불어와요. 이제 함께 지나갈 수 있어요.';
 const next=PROMISES[index];
 if(!accepted)return `아직 ${next.motif}의 고리는 울리지 않았어요. 켜 둔 불은 그대로예요. 수첩에서 ${next.motif}의 신호를 다시 찾아봐요.`;
 return `${PROMISES[index-1].motif}의 고리에 불이 켜졌어요. 이번에는 ${next.motif}의 신호를 이어 주세요.`;
}
