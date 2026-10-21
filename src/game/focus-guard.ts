/** Owns browser listeners so every Scene shutdown/destroy can release them. */
export class FocusGuard {
  static active=0;
  private disposed=false;
  private readonly blur=()=>this.suspend('window-blur');
  private readonly hidden=()=>{if(this.documentTarget.hidden)this.suspend('document-hidden');};
  private readonly pagehide=()=>this.suspend('page-hide');
  constructor(
    private readonly suspend:(reason:string)=>void,
    private readonly windowTarget:EventTarget=window,
    private readonly documentTarget:EventTarget & {readonly hidden:boolean}=document
  ){
    windowTarget.addEventListener('blur',this.blur);
    documentTarget.addEventListener('visibilitychange',this.hidden);
    windowTarget.addEventListener('pagehide',this.pagehide);
    FocusGuard.active++;
  }
  dispose(){
    if(this.disposed)return;this.disposed=true;
    this.windowTarget.removeEventListener('blur',this.blur);
    this.documentTarget.removeEventListener('visibilitychange',this.hidden);
    this.windowTarget.removeEventListener('pagehide',this.pagehide);
    FocusGuard.active--;
  }
}

