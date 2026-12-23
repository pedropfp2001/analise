// Botão para baixar o trecho de cada lance (somente vídeos abertos do aparelho)
(()=>{
let busy=false;
const once=(t,ev)=>new Promise((ok,no)=>{t.addEventListener(ev,ok,{once:true});t.addEventListener('error',no,{once:true})});
async function baixar(l,btn){
  if(yt||!vid.getAttribute('src'))return say('O download só funciona com um vídeo aberto do aparelho, não com YouTube.');
  if(!window.MediaRecorder||!(vid.captureStream||vid.mozCaptureStream))return say('Este navegador não grava cortes. Use Chrome ou Edge no computador.');
  if(busy)return say('Espere o corte atual terminar.');
  busy=true;btn.textContent='Gravando…';let still=null;
  const c=document.createElement('video');c.muted=true;c.playsInline=true;
  c.style.cssText='position:fixed;width:2px;height:2px;opacity:0;bottom:0';document.body.append(c);
  try{
    const ready=once(c,'loadeddata');c.src=vid.src;await ready;
    if(l.s>0){const seek=once(c,'seeked');c.currentTime=l.s;await seek}
    await c.play();
    let stream=(c.captureStream||c.mozCaptureStream).call(c);
    if(window.desenhar&&P.draw?.length){const o=document.createElement('canvas');o.width=c.videoWidth;o.height=c.videoHeight;const x=o.getContext('2d');
      const paint=()=>{if(!c.getAttribute('src'))return;x.drawImage(c,0,0);desenhar(x,still??-1,o.width,o.height,l.id);requestAnimationFrame(paint)};paint();
      stream=new MediaStream([...o.captureStream(30).getVideoTracks(),...stream.getAudioTracks()])}
    const type=['video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
    const rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:5e6}),parts=[];
    rec.ondataavailable=e=>parts.push(e.data);
    const stopped=once(rec,'stop');rec.start();
    const stops=(l.id&&window.pausas?.(l.id)||[]).filter(s=>s.t>=l.s-.15&&s.t<=l.e);
    await new Promise(ok=>{const id=setInterval(()=>{if(still!=null)return;const s=stops[0];
      if(s&&(c.currentTime>=s.t||c.ended)){stops.shift();still=s.t;c.pause();setTimeout(()=>{still=null;if(!c.ended)c.play()},s.d*1000);return}
      if(c.currentTime>=l.e||c.ended){clearInterval(id);ok()}},30)});
    rec.stop();await stopped;
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(parts,{type}));
    a.download=(l.k+' '+fmt(l.s).replace(':','m')+'s').replace(/[\\/:*?"<>|]/g,'-')+(type.includes('mp4')?'.mp4':'.webm');
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);say('Corte baixado.');
  }catch(e){say('Não foi possível gravar este corte.')}
  c.pause();c.removeAttribute('src');c.load();c.remove();busy=false;btn.textContent='Baixar corte';
}
const original=list;
list=function(){
  original();
  const shown=P.lances.filter(l=>!filtro||l.k==filtro);
  document.querySelectorAll('#list .card').forEach((card,i)=>{
    const b=document.createElement('button');b.textContent='Baixar corte';
    b.onclick=()=>baixar(shown[i],b);card.append(b);
  });
};
})();
