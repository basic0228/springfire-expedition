export class AudioEngine {
  context:AudioContext|null=null;muted=false;
  unlock(){if(!this.context)this.context=new AudioContext();void this.context.resume().catch(()=>{});}
  play(kind:string){
    if(this.muted||!this.context||this.context.state!=='running')return;
    const a=this.context,o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);
    const freqs:Record<string,number>={attack:620,hit:140,dodge:880,bond:1046,warning:280,clear:780,victory:1318,defeat:110};
    o.type=kind==='hit'?'triangle':'sine';o.frequency.setValueAtTime(freqs[kind]??440,a.currentTime);
    o.frequency.exponentialRampToValueAtTime((freqs[kind]??440)*.7,a.currentTime+.15);
    g.gain.setValueAtTime(.055,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.18);o.start();o.stop(a.currentTime+.2);
  }
  dispose(){void this.context?.close();this.context=null;}
}

