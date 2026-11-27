// One native list and one interaction model for every atomic category.
(()=>{
 const root=document.querySelector('.atomic-browser-v2');if(!root)return;
 const categories=[...root.querySelectorAll('[data-atomic-level]')],lists=[...root.querySelectorAll('[data-atomic-index]')],rows=[...root.querySelectorAll('[data-atomic-component]')],panels=[...root.querySelectorAll('[data-atomic-panel]')],picker=root.querySelector('#atomic-component-select'),memory=new Map();
 let level='Atom',pointer=null,queued=false;
 const activeList=()=>lists.find(list=>list.dataset.atomicIndex===level);
 function keepVisible(row){const list=row.closest('[data-atomic-index]'),box=list.getBoundingClientRect(),item=row.getBoundingClientRect();if(item.top<box.top)list.scrollTop-=box.top-item.top;else if(item.bottom>box.bottom)list.scrollTop+=item.bottom-box.bottom;}
 function select(slug,{focus=false,reveal=false}={}){const row=rows.find(row=>row.dataset.atomicComponent===slug);if(!row||row.closest('[data-atomic-index]')!==activeList())return;memory.set(level,slug);rows.forEach(item=>{const chosen=item===row;item.setAttribute('aria-selected',String(chosen));item.tabIndex=chosen?0:-1;});panels.forEach(panel=>{panel.hidden=panel.dataset.atomicPanel!==slug;});picker.value=slug;if(reveal)keepVisible(row);if(focus)row.focus({preventScroll:true});}
 function showLevel(next){level=next;pointer=null;categories.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.atomicLevel===level)));lists.forEach(list=>{list.hidden=list.dataset.atomicIndex!==level;});const choices=[...activeList().querySelectorAll('[data-atomic-component]')];picker.replaceChildren();choices.forEach(row=>{const option=document.createElement('option');option.value=row.dataset.atomicComponent;option.textContent=row.textContent;picker.append(option);});select(memory.get(level)||choices[0].dataset.atomicComponent,{reveal:true});}
 function rowAt(node,list){const row=node?.closest?.('[data-atomic-component]');return row&&row.closest('[data-atomic-index]')===list?row:null;}
 function previewUnderPointer(){queued=false;if(!pointer)return;const list=activeList(),row=rowAt(document.elementFromPoint(pointer.x,pointer.y),list);if(row)select(row.dataset.atomicComponent);}
 lists.forEach(list=>{
  list.addEventListener('pointermove',event=>{if(event.pointerType==='touch')return;pointer={x:event.clientX,y:event.clientY};const row=rowAt(event.target,list);if(row)select(row.dataset.atomicComponent);});
  list.addEventListener('pointerleave',()=>{pointer=null;});
  list.addEventListener('wheel',event=>{pointer={x:event.clientX,y:event.clientY};},{passive:true});
  list.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(previewUnderPointer);}},{passive:true});
  list.addEventListener('click',event=>{const row=rowAt(event.target,list);if(row)select(row.dataset.atomicComponent);});
  list.addEventListener('keydown',event=>{const row=rowAt(event.target,list);if(!row||!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();pointer=null;const choices=[...list.querySelectorAll('[data-atomic-component]')],current=choices.indexOf(row),next=event.key==='Home'?0:event.key==='End'?choices.length-1:(current+(event.key==='ArrowDown'?1:-1)+choices.length)%choices.length;select(choices[next].dataset.atomicComponent,{focus:true,reveal:true});});
 });
 categories.forEach(button=>button.addEventListener('click',()=>showLevel(button.dataset.atomicLevel)));
 picker.addEventListener('change',()=>select(picker.value));
 root.querySelector('.atomic-controls').hidden=false;root.querySelector('.atomic-index').hidden=false;showLevel(level);
})();
