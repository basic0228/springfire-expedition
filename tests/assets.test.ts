import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
test('PQ06 received asset manifest has eleven safe local SVGs and five distinct player poses',()=>{
 const root='src/assets/second-pass/';const manifest=JSON.parse(fs.readFileSync(root+'manifest.json','utf8'));
 assert.equal(manifest.assets.length,11);const poses=new Set();
 for(const asset of manifest.assets){
  const svg=fs.readFileSync(root+asset.svg,'utf8');
  assert.ok(svg.includes('width="'+asset.width+'"'));assert.ok(svg.includes('height="'+asset.height+'"'));
  assert.equal(/<script|<foreignObject|(?:href|src)\s*=\s*["'](?:https?:|\/\/)/i.test(svg),false,asset.key);
  assert.deepEqual(asset.origin,asset.key.startsWith('icon-')?[.5,.5]:[.5,1]);
  if(asset.key.startsWith('player-'))poses.add(crypto.createHash('sha256').update(svg).digest('hex'));
 }
 assert.equal(poses.size,5);
});
