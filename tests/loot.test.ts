import test from 'node:test';import assert from 'node:assert/strict';
import {FinaleWorld} from '../src/campaign/finale';import {rollMoney,validateSupplies,fireKey,SUPPLY_RULES} from '../src/campaign/supplies';import {fresh,decode,ProgressStore,MAX_PROGRESS_BYTES} from '../src/campaign/progress';
function quiet(){const w=new FinaleWorld('P-01');w.enemies=[];return w;}
function rng(...values:number[]){let i=0;return()=>values[i++%values.length];}
const tick=(w:FinaleWorld,time:number,interact=false)=>{for(let t=0;t<time;t+=.01)w.step(.01,{x:0,y:0,interact});};
function defeat(w:FinaleWorld,random=rng(.9,.5,.1)){w.lootRandom=random;w.spawn('soot',300,350);const e=w.enemies.at(-1)!;w.hitEnemy(e,999,false);return Object.keys(w.supplies.drops).at(-1)!;}

test('coin and pouch rolls have bounded amounts at both random boundaries',()=>{
 assert.deepEqual(rollMoney(rng(.2,0)),{kind:'coin',amount:1});assert.deepEqual(rollMoney(rng(.999,.999)),{kind:'coin',amount:3});
 assert.deepEqual(rollMoney(rng(0,0)),{kind:'pouch',amount:8});assert.deepEqual(rollMoney(rng(.199,.999)),{kind:'pouch',amount:12});
});
test('real monster defeat stores fuel and one random money reward atomically, then proximity collects money only',()=>{
 const w=quiet();let writes=0;w.onSupplies=s=>{writes++;assert.ok(validateSupplies(s));};const key=defeat(w);assert.equal(writes,1);assert.equal(w.supplies.money,0);assert.equal(w.supplies.moneyDrops[key].kind,'coin');assert.equal(w.supplies.drops[key].twigs,1);
 assert.equal(w.pickupMoney(),false);Object.assign(w,{x:300,y:350});tick(w,.02);assert.equal(w.supplies.money,2);assert.equal(w.supplies.moneyDrops[key].collected,true);assert.equal(w.supplies.leaves,0);assert.equal(w.moneyNotice.amount,2);assert.equal(w.pickupMoney(),false);
 assert.equal(w.pickupNearby(),true);assert.equal(w.supplies.twigs,1);assert.equal(w.supplies.leaves,1);assert.ok(validateSupplies(w.supplies));
});
test('money outcome and balance survive retry, pending reload and export/import without reroll or duplicate payout',()=>{
 const w=quiet(),key=defeat(w,rng(.1,.99,.9)),pending=structuredClone(w.supplies);assert.equal(pending.moneyDrops[key].amount,12);assert.equal(pending.drops[key].twigs,0);
 const reload=quiet();reload.attachSupplies(pending);Object.assign(reload,{x:300,y:350});assert.equal(reload.pickupMoney(),true);assert.equal(reload.supplies.money,12);const paid=structuredClone(reload.supplies);reload.retry();assert.deepEqual(reload.supplies,paid);
 reload.lootRandom=()=>{throw Error('A stored source must not reroll');};reload.createEnemyLoot(key,{x:400,y:400});assert.deepEqual(reload.supplies,paid);
 const save=fresh();save.supplies=paid;const store=new ProgressStore(null);assert.equal(store.importProgress(JSON.stringify(save)),true);assert.equal(store.save.supplies.money,12);assert.equal(decode(JSON.stringify(store.save)).valid,true);
});
test('pickup range, wall visibility and non-playing state guard the wallet',()=>{
 const w=quiet();defeat(w);Object.assign(w,{x:330,y:350});assert.equal(w.pickupMoney(),false);w.x=300;w.phase='failed';assert.equal(w.pickupMoney(),false);tick(w,.5);assert.equal(w.supplies.money,0);w.phase='approach';w.lineOfSight=()=>false;assert.equal(w.pickupMoney(),false);w.lineOfSight=()=>true;assert.equal(w.pickupMoney(),true);
});
test('either fuel can be chosen explicitly and generic investigation falls back to available twigs',()=>{
 const w=quiet();defeat(w);Object.assign(w,{x:300,y:350});w.pickupNearby();const ember=w.landmarks.find(l=>l.id==='ember')!;Object.assign(w,ember);assert.equal(w.beginFuelUse('leaf'),true);tick(w,ember.duration+.02,true);assert.equal(w.supplies.leaves,0);assert.equal(w.supplies.twigs,1);
 const lamp=w.landmarks.find(l=>l.id==='lamp-a')!;Object.assign(w,lamp);w.preferredFuel='leaf';assert.equal(w.interact(),true);tick(w,lamp.duration+.02,true);assert.equal(w.supplies.twigs,0);assert.equal(w.supplies.burnedFuel[fireKey('P-01','lamp-a')],'twig');assert.ok(validateSupplies(w.supplies));
});
test('twig use preserves leaves, cancels on release/range/damage and spends only on completed hold',()=>{
 const w=quiet();defeat(w);Object.assign(w,{x:300,y:350});w.pickupNearby();const l=w.landmarks.find(l=>l.id==='ember')!;Object.assign(w,l);
 for(const cancel of [()=>tick(w,.02,false),()=>{w.x+=80;tick(w,.02,true);},()=>{w.hurtGrace=0;w.hurt(8);}]){assert.equal(w.beginFuelUse('twig'),true);tick(w,l.duration/3,true);cancel();assert.equal(w.channel,null);assert.equal(w.supplies.twigs,1);assert.equal(w.supplies.leaves,1);Object.assign(w,l);w.stun=0;}
 assert.equal(w.beginFuelUse('twig'),true);tick(w,l.duration+.02,true);assert.equal(w.supplies.twigs,0);assert.equal(w.supplies.leaves,1);assert.equal(w.supplies.burnedFuel[fireKey('P-01','ember')],'twig');assert.ok(validateSupplies(w.supplies));
});
test('v1 supply migration preserves used leaves and suppresses retroactive money from old enemy sources',()=>{
 const raw={version:1,mushrooms:0,usedMushrooms:0,leaves:0,harvested:[],drops:{'P-01/enemy/serial-0':{x:300,y:350,collected:true}},burned:{'P-01/fire/ember':1},mushroomGuide:true,leafGuide:true};
 const migrated=validateSupplies(raw);assert.ok(migrated);assert.equal(migrated.version,2);assert.equal(migrated.twigs,0);assert.equal(migrated.money,0);assert.equal(migrated.burnedFuel['P-01/fire/ember'],'leaf');assert.equal(migrated.moneyDrops['P-01/enemy/serial-0'].kind,'none');assert.deepEqual(raw.version,1);
 const save=fresh();(save as any).supplies=raw;assert.equal(decode(JSON.stringify(save)).valid,true);const w=quiet();w.attachSupplies(migrated);w.lootRandom=()=>{throw Error('legacy reroll');};w.createEnemyLoot('P-01/enemy/serial-0',{x:300,y:350});assert.equal(w.pickupMoney(),false);assert.ok(validateSupplies(w.supplies));
});
test('wallet and fuel conservation rejects invented amounts, sources and missing spending records',()=>{
 const w=quiet(),key=defeat(w);Object.assign(w,{x:300,y:350});w.pickupNearby();w.pickupMoney();const good=structuredClone(w.supplies);
 for(const mutate of [(s:any)=>s.money++, (s:any)=>s.moneyDrops[key].amount=50, (s:any)=>s.moneyDrops[key].kind='lantern', (s:any)=>s.twigs++, (s:any)=>delete s.drops[key], (s:any)=>{s.burned['P-01/fire/ember']=1;}]){const corrupt=structuredClone(good);mutate(corrupt);assert.equal(validateSupplies(corrupt),null);}
});
test('full supported loot ledger round-trips through a formatted progress file',()=>{
 const w=quiet();w.lootRandom=rng(.1,.99,.1);for(let i=0;i<SUPPLY_RULES.maxLeafSources;i++)w.createEnemyLoot('P-01/enemy/serial-'+i,{x:300.1234567890123,y:350.1234567890123});Object.assign(w,{x:300,y:350});w.pickupMoney();assert.equal(w.supplies.money,384*12);assert.ok(validateSupplies(w.supplies));
 const save=fresh();save.supplies=w.supplies;const raw=JSON.stringify(save,null,2);assert.ok(Buffer.byteLength(raw)<=MAX_PROGRESS_BYTES,Buffer.byteLength(raw)+' byte export exceeds import limit');const store=new ProgressStore(null);assert.equal(store.importProgress(raw),true);assert.equal(store.save.supplies.money,4608);
});
