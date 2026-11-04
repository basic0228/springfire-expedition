import {test} from 'node:test';import assert from 'node:assert/strict';
import {controlCopy} from '../src/game/control-copy';
test('Touch mission text keeps Korean particles and names real controls',()=>{
 assert.equal(controlCopy('E로 채취하고 E를 길게 눌러요. E1초 후 J나 클릭으로 반격해요. H나 버섯 버튼으로 회복해요.',true),'조사 버튼으로 채취하고 조사 버튼을 길게 눌러요. 조사 버튼 1초 후 공격 버튼으로 반격해요. 버섯 버튼으로 회복해요.');
});
test('Control labels never rewrite HP or English words and preserve PC copy',()=>{
 const text='등불 HP100 · Enter / Space · E 길게 · H 회복';
 assert.equal(controlCopy(text,false),text);assert.equal(controlCopy(text,true),'등불 HP100 · Enter / Space · 조사 버튼 길게 · 버섯 버튼 회복');
});
test('numbered item instructions map to the actual touch slots without rewriting quantities',()=>{
 assert.equal(controlCopy('2번 키를 길게, 3번 키를 길게. 1번 키나 버섯 버튼으로 체력20 회복. 3장 · 잎 2개',true),'나뭇가지 버튼을 길게, 마른 잎 버튼을 길게. 버섯 버튼으로 체력20 회복. 3장 · 잎 2개');
});
