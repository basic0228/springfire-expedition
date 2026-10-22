/** Bounded first encounter only. No global damage, gauge or invulnerability changes. */
export const FIRST_ENCOUNTER={hp:18,x:480,y:270,initialDelay:1.25,warning:1.2,interval:4.8,reinforcementDelay:1.2} as const;
type Threat={threatened:boolean;observed:boolean;outsideThroughout:boolean;dodgeBlocked:boolean;damaged:boolean};
export class FirstEncounter {
  enemyId=0;clearedAt:number|null=null;firstKillAt:number|null=null;firstKillCount=0;
  warningCount=0;avoidedCount=0;lastAvoidedAt:number|null=null;firstSkillReadyAt:number|null=null;
  private threats=new Map<number,Threat>();
  warning(id:number,inside:boolean){this.warningCount++;this.threats.set(id,{threatened:inside,observed:false,outsideThroughout:true,dodgeBlocked:false,damaged:false});}
  active(id:number,inside:boolean,dodgeBlocked:boolean,damaged:boolean){const t=this.threats.get(id);if(!t)return;t.observed=true;t.outsideThroughout&&=!inside;t.dodgeBlocked||=dodgeBlocked;t.damaged||=damaged;}
  expire(id:number,time:number){const t=this.threats.get(id);if(!t)return;if(t.threatened&&t.observed&&!t.damaged&&(t.outsideThroughout||t.dodgeBlocked)){this.avoidedCount++;this.lastAvoidedAt=time;}this.threats.delete(id);}
  killed(id:number,time:number){if(this.firstKillAt===null){this.firstKillAt=time;this.firstKillCount=1;}if(id===this.enemyId&&this.clearedAt===null){this.clearedAt=time;return true;}return false;}
  skillReady(bond:number,cooldown:number,time:number){if(this.firstSkillReadyAt===null&&bond>=100&&cooldown<=0)this.firstSkillReadyAt=time;}
  snapshot(){return {enemyId:this.enemyId,clearedAt:this.clearedAt,firstKillAt:this.firstKillAt,firstKillCount:this.firstKillCount,warningCount:this.warningCount,avoidedCount:this.avoidedCount,lastAvoidedAt:this.lastAvoidedAt,firstSkillReadyAt:this.firstSkillReadyAt};}
}
