import {programSchema} from './model.ts'
const ex=(name:string,instructions:string[],extra:object={})=>({name,instructions,...extra})
const p=(exerciseId:string,sets:number,min:number,max:number,restSeconds=90)=>({exerciseId,sets,reps:[min,max],restSeconds,rir:[3,4]})
export const starter=programSchema.parse({
 schemaVersion:1,id:'rebuild-and-grow-v1',name:'Rebuild & Grow',durationWeeks:8,sessionsPerWeek:3,introductionWeeks:2,
 progression:{method:'double',weightIncreasePercent:[2.5,5],minimumStableSessions:2,requireNextDayCheck:true,maxPain:3},
 workouts:[
 {id:'A',name:'Foundation',exercises:[p('split-squat',3,8,12,120),p('db-bench',3,8,12,120),p('seated-row',3,12,15,120),p('hamstring-curl',3,10,15),p('standing-calf',2,12,20),p('tibialis-raise',2,15,20,60),p('dead-bug',2,8,8,60)]},
 {id:'B',name:'Stability & posterior chain',exercises:[p('leg-press',3,10,15,120),p('hip-thrust',3,10,12,120),p('incline-db-press',3,8,12,120),p('supported-row',2,12,15),p('lateral-raise',3,12,20),p('bird-dog',2,8,8,60),{exerciseId:'single-leg-balance',sets:2,holdSeconds:30,restSeconds:30,progression:'manual'}]},
 {id:'C',name:'Hypertrophy & mobility',exercises:[p('step-up',3,10,10,120),p('hamstring-curl',3,10,15),p('db-bench',3,8,12,120),p('seated-row',3,12,15,120),p('lateral-raise',2,12,20),p('seated-calf',3,12,20),p('reverse-crunch',2,12,15,60)]}],
 exercises:{
 'split-squat':ex('Bulgarian split squat',['Start with bodyweight or use support for balance.','Use a comfortable depth; work both sides.'],{equipment:'Bench · Dumbbells',unilateral:true}),
 'db-bench':ex('Dumbbell bench press',['Lower with control.','Use a comfortable grip and shoulder range.'],{equipment:'Dumbbells · Bench',injurySensitive:true}),
 'seated-row':ex('Neutral-grip seated row',['Keep wrists neutral and avoid squeezing excessively.','Use a comfortable range; avoid sharp or burning elbow pain.'],{equipment:'Cable machine',injurySensitive:true}),
 'hamstring-curl':ex('Seated hamstring curl',['Align the knee with the machine pivot.','Control the return.'],{equipment:'Machine'}),
 'standing-calf':ex('Standing calf raise',['Rise smoothly and lower slowly.'],{equipment:'Machine or bodyweight'}),
 'tibialis-raise':ex('Tibialis raise',['Lean against a wall; lift toes with heels planted.'],{equipment:'Wall'}),
 'dead-bug':ex('Dead bug',['Move opposite arm and leg within control; keep ribs relaxed.'],{equipment:'Mat',unilateral:true}),
 'leg-press':ex('Leg press',['Keep your back supported and use a comfortable depth.'],{equipment:'Machine'}),
 'hip-thrust':ex('Hip thrust',['Drive through feet without overextending low back.'],{equipment:'Machine or bench'}),
 'incline-db-press':ex('Incline dumbbell press',['Choose a low incline and pain-free range.'],{equipment:'Dumbbells · Bench',injurySensitive:true}),
 'supported-row':ex('Chest-supported row',['Keep chest supported and wrists neutral.'],{equipment:'Machine or dumbbells',injurySensitive:true}),
 'lateral-raise':ex('Lateral raise',['Raise in a comfortable arc; do not force the overhead range.'],{equipment:'Dumbbells',injurySensitive:true}),
 'bird-dog':ex('Bird dog',['Extend opposite arm and leg without twisting.'],{equipment:'Mat',unilateral:true}),
 'single-leg-balance':ex('Single-leg balance',['Use nearby support; work both sides.'],{equipment:'Bodyweight',unilateral:true}),
 'step-up':ex('Step-up',['Choose a manageable step height and lower slowly.'],{equipment:'Step',unilateral:true}),
 'seated-calf':ex('Seated calf raise',['Pause at the top and control the lowering.'],{equipment:'Machine'}),
 'reverse-crunch':ex('Reverse crunch',['Curl pelvis gently rather than swinging legs.'],{equipment:'Mat'})
 }})
