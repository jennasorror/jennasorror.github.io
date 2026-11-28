// A single letter-resolving typing pass; matches the supplied 30Hz symbol-scramble reference.
(() => {document.querySelectorAll('[data-resolving-type]').forEach(greeting=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)');if(motion.matches)return;
 const text=greeting.textContent,letters=Array.from(text),glyphs=['!','<','>','-','_','/','[',']','{','}','—','=','+','*','^','?','#','$','%','&',String.fromCharCode(92)];
 const reservation=document.createElement('span');reservation.className='typing-full-measure';reservation.textContent=text;
 const run=document.createElement('span');run.className='typing-run';
 const slots=letters.map(letter=>{const slot=document.createElement('span');slot.className='typing-slot';const ink=document.createElement('span');ink.className='typing-ink';ink.textContent=letter;slot.append(ink);run.append(slot);return {slot,ink,letter};});
 greeting.replaceChildren(reservation,run);greeting.classList.add('is-resolving');let raf,start,finished=false,lastTick=-1;
 const positionLetters=()=>{const base=reservation.getBoundingClientRect(),range=document.createRange();let offset=0;run.style.setProperty('--typing-line-height',getComputedStyle(greeting).lineHeight);slots.forEach(({slot,letter})=>{range.setStart(reservation.firstChild,offset);offset+=letter.length;range.setEnd(reservation.firstChild,offset);const r=range.getBoundingClientRect();slot.style.left=(r.left-base.left)+'px';slot.style.width=r.width+'px';});};
 const finish=()=>{cancelAnimationFrame(raf);finished=true;greeting.textContent=text;greeting.classList.remove('is-resolving');greeting.classList.add('is-resolved');};
 const step=now=>{start??=now;const elapsed=now-start-533;if(elapsed>=1200){finish();return;}if(elapsed>=0){const tick=Math.floor(elapsed/(1000/30));if(tick!==lastTick){lastTick=tick;const resolved=Math.floor(elapsed/1200*letters.length);slots.forEach(({ink,letter},i)=>{const settled=i<resolved||letter===' ';ink.classList.toggle('is-scrambling',!settled);ink.textContent=settled?letter:glyphs[Math.floor(Math.random()*glyphs.length)];});}}raf=requestAnimationFrame(step);};
 document.fonts.ready.then(()=>{if(motion.matches)finish();else{positionLetters();raf=requestAnimationFrame(step);}});addEventListener('resize',()=>{if(!finished)positionLetters();},{passive:true});motion.addEventListener('change',e=>{if(e.matches)finish();});
});})();

