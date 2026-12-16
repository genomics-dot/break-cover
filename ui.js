'use strict'
const $=id=>document.getElementById(id)
const choices={either:'Either',A:'A only',B:'B only',neither:'Neither',covered:'Covered'}
const labels={A:'Ask A',B:'Ask B',covered:'Covered',gap:'Open'}
const nice=day=>new Date(day+'T00:00:00Z').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'})
let days=[], rules=[], demo=true, current=null
function make(el,tag,txt,cls='') {
  const n=document.createElement(tag)
  n.textContent=txt
  n.className=cls
  el.append(n)
  return n
}
function build(fresh=false) {
  invalidate()
  try{
    const list=Cover.dates($('first').value,$('last').value,$('week').checked)
    const reset=fresh||list.join()!==days.join()
    days=list
    if(reset) rules=days.map(()=> 'either')
    if(fresh&&demo){rules[1]='A';rules[4]='covered';rules[6]='B'}
    $('rows').replaceChildren()
    days.forEach((date,i)=>{
      const row=make($('rows'),'div','','day')
      make(row,'strong',nice(date))
      const sel=make(row,'select','')
      sel.setAttribute('aria-label','Who could request '+nice(date)+'?')
      for(const [id,name] of Object.entries(choices)){
        make(sel,'option',name).value=id
      }
      sel.value=rules[i]
      sel.onchange=()=>{
        $('try').hidden=true
        const next=Cover.edit(rules,budgets(),current,i,sel.value)
        rules=next.choices
        show(next.result,current)
      }
      make(row,'span','').id='owner'+i
      make(row,'small','').id='backup'+i
    })
    show(Cover.solve(rules,budgets(),reset?null:current?.plan))
  }catch(e){$('issue').textContent=e.message}
}
function budgets(){return [$('a').valueAsNumber,$('b').valueAsNumber]}
function show(r,previous){
  const caps=budgets()
  current=r
  const s=$('summary')
  s.replaceChildren()
  const tiles=make(s,'div','','tiles')
  for(const [n,caption,warning] of [
    [r.gaps,'Open days',r.gaps],[r.fragile,'Requests without backup',r.fragile],
    [r.used[0]+' / '+caps[0],'A · days proposed',0],[r.used[1]+' / '+caps[1],'B · days proposed',0]]){
    const box=make(tiles,'div','',warning?'warn':'')
    make(box,'b',String(n));box.append(caption)
  }
  const range=days[0]+' to '+days.at(-1)+($('week').checked?' · All days':' · Weekdays only')
  $('range').textContent=range
  const datesWhere=fn=>days.filter((_,i)=>fn(i)).map(nice).join(', ')
  const gaps=datesWhere(i=>r.plan[i]==='gap')
  const weak=datesWhere(i=>r.options[i]?.length===0)
  const note=[gaps?'Find other care for '+gaps+'.':'',weak?'No backup for '+weak+'.':''].filter(Boolean).join(' ')
  make(s,'p',note||(r.used[0]+r.used[1]?'Each proposed request has a fallback for one denial at a time.':'Every listed date was marked covered by you.'),note?'warn':'').id='alert'
  if(previous){
    const changed=days.flatMap((d,i)=>previous.plan[i]===r.plan[i]?[]:[nice(d)+' → '+labels[r.plan[i]]])
    make(s,'p',changed.length?'Changed dates · '+changed.join(' / '):'Same assignments. Check the updated backup options.','note').id='changes'
  }
  const lines=[$('mode').textContent+' — proposed only',range,'A requests '+r.used[0]+' of '+caps[0]+' days. B requests '+r.used[1]+' of '+caps[1]+' days.',
    'Check leave and care before relying on this. Each backup assumes one denial only.','']
  days.forEach((d,i)=>{
    const owner=r.plan[i], opts=r.options[i], tag=$('owner'+i), detail=$('backup'+i)
    tag.className='tag '+owner.toLowerCase()
    tag.textContent=labels[owner]
    const message=owner==='covered'?'Already arranged':owner==='gap'?
      (rules[i]==='neither'?'Neither adult available':'Leave limit reached'):
      !opts.length?'No backup':opts.length===1?'If denied, ask '+opts[0].to:
      'If denied, ask '+opts[0].to+' and move '+nice(days[opts[1].index])+' to '+owner
    detail.textContent=message
    detail.className=owner==='gap'||opts?.length===0?'risk':''
    lines.push(d+' · '+choices[rules[i]]+' · '+labels[owner]+' — '+message)
  })
  $('text').value=lines.join('\n')
  $('issue').textContent=''
  $('results').hidden=false
}
function invalidate(){
  $('try').hidden=true
  $('results').hidden=true
  $('output').open=false
  $('text').value=''
  $('issue').textContent='Update the proposal to apply your changes.'
}
function init(example){
  demo=example
  days=[];rules=[];current=null
  invalidate()
  $('rows').replaceChildren()
  $('summary').replaceChildren()
  $('mode').textContent=demo?'Fictional winter example':'Your draft'
  $('mode').className=demo?'':'custom'
  $('first').value=demo?'2026-12-21':''
  $('last').value=demo?'2026-12-31':''
  $('a').value=$('b').value=demo?'4':''
  $('week').checked=false
  $('issue').textContent=''
  if(demo){
    build(true)
    $('try').hidden=false
  }
  else $('first').focus()
}
function tryDenial(index,value){
  if(!demo||$('try').hidden)return
  const select=$('rows').children[index].querySelector('select')
  select.value=value
  select.dispatchEvent(new Event('change'))
  $('summary').focus()
  $('summary').scrollIntoView({block:'start'})
}
$('denyMon').onclick=()=>tryDenial(0,'B')
$('denyTue').onclick=()=>tryDenial(1,'neither')
$('form').oninput=invalidate
$('form').onsubmit=e=>{e.preventDefault();build()}
$('select').onclick=()=>{$('text').focus();$('text').select()}
$('print').onclick=()=>window.print()
$('demo').onclick=()=>init(true)
$('new').onclick=()=>init(false)
init(true)
