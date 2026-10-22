const CONTROL_CODES=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyJ','KeyK','Space']);
/** A held menu/intro key must be released before it can control a new run. */
export class InputReleaseGate {
  private held=new Set<string>();private blocked=new Set<string>();
  down(code:string){if(CONTROL_CODES.has(code))this.held.add(code);}
  up(code:string){this.held.delete(code);this.blocked.delete(code);}
  blockHeld(){this.blocked=new Set(this.held);}
  isBlocked(code:string){return this.blocked.has(code);}
  get blockedCodes(){return [...this.blocked];}
  reset(){this.held.clear();this.blocked.clear();}
}
