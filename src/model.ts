import {z} from 'zod'
const range = z.tuple([z.number().int().positive(),z.number().int().positive()]).refine(([a,b])=>a<=b)
const rirRange=z.tuple([z.number().int().min(0).max(10),z.number().int().min(0).max(10)]).refine(([a,b])=>a<=b)
const exercise=z.object({name:z.string().min(1),equipment:z.string().optional(),instructions:z.array(z.string()).optional(),unilateral:z.boolean().optional(),injurySensitive:z.boolean().optional(),visualId:z.string().optional()})
const prescription=z.object({exerciseId:z.string(),sets:z.number().int().min(1).max(20),reps:range.optional(),holdSeconds:z.number().int().positive().optional(),restSeconds:z.number().int().min(0).max(600).optional(),rir:rirRange.optional(),progression:z.enum(['double','manual','none']).optional()}).refine(p=>!!p.reps!==!!p.holdSeconds,'Specify reps or holdSeconds, not both')
export const programSchema=z.object({schemaVersion:z.literal(1),id:z.string().min(1),name:z.string().min(1),durationWeeks:z.number().int().positive(),sessionsPerWeek:z.number().int().min(1).max(7),introductionWeeks:z.number().int().min(0).default(0),introductionLabel:z.string().trim().min(1).max(60).optional(),introductionMaxSets:z.number().int().min(1).max(20).optional(),progression:z.object({method:z.literal('double'),weightIncreasePercent:z.tuple([z.number().min(0).max(20),z.number().min(0).max(20)]).refine(([a,b])=>a<=b),minimumStableSessions:z.number().int().min(1).max(20),requireNextDayCheck:z.boolean(),maxPain:z.number().min(0).max(10)}),workouts:z.array(z.object({id:z.string().min(1),name:z.string(),exercises:z.array(prescription).min(1)})).min(1),exercises:z.record(exercise)}).superRefine((p,c)=>{if(p.introductionWeeks>p.durationWeeks)c.addIssue({code:'custom',path:['introductionWeeks'],message:'Introduction cannot exceed program duration'});if(new Set(p.workouts.map(w=>w.id)).size!==p.workouts.length)c.addIssue({code:'custom',message:'Workout IDs must be unique'});for(const w of p.workouts){if(new Set(w.exercises.map(e=>e.exerciseId)).size!==w.exercises.length)c.addIssue({code:'custom',message:'Exercise IDs must be unique within a workout'});for(const e of w.exercises)if(!Object.hasOwn(p.exercises,e.exerciseId))c.addIssue({code:'custom',message:'Unknown exercise: '+e.exerciseId})}})
export type Program=z.infer<typeof programSchema>
export type Prescription=z.infer<typeof prescription>
const setSchema=z.object({weight:z.number().finite().nonnegative().nullable(),reps:z.number().int().nonnegative().nullable(),rir:z.number().int().min(0).max(10).nullable(),pain:z.number().int().min(0).max(10).nullable(),done:z.boolean()})
export type SetLog=z.infer<typeof setSchema>
const checkSchema=z.object({pain:z.number().int().min(0).max(10).nullable(),rir:z.number().int().min(0).max(10).nullable()})
export type ExerciseCheck=z.infer<typeof checkSchema>
const sessionSchema=z.object({id:z.string(),program:programSchema,workoutId:z.string(),startedAt:z.string(),completedAt:z.string().optional(),logs:z.record(z.array(setSchema)),checks:z.record(checkSchema).optional(),notes:z.string(),response:z.enum(['better','same','worse']).optional()}).superRefine((s,c)=>{if(!s.program.workouts.some(w=>w.id===s.workoutId))c.addIssue({code:'custom',message:'Invalid session workout'});if(!Number.isFinite(Date.parse(s.startedAt))||s.completedAt&&!Number.isFinite(Date.parse(s.completedAt)))c.addIssue({code:'custom',message:'Invalid date'})})
export type Session=z.infer<typeof sessionSchema>
export const stateSchema=z.object({version:z.literal(1),program:programSchema,history:z.array(sessionSchema),active:sessionSchema.nullable(),timer:z.object({ends:z.number(),duration:z.number()}).nullable(),unit:z.literal('lb'),backupMeta:z.object({lastExportAt:z.number().finite().positive().optional(),remindAfter:z.number().finite().positive().optional()}).optional()})
export type State=z.infer<typeof stateSchema>
export const blank=():SetLog=>({weight:null,reps:null,rir:null,pain:null,done:false})
export function prescribedSets(program:Program,p:Prescription,completedSessions:number){return completedSessions<program.introductionWeeks*program.sessionsPerWeek?Math.min(program.introductionMaxSets??2,p.sets):p.sets}
export function createSession(program:Program,workoutId:string,history:Session[]):Session {
 const w=program.workouts.find(w=>w.id===workoutId)!
 const count=history.filter(h=>h.program.id===program.id).length
 const logs=Object.fromEntries(w.exercises.map(p=>{const previous=previousLogs(history,program,p.exerciseId)[0]?.logs[p.exerciseId]?.filter(r=>r.done)??[];return [p.exerciseId,Array.from({length:prescribedSets(program,p,count)},(_,i)=>({...blank(),weight:previous[i]?.weight??previous[0]?.weight??null,reps:previous[i]?.reps??previous[0]?.reps??p.reps?.[0]??p.holdSeconds??null}))]}))
 return {id:crypto.randomUUID(),program,workoutId,startedAt:new Date().toISOString(),logs,checks:Object.fromEntries(w.exercises.map(p=>[p.exerciseId,{pain:0,rir:null}])),notes:''}
}
export function exerciseCheck(s:Session,id:string):ExerciseCheck {
 if(s.checks?.[id])return s.checks[id]
 const rows=s.logs[id]?.filter(r=>r.done)??[]
 const pain=rows.flatMap(r=>r.pain===null?[]:[r.pain])
 return {pain:pain.length?Math.max(...pain):null,rir:rows.at(-1)?.rir??null}
}
export function editSet(rows:SetLog[],i:number,patch:Partial<SetLog>){
 const old=rows[0]?.weight
 return rows.map((row,j)=>j===i?{...row,...patch}:i===0&&'weight' in patch&&!row.done&&(row.weight===null||row.weight===old)?{...row,weight:patch.weight??null}:row)
}
export function nextWorkout(program:Program,history:Session[]){const last=history.find(h=>h.program.id===program.id);const index=last?program.workouts.findIndex(w=>w.id===last.workoutId):-1;return program.workouts[(index+1)%program.workouts.length]}
export function previousLogs(history:Session[],program:Program,id:string){return history.filter(h=>h.program.id===program.id&&h.logs[id]?.some(s=>s.done))}
export function suggestion(history:Session[],program:Program,p:Prescription){
 const hits=previousLogs(history,program,p.exerciseId); const latest=hits[0]; if(!latest)return {title:'Find your starting load',detail:'Use a comfortable load and leave a few reps in reserve.'}
 const sets=latest.logs[p.exerciseId].filter(s=>s.done)
 const weight=sets[0]?.weight
 const check=exerciseCheck(latest,p.exerciseId)
 if(latest.response==='worse'||(check.pain!==null&&check.pain>program.progression.maxPain))return {title:'Hold or reduce load',detail:'Symptoms were elevated. Avoid increasing resistance.'}
 if(p.progression==='none'||p.progression==='manual'||!p.reps)return {title:'Repeat or adjust manually',detail:'Follow the exercise prescription; adjust as appropriate.'}
 const eligible=hits.slice(0,program.progression.minimumStableSessions)
 const stable=eligible.length>=program.progression.minimumStableSessions&&eligible.every(h=>{const all=h.logs[p.exerciseId];return (!program.progression.requireNextDayCheck||h.response==='same'||h.response==='better')&&all.length>0&&exerciseCheck(h,p.exerciseId).pain!==null&&exerciseCheck(h,p.exerciseId).pain!<=program.progression.maxPain&&exerciseCheck(h,p.exerciseId).rir!==null&&exerciseCheck(h,p.exerciseId).rir!>=(p.rir?.[0]??2)&&all.every(s=>s.done&&s.reps!==null&&s.reps>=p.reps![1]&&s.weight===weight)})
 if(stable&&weight!=null&&weight>0){const target=Math.round(weight*(1+program.progression.weightIncreasePercent[0]/100)*10)/10;return {title:'Consider '+target+' lb',detail:'Stable sessions at the top of your rep range. Use the nearest comfortable increment.'}}
 return {title:weight==null?'Build consistency':'Repeat '+weight+' lb',detail:'Build reps first. Log final-set effort and next-day recovery to unlock increases.'}
}
export function countSets(s:Session){const sets=Object.values(s.logs).flat();return {done:sets.filter(s=>s.done).length,total:sets.length}}
