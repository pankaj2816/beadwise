const $=id=>document.getElementById(id)
const paths={
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 target:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 game:'M8 6h8q4-1 5 5l1 6q0 5-5 1l-2-2H9l-2 2q-5 4-5-1l1-6q1-6 5-5M6 11h4m-2-2v4m7-1h.2m2-2h.2',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3h.01',
 mute:'M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5',sound:'M11 4 5 9H2v6h3l6 5zM15 9q3 3 0 6m3-9q6 6 0 12',
 undo:'M9 4 3 10l6 6M4 10h10q7 0 7 9',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
 down:'M6 9l6 6 6-6',close:'M5 5l14 14M5 19 19 5',play:'M6 3v18l14-9z',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
 check:'M4 12l5 5L20 6',next:'M4 12h16m-7-7 7 7-7 7'
}
const icon=name=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
const lessons=[
 [0,3,'Count to 3','Move <b>3 lower beads</b> up to the center bar in the <b>Ones</b> column.','Tap the third green bead from the top. The two above it move with it.'],
 [0,7,'Make 7','Move the gold bead down for <b>5</b>. Then add <b>2</b> green beads in Ones.','5 + 2 makes 7. Count only the beads touching the bar or stacked against it.'],
 [0,23,'Make 23','Use <b>2 tens</b> and <b>3 ones</b>. Each column to the left is worth ten times as much.','Tap the second green bead in Tens, then the third in Ones.'],
 [8,12,'8 + 4','Carry a ten. <b>4 + 6 = 10</b>, so add 10 and take back 6.','Add a ten. Remove 6 in two moves, first the gold 5 and then one green bead.'],
 [12,7,'12 − 5','Borrow a ten. <b>5 + 5 = 10</b>, so take away 10 and give back 5.','Remove the ten. Add the gold 5 in Ones to finish.'],
 [3,5,'3 + 2','Meet the friends of 5. <b>3 and 2</b> make 5, just like 4 and 1.','Only one green bead is free. Add the gold 5, then clear the three green beads.'],
 [4,6,'4 + 2','All four green beads are busy. Use <b>2 + 3 = 5</b> to add 2.','Add 5 with the gold bead. That’s 3 too many, so slide three green beads down.'],
 [6,4,'6 − 2','Only one green bead is up. To take away 2, use <b>5 − 3 = 2</b>.','Take away the gold 5. You took 3 too many, so put 3 back.'],
 [8,10,'8 + 2','Meet the friends of 10. <b>8 and 2</b> make 10, just like 7 and 3.','One ten is worth ten ones. Add a ten, then clear the 8 ones. You added 2.'],
 [9,12,'9 + 3','Carry to Tens. Nine ones can’t hold 3 more. <b>3 + 7 = 10</b>.','Add one ten. That adds 7 too many, so take away 7 ones.'],
 [11,8,'11 − 3','Borrow from Tens. There’s only 1 in Ones. <b>3 + 7 = 10</b>.','Remove one ten, then return 7 ones. You took away just 3.']
]
// Stable storage IDs keep the original five lessons attached to their progress.
const lessonOrder=[0,1,2,5,6,7,8,9,3,10,4]
const lessonTopics=['Lower beads','Gold bead','Place value','Carry in two steps','Borrow for five',
 'Friends of 5','Add with 5','Subtract with 5','Friends of 10','Carry a ten','Borrow a ten']
const lessonNumber=()=>lessonOrder.indexOf(lesson)+1
const format=n=>n.toLocaleString('en-US')
const names=['Ten thousands','Thousands','Hundreds','Tens','Ones']
const places=[10000,1000,100,10,1]
const modes=document.querySelectorAll('[data-mode]')
const state=start=>({n:start,history:[],done:false})
let lesson=0,round=0,level=0,mode=0
const levels=['1–9','10–99','100–999','1,000–99,999']
const setSize=10
const sets=[]
function makeSet(index){
 const used=[new Set(),new Set(),new Set()]
 const items=Array.from({length:setSize},(_,i)=>{
  const task=question(index,i,used[i%3])
  return {task,board:state(task[0]),solved:false}
 })
 return {items,current:0}
}
const items=()=>sets[level].items
const current=()=>items()[round]
const promptText=task=>task[2].replace(/\d+/g,n=>format(Number(n)))
const states=[state(0),state(0),state(0)]
const completed=new Set()
const progressKey='beadwise.lessons.v1'
function storageWarning(){
 $('saveNotice').textContent='Changes apply only to this page. Reloading may restore older progress.'
}
function restoreProgress(){
 let raw
 try{raw=window.localStorage.getItem(progressKey)}
 catch{storageWarning();return}
 if(!raw)return
 let saved
 try{saved=JSON.parse(raw)}catch{return}
 const valid=i=>Number.isInteger(i)&&i>=0&&i<lessons.length
 if(!valid(saved?.lesson)||!Array.isArray(saved.completed)||!saved.completed.every(valid))return
 lesson=saved.lesson
 saved.completed.forEach(i=>completed.add(i))
 // Reconstruct a checked lesson from its fixed answer, never from stored beads.
 const done=completed.has(lesson)
 states[0]=state(lessons[lesson][done?1:0])
 states[0].done=done
}
function saveProgress(){
 try{
  window.localStorage.setItem(progressKey,JSON.stringify({lesson,completed:[...completed]}))
  $('saveNotice').textContent=''
 }catch{storageWarning()}
}
restoreProgress()
let s=states[0],demo=null,sounding=false,ctx
let entry=23
function setEntry(index){
 beads[entry].b.tabIndex=-1
 entry=index
 beads[entry].b.tabIndex=0
}
const goal=()=>mode===0?lessons[lesson]:current().task
function tone(high=false){
 if(!sounding||!window.AudioContext)return
 ctx??=new AudioContext()
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.connect(g).connect(ctx.destination)
 o.frequency.value=high?830:480
 g.gain.setValueAtTime(.08,ctx.currentTime)
 g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+(high?.3:.09))
 o.start();o.stop(ctx.currentTime+.32)
}
function soundLabel(){
 $('sound').innerHTML=icon(sounding?'sound':'mute')
 $('sound').title=sounding?'Mute sound':'Enable sound'
 $('sound').setAttribute('aria-pressed',sounding)
}
$('sound').onclick=()=>{sounding=!sounding;soundLabel();tone()}
soundLabel()
const beads=[]
places.forEach((place,col)=>{
 const rod=document.createElement('div')
 rod.className='rod'
 $('frame').append(rod)
 const label=col<3?'<span class="long">'+names[col]+'</span><span class="short">'+place.toLocaleString('en-US')+'</span>':names[col]
 $('digits').insertAdjacentHTML('beforeend','<div><b></b>'+label+'</div>')
 for(let i=0;i<=4;i++){
  const b=document.createElement('button')
  b.className='bead'+(i?'':' gold')
  rod.append(b)
  beads.push({b,place,col,i})
  b.tabIndex=-1
  b.onfocus=()=>setEntry(col*5+i)
  let y=null,dragged=false
  b.onpointerdown=e=>{y=e.clientY;dragged=false;b.setPointerCapture(e.pointerId)}
  b.onpointercancel=()=>{y=null}
  b.onpointerup=e=>{
   if(y===null||Math.abs(e.clientY-y)<9)return
   dragged=true
   const active=b.getAttribute('aria-pressed')==='true'
   if((e.clientY>y)===(i?active:!active))tap(place,i)
  }
  b.onclick=e=>{if(!dragged||!e.detail)tap(place,i);dragged=false}
  b.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return
   e.preventDefault()
   const offset={ArrowRight:5,ArrowLeft:-5,ArrowUp:-1,ArrowDown:1}[e.key]
   if(offset===1&&i===4||offset===-1&&!i)return
   beads[col*5+i+offset]?.b.focus()
  }
 }
})
function hintFor(n,target){
 const step=steps(n,target)[0]
 if(!step)return null
 const [place,index]=step
 const col=places.indexOf(place)
 const adding=move(n,place,index)>n
 const down=index?!adding:adding
 const bead=index?['','first','second','third','fourth'][index]+' green bead':'gold bead'
 return {index:col*5+index,down,text:'In '+names[col]+', slide the '+bead+(down?' down.':' up.')+(index>1?' Count from the top.':'')}
}
function highlight(hint){
 if(!hint)return
 const bead=beads[hint.index].b
 bead.classList.add('hint')
 bead.classList.toggle('down',hint.down)
 if(!$('frame').contains(document.activeElement))setEntry(hint.index)
}
function render(){
 $('number').textContent=format(s.n)
 $('reset').disabled=!!demo
 $('undo').disabled=!!demo||!s.history.length
 for(const {b,place,col,i} of beads){
  b.disabled=!!demo
  const d=digit(s.n,place),active=i?i<=d%5:d>=5
  b.style.top=(i?34+(i-1)*12+(active?0:18):active?16:0)+'%'
  b.setAttribute('aria-pressed',active)
  b.setAttribute('aria-label',names[col]+(i?', lower bead '+i:', upper bead')+', '+(active?'remove ':'add ')+Math.abs(move(s.n,place,i)-s.n))
  b.classList.remove('hint','down')
  if(!i){
   const cell=$('digits').children[col]
   cell.firstChild.textContent=d
   cell.classList.toggle('live',!!d)
  }
 }
}
function note(title,msg,type=''){
 $('tip').className='tip '+type
 $('tip').innerHTML='<i>'+icon(type==='success'?'check':'bulb')+'</i><strong>'+title+'</strong> '+msg
}
function progress(){
 $('lessonProgress').hidden=mode!==0
 $('count').textContent=completed.size+' of '+lessons.length+' lessons completed'
 $('bars').innerHTML=mode?'':lessonOrder.map(i=>'<span class="'+(completed.has(i)?'active':i===lesson?'current':'')+'"></span>').join('')
}
function nextLesson(){
 for(let offset=1;offset<=lessons.length;offset++){
  const i=lessonOrder[(lessonNumber()-1+offset)%lessons.length]
  if(!completed.has(i))return i
 }
 return -1
}
function controls(){
 $('check').innerHTML=mode===2?icon('target')+'Start practice':s.done?'Next '+(mode?'question':'lesson')+icon('next'):icon('check')+'Check answer'
 if(!mode&&nextLesson()===-1&&s.done)$('check').innerHTML='Start practice'+icon('next')
 if(mode===1&&s.done&&nextQuestion()===-1)$('check').innerHTML='New set'+icon('next')
 $('demo').innerHTML=mode===2?icon('book')+'Lessons':icon('play')+'Show me'
}
function refresh(){
 render();controls();progress()
 const hint=mode===0?hintFor(s.n,goal()[1]):null
 if(hint)highlight(hint)
 if(mode===2){
 const parts=places.map(p=>digit(s.n,p)*p).filter(Boolean)
 if(!s.n)note('Place value','Move a bead to see its value here.')
 else if(parts.length>1)note('Place value',parts.map(format).join(' + ')+' = '+format(s.n))
 else{
  const p=places.find(place=>digit(s.n,place))
  note(names[places.indexOf(p)],digit(s.n,p)+' × '+format(p)+' = '+format(s.n))
 }
 }else if(mode===1&&s.done){
  const result=round%3?promptText(goal())+' = '+format(s.n):'You made '+format(s.n)+'!'
  note(nextQuestion()===-1?'All ten solved!':'Well done!',result+(nextQuestion()===-1?' Choose another level or try a new set.':''),'success')
 }else if(s.done)note('Well done!',nextLesson()===-1?'All lessons complete! Try a practice question.':'You made '+format(s.n)+'. Ready for the next one?','success')
 else if(!mode&&s.n===goal()[1])note('Ready to check?', 'Compare the value with your goal, then select Check answer.')
 else if(!mode&&s.n!==goal()[0])note('Next move',hint.text)
 else if(!mode)note('Quick tip',goal()[4])
 else if(s.retry)giveHint()
 else note('Quick tip',round%3?'Reset brings you back to '+format(goal()[0])+'. Try “Show me” to see each move.':'Start with the largest place value and work to the right.')
}
function cancel(){
 demo=null;s=states[mode]
}
function change(n){
 cancel()
 if(s.n!==n)s.history.push(s.n)
 s.n=n;s.done=false;tone();refresh()
 if(mode===1){drawSet();saveSet()}
}
function tap(p,i){change(move(s.n,p,i))}
$('undo').onclick=()=>{cancel();s.n=s.history.pop();s.done=false;refresh();if(mode===1){drawSet();saveSet()}}
$('reset').onclick=()=>change(mode===2?0:goal()[0])
// Keep buttons mounted so status updates don't replace focused controls.
const levelButtons=levels.map((range,index)=>{
 const button=document.createElement('button')
 button.setAttribute('aria-label','Level '+(index+1)+', '+range.replace('–',' to '))
 button.innerHTML='<span class="levelIcon" aria-hidden="true">'+
  '<b></b>'.repeat(index+1)+'</span><span>Level '+(index+1)+' <small>'+range+'</small></span>'
 button.onclick=()=>{level=index;show(1)}
 $('levels').append(button)
 return button
})
const questionButtons=Array.from({length:setSize},(_,index)=>{
 const button=document.createElement('button')
 button.onclick=()=>{
  practice(index)
  focusBoard()
 }
 button.onkeydown=e=>{
  const columns=window.matchMedia?.('(max-width:780px)').matches?2:5
  const offset={ArrowRight:1,ArrowLeft:-1,ArrowDown:columns,ArrowUp:-columns}[e.key]
  if(!offset)return
  e.preventDefault()
  questionButtons[index+offset]?.focus()
 }
 $('questions').append(button)
 return button
})
const compact=window.matchMedia?.('(max-height: 740px), (max-width: 780px)')
function toggleList(open){
 $('practiceArea').hidden=!open
 $('listToggle').setAttribute('aria-expanded',open)
 $('backToSet').setAttribute('aria-expanded',open)
}
$('listToggle').onclick=()=>toggleList($('practiceArea').hidden)
compact?.addEventListener?.('change',()=>{
 if(mode===1&&!$('practiceArea').contains(document.activeElement))toggleList(!compact.matches)
})
function focusBoard(){
 if(compact?.matches)toggleList(false)
 beads[entry].b.focus({preventScroll:true})
 $('workArea').scrollIntoView?.({block:window.matchMedia?.('(max-width:780px)').matches?'start':'nearest'})
}
$('backToSet').onclick=()=>{
 toggleList(true)
 questionButtons[round].focus({preventScroll:true})
 $('practiceArea').scrollIntoView({block:'start'})
}
function nextQuestion(){
 for(let step=1;step<=setSize;step++){
  const index=(round+step)%setSize
  if(!items()[index].solved)return index
 }
 return -1
}
function drawSet(){
 const solved=items().filter(item=>item.solved).length
 const score=icon('star')+solved+' / '+setSize+' solved'
 if($('score').innerHTML!==score)$('score').innerHTML=score
 levelButtons.forEach((button,i)=>button.setAttribute('aria-pressed',i===level))
 questionButtons.forEach((button,i)=>{
  const item=items()[i], label=promptText(item.task)
  const status=item.solved?'Solved':item.board.retry?'Try again':item.board.history.length?'In progress':''
  button.className=item.solved?'solved':item.board.retry?'retry':status?'started':''
  if(i===round)button.setAttribute('aria-current','step')
  else button.removeAttribute('aria-current')
  button.title='Question '+(i+1)+', '+label+(status?', '+status:'')
  button.setAttribute('aria-label',button.title)
  button.innerHTML='<span>'+(item.solved?icon('check'):i+1)+'</span>'+label
 })
}
function giveHint(){
 const hint=hintFor(s.n,goal()[1])
 if(!hint){note('Ready to check?','Select Check answer when you’re ready.');return}
 highlight(hint)
 note('Try again','You have '+format(s.n)+'. '+hint.text,'error')
}
function show(m,initial=false){
 const previous=mode
 cancel();mode=m
 $('workspace').classList.toggle('practicing',m===1)
 $('practiceNotice').hidden=$('scorebar').hidden=m!==1
 if(m!==1||previous!==1)toggleList(m===1&&!compact?.matches)
 if(m===1){
  ensureLevel(level)
  round=sets[level].current
  states[1]=current().board
  drawSet()
  saveSet()
 }
 if(!initial&&(m===1||previous===1))saveSelection()
 s=states[m];setEntry(21)
 modes.forEach((el,i)=>i===m?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current'))
 $('title').textContent=['Meet your abacus','Practice','Free play'][m]
 $('subtitle').textContent=['Learn how to move the beads and make your first numbers.','Pick a level, then try any question.','Explore numbers from 0 to 99,999.'][m]
 $('lessons').hidden=m!==0
 $('lessonLabel').textContent=m?levels[level]:'Lesson '+lessonNumber()+' of '+lessons.length
 $('badge').hidden=m===1
 $('badge').innerHTML=icon('star')+(m?'Explore':lessonTopics[lesson])
 $('backToSet').hidden=m!==1
 const label='Level '+(level+1)+' · Question '+(round+1)
 $('questionLabel').textContent=label
 $('backToSet').setAttribute('aria-label','Back to questions, '+label)
 $('backToSet').title='Back to questions'
 $('task').textContent=m===2?'Try a number':promptText(goal())
 $('mobilePrompt').textContent=m===1?'Q'+(round+1)+' · '+promptText(goal()):''
 $('instruction').innerHTML=m===2?'Tap or slide beads toward the bar to add. Move them away to subtract.':m? ['Build this number on the abacus.','Start at '+format(goal()[0])+'. Add '+format(goal()[1]-goal()[0])+'.','Start at '+format(goal()[0])+'. Take away '+format(goal()[0]-goal()[1])+'.'][round%3]:goal()[3]
 refresh()
}
modes.forEach((b,i)=>b.onclick=()=>show(i))
function loadLesson(i){lesson=i;states[0]=state(lessons[i][0]);saveProgress();show(0)}
$('restart').onclick=()=>$('restartDialog').showModal()
$('keep').onclick=()=>$('restartDialog').close()
$('confirmRestart').onclick=()=>{
 $('restartDialog').close()
 completed.clear()
 lesson=0
 states[0]=state(lessons[0][0])
 try{
  window.localStorage.removeItem(progressKey)
  $('saveNotice').textContent=''
 }catch{storageWarning()}
 show(0)
 $('lessons').focus()
}
function practice(i){
 ensureLevel(level)
 sets[level].current=i
 show(1)
}
function replaceSet(){
 sets[level]=makeSet(level)
 saveSet(true)
 show(1)
 if($('practiceArea').hidden)focusBoard()
 else questionButtons[0].focus()
}
$('newSet').onclick=()=>{
 $('replaceTitle').textContent='New set for Level '+(level+1)+'?'
 $('replaceDialog').showModal()
}
$('keepSet').onclick=()=>$('replaceDialog').close()
$('replaceSet').onclick=()=>{$('replaceDialog').close();replaceSet()}
$('check').onclick=()=>{
 if(demo)return advanceDemo()
 if(mode===2||s.done&&!mode&&nextLesson()===-1)return show(1)
 if(s.done){
  if(!mode)return loadLesson(nextLesson())
  const next=nextQuestion()
  if(next===-1)return $('newSet').onclick()
  practice(next)
  focusBoard()
  return
 }
 const target=goal()[1]
 if(s.n===target){
  if(!mode){completed.add(lesson);saveProgress()}
  else{current().solved=true;s.retry=false;drawSet()}
  s.done=true;if(mode===1)saveSet()
  tone(true);refresh();return
 }
 if(mode){s.retry=true;drawSet();saveSet()}
 giveHint()
}
// A demonstration runs on its own board. The learner's moves stay intact.
function advanceDemo(){
 if(!demo.path.length){cancel();refresh();beads[entry].b.focus();return}
 const [place,i]=demo.path.shift()
 const before=s.n
 s.n=move(before,place,i)
 tone();render()
 const equation=format(before)+(s.n>before?' + ':' − ')+format(Math.abs(s.n-before))+' = '+format(s.n)
 const hint=hintFor(s.n,goal()[1])
 highlight(hint)
 const reason=moveReason(goal()[0],goal()[1],s.n)
 note(equation,reason+(hint?' '+hint.text:' Now try it on your board.'),'success')
 $('check').innerHTML=hint?'Next move'+icon('next'):'Try it myself'+icon('next')
}
$('demo').onclick=()=>{
 if(mode===2)return show(0)
 if(demo){cancel();refresh();return}
 const [start,target]=goal()
 demo={path:steps(start,target)}
 s=state(start)
 render()
 const hint=hintFor(start,target)
 highlight(hint)
 const plan=exchangePlan(start,target,demo.path)
 note('Start at '+format(start),plan||hint.text)
 $('check').innerHTML='Next move'+icon('next')
 $('demo').innerHTML=icon('close')+'Exit demo'
 $('check').focus({preventScroll:true})
}
function dialog(title,html){
 $('heading').textContent=title;$('content').innerHTML=html;$('modal').showModal()
}
$('close').onclick=()=>$('modal').close()
$('lessons').onclick=()=>{
 dialog('Choose a lesson',lessonOrder.map((id,i)=>'<button><span>'+(i+1)+'. '+lessons[id][2]+'<span class="topic">'+lessonTopics[id]+'</span></span>'+(completed.has(id)?'<small>Completed</small>':'')+'</button>').join(''))
 Array.from($('content').children).forEach((b,i)=>b.onclick=()=>{
 $('modal').close()
 loadLesson(lessonOrder[i])
 })
}
$('help').onclick=()=>dialog('How to play','<p><b>Start on the right.</b> The Ones column counts in ones. Move left for tens, hundreds, thousands and ten thousands.</p><p><b>Tap or slide.</b> A green bead adds one unit when moved up. Gold adds five when moved down. Beads move together to fill gaps at the center bar.</p><p><b>Try 9.</b> Move all four green Ones beads up and the gold bead down. To make 10, clear Ones and move one green Tens bead up.</p><p><b>Keyboard.</b> Tab to the board, use arrow keys to choose a bead, then Space or Enter to move it. Tab again to leave the board. Reset restores the starting number.</p>')
show(readSelection()?1:0,true)
