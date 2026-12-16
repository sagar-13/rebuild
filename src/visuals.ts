import {catalogData} from './catalog-data.ts'
export type CatalogExercise={id:string;name:string;category:string;equipment:string;bodyPart:string;muscles:string[];instructions:string[];frames:{label:string;file:string}[]}
export type Visual=Omit<CatalogExercise,'frames'> & {note:string;frames:{label:string;file:string;src:string}[]}
export const catalog:CatalogExercise[]=catalogData
const byId=new Map(catalog.map(e=>[e.id,e]))
const norm=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'')
const byName=new Map<string,CatalogExercise[]>()
for(const e of catalog){const key=norm(e.name);byName.set(key,[...(byName.get(key)??[]),e])}
const starterAliases:Record<string,{id:string;name:string;note?:string}>={
 'split-squat':{id:'bulgarian-split-squat',name:'Bulgarian split squat'},
 'db-bench':{id:'db-bench-press',name:'Dumbbell bench press'},
 'seated-row':{id:'seated-cable-row',name:'Neutral-grip seated row'},
 'hamstring-curl':{id:'seated-leg-curl',name:'Seated hamstring curl'},
 'standing-calf':{id:'standing-calf-raise',name:'Standing calf raise'},
 'tibialis-raise':{id:'kettlebell-tibialis-raise',name:'Tibialis raise',note:'Weighted variation shown. Your plan uses wall-supported, unweighted raises.'},
 'dead-bug':{id:'dead-bug',name:'Dead bug'},
 'leg-press':{id:'leg-press',name:'Leg press'},
 'hip-thrust':{id:'hip-thrust',name:'Hip thrust',note:'Barbell variation shown; use the machine or bench specified in your plan.'},
 'incline-db-press':{id:'incline-db-press',name:'Incline dumbbell press'},
 'supported-row':{id:'chest-supported-db-row',name:'Chest-supported row',note:'Dumbbell variation shown; a chest-supported machine is also an option.'},
 'lateral-raise':{id:'lateral-raise',name:'Lateral raise'},
 'bird-dog':{id:'bird-dog',name:'Bird dog'},
 'single-leg-balance':{id:'supported-single-leg-stand',name:'Single-leg balance'},
 'step-up':{id:'step-ups',name:'Step-up'},
 'seated-calf':{id:'seated-calf-raise',name:'Seated calf raise'},
 'reverse-crunch':{id:'reverse-crunches',name:'Reverse crunch'}
}
const bySlugName=new Map(catalog.map(e=>[norm(e.id),e]))
export function matchExercise(id:string,name:string,visualId?:string):CatalogExercise|undefined{
 if(visualId!==undefined)return byId.get(visualId)
 const alias=starterAliases[id]
 if(alias&&norm(alias.name)===norm(name))return byId.get(alias.id)
 const exact=byName.get(norm(name))
 if(exact?.length===1)return exact[0]
 const slug=bySlugName.get(norm(name))
 if(slug)return slug
 // Never infer a movement from an arbitrary internal ID alone (e.g. a user's "row").
 return undefined
}
export function imagePath(file:string){return './exercises/'+file}
export function visualFor(id:string,visualId?:string,name:string=id):Visual|undefined{
 const e=matchExercise(id,name,visualId);if(!e)return
 const alias=starterAliases[id]
 const note=alias&&norm(alias.name)===norm(name)&&alias.id===e.id?alias.note??'':norm(name)!==norm(e.name)?'Illustration: '+e.name+'. Follow your own prescribed technique.':''
 return {...e,note,frames:e.frames.map(f=>({...f,src:imagePath(f.file)}))}
}
export function searchCatalog(query:string,body:string='',equipment:string=''){
 const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean)
 return catalog.filter(e=>(!body||e.bodyPart===body)&&(!equipment||e.equipment===equipment)&&terms.every(t=>[e.name,e.id,e.equipment,e.bodyPart,e.category,...e.muscles].join(' ').replaceAll('_',' ').toLowerCase().includes(t)))
}
export const titleCase=(s:string)=>s.replaceAll('_',' ').replace(/(^| )\w/g,c=>c.toUpperCase())
