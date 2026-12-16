import {Activity, ArrowRight, Dumbbell, ShieldCheck, Sparkles, Upload} from 'lucide-react'
export type StartChoice='ai'|'starter'|'import'|'restore'
export function Onboarding({onChoose}:{onChoose:(choice:StartChoice)=>void}){
 return <main className="onboard" aria-labelledby="welcome-title">
  <header className="onboard-top"><div className="onboard-brand"><span className="brand-mark"><Activity size={23}/></span> rebuild<span className="dot">.</span></div><a href="./welcome.html">About Rebuild <ArrowRight size={14}/></a></header>
  <section className="onboard-content enter">
   <div className="onboard-intro"><span className="onboard-kicker"><span/> YOUR TRAINING STARTS HERE</span><h1 id="welcome-title">Your plan.<br/>Your pace<span className="dot">.</span></h1><p>Let's set up a workout program that works for you. You can change it any time.</p></div>
   <div className="onboard-choices">
    <button className="onboard-choice featured" onClick={()=>onChoose('ai')}><span className="onboard-icon"><Sparkles size={24}/></span><span><strong>Create my own plan</strong><small>Copy our AI prompt, personalize a routine with your favorite AI, and import it.</small></span><ArrowRight size={20}/></button>
    <button className="onboard-choice" onClick={()=>onChoose('starter')}><span className="onboard-icon"><Dumbbell size={23}/></span><span><strong>Explore the starter plan</strong><small>Try a small, illustrative two-workout example to get familiar with the tracker.</small></span><ArrowRight size={20}/></button>
    <button className="onboard-choice" onClick={()=>onChoose('import')}><span className="onboard-icon"><Upload size={23}/></span><span><strong>Import an existing plan</strong><small>Already have compatible workout JSON? Paste it or choose a file.</small></span><ArrowRight size={20}/></button>
   </div>
   <button className="text-button onboard-restore" onClick={()=>onChoose('restore')}>Already have a backup? Restore it <ArrowRight size={16}/></button><div className="onboard-privacy"><ShieldCheck size={19}/><span>No account. Workouts are stored on this device only. Clearing site data can erase them. Copy or download regular backups in Settings.</span></div>
  </section>
 </main>
}
