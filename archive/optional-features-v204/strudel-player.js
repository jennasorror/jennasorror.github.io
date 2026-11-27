// Audio loops are rendered from complete Strudel cycles, independent of the recordings.
(()=>{
 const buttons=[...document.querySelectorAll('[data-beat-audio]')];
 if(!buttons.length)return;
 let context,active=null,request=0;
 const buffers=new Map();
 const paint=(button,state)=>{
  button.dataset.state=state;
  button.setAttribute('aria-pressed',String(state==='playing'));
  button.setAttribute('aria-busy',String(state==='loading'));
  button.setAttribute('aria-label',(state==='playing'?'Pause':'Play')+' beat '+button.dataset.beat);
  button.querySelector('[data-audio-label]').textContent=state==='loading'?'Loading…':state==='playing'?'Pause beat '+button.dataset.beat:'Play beat '+button.dataset.beat;
 };
 const stop=(remember=false)=>{
  if(!active)return;
  const current=active;active=null;
  if(current.source){
   if(remember)current.button._offset=(context.currentTime-current.started+current.offset)%current.buffer.duration;
   else current.button._offset=0;
   current.source.stop();current.source.disconnect();
  }
  paint(current.button,'idle');
 };
 buttons.forEach(button=>{
  paint(button,'idle');
  button.addEventListener('click',async()=>{
   const token=++request;
   if(active?.button===button){stop(true);return;}
   stop();
   active={button};paint(button,'loading');
   const message=button.closest('figure').querySelector('[data-audio-status]');message.textContent='';
   try{
    context??=new (window.AudioContext||window.webkitAudioContext)();
    // Resume during the click gesture, before fetching or decoding any media.
    const resumed=context.resume();
    const url=button.dataset.beatAudio;
    if(!buffers.has(url))buffers.set(url,fetch(url).then(response=>{if(!response.ok)throw new Error('Audio unavailable');return response.arrayBuffer();}).then(bytes=>context.decodeAudioData(bytes)).catch(error=>{buffers.delete(url);throw error;}));
    const [buffer]=await Promise.all([buffers.get(url),resumed]);
    if(token!==request)return;
    const source=context.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(context.destination);
    const offset=(button._offset||0)%buffer.duration;
    active={button,source,buffer,offset,started:context.currentTime};
    source.start(0,offset);paint(button,'playing');
   }catch(error){
    if(token!==request)return;
    active=null;paint(button,'idle');message.textContent='Audio could not load. Please try again.';
   }
  });
 });
 addEventListener('pagehide',()=>{request++;stop();});
})();
