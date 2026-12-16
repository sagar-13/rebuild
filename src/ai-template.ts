import {programSchema,type Program} from './model.ts'

// Small runnable example covering both reps and timed holds; not a complete training recommendation.
export const sampleProgram:Program=programSchema.parse({
 schemaVersion:1,id:'my-example-program-v1',name:'Example workout',durationWeeks:6,sessionsPerWeek:2,introductionWeeks:0,
 progression:{method:'double',weightIncreasePercent:[2.5,5],minimumStableSessions:2,requireNextDayCheck:true,maxPain:3},
 workouts:[{id:'A',name:'Workout A',exercises:[
  {exerciseId:'bench-press',sets:3,reps:[8,12],restSeconds:90,rir:[2,4],progression:'double'},
  {exerciseId:'leg-press',sets:2,reps:[10,15],restSeconds:90,rir:[2,4],progression:'double'},
  {exerciseId:'plank',sets:2,holdSeconds:20,restSeconds:45,progression:'manual'}
 ]},{id:'B',name:'Workout B',exercises:[
  {exerciseId:'cable-row',sets:3,reps:[8,12],restSeconds:90,rir:[2,4],progression:'double'},
  {exerciseId:'leg-press',sets:2,reps:[10,15],restSeconds:90,rir:[2,4],progression:'double'},
  {exerciseId:'plank',sets:2,holdSeconds:20,restSeconds:45,progression:'manual'}
 ]}],
 exercises:{
  'bench-press':{name:'Dumbbell Bench Press',equipment:'Dumbbells and bench',instructions:['Use a comfortable range and control the lowering.'],visualId:'db-bench-press'},
  'plank':{name:'Plank',equipment:'Mat',instructions:['Maintain a comfortable neutral trunk position.'],visualId:'plank'},
  'cable-row':{name:'Seated Cable Row',equipment:'Cable machine',instructions:['Keep your torso steady and control the return.'],visualId:'seated-cable-row'},
  'leg-press':{name:'Leg Press',equipment:'Leg press machine',instructions:['Use a comfortable range with your back supported.'],visualId:'leg-press'}
 }
})
export const sampleJSON=JSON.stringify(sampleProgram,null,2)
export const aiPrompt=`You are helping me create a personalized workout program for Rebuild, a local-first workout tracker.

First, ask me a few concise questions about:
- My main goal (strength, muscle growth, general fitness, mobility, or rehabilitation).
- Training experience, current routine and available equipment.
- Days per week and time per workout.
- Exercise preferences, known limitations and any clinician-prescribed restrictions (optional).
- How I want to progress and how much recovery time I have.

Then design a realistic routine based on my answers. Prioritize adherence and manageable progression. If I mention an injury or medical issue, ask about clinician guidance; do not diagnose or invent rehabilitation prescriptions. Do not require me to share private health information.

After we agree on the plan, return ONLY a valid JSON program compatible with Rebuild, using this schema version 1 sample as the structure. Replace the sample's values and exercise choices with my own program. Do not output a backup or workout logs.

Rules:
- Required keys: schemaVersion, id, name, durationWeeks, sessionsPerWeek, progression, workouts, exercises. Optional keys: introductionWeeks, introductionLabel, introductionMaxSets.
- schemaVersion must be 1. Use a unique string program id and unique workout ids; preserve stable exercise ids across future revisions for matching.
- durationWeeks must be a positive integer, sessionsPerWeek 1–7, introductionWeeks is optional (defaults to 0, no introduction). If the user wants an introductory phase, set introductionWeeks to a nonnegative integer no greater than durationWeeks, optionally set introductionLabel to a short phase name and introductionMaxSets to an integer from 1–20 (default 2). Do not include a phase unless appropriate for their plan.
- progression.method must be "double"; weightIncreasePercent is an ascending pair between 0 and 20, minimumStableSessions 1–20, requireNextDayCheck a boolean, maxPain 0–10. Keep conservative defaults unless otherwise appropriate.
- Every workout exerciseId must reference a key in exercises; no duplicate exercise IDs within one workout. Every workout needs at least one exercise.
- Each prescription has sets (1–20), and exactly ONE of reps (ascending positive integer [min,max]) or holdSeconds (positive integer). Optional restSeconds 0–600, rir [min,max] integers 0–10, progression "double", "manual" or "none".
- Each exercise definition needs a descriptive name. Optionally include equipment, instructions (array of short strings), unilateral (boolean), injurySensitive (boolean), and visualId (only if you know an exact RepDB catalog ID; otherwise leave it out so Rebuild can match names).
- Rebuild records weight in pounds; do not put weights or workout logs in the program.
- Output valid JSON only, no comments, trailing commas, placeholders, or explanatory text. Verify it follows the sample structure before returning it.

Example structure (illustrative, not a complete training recommendation):
${sampleJSON}`
export function parseProgramText(text:string):Program{
 const raw=text.trim()
 const fenced=raw.match(/^\x60{3}(?:json)?\s*\n?([\s\S]*?)\n?\x60{3}$/i)
 return programSchema.parse(JSON.parse(fenced?fenced[1].trim():raw))
}
