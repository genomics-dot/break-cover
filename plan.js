'use strict'
// No network, calendar or storage access. Dates are inclusive civil days.
const Cover = (() => {
  function dates(start, end, includeWeekends) {
    const day = s => {
      if (!/^20\d\d-\d\d-\d\d$/.test(s)) throw Error('Choose dates from 2000 through 2099.')
      const d = new Date(s + 'T00:00:00Z')
      if (!Number.isFinite(+d) || d.toISOString().slice(0,10)!==s) throw Error('Check the date.')
      return +d
    }
    const a = day(start), b = day(end), step = 86400000
    if (a>b || b-a>=42*step) throw Error('Choose 1 to 42 consecutive calendar days.')
    const list=[]
    for(let dt=a; dt<=b; dt+=step) {
      const d=new Date(dt)
      if(includeWeekends || d.getUTCDay()%6) list.push(d.toISOString().slice(0,10))
    }
    if(!list.length) throw Error('No weekdays in that range. Include weekends or change dates.')
    return list
  }
  function solve(choices, limits, preferred) {
    if(!Array.isArray(choices)||!choices.length||choices.length>42||
       !Array.from(choices).every(x=>['A','B','either','neither','covered'].includes(x))) throw Error('Check the daily options.')
    if(!Array.isArray(limits)||limits.length!==2||
       !Array.from(limits).every(n=>Number.isInteger(n)&&n>=0&&n<=42)) throw Error('Enter two whole numbers from 0 to 42.')
    const remaining={A:limits[0], B:limits[1]}
    const other = p=>p==='A'?'B':'A'
    const used = p=>limits[p==='A'?0:1]-remaining[p]
    // Reserve scarce options first. Only the flexible dates compete for remaining slots.
    const plan=choices.map(choice=>{
      if(choice==='covered') return 'covered'
      if((choice==='A'||choice==='B') && remaining[choice]) {
        remaining[choice]--
        return choice
      }
      return 'gap'
    })
    choices.forEach((choice,i)=>{
      if(choice!=='either'||!(remaining.A+remaining.B)) return
      const previous=plan[i-1]
      const who=!remaining.B?'A':!remaining.A?'B':used('A')===used('B')?
        (previous==='B'?'B':'A'):used('A')<used('B')?'A':'B'
      plan[i]=who
      remaining[who]--
    })
    // Keep a displayed swap only if still legal and just as complete as a fresh plan.
    if (Array.isArray(preferred) && preferred.length===plan.length) {
      const valid=choices.every((x,i)=>{
        const p=preferred[i]
        if (x==='covered') return p==='covered'
        return p==='gap'||((p==='A'||p==='B')&&(x==='either'||x===p))
      })
      const count=p=>preferred.filter(x=>x===p).length
      const a=count('A'), b=count('B')
      if(valid && a<=limits[0] && b<=limits[1] && a+b===used('A')+used('B')){
        plan.splice(0,plan.length,...preferred)
        remaining.A=limits[0]-a
        remaining.B=limits[1]-b
      }
    }
    // Preserve every other proposed date. If the other adult has no spare day,
    // the denying adult can take one of their flexible dates in exchange.
    const options=plan.map((who,i)=>{
      if(who!=='A' && who!=='B') return null
      if(choices[i]!=='either') return []
      const alt=other(who)
      if(remaining[alt]) return [{index:i,to:alt}]
      const j=plan.findIndex((owner,k)=>owner===alt && choices[k]==='either')
      return j<0?[]:[{index:i,to:alt},{index:j,to:who}]
    })
    return {plan, options, used:[used('A'),used('B')], gaps:plan.filter(v=>v==='gap').length,
            fragile:options.filter(o=>o&&o.length===0).length}
  }
  function edit(choices,limits,prior,i,value) {
    const next=choices.slice()
    next[i]=value
    const who=prior.plan[i], alt=who==='A'?'B':'A'
    const preferred=prior.plan.slice()
    if(value==='covered') preferred[i]='covered'
    else if(value==='neither') preferred[i]='gap'
    else if(value===alt && prior.options[i]?.length){
      for(const change of prior.options[i]) preferred[change.index]=change.to
    }
    return {choices:next, result:solve(next,limits,preferred)}
  }
  return {dates,solve,edit}
})()
if(typeof module!=='undefined') module.exports=Cover
