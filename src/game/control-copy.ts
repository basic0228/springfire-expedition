/** Use the same device-specific action names in HUD, mission and character dialogue. */
export function controlCopy(text:string,touch:boolean){
 if(!touch)return text;
 return text.replace(/J나 클릭|J\/클릭/g,'공격 버튼')
  .replace(/\bE를/g,'조사 버튼을').replace(/\bE로/g,'조사 버튼으로').replace(/\bE야/g,'조사 버튼이야')
  .replace(/\bE(?=\d)/g,'조사 버튼 ').replace(/\bE\b/g,'조사 버튼')
  .replace(/\bH나 버섯 버튼/g,'버섯 버튼').replace(/\bH\b/g,'버섯 버튼');
}
