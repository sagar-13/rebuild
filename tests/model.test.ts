import {test} from 'node:test'
import assert from 'node:assert/strict'
import {starter} from '../src/program.ts'
import {createSession,nextWorkout,suggestion,programSchema,stateSchema,editSet,exerciseCheck} from '../src/model.ts'
test('intro uses two sets and rotation advances',()=>{const a=createSession(starter,'A',[]);assert.equal(a.logs['split-squat'].length,2);assert.equal(nextWorkout(starter,[a]).id,'B')})
test('program validation rejects missing exercise',()=>{const bad=structuredClone(starter);delete bad.exercises['split-squat'];assert.equal(programSchema.safeParse(bad).success,false)})
test('progression requires recorded stable sessions',()=>{const p=starter.workouts[0].exercises[2];const a=createSession(starter,'A',[]);a.logs[p.exerciseId]=a.logs[p.exerciseId].map(s=>({...s,weight:50,reps:15,rir:3,pain:1,done:true}));assert.match(suggestion([a],starter,p).title,/Repeat/);a.response='same';a.checks![p.exerciseId]={pain:1,rir:3};const b={...a,id:'second'};assert.match(suggestion([b,a],starter,p).title,/Consider/);b.response='worse';assert.match(suggestion([b,a],starter,p).title,/Hold or reduce/)})
test('backup validation rejects malformed active workout',()=>{const a=createSession(starter,'A',[]);assert.equal(stateSchema.safeParse({version:1,program:starter,history:[],active:{...a,workoutId:'nope'},timer:null,unit:'lb'}).success,false)})

test('first-set weight copies to matching unfinished sets only',()=>{const s=createSession(starter,'A',[]);const rows=[...s.logs['split-squat'],{weight:35,reps:8,rir:null,pain:null,done:false},{weight:null,reps:8,rir:null,pain:null,done:true}];const a=editSet(rows,0,{weight:20});assert.equal(a[1].weight,20);assert.equal(a[2].weight,35);assert.equal(a[3].weight,null);const b=editSet(a,0,{weight:25});assert.equal(b[1].weight,25);assert.equal(b[2].weight,35)})
test('new sessions prefill reps and default to zero pain, old sessions remain unknown',()=>{const s=createSession(starter,'A',[]);assert.equal(s.logs['split-squat'][0].reps,8);assert.deepEqual(exerciseCheck(s,'split-squat'),{pain:0,rir:null});delete s.checks;assert.deepEqual(exerciseCheck(s,'split-squat'),{pain:null,rir:null})})

import {catalog,matchExercise,searchCatalog,visualFor} from '../src/visuals.ts'
test('catalog contains 708 illustrated exercises with 1231 frames',()=>{assert.equal(catalog.length,708);assert.equal(catalog.reduce((sum,e)=>sum+e.frames.length,0),1231);assert.equal(new Set(catalog.map(e=>e.id)).size,708)})
test('catalog matches exact names, aliases, explicit IDs; unknowns remain unmatched',()=>{assert.equal(matchExercise('my-id','Dumbbell Bench Press')?.id,'db-bench-press');assert.equal(matchExercise('seated-row','Neutral-grip seated row')?.id,'seated-cable-row');assert.equal(matchExercise('seated-row','Unrelated exercise'),undefined);assert.equal(matchExercise('custom','Some Name','dead-bug')?.id,'dead-bug');assert.equal(matchExercise('custom','Dumbbell Bench Press','none'),undefined);assert.ok(visualFor('tibialis-raise',undefined,'Tibialis raise')?.note.includes('Weighted variation'))})
test('catalog search filters equipment and body',()=>{assert.ok(searchCatalog('bench press').some(e=>e.id==='db-bench-press'));assert.ok(searchCatalog('','chest','dumbbell').every(e=>e.bodyPart==='chest'&&e.equipment==='dumbbell'))})

import {sampleProgram,sampleJSON,aiPrompt,parseProgramText} from '../src/ai-template.ts'
test('AI example matches schema and imports plain or fenced JSON',()=>{assert.deepEqual(parseProgramText(sampleJSON),sampleProgram);assert.deepEqual(parseProgramText('\x60\x60\x60json\n'+sampleJSON+'\n\x60\x60\x60'),sampleProgram);assert.ok(aiPrompt.includes(sampleJSON));assert.throws(()=>parseProgramText('some explanation '+sampleJSON))})
