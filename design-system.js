// Measure diagram anchors after layout and font loading. Connectors stay exact as content reflows.
function drawConnections(){
 document.querySelectorAll('[data-connectors]').forEach(container=>{
  const svg=container.querySelector('.ds-live-lines'),base=container.getBoundingClientRect();if(!svg||!base.width)return;svg.setAttribute('viewBox',`0 0 ${base.width} ${base.height}`);svg.replaceChildren();
  const ns='http://www.w3.org/2000/svg',id='ds-arrow-'+container.dataset.connectors;const defs=document.createElementNS(ns,'defs');const marker=document.createElementNS(ns,'marker');for(const [key,value] of Object.entries({id,viewBox:'0 0 10 10',refX:'8',refY:'5',markerWidth:'7',markerHeight:'7',orient:'auto',markerUnits:'userSpaceOnUse'}))marker.setAttribute(key,value);const chevron=document.createElementNS(ns,'path');chevron.setAttribute('d','M2 1 L8 5 L2 9');chevron.setAttribute('fill','none');chevron.setAttribute('stroke','var(--text-secondary)');chevron.setAttribute('stroke-width','1.3');marker.append(chevron);defs.append(marker);svg.append(defs);
  const pairs=container.dataset.connectors==='anatomy'?[...container.querySelectorAll('[data-marker]')].map(source=>[source,container.querySelector(`[data-callout="${source.dataset.marker}"]`)]):container.dataset.connectors==='reuse'?[...container.querySelectorAll('[data-reuse-target]')].map(target=>[container.querySelector('[data-reuse-source]'),target]):[...container.querySelectorAll('[data-name-source]')].map(source=>[source,container.querySelector(`[data-name-target="${source.dataset.nameSource}"]`)]);
  pairs.forEach(([source,target],index)=>{if(!target)return;const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();let x1=a.left+a.width/2-base.left,y1=a.top+a.height/2-base.top,x2,y2;const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   if(container.dataset.connectors==='naming'||container.dataset.connectors==='reuse'){y1=a.bottom-base.top+6;x2=b.left+b.width/2-base.left;y2=b.top-base.top-6;const middle=(y1+y2)/2;path.setAttribute('d',`M${x1},${y1} C${x1},${middle} ${x2},${middle} ${x2},${y2}`);}
   else{const left=b.left<a.left;const startX=(left?b.right:b.left)-base.left,startY=b.top+b.height/2-base.top;const endX=x1+(left?-a.width/2-4:a.width/2+4),endY=y1;const direction=left?1:-1;const card=container.querySelector('.ds-anatomy-card').getBoundingClientRect();const lane=left?[2,3,4].indexOf(Number(source.dataset.marker)):[1,5,6].indexOf(Number(source.dataset.marker));const offset=14+Math.max(0,lane)*5;const elbow=left?Math.min(card.left-offset-base.left,endX-24):Math.max(card.right+offset-base.left,endX+24);const radius=Math.min(14,Math.abs(startY-endY)/2);const vertical=endY>startY?1:-1;path.setAttribute('d',Math.abs(startY-endY)<3?`M${startX},${startY} H${endX}`:`M${startX},${startY} H${elbow-direction*radius} Q${elbow},${startY} ${elbow},${startY+vertical*radius} V${endY-vertical*radius} Q${elbow},${endY} ${elbow+direction*radius},${endY} H${endX}`);}
   path.setAttribute('marker-end',`url(#${id})`);
   if(container.dataset.connectors==='naming'){path.setAttribute('pathLength','1');path.style.setProperty('--term-delay',index+'s');}
   svg.append(path);
  });
 });
}
let diagramFrame;function queueConnections(){cancelAnimationFrame(diagramFrame);diagramFrame=requestAnimationFrame(drawConnections);}
const diagramObserver=new ResizeObserver(queueConnections);document.querySelectorAll('[data-connectors]').forEach(e=>diagramObserver.observe(e));document.fonts.ready.then(queueConnections);window.addEventListener('resize',queueConnections);window.addEventListener('load',queueConnections);queueConnections();

// Keep the palette tidy: one usage note open at a time.
document.querySelectorAll('.ds-swatch-usage').forEach(detail=>detail.addEventListener('toggle',()=>{if(detail.open)document.querySelectorAll('.ds-swatch-usage').forEach(other=>{if(other!==detail)other.open=false;});}));

// The token register reports the values the browser actually resolves.
function refreshTokenRegister(){const styles=getComputedStyle(document.documentElement);document.querySelectorAll('[data-token-value]').forEach(el=>{el.textContent=styles.getPropertyValue(el.dataset.tokenValue).trim();});}
refreshTokenRegister();window.addEventListener('resize',refreshTokenRegister);

// Spacing preview uses the shared token scale.
(()=>{const input=document.querySelector('#spacing-scale'),spacing=document.querySelector('.spacing-explorer'),values=[4,8,12,16,24,32,48,64,96];function renderSpacing(){const i=Number(input.value),token='--space-'+(i+1),value=getComputedStyle(document.documentElement).getPropertyValue(token).trim();spacing.querySelector('[data-space-preview]').style.padding=value;spacing.querySelector('[data-space-number]').textContent=value;spacing.querySelector('[data-space-name]').textContent=token;input.setAttribute('aria-valuetext',values[i]+' pixels, space '+(i+1));}input?.addEventListener('input',renderSpacing);})();

// Reveal each small demonstration once, when it first enters the viewport.
const proofVisibility=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;const el=entry.target;proofVisibility.unobserve(el);el.classList.add('proof-is-entering');setTimeout(()=>{el.classList.remove('proof-is-entering');el.classList.add('proof-has-played');},1500);}),{threshold:.25});
document.querySelectorAll('.ds-state-row:not([data-motion-archived]),.ds-naming-map').forEach(el=>proofVisibility.observe(el));
