import type {StoryLine} from './story';

export const PROMISES=[
 {id:'stone-mountain',motif:'산',sound:'북 둥',speaker:'호담',hero:0,memory:'산 무늬를 보니 고향의 북이 떠올라. 둥 하고 울리면 산성 밖에 있던 친구들도 돌아올 길을 알았어. 불을 켜 두고 기다린다는 신호였지.'},
 {id:'stone-water',motif:'물',sound:'물방울 또록',speaker:'여울',hero:1,memory:'이 물 무늬는 우리 나루의 물결을 닮았네. 물방울이 또록 떨어지는 소리를 들으며 마지막 배를 기다렸어. 늦는 친구의 자리도 남겨 두자는 약속이었지.'},
 {id:'stone-star',motif:'별',sound:'종 딩',speaker:'솔깃',hero:2,memory:'별 무늬를 보니 고향의 종이 생각나. 딩 하고 울리면 길을 잃은 친구가 불빛을 찾아왔어. 여기서 기다릴 테니 안심하고 돌아오라는 뜻이야.'}
] as const;

export function promiseClueStory(id:string,allFound=false):StoryLine[]{
 const clue=PROMISES.find(p=>p.id===id);if(!clue)return [];
 return [{speaker:clue.speaker,hero:clue.hero,kind:'memory',text:clue.memory},
  {speaker:'솔깃',hero:2,text:`${clue.motif} 무늬의 신호는 ‘${clue.sound}’. 잊지 않게 수첩에 적어 둘게. `+(allFound?'세 고향의 신호가 다 모였네. 이제 약속문으로 돌아가서 함께 이어 보자.':'남은 기록도 살펴보자. 다른 고향에서는 어떤 소리로 친구를 불렀을까?')}];
}

export const promiseDoorStory:StoryLine[]=[
 {speaker:'호담',hero:0,text:'밀어도 꿈쩍하지 않네. 본불은 이 문 너머에 있는데… 산, 물, 별 모양의 고리가 있어. 비석에서 본 무늬와 같지 않아?'},
 {speaker:'여울',hero:1,text:'정말이네. 우리가 찾은 신호를 들려주면 어떨까? 기다리던 친구를 맞이하듯 문도 열리지 않을까?'},
 {speaker:'솔깃',hero:2,text:'좋아. 수첩을 함께 펴자. 문 왼쪽부터 산, 물, 별 순서야. 세 고향의 신호를 차례로 들려주자.'}
];

export function promiseFeedback(index:number,accepted:boolean,solved=false){
 if(solved)return '세 고리가 울리며 불이 켜졌어요. 문틈으로 따뜻한 바람이 불어와요. 이제 함께 지나가요.';
 const next=PROMISES[index];
 if(!accepted)return `아직 ${next.motif}의 고리는 울리지 않았어요. 켜 둔 불은 그대로예요. 수첩에서 ${next.motif}의 신호를 다시 찾아봐요.`;
 return `${PROMISES[index-1].motif}의 고리에 불이 켜졌어요. 이번에는 ${next.motif}의 신호를 이어 주세요.`;
}
