function digit(n,place){return Math.floor(n/place)%10}
function move(n,place,index){
  const d=digit(n,place), lower=d%5
  if(index===0)return n+(d>=5?-5:5)*place
  return n+((index<=lower?index-1:index)-lower)*place
}
function steps(n,target){
  const path=[]
  for(const place of [10000,1000,100,10,1]){
    const a=digit(n,place),b=digit(target,place)
    if((a>=5)!==(b>=5))path.push([place,0])
    if(a%5!==b%5)path.push([place,a%5>b%5?b%5+1:b%5])
  }
  return path
}
function question(level,round,used=new Set()){
  const random=max=>Math.floor(Math.random()*max)
  const min=[1,10,100,1000][level], max=[9,99,999,99999][level]
  const op=round%3
  const low=op?Math.max(2,min):min
  let big=low+random(max-low+1)
  // Each operation gets distinct numbers even with a constant random source.
  while(used.has(big))big=big===max?low:big+1
  used.add(big)
  if(!op)return [0,big,'Make '+big]
  const small=1+random(big-1)
  if(op===1)return [small,big,small+' + '+(big-small)]
  return [big,big-small,big+' − '+small]
}
if(typeof module!=='undefined')module.exports={digit,move,steps,question}


// Explain the exchange made by the actual bead path, including scaled tens.
function exchangePlan(start,target,path){
 if(!start||path.length<2)return ''
 const [p,i]=path[0]
 const first=move(start,p,i)-start
 const change=target-start, amount=Math.abs(change), jump=Math.abs(first)
 if(Math.sign(first)!==Math.sign(change)||jump<=amount)return ''
 const extra=jump-amount
 const scale=i?p/10:p
 if(!Number.isInteger(scale)||jump!==p*(i?1:5)||amount%scale||amount/scale>9)return ''
 const base=i?10:5
 const pair=amount+' + '+extra+' = '+jump
 const rule=change>0?'Add '+jump+', then take back '+extra+'.':'Take away '+jump+', then give back '+extra+'.'
 const reason=i?(change>0?'Carry a '+jump+'.':'Borrow a '+jump+'.'):(change>0?'Not enough free green beads.':'Not enough green beads to remove.')
 return reason+' '+pair+'. '+rule
}
function moveReason(start,target,now){
 const adding=target>start
 const left=Math.abs(target-now)
 if(!left)return 'You '+(adding?'added ':'took away ')+Math.abs(target-start)+' in all.'
 if(adding&&now>target)return 'That’s '+left+' too many. Take away '+left+'.'
 if(!adding&&now<target)return 'You took '+left+' too many. Give back '+left+'.'
 return adding?'Add '+left+' more.':'Take away '+left+' more.'
}
