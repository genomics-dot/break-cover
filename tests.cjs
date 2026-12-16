'use strict'
const assert=require('node:assert/strict')
const {solve,dates,edit}=require('./plan.js')
assert.deepEqual(dates('2026-12-31','2027-01-04',false),['2026-12-31','2027-01-01','2027-01-04'])
assert.equal(dates('2028-02-28','2028-03-01',true).length,3)
assert.equal(dates('2026-03-07','2026-03-09',true).length,3)
assert.equal(dates('2026-01-01','2026-02-11',true).length,42)
for(const pair of [['2026-02-29','2026-03-01'],['2027-02-01','2026-11-01'],['2026-01-01','2026-02-12'],['2026-12-26','2026-12-27'],['','']])assert.throws(()=>dates(...pair,false))
for(const n of [null,[],[-1,3],[1.1,1],[43,0],[NaN,1],[1,Infinity],['0',3]])assert.throws(()=>solve(['either'],n))
assert.throws(()=>solve(['unknown'],[0,0]))
assert.deepEqual(solve(['either','A'],[1,1]).plan,['B','A'])
const example=['either','A','either','either','covered','either','B','either','either']
const result=solve(example,[4,4])
assert.deepEqual([result.gaps,result.fragile],[0,2])
assert.equal(result.options.filter(o=>o?.length===2).length,6)
let freshChanges=0, editChanges=0
for(const [i,p] of result.plan.entries()){
 if(p==='covered')continue
 const value=example[i]==='either'?(p==='A'?'B':'A'):'neither'
 const next=edit(example,[4,4],result,i,value)
 const changes=plan=>plan.filter((v,k)=>v!==result.plan[k]).length
 const fresh=solve(next.choices,[4,4])
 assert.equal(next.result.gaps,fresh.gaps)
 assert.equal(changes(next.result.plan),result.options[i].length||1)
 freshChanges+=changes(fresh.plan)
 editChanges+=changes(next.result.plan)
}
console.log('8 separate denials, total changed dates', {freshChanges,editChanges})
assert.equal(editChanges,14)
console.log('Example',result.plan, 'six possible single-denial swaps, two requests without fallback')
const statuses=['either','A','B','neither','covered']
// Independent oracle enumerates all legal schedules, including leaving dates open.
function* plans(rules){
 if(!rules.length){yield [];return}
 const [x,...rest]=rules
 for(const tail of plans(rest)) for(const choice of x==='covered'?['covered']:x==='either'?['gap','A','B']:x==='neither'?['gap']:['gap',x])yield [choice,...tail]
}
let instances=0,denials=0
for(let n=1;n<=5;n++)for(let id=0;id<5**n;id++){
 const choices=Array.from({length:n},(_,i)=>statuses[Math.floor(id/(5**i))%5])
 const all=[...plans(choices)].map(p=>({p,a:p.filter(x=>x==='A').length,b:p.filter(x=>x==='B').length}))
 for(let a=0;a<=n;a++)for(let b=0;b<=n;b++){
  instances++
  const initial=solve(choices,[a,b])
  const {plan,options,gaps}=initial
  const ok=all.filter(x=>x.a<=a&&x.b<=b)
  assert(ok.some(x=>x.p.every((v,i)=>plan[i]===v)))
  assert.equal(gaps,Math.min(...ok.map(x=>x.p.filter(v=>v==='gap').length)))
  plan.forEach((p,i)=>{
   if(!['A','B'].includes(p)){assert.equal(options[i],null);return}
   denials++
   const value=choices[i]==='either'?(p==='A'?'B':'A'):'neither'
   const edited=edit(choices,[a,b],initial,i,value)
   const after=ok.filter(x=>x.p[i]!==p)
   assert(after.some(x=>x.p.every((v,k)=>edited.result.plan[k]===v)))
   assert.equal(edited.result.gaps,Math.min(...after.map(x=>x.p.filter(v=>v==='gap').length)))
   const alternatives=ok.filter(x=>x.p[i]!==p&&x.p.every((v,k)=>(v==='gap')===(plan[k]==='gap')))
   const fewest=Math.min(...alternatives.map(x=>x.p.filter((v,k)=>v!==plan[k]).length))
   if(!alternatives.length){assert.deepEqual(options[i],[]);return}
   const alt=plan.slice()
   for(const change of options[i])alt[change.index]=change.to
   assert.deepEqual(edited.result.plan,alt)
   assert.equal(options[i].length,fewest)
   assert(alternatives.some(x=>x.p.every((v,k)=>alt[k]===v)))
  })
 }
}
console.log({instances,denials})
