// Each sheet contains four complete illustrations. Only opacity changes.
const poses=['喝茶','打电话','笑','抱着手臂','靠着沙发','托着下巴','抱着枕头睡觉','摸猫']
export function createStage(scene, change){
  const cast=scene.querySelector('#cast')
  let current=-1,young=false,old,bag=[]
  function paint(index){
    current=index
    const id=(young?'young':'adult')+(index<4?'-daily':'-sofa')
    const layer=document.createElement('div')
    layer.className='stillFigure'
    layer.style.backgroundImage='url("'+(window.artURL?.[id] || 'assets/'+id+'.webp')+'")'
    layer.style.backgroundPosition=(index%2?100:0)+'% '+(index%4>1?100:0)+'%'
    layer.dataset.pose=poses[index]
    cast.setAttribute('aria-label','树年正在'+poses[index]+'，点一下听他说话')
    const before=old
    cast.append(layer)
    old=layer
    before?.remove()
    change(poses[index])
  }
  return {
    get pose(){return poses[current]},
    get index(){return current},
    form(y){young=!!y;scene.dataset.form=young?'young':'adult';bag=[];paint(young?5:4)},
    next(){
      if(!bag.length)bag=poses.map((_,i)=>i).filter(i=>i!==current)
      paint(bag.splice(Math.floor(Math.random()*bag.length),1)[0])
    },
    react(which){
      const pose={listen:5,greet:1,smile:2,look:5,receive:0,tea:0}[which]
      if(pose!=null&&pose!==current)paint(pose)
    },
    mood(i,call){if(call)paint([1,2,5,3,3,3,1,6,2][i]??4)},
    reduce(){}
  }
}
