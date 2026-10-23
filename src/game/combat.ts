import {FirstEncounter,FIRST_ENCOUNTER} from './first-encounter';
export type Phase = 'title'|'guide'|'battle'|'boss'|'victory'|'defeat';
export type Input = {x:number;y:number;attack:boolean;dodge:boolean;skill:boolean};
export type Enemy = {id:number;x:number;y:number;hp:number;max:number;next:number;boss:boolean;vulnerable:number};
export type Hazard = {id:number;kind:'circle'|'row'|'column';x:number;y:number;size:number;warn:number;active:number;hit:boolean;owner:number};
export type Effect = {kind:'attack'|'hit'|'dodge'|'bond'|'spawn';x:number;y:number;life:number;max:number;color:number;targetX?:number;targetY?:number};
export type Event = 'attack'|'hit'|'dodge'|'bond'|'warning'|'clear'|'victory'|'defeat';
export const RULES = {width:960,height:580,margin:48,playerRadius:16,speed:205,dodgeSpeed:580,dodgeDuration:.24,dodgeCooldown:1.15,hitInvulnerable:.9,attackCooldown:.4,attackRange:110,skillCooldown:12,normalMax:12,bossHp:2100,bossMinTime:75} as const;
export const blankInput = ():Input => ({x:0,y:0,attack:false,dodge:false,skill:false});
// A timer at its intended boundary is zero, not a floating-point extra tick.
const countdown=(value:number,dt:number)=>{const remaining=value-dt;return remaining>1e-9?remaining:0;};
export class Combat {
  phase:Phase='title'; elapsed=0; hp=6; kills=0; bond=0; attackCd=0; dodgeCd=0; skillCd=0; invulnerable=0; dodging=0;
  x=480;y=400;faceX=0;faceY=-1;dx=0;dy=-1; enemies:Enemy[]=[];hazards:Hazard[]=[];effects:Effect[]=[];
  events:Event[]=[];nextId=1;spawned=0;nextWave=0;pattern=0;attacks=0;hits=0;dodges=0;skills=0;
  defeatedBoss=false;runId=0;lastAttackTarget=0;
  firstEncounter=new FirstEncounter();
  begin(){this.reset();this.phase='battle';this.effects.push({kind:'spawn',x:this.x,y:this.y,life:1,max:1,color:0xffb6d9});}
  reset(){const id=this.runId+1;Object.assign(this,new Combat());this.runId=id;}
  get active(){return this.phase==='battle'||this.phase==='boss';}
  get boss(){return this.enemies.find(e=>e.boss);}
  get message(){
    if(this.phase==='battle')return this.kills>=12?'성문 앞에 적장이 다가온다… 잠시 숨을 고르세요.':'붉은 원을 피하고 가까이서 기력 베기으로 반격하세요.';
    if(this.phase==='boss'){const b=this.boss;return b&&b.vulnerable>0?'빈틈! 지금 가까이서 기력 베기 공격':'원형 낙하 / 십자 파동 — 예고 바깥으로!';}
    return '';
  }
  spawn(boss=false){
    const i=this.spawned++;
    const x=boss?480:180+(i%3)*300;
    const y=boss?210:140+Math.floor(i/3)%2*90;
    this.enemies.push({id:this.nextId++,x,y,hp:boss?RULES.bossHp:24,max:boss?RULES.bossHp:24,next:boss?2:1.6+(i%3)*.6,boss,vulnerable:0});
  }
  tick(dt:number,input:Input){
    this.events=[];if(!this.active)return;
    dt=Math.max(0,Math.min(.05,dt));this.elapsed+=dt;
    for(const key of ['attackCd','dodgeCd','skillCd','invulnerable','dodging'] as const)this[key]=countdown(this[key],dt);
    this.firstEncounter.skillReady(this.bond,this.skillCd,this.elapsed);
    this.effects=this.effects.filter(e=>(e.life-=dt)>0);
    let x=input.x,y=input.y;const n=Math.hypot(x,y);if(n>0){x/=n;y/=n;this.faceX=x;this.faceY=y;}
    if(input.dodge&&this.dodgeCd<=0){
      this.dodging=RULES.dodgeDuration;this.invulnerable=Math.max(this.invulnerable,RULES.dodgeDuration);
      this.dodgeCd=RULES.dodgeCooldown;this.dx=n?x:this.faceX;this.dy=n?y:this.faceY;this.dodges++;
      this.effects.push({kind:'dodge',x:this.x,y:this.y,life:.3,max:.3,color:0x99ecd6});this.events.push('dodge');
    }
    if(this.dodging>0){x=this.dx;y=this.dy;}
    const speed=this.dodging>0?RULES.dodgeSpeed:RULES.speed;
    this.x=Math.max(RULES.margin,Math.min(RULES.width-RULES.margin,this.x+x*speed*dt));
    this.y=Math.max(RULES.margin+35,Math.min(RULES.height-RULES.margin,this.y+y*speed*dt));
    if(input.attack&&this.attackCd<=0&&this.dodging<=0)this.attack();
    if(input.skill&&this.bond>=100&&this.skillCd<=0)this.skill();
    if(this.phase==='battle'&&this.spawned<12&&this.elapsed>=this.nextWave){
      if(this.spawned===0){
        this.spawn();const first=this.enemies[this.enemies.length-1];
        Object.assign(first,{x:FIRST_ENCOUNTER.x,y:FIRST_ENCOUNTER.y,hp:FIRST_ENCOUNTER.hp,max:FIRST_ENCOUNTER.hp,next:FIRST_ENCOUNTER.initialDelay});
        this.firstEncounter.enemyId=first.id;this.nextWave=Infinity;
      }else{
        const count=Math.min(this.spawned===1?2:3,RULES.normalMax-this.spawned);
        for(let i=0;i<count;i++)this.spawn();this.nextWave=this.elapsed+18;
      }
    }
    for(const e of this.enemies){
      e.vulnerable=countdown(e.vulnerable,dt);e.next=countdown(e.next,dt);
      const d=Math.hypot(e.x-this.x,e.y-this.y);
      if(!e.boss&&d>70){e.x+=(this.x-e.x)/d*42*dt;e.y+=(this.y-e.y)/d*42*dt;}
      if(e.next<=0){
        e.next=e.boss?5:e.id===this.firstEncounter.enemyId?FIRST_ENCOUNTER.interval:3.8;
        if(e.boss){
          this.pattern++;
          if(this.pattern%2===1)this.hazards.push({id:this.nextId++,kind:'circle',x:this.x,y:this.y,size:100,warn:1.1,active:.28,hit:false,owner:e.id});
          else{
            this.hazards.push({id:this.nextId++,kind:'row',x:480,y:this.y,size:38,warn:1.2,active:.3,hit:false,owner:e.id});
            this.hazards.push({id:this.nextId++,kind:'column',x:this.x,y:290,size:38,warn:1.2,active:.3,hit:false,owner:e.id});
          }
        }else{
          const first=e.id===this.firstEncounter.enemyId;
          const h:Hazard={id:this.nextId++,kind:'circle',x:this.x,y:this.y,size:58,warn:first?FIRST_ENCOUNTER.warning:.9,active:.22,hit:false,owner:e.id};
          this.hazards.push(h);if(first)this.firstEncounter.warning(h.id,this.contains(h));
        }
        this.events.push('warning');
      }
    }
    for(const h of this.hazards){
      if(h.warn>0){h.warn=countdown(h.warn,dt);if(h.warn<=0){const owner=this.enemies.find(e=>e.id===h.owner);if(owner?.boss)owner.vulnerable=2.5;}else continue;}
      h.active=countdown(h.active,dt);
      const inside=this.contains(h);let dodgeBlocked=false,damaged=false;
      if(h.active>0&&!h.hit&&inside){
        if(this.invulnerable>0){if(this.dodging>0){this.bond=Math.min(100,this.bond+9);h.hit=true;dodgeBlocked=true;}}
        else {h.hit=true;const hp=this.hp;this.damage();damaged=this.hp<hp;}
      }
      if(h.owner===this.firstEncounter.enemyId){if(h.active>0)this.firstEncounter.active(h.id,inside,dodgeBlocked,damaged);else this.firstEncounter.expire(h.id,this.elapsed);}
    }
    this.hazards=this.hazards.filter(h=>h.active>0);
    const dead=this.enemies.filter(e=>e.hp<=0);
    for(const e of dead){if(e.boss)this.defeatedBoss=true;else{this.kills++;this.bond=Math.min(100,this.bond+5);this.events.push('clear');if(this.firstEncounter.killed(e.id,this.elapsed))this.nextWave=this.elapsed+FIRST_ENCOUNTER.reinforcementDelay;}}
    this.enemies=this.enemies.filter(e=>e.hp>0);
    // Defeat wins a simultaneous lethal tick, before wave/boss transitions.
    if(this.hp<=0){this.finish('defeat');return;}
    if(this.defeatedBoss){this.finish('victory');return;}
    if(this.phase==='battle'&&this.kills===12&&this.elapsed>=RULES.bossMinTime){
      this.hazards=[];this.spawn(true);this.phase='boss';this.hp=Math.min(6,this.hp+2);this.bond=Math.min(100,this.bond+25);
      this.effects.push({kind:'spawn',x:480,y:210,life:1.5,max:1.5,color:0xc3a5ff});
    }
    this.firstEncounter.skillReady(this.bond,this.skillCd,this.elapsed);
  }
  contains(h:Hazard){
    if(h.kind==='circle')return Math.hypot(this.x-h.x,this.y-h.y)<=h.size+RULES.playerRadius;
    if(h.kind==='row')return Math.abs(this.y-h.y)<=h.size+RULES.playerRadius;
    return Math.abs(this.x-h.x)<=h.size+RULES.playerRadius;
  }
  damage(){if(!this.active||this.invulnerable>0)return;this.hp=Math.max(0,this.hp-1);this.invulnerable=RULES.hitInvulnerable;this.hits++;this.events.push('hit');this.effects.push({kind:'hit',x:this.x,y:this.y,life:.4,max:.4,color:0xff668b});}
  attack(){
    this.attackCd=RULES.attackCooldown;this.attacks++;this.events.push('attack');
    const target=[...this.enemies].sort((a,b)=>Math.hypot(a.x-this.x,a.y-this.y)-Math.hypot(b.x-this.x,b.y-this.y))[0];
    const inRange=target&&Math.hypot(target.x-this.x,target.y-this.y)<=RULES.attackRange+(target.boss?38:20);
    if(inRange){target.hp-=target.boss?(target.vulnerable>0?10:2):9;this.bond=Math.min(100,this.bond+(target.boss?4:7));this.lastAttackTarget=target.id;}
    this.effects.push({kind:'attack',x:this.x,y:this.y,targetX:inRange?target.x:this.x+this.faceX*95,targetY:inRange?target.y:this.y+this.faceY*95,life:.16,max:.16,color:inRange?0xffe1a0:0x958aa8});
  }
  skill(){
    this.bond=0;this.skillCd=RULES.skillCooldown;this.skills++;this.hp=Math.min(6,this.hp+1);this.invulnerable=Math.max(.7,this.invulnerable);
    for(const e of this.enemies)e.hp-=e.boss?45:30;
    this.effects.push({kind:'bond',x:this.x,y:this.y,life:1.05,max:1.05,color:0x99ecd6});this.events.push('bond');
  }
  finish(phase:'victory'|'defeat'){if(!this.active)return;this.phase=phase;this.events.push(phase);this.hazards=[];}
  snapshot(){return {phase:this.phase,elapsed:this.elapsed,hp:this.hp,kills:this.kills,bond:this.bond,attackCd:this.attackCd,dodgeCd:this.dodgeCd,skillCd:this.skillCd,bossHp:this.boss?.hp??0,bossMax:RULES.bossHp,message:this.message,runId:this.runId,attacks:this.attacks,hits:this.hits,dodges:this.dodges,skills:this.skills,firstEncounter:this.firstEncounter.snapshot()};}
}

