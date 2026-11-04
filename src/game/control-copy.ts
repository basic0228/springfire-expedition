/** Use the same device-specific action names in HUD, mission and character dialogue. */
export function controlCopy(text:string,touch:boolean){
 if(!touch)return text;
 text=text.replace(/2번 키나 3번 키를/g,'나뭇가지나 마른 잎 버튼을');
 text=text.replace(/2번은 가지, 3번은 잎을 길게 눌러 넣어요/g,'나뭇가지나 마른 잎 버튼을 길게 눌러 넣어요').replace(/2번은 나뭇가지, 3번은 마른 잎이야/g,'나뭇가지와 마른 잎 버튼이 있어');
 text=text.replace(/2번 키를/g,'나뭇가지 버튼을').replace(/2번 키로/g,'나뭇가지 버튼으로').replace(/2번 키/g,'나뭇가지 버튼');
 text=text.replace(/1번 키나 버섯 버튼/g,'버섯 버튼').replace(/1번 키로/g,'버섯 버튼으로').replace(/1번 키를/g,'버섯 버튼을').replace(/1번 키/g,'버섯 버튼');
 text=text.replace(/3번 키를/g,'마른 잎 버튼을').replace(/3번 키로/g,'마른 잎 버튼으로').replace(/3번 키/g,'마른 잎 버튼');
 return text.replace(/J나 클릭|J\/클릭/g,'공격 버튼')
  .replace(/\bE를/g,'조사 버튼을').replace(/\bE로/g,'조사 버튼으로').replace(/\bE야/g,'조사 버튼이야')
  .replace(/\bE(?=\d)/g,'조사 버튼 ').replace(/\bE\b/g,'조사 버튼')
  .replace(/\bH나 버섯 버튼/g,'버섯 버튼').replace(/\bH\b/g,'버섯 버튼');
}
