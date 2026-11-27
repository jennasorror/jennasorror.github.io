const dialog = document.querySelector('dialog:not(.mobile-menu):not(.catalog-dialog)');
let imageTrigger;
document.querySelectorAll('[data-expand]').forEach(button => {
  button.addEventListener('click', () => {
    imageTrigger = button;
    const image = button.querySelector('img') || button.closest('figure')?.querySelector('.evidence-image');
    const full = dialog.querySelector('img');
    const source = button.dataset.imageSource || image?.currentSrc || image?.src;
    if (!source) return;
    full.src = source;
    full.alt = button.dataset.imageAlt || image?.alt || '';
    dialog.querySelector('.viewer-caption').textContent = button.dataset.imageAlt || button.closest('figure')?.querySelector('figcaption')?.textContent || image?.alt || '';
    dialog.showModal();
    document.body.style.overflow = 'hidden';
  });
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
// Keep Tab on the viewer's controls instead of Chrome's document-body sentinel.
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const controls = [...dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')].filter(el => el.getClientRects().length);
  const first = controls[0], last = controls[controls.length - 1];
  if (!first) return;
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
dialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  imageTrigger?.focus();
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
// Muted, inline playback when a scenario enters view. Manual pause wins on re-entry.
document.querySelectorAll('video[data-scroll-play]').forEach(video=>{
 let manuallyPaused=false,autoPause=false;
 video.controls=false;
 const enforcePlayback=()=>{video.muted=true;video.defaultMuted=true;if(video.playbackRate!==1.5)video.playbackRate=1.5;};
 video.defaultPlaybackRate=1.5;enforcePlayback();
 video.addEventListener('loadedmetadata',enforcePlayback);video.addEventListener('volumechange',()=>{if(!video.muted)video.muted=true;});video.addEventListener('ratechange',()=>{if(video.playbackRate!==1.5)video.playbackRate=1.5;});
 const control=document.createElement('button');control.type='button';control.className='scenario-play-toggle';control.textContent='Play walkthrough';control.setAttribute('aria-label','Play silent walkthrough');video.insertAdjacentElement('afterend',control);
 function updateControl(){control.textContent=video.paused?'Play walkthrough':'Pause walkthrough';control.setAttribute('aria-label',video.paused?'Play silent walkthrough':'Pause silent walkthrough');}
 control.addEventListener('click',()=>{if(video.paused){manuallyPaused=false;video.play().catch(()=>{control.textContent='Play walkthrough';});}else{manuallyPaused=true;video.pause();}});
 video.addEventListener('play',updateControl);video.addEventListener('pause',updateControl);

 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 video.addEventListener('pause',()=>{if(autoPause){autoPause=false;}else{manuallyPaused=true;}});
 video.addEventListener('play',()=>{manuallyPaused=false;});
 const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{
  if(entry.isIntersecting){if(!reduced.matches&&!manuallyPaused){video.play().catch(()=>{});}}
  else if(!video.paused){autoPause=true;video.pause();}
 });},{threshold:.55});observer.observe(video);
});
// Related-screen galleries animate one slide at either loop boundary.
document.querySelectorAll('.screen-gallery').forEach(gallery=>{
 const track=gallery.querySelector('.gallery-track'),slides=[...gallery.querySelectorAll('.gallery-slide')],jumps=[...gallery.querySelectorAll('[data-gallery-index]')],status=gallery.querySelector('.gallery-status');
 if(!slides.length)return;
 let current=0,loopTarget=null,programmaticWrap=false,settleTimer;
 const componentBrowser=gallery.classList.contains('component-browser');
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let leading=null,trailing=null;
 function cloneSlide(slide){const clone=slide.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.setAttribute('inert','');clone.dataset.loopClone='true';clone.style.pointerEvents='none';clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));clone.querySelectorAll('button,a,input,select,textarea,[tabindex]').forEach(el=>{el.tabIndex=-1;});return clone;}
 if(slides.length>1&&!componentBrowser&&!gallery.classList.contains('clip-chart-gallery')){leading=cloneSlide(slides[slides.length-1]);trailing=cloneSlide(slides[0]);track.insertBefore(leading,slides[0]);track.append(trailing);}
 const physical=leading?[leading,...slides,trailing]:slides;
 const leftOf=slide=>slide.offsetLeft-physical[0].offsetLeft;
 function fitComponent(){if(componentBrowser){slides.forEach(slide=>{slide.style.maxHeight='none';});const max=Math.max(...slides.map(slide=>slide.getBoundingClientRect().height)),box=getComputedStyle(track),scrollbar=Math.max(0,track.offsetHeight-track.clientHeight),height=Math.ceil(max+parseFloat(box.paddingTop)+parseFloat(box.paddingBottom)+scrollbar+1);if(Math.abs(track.getBoundingClientRect().height-height)>1)track.style.height=height+'px';}}
 if(componentBrowser){const observer=new ResizeObserver(fitComponent);slides.forEach(slide=>observer.observe(slide));requestAnimationFrame(fitComponent);addEventListener('component-preview-resize',fitComponent);}
 function selected(i){current=i;if(gallery.classList.contains('clip-chart-gallery'))gallery.parentElement.querySelectorAll('.clip-chart-explanations li').forEach((item,n)=>item.classList.toggle('is-current',n===i));gallery.querySelector('[data-gallery-prev]').disabled=slides.length<2;gallery.querySelector('[data-gallery-next]').disabled=slides.length<2;jumps.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));const label=slides[i].querySelector('.gallery-slide-label')?.textContent||slides[i].dataset.slideLabel||'';status.textContent=gallery.hasAttribute('data-compact-gallery')?`${i+1} of ${slides.length}`:`${i+1} of ${slides.length}${label?' · '+label:''}`;fitComponent();}
 function finishLoop(){clearTimeout(settleTimer);if(loopTarget!==null){const target=loopTarget;loopTarget=null;programmaticWrap=false;track.scrollTo({left:leftOf(slides[target]),behavior:'instant'});selected(target);}else programmaticWrap=false;}
 function settleSoon(){clearTimeout(settleTimer);settleTimer=setTimeout(finishLoop,160);}
 function go(index){if(loopTarget!==null)finishLoop();const wrapped=index<0||index>=slides.length,next=(index+slides.length)%slides.length;if(wrapped&&leading&&!reduced()){loopTarget=next;programmaticWrap=true;track.scrollTo({left:leftOf(index<0?leading:trailing),behavior:'smooth'});settleSoon();}else{track.scrollTo({left:leftOf(slides[next]),behavior:componentBrowser||reduced()?'instant':'smooth'});}selected(next);}
 gallery.querySelector('[data-gallery-prev]').addEventListener('click',()=>go(current-1));gallery.querySelector('[data-gallery-next]').addEventListener('click',()=>go(current+1));jumps.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
 let ticking=false;track.addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{if(!programmaticWrap){let nearest=physical[0];physical.forEach(slide=>{if(Math.abs(leftOf(slide)-track.scrollLeft)<Math.abs(leftOf(nearest)-track.scrollLeft))nearest=slide;});const mapped=nearest===leading?slides.length-1:nearest===trailing?0:slides.indexOf(nearest);selected(mapped);loopTarget=nearest===leading||nearest===trailing?mapped:null;}settleSoon();ticking=false;});},{passive:true});
 track.addEventListener('scrollend',finishLoop);
 track.scrollTo({left:leftOf(slides[0]),behavior:'instant'});selected(0);
 track.addEventListener('keydown',event=>{if(event.target===track&&(event.key==='ArrowRight'||event.key==='ArrowLeft')){event.preventDefault();go(current+(event.key==='ArrowRight'?1:-1));}});
});

// Reusable disabled semantics for non-native controls.
document.addEventListener('click',event=>{if(event.target.closest('[aria-disabled="true"]')){event.preventDefault();event.stopImmediatePropagation();}},true);
document.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.closest('[aria-disabled="true"]')){event.preventDefault();event.stopImmediatePropagation();}},true);

// Evidence viewers expose the real project artifacts, with keyboard-operable tabs.
document.querySelectorAll('[data-evidence-viewer]').forEach(viewer=>{const tabs=[...viewer.querySelectorAll('[role=tab]')].filter(tab=>!tab.closest('[data-screen-choice]')),panels=tabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));function select(index,focus=false){tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;panels[i].hidden=i!==index;});if(focus)tabs[index].focus();}tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>select(index));tab.addEventListener('keydown',event=>{let next=index;if(event.key==='ArrowRight'||event.key==='ArrowDown')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft'||event.key==='ArrowUp')next=(index-1+tabs.length)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();select(next,true);});});});

// Keep the reading index in sync with the section crossing the reading line.
(()=>{
 document.querySelectorAll('.case-reading-layout').forEach(layout=>{
  const nav=layout.querySelector('.case-nav');
  const links=[...nav.querySelectorAll('a[href^="#"]')];
  const entries=links.map(link=>({link,section:document.getElementById(link.hash.slice(1))})).filter(e=>e.section);
  if(!entries.length)return;
  let queued=false;
  const update=()=>{queued=false;let current=entries[0];for(const item of entries){if(item.section.getBoundingClientRect().top<=160)current=item;}
   entries.forEach(item=>{if(item===current)item.link.setAttribute('aria-current','location');else item.link.removeAttribute('aria-current');});};
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update);}},{passive:true});update();
 });
})();
// The global navigation reflects the current page or project collection.
(()=>{const path=location.pathname.replace(/\/$/,'')||'/';document.querySelectorAll('header a:not(.brand)').forEach(link=>{const target=new URL(link.href,location.href).pathname.replace(/\/$/,'')||'/';link.removeAttribute('aria-current');if(target===path)link.setAttribute('aria-current','page');else if(target==='/'&&path.startsWith('/case-studies/'))link.setAttribute('aria-current','true');});})();

// A native modal provides focus containment and Escape behavior for the mobile sidebar.
(()=>{
 const menu=document.querySelector('.mobile-menu'),toggle=document.querySelector('.mobile-menu-toggle');if(!menu||!toggle)return;
 const breakpoint=matchMedia('(max-width:900px)');let previousOverflow='';
 const close=()=>{if(menu.open)menu.close();};
 toggle.addEventListener('click',()=>{previousOverflow=document.body.style.overflow;menu.showModal();document.body.style.overflow='hidden';toggle.setAttribute('aria-expanded','true');});
 menu.querySelector('.menu-close').addEventListener('click',close);
 menu.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const items=[...menu.querySelectorAll('a[href],button:not([disabled])')].filter(el=>el.getClientRects().length);const first=items[0],last=items[items.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}});

 menu.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;toggle.setAttribute('aria-expanded','false');if(breakpoint.matches)toggle.focus();});
 menu.addEventListener('click',event=>{const bounds=menu.getBoundingClientRect();if(event.target===menu&&(event.clientX<bounds.left||event.clientX>bounds.right))close();});
 menu.querySelectorAll('a').forEach(link=>link.addEventListener('click',close));
 breakpoint.addEventListener('change',event=>{if(!event.matches)close();});
 const path=location.pathname;menu.querySelectorAll('[data-menu-page]').forEach(link=>{const selected=link.dataset.menuPage==='work'?(path==='/'||path.startsWith('/case-studies/')):path.startsWith(link.dataset.menuPage==='about'?'/about/':'/design-system/');if(selected)link.setAttribute('aria-current','page');});
})();

// A single, irregular typing pass; assistive technology always gets the full heading.
(() => {
  const greeting = document.querySelector('.typed-greeting');
  if (!greeting) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;
  const text = greeting.textContent;
  const letters = Array.from(text);
  const render = value => {
    greeting.replaceChildren(document.createTextNode(value.endsWith('.') ? value.slice(0, -1) : value));
    if (value.endsWith('.')) {
      const dot = document.createElement('span'); dot.className = 'about-heading-dot'; dot.textContent = '.'; greeting.append(dot);
    }
  };
  let index = 0;
  let timer;
  const finish = () => {
    clearTimeout(timer);
    render(text);
    greeting.classList.remove('is-typing', 'is-finished');
  };
  motion.addEventListener('change', event => { if (event.matches) finish(); });
  render('');
  greeting.classList.add('is-typing');
  const type = () => {
    render(letters.slice(0, ++index).join(''));
    if (index === letters.length) {
      greeting.classList.remove('is-typing');
      greeting.classList.add('is-finished');
      return;
    }
    const previous = letters[index - 1];
    // Deliberate word pauses are noticeable on every visit, with light jitter
    // around a mix of quick keystrokes and slower individual letters.
    const wordPauses = [430, 650, 45];
    const wordIndex = letters.slice(0, index).filter(letter => letter === ' ').length - 1;
    const keystrokes = [40, 145, 60, 180, 45];
    const baseDelay = previous === ' ' ? (wordPauses[wordIndex] || 430)
      : keystrokes[(index - 1) % keystrokes.length];
    const delay = baseDelay + Math.round(Math.random() * 30);
    timer = setTimeout(type, delay);
  };
  timer = setTimeout(type, 180);
})();

// Fixed specimen canvases scale uniformly, like images; captions never reflow their contents.
(()=>{const frames=[...document.querySelectorAll('iframe[data-component-specimen]')],sizes=new WeakMap(),contentWidths=new WeakMap();
function layout(frame){const shell=frame.parentElement,canvas=Number(frame.dataset.canvasWidth)||640,height=sizes.get(frame)||180,fixed=!!frame.closest('.component-browser'),stageHeight=fixed?shell.clientHeight:height*Math.min(1,shell.clientWidth/canvas),scale=Math.min(1,shell.clientWidth/(contentWidths.get(frame)||canvas),stageHeight/height);if(!fixed)shell.style.height=Math.ceil(stageHeight)+'px';frame.style.width=canvas+'px';frame.style.height=height+'px';frame.style.transform='scale('+scale+')';frame.style.left=((shell.clientWidth-canvas*scale)/2)+'px';frame.style.top=Math.max(0,(stageHeight-height*scale)/2)+'px';dispatchEvent(new Event('component-preview-resize'));}
addEventListener('message',event=>{if(event.origin!==location.origin||event.data?.type!=='portfolio-component-height')return;const frame=frames.find(frame=>frame.contentWindow===event.source),height=Number(event.data.height);if(!frame||!Number.isFinite(height)||height<1||height>10000)return;sizes.set(frame,height);const contentWidth=Number(event.data.contentWidth);if(Number.isFinite(contentWidth)&&contentWidth>0&&contentWidth<=10000)contentWidths.set(frame,contentWidth);layout(frame);});
for(const frame of frames){const shell=frame.parentElement,canvas=Number(frame.dataset.canvasWidth)||640;let lastWidth=0,lastHeight=0;const measure=(force=false)=>{if(!force&&lastWidth===shell.clientWidth&&lastHeight===shell.clientHeight)return;lastWidth=shell.clientWidth;lastHeight=shell.clientHeight;layout(frame);frame.contentWindow?.postMessage({type:'portfolio-component-measure',width:canvas},location.origin);};frame.addEventListener('load',()=>measure(true));new ResizeObserver(()=>measure()).observe(shell);measure(true);}})();
