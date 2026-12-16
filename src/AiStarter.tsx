import {useState} from 'react'
import {ArrowDownToLine,ArrowRight,Check,ChevronDown,Copy,Sparkles} from 'lucide-react'
import {aiPrompt,sampleJSON,sampleProgram} from './ai-template'
import type {Program} from './model'
export function AiStarter({onImport,onSample,onDownload}:{onImport:()=>void;onSample:()=>void;onDownload:(name:string,data:Program)=>void}){
 const [panel,setPanel]=useState<'prompt'|'sample'|null>(null)
 const [status,setStatus]=useState('')
 async function copy(kind:'prompt'|'sample'){
  try{if(!navigator.clipboard)throw Error('Clipboard not available');await navigator.clipboard.writeText(kind==='prompt'?aiPrompt:sampleJSON);setStatus(kind==='prompt'?'Prompt copied. Paste it into your AI chat.':'Example JSON copied.')}
  catch{setPanel(kind);setStatus('Select the text below and copy it manually.')}
 }
 return <section className="card ai-starter">
  <div className="ai-starter-head"><div className="ai-mark"><Sparkles size={22}/></div><div><h3>Create with AI</h3><p>Generate a workout plan tailored to you, then import it into Rebuild.</p></div></div>
  <div className="ai-steps"><div><span>1</span> Copy the prompt</div><div><span>2</span> Chat with your AI</div><div><span>3</span> Import its JSON</div></div>
  <div className="ai-actions"><button className="primary" onClick={()=>copy('prompt')}><Copy size={17}/> Copy AI prompt</button><button className="secondary" onClick={onImport}>Import plan <ArrowRight size={17}/></button></div>
  <div className="ai-options">
   <button className="text-button" aria-expanded={panel==='prompt'} onClick={()=>{setPanel(panel==='prompt'?null:'prompt');setStatus('')}}>View prompt <ChevronDown size={16}/></button>
   <button className="text-button" aria-expanded={panel==='sample'} onClick={()=>{setPanel(panel==='sample'?null:'sample');setStatus('')}}>View sample JSON <ChevronDown size={16}/></button>
  </div>
  {status&&<p className="ai-status" role="status"><Check size={15}/>{status}</p>}
  {panel&&<div className="ai-content"><div className="section-line"><strong>{panel==='prompt'?'AI prompt':'Sample program'}</strong><button className="text-button" aria-label={panel==='prompt'?'Copy full AI prompt':'Copy example JSON'} onClick={()=>copy(panel)}><Copy size={15}/> Copy</button></div><textarea readOnly aria-label={panel==='prompt'?'AI prompt text':'Example JSON text'} value={panel==='prompt'?aiPrompt:sampleJSON} onFocus={e=>e.currentTarget.select()}/>{panel==='sample'&&<><p>Illustrates the format only; it is not a complete training recommendation.</p><div className="ai-sample-actions"><button className="secondary" onClick={()=>onDownload('rebuild-example-template.json',sampleProgram)}><ArrowDownToLine size={16}/> Download JSON</button><button className="secondary" onClick={onSample}>Try example <ArrowRight size={16}/></button></div></>}</div>}
 </section>
}
