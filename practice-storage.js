// Each level owns one record. Rebuild labels from checked numbers, never stored HTML.
const practicePrefix='beadwise.practice.v1.'
const practiceKey=index=>practicePrefix+'level.'+index
const lastPracticeKey=practicePrefix+'selection'
const snapshots=new Map()
const blockedLevels=new Set()
function parseSet(raw,index){
 const data=JSON.parse(raw)
 const number=n=>Number.isInteger(n)&&n>=0&&n<=99999
 if(!number(data?.current)||data.current>=setSize||!Array.isArray(data.items)||data.items.length!==setSize)throw Error('Invalid set')
 const seen=new Set()
 const items=data.items.map(({start,target,n,history,done,retry,solved},i)=>{
  const op=i%3, big=Math.max(start,target)
  if(![start,target,n].every(number)||!target||
     big<[1,10,100,1000][index]||big>[9,99,999,99999][index]||
     !(op===0?start===0:op===1?start>0&&start<target:start>target)||
     ![done,retry,solved].every(v=>typeof v==='boolean')||
     (done&&(!solved||retry||n!==target))||
     !Array.isArray(history)||!history.every(number))throw Error('Invalid question')
  const label=op===0?'Make '+target:op===1?start+' + '+(target-start):start+' − '+(start-target)
  if(seen.has(label))throw Error('Repeated question')
  seen.add(label)
  return {task:[start,target,label],board:{n,history,done,retry},solved}
 })
 return {current:data.current,items}
}
function serializeSet(set){
 return JSON.stringify({current:set.current,items:set.items.map(({task,board,solved})=>({
  start:task[0],target:task[1],n:board.n,history:board.history,
  done:board.done,retry:!!board.retry,solved
 }))})
}
const temporary='Practice is temporary. Browser storage is unavailable. Reloading may restore older work.'
function ensureLevel(index){
 if(sets[index])return
 try{
  const raw=window.localStorage.getItem(practiceKey(index))
  snapshots.set(index,raw)
  if(raw!==null)sets[index]=parseSet(raw,index)
 }catch{
  blockedLevels.add(index)
 }
 sets[index]??=makeSet(index)
}
function saveSet(replace=false){
 const notice=$('practiceNotice')
 if(blockedLevels.has(level)&&!replace){
  notice.textContent=snapshots.has(level)?'This saved set could not be read. Practice here is temporary. Choose New set to replace it.':temporary
  return
 }
 try{
  const store=window.localStorage, key=practiceKey(level)
  const raw=store.getItem(key)
  if(!snapshots.has(level)||raw!==snapshots.get(level)){
   notice.textContent='Saved work may have changed. Reload to see it. This page will not overwrite it.'
   return
  }
  const next=serializeSet(sets[level])
  if(raw!==next){
   store.setItem(key,next)
   snapshots.set(level,next)
  }
  blockedLevels.delete(level)
  notice.textContent=''
 }catch{notice.textContent=temporary}
}
function readSelection(){
 try{
  const selection=JSON.parse(window.localStorage.getItem(lastPracticeKey))
  if(Number.isInteger(selection?.level)&&selection.level>=0&&selection.level<levels.length){
   level=selection.level
   return selection.practice===true
  }
 }catch{/* A denied read will also be handled when the level opens. */}
 return false
}
function saveSelection(){
 try{
  window.localStorage.setItem(lastPracticeKey,JSON.stringify({level,practice:mode===1}))
 }catch{
  if(mode===1&&!$('practiceNotice').textContent)$('practiceNotice').textContent='This browser could not remember your level.'
 }
}
