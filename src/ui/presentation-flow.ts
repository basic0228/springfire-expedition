/** Presentation only: never changes Combat rules, gauge, damage or invulnerability. */
export const INTRO_SECONDS=2;
export const CUTIN_SECONDS=.6;
export const FIRST_CLEAR_SECONDS=.8;
export type PresentationMode='idle'|'intro'|'intro-paused'|'combat'|'result';
export type PresentationSnapshot={phase:string;runId:number;skills:number;firstEncounter?:{firstKillCount:number}};
export class PresentationFlow {
  mode:PresentationMode='idle';introPlayed=false;introElapsed=0;
  cutinRemaining=0;runId=0;firstSkillSeen=false;
  cheerRemaining=0;firstKillSeen=false;
  get introActive(){return this.mode==='intro'||this.mode==='intro-paused';}
  get introPaused(){return this.mode==='intro-paused';}
  get cutinVisible(){return this.cutinRemaining>0;}
  get cheerVisible(){return this.cheerRemaining>0;}
  requestStart():'intro'|'combat'|'ignored'{
    if(this.introActive||this.mode==='combat')return 'ignored';
    this.cutinRemaining=0;this.cheerRemaining=0;
    if(!this.introPlayed){this.introPlayed=true;this.introElapsed=0;this.mode='intro';return 'intro';}
    this.mode='combat';return 'combat';
  }
  tick(seconds:number){
    const dt=Number.isFinite(seconds)?Math.max(0,seconds):0;
    if(this.mode==='intro'){
      const next=this.introElapsed+dt;this.introElapsed=next>=INTRO_SECONDS-1e-9?INTRO_SECONDS:next;
      if(this.introElapsed>=INTRO_SECONDS){this.mode='combat';return true;}
    }
    if(this.mode==='combat'){const next=this.cutinRemaining-dt;this.cutinRemaining=next>1e-9?next:0;const cheer=this.cheerRemaining-dt;this.cheerRemaining=cheer>1e-9?cheer:0;}
    return false;
  }
  skipIntro(visible=true){
    if(!this.introActive)return false;
    if(!visible){this.mode='intro-paused';return false;}
    this.mode='combat';return true;
  }
  toggleIntroPause(){if(this.mode==='intro')this.mode='intro-paused';else if(this.mode==='intro-paused')this.mode='intro';}
  suspend(){if(this.mode==='intro')this.mode='intro-paused';this.cutinRemaining=0;this.cheerRemaining=0;}
  observe(s:PresentationSnapshot,paused=false){
    if(s.runId!==this.runId){this.runId=s.runId;this.firstSkillSeen=false;this.firstKillSeen=false;this.cutinRemaining=0;this.cheerRemaining=0;}
    if(s.phase==='victory'||s.phase==='defeat'){this.mode='result';this.cutinRemaining=0;this.cheerRemaining=0;return;}
    if(s.phase==='battle'||s.phase==='boss'){
      this.mode='combat';
      if(s.skills>0&&!this.firstSkillSeen){this.firstSkillSeen=true;if(!paused)this.cutinRemaining=CUTIN_SECONDS;}
      if((s.firstEncounter?.firstKillCount??0)>0&&!this.firstKillSeen){this.firstKillSeen=true;if(!paused)this.cheerRemaining=FIRST_CLEAR_SECONDS;}
    }
    if(paused){this.cutinRemaining=0;this.cheerRemaining=0;}
  }
  dispose(){this.mode='idle';this.cutinRemaining=0;this.cheerRemaining=0;}
}
