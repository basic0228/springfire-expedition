export class AudioEngine {
  static opened=0;static closed=0;
  context:AudioContext|null=null;muted=false;
  unlock(){if(!this.context){this.context=new AudioContext();AudioEngine.opened++;}void this.context.resume().catch(()=>{});}
  play(kind:string){
    if(this.muted||!this.context||this.context.state!=='running')return;
    const a=this.context,o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);
    const freqs:Record<string,number>={attack:620,hit:140,dodge:880,bond:1046,warning:280,clear:780,victory:1318,defeat:110};
    o.type=kind==='hit'?'triangle':'sine';o.frequency.setValueAtTime(freqs[kind]??440,a.currentTime);
    o.frequency.exponentialRampToValueAtTime((freqs[kind]??440)*.7,a.currentTime+.15);
    g.gain.setValueAtTime(.055,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.18);o.start();o.stop(a.currentTime+.2);
  }
  dispose(){const context=this.context;this.context=null;if(context)void context.close().catch(()=>{}).finally(()=>{AudioEngine.closed++;});}
}

