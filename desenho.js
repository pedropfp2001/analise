// Ferramentas de desenho sobre o vídeo (vídeos abertos do aparelho)
(()=>{
const T={mover:['Mover','M5 3l14 8-6 2-3 6z','Arraste um desenho ou um dos pontos. Delete apaga.'],seta:['Seta','M5 19L19 5M9 5h10v10','Clique no início e no fim.'],passe:['Passe','M4 20l3-3m3-3l3-3m3-3l4-4M13 4h7v7','Clique em quem passa e em quem recebe.'],linha:['Ligar','M4 17l6-9 5 7 5-9','Clique em cada jogador e depois em Concluir.'],zona:['Zona','M12 3l9 7-4 10H7L3 10z','Clique nos cantos e depois em Concluir.'],circulo:['Círculo','M3 12a9 5 0 1 0 18 0a9 5 0 1 0-18 0','Arraste sobre o jogador ou a área para definir o tamanho.'],foco:['Holofote','M9 3h6l4 17H5z','Arraste do alto até os pés do jogador para definir o tamanho.'],nome:['Nome','M5 5h14M12 5v15','Digite o nome ao lado e clique no jogador.']};
const cv=document.createElement('canvas'),g=cv.getContext('2d'),box=document.createElement('div'),bar=document.createElement('div');
box.style.position='relative';vid.before(box);box.append(vid,cv);
cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none;cursor:crosshair';
cv.setAttribute('aria-label','Área de desenho sobre o vídeo');box.after(bar);bar.className='row';
let tool='mover',pts=[],sel=null,drag=null,draft=null,owner=null;
const shapes=()=>P?(P.draw=P.draw||[]):[],changed=()=>{P.u=Date.now();save()};
const mk=(text,fn,parent=bar)=>{const b=el('button',{type:'button',textContent:text,onclick:fn});parent.append(b);return b},btns={};
for(const k in T){const b=mk('',()=>pick(k));b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="'+T[k][1]+'"/></svg>'+T[k][0];btns[k]=b}
const color=el('input',{type:'color',value:'#ffe14d',title:'Cor',ariaLabel:'Cor do desenho'}),name=el('input',{placeholder:'Nome do jogador',ariaLabel:'Nome do jogador',maxLength:24});
const dur=el('select',{ariaLabel:'Tempo que o vídeo fica congelado com o desenho'},...[1,2,3,5,8,10,15].map(n=>el('option',{value:n,textContent:'Congela '+n+' s',selected:n==3})));
bar.append(color,dur,name);
mk('Concluir',finish);mk('Desfazer',()=>{if(pts.length)pts.pop();else{const i=shapes().map(s=>s.l).lastIndexOf(atual?.id);if(i>=0){shapes().splice(i,1);sel=null;changed()}}});
mk('Apagar',erase);mk('Salvar imagem',image);
const hint=el('small',{style:'width:100%'});bar.append(hint);
dur.onchange=()=>{if(sel){sel.d=+dur.value;changed()}};
color.onchange=()=>{if(sel){sel.c=color.value;changed()}};
function pick(k){tool=k;pts=[];sel=null;draft=null;for(const i in btns)btns[i].setAttribute('aria-pressed',i==k);hint.textContent=T[k][2];name.hidden=k!='nome'}
function erase(){if(!sel)return say('Use Mover e clique no desenho que quer apagar.');P.draw=shapes().filter(s=>s!=sel);sel=null;changed()}
function add(p){shapes().push({l:atual.id,k:tool,p,c:color.value,t:p[0].t,d:+dur.value,n:name.value.trim()});pts=[];changed()}
function finish(){const min={linha:2,zona:3}[tool];if(!min)return;if(pts.length<min)return say('Marque pelo menos '+min+' pontos.');add(pts)}
// área que o vídeo ocupa de fato dentro do elemento (sem as faixas pretas)
function area(){const W=vid.clientWidth,H=vid.clientHeight,s=Math.min(W/(vid.videoWidth||16),H/(vid.videoHeight||9)),w=(vid.videoWidth||16)*s,h=(vid.videoHeight||9)*s;return{x:(W-w)/2,y:(H-h)/2,w,h}}
const visible=(s,t)=>s.k!='seguir'&&s.p.length>(s.k=='foco'?1:0)&&Math.abs(t-s.t)<.15,oval2=s=>['circulo','foco'].includes(s);
// elipse inscrita no retângulo arrastado
const ring=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2,rx:Math.abs(b.x-a.x)/2,ry:Math.abs(b.y-a.y)/2});
function render(x,t,W,H,all,id=atual?.id){if(!all&&!vid.paused)return;const u=W/400,list=[...shapes(),...(draft&&x==g?[draft]:[])].filter(s=>id&&s.l===id&&visible(s,t)),px=q=>({x:q.x*W,y:q.y*H});
  const line=p=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(q.x,q.y):x.moveTo(q.x,q.y))},oval=(q,a,b)=>{x.beginPath();x.ellipse(q.x,q.y,a,b,0,0,7)};
  const spots=list.filter(s=>s.k=='foco');
  if(spots.length){x.save();x.fillStyle='rgba(0,0,0,.62)';x.beginPath();x.rect(0,0,W,H);for(const s of spots){const q=ring(px(s.p[0]),px(s.p[1]));x.moveTo(q.x+q.rx,q.y);x.ellipse(q.x,q.y,q.rx,q.ry,0,0,7)}x.fill('evenodd');x.restore()}
  for(const s of list){const p=s.p.map(px),[a,b]=p;x.save();x.strokeStyle=x.fillStyle=s.c;x.lineWidth=u*2;x.lineJoin=x.lineCap='round';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=u*3;
    if(s.k=='seta'||s.k=='passe'){const n=Math.atan2(b.y-a.y,b.x-a.x),h=u*11;if(s.k=='passe')x.setLineDash([u*7,u*5]);line([a,{x:b.x-h*.7*Math.cos(n),y:b.y-h*.7*Math.sin(n)}]);x.stroke();line([b,{x:b.x-h*Math.cos(n-.45),y:b.y-h*Math.sin(n-.45)},{x:b.x-h*Math.cos(n+.45),y:b.y-h*Math.sin(n+.45)}]);x.fill()}
    if(s.k=='linha'){line(p);x.stroke();for(const q of p){oval(q,u*5,u*2.5);x.fill()}}
    if(s.k=='zona'){line(p);x.closePath();x.stroke();x.globalAlpha=.28;x.fill()}
    if(s.k=='circulo'){const q=ring(a,b);oval(q,q.rx,q.ry);x.stroke();x.globalAlpha=.2;x.fill()}
    if(s.k=='nome'){x.font='600 '+u*11+'px Inter,sans-serif';const w=x.measureText(s.n).width+u*10;x.fillStyle='rgba(0,0,0,.75)';x.fillRect(a.x-w/2,a.y-u*30,w,u*17);x.fillStyle=s.c;x.textAlign='center';x.fillText(s.n,a.x,a.y-u*18);line([{x:a.x,y:a.y-u*13},a]);x.stroke()}
    x.restore()}}
// desenhos só dentro do corte que está aberto
let atual=null;const tocar=play;play=l=>{irPara(1);if(!l.id){l.id=Date.now().toString(36)+Math.random().toString(36).slice(2,7);save()}if(atual!==l){pts=[];sel=null;draft=null;hold=null;done=null}atual=l;tocar(l)};
const noCorte=()=>aba==1&&!!atual&&!!P&&P.lances.includes(atual)&&vid.currentTime>=atual.s-.3&&vid.currentTime<=atual.e+.3;
const aviso=el('small',{textContent:'Escolha um corte na lista para assistir e desenhar.'});
// botão único de corte
const G={n:'Corte',c:'#2563c9'},botao=el('button',{type:'button',className:'pri',onclick:()=>{const abertos=[...S.tags,G].filter(t=>t.n in open);if(abertos.length)abertos.forEach(close);else mark(G)}});
$('auto').parentElement.hidden=true;$('tags').before(botao);S.cfg.manual=true;
for(const k of ['pre','pos'])$(k).parentElement.hidden=true;
const passo=document.querySelectorAll('#tut li')[3];if(passo)passo.textContent='Corte o lance: toque em Iniciar corte (ou numa marcação) e depois em Parar corte. Na aba Meus cortes, escolha o corte para assistir e desenhar.';
// duas abas: marcar os cortes / ver e desenhar
let aba=0;const nav=el('div',{className:'row',style:'padding:0 16px'}),abas=['Partida','Meus cortes'].map((n,i)=>el('button',{type:'button',textContent:n,onclick:()=>irPara(i)}));
nav.append(...abas);$('work').before(nav);
document.head.append(el('style',{textContent:'#work[data-aba="0"]{grid-template-columns:230px minmax(0,1fr)}#work[data-aba="0"] #side{display:none}#work[data-aba="1"]{grid-template-columns:minmax(0,1fr) 330px}#work[data-aba="1"] #left{display:none}@media(max-width:850px){#work[data-aba="0"],#work[data-aba="1"]{grid-template-columns:minmax(0,1fr)}}'}));
function irPara(i){if(i!=aba&&i==0){atual=null;end=null;fila=[];hold=null}aba=i;$('work').dataset.aba=i;abas.forEach((b,j)=>b.setAttribute('aria-pressed',i==j))}
const marcar=mark;mark=t=>{if(aba==0)marcar(t)};
const fim=vid.onended;vid.onended=()=>{fim();if('Corte' in open)close(G)};
window.desenhar=(x,t,W,H,id)=>render(x,t,W,H,true,id);
// momentos em que o vídeo congela: desenhos feitos no mesmo instante contam como um só
window.pausas=(id=atual?.id)=>{const out=[];for(const q of shapes().filter(s=>id&&s.l===id).sort((a,b)=>a.t-b.t)){const last=out.at(-1);if(last&&q.t-last.t<.15)last.d=Math.max(last.d,q.d);else out.push({t:q.t,d:q.d})}return out};
let hold=null,done=null;
function freeze(){const now=vid.currentTime,t=performance.now();
  if(hold){if(!vid.paused||Math.abs(now-hold.g)>.15)hold=null;else if(t>=hold.until){hold=null;vid.play()}return}
  if(done!=null&&(now<done-.1||now>done+.5))done=null;
  if(vid.paused||!noCorte())return;
  const s=pausas().find(s=>s.t!==done&&now>=s.t&&now<s.t+.25);
  if(s){done=s.t;vid.pause();vid.currentTime=s.t;hold={g:s.t,until:t+s.d*1000}}}
function frame(){requestAnimationFrame(frame);
  if(owner!==P){owner=P;irPara(0);atual=null;hold=null;done=null;pts=[];sel=null}
  nav.hidden=$('work').hidden;S.cfg.manual=true;botao.textContent=Object.keys(open).length?'Parar corte':'Iniciar corte';
  const on=P&&!vid.hidden&&!!vid.getAttribute('src'),dentro=on&&noCorte();cv.hidden=!on;bar.hidden=!dentro;aviso.hidden=!on||dentro;cv.style.pointerEvents=dentro?'auto':'none';if(!on)return;
  const r=window.devicePixelRatio||1,W=vid.clientWidth,H=vid.clientHeight;cv.style.height=H+'px';
  if(cv.width!=Math.round(W*r)||cv.height!=Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}
  freeze();
  const A=area();g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,W,H);g.translate(A.x,A.y);if(!dentro){pts=[];sel=null;draft=null;return}render(g,vid.currentTime,A.w,A.h);
  g.fillStyle=color.value;for(const q of pts){g.beginPath();g.arc(q.x*A.w,q.y*A.h,4,0,7);g.fill()}
  if(sel&&sel.l===atual.id&&visible(sel,vid.currentTime)){g.fillStyle='#fff';g.strokeStyle='#000';for(const q of sel.p){g.beginPath();g.arc(q.x*A.w,q.y*A.h,6,0,7);g.fill();g.stroke()}}}
function point(e){const r=cv.getBoundingClientRect(),A=area();return{x:(e.clientX-r.left-A.x)/A.w,y:(e.clientY-r.top-A.y)/A.h,t:vid.currentTime}}
function hit(q){const A=area(),d=(a,b)=>Math.hypot((a.x-b.x)*A.w,(a.y-b.y)*A.h);
  for(const s of [...shapes()].reverse()){if(s.l!==atual?.id||!visible(s,q.t))continue;
    const i=s.p.findIndex(p=>d(p,q)<14);if(i>=0)return{s,i};
    if(oval2(s.k)){const o=ring(s.p[0],s.p[1]);if(Math.hypot((q.x-o.x)/(o.rx||1e-6),(q.y-o.y)/(o.ry||1e-6))<=1.15)return{s,i:-1};continue}
    for(let j=0;j<s.p.length;j++){const a=s.p[j],b=s.p[(j+1)%s.p.length],m=.25;for(let f=0;f<=1;f+=m/5)if(d({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f},q)<14)return{s,i:-1}}
    if((s.k=='foco'||s.k=='nome')&&d(s.p[0],q)<30)return{s,i:-1}}}
cv.onpointerdown=e=>{hold=null;const q=point(e);
  if(tool=='mover'){const h=hit(q);sel=h?h.s:null;if(!h)return toggle();vid.pause();color.value=sel.c;dur.value=sel.d;drag={...h,from:q,orig:sel.p.map(p=>({...p}))};cv.setPointerCapture(e.pointerId);return}
  if(q.x<0||q.x>1||q.y<0||q.y>1)return;vid.pause();
  if(oval2(tool)){draft={l:atual.id,k:tool,p:[q,{...q}],c:color.value,t:q.t,d:+dur.value};cv.setPointerCapture(e.pointerId);return}
  if(tool=='nome'&&!name.value.trim())return say('Digite o nome do jogador primeiro.');
  pts.push(q);if(tool=='nome'||(pts.length==2&&['seta','passe'].includes(tool)))add(pts)};
cv.onpointermove=e=>{if(draft){draft.p[1]=point(e);return}if(!drag)return;const q=point(e),dx=q.x-drag.from.x,dy=q.y-drag.from.y;drag.moved=true;
  drag.s.p=drag.orig.map((p,i)=>drag.i<0||drag.i==i?{...p,x:p.x+dx,y:p.y+dy}:p)};
cv.onpointerup=cv.onpointercancel=()=>{
  if(draft){const A=area(),[a,b]=draft.p,ok=Math.abs(b.x-a.x)*A.w>10&&Math.abs(b.y-a.y)*A.h>6;if(ok){shapes().push(draft);changed()}else say('Arraste para definir o tamanho.');draft=null}
  if(drag&&drag.moved)changed();drag=null};
function image(){const o=document.createElement('canvas');o.width=vid.videoWidth;o.height=vid.videoHeight;const x=o.getContext('2d');x.drawImage(vid,0,0);render(x,vid.currentTime,o.width,o.height,true);o.toBlob(b=>dl.save({filename:'lance.png',data:b}))}
document.addEventListener('keydown',e=>{if(!P||/INPUT|SELECT/.test(e.target.tagName))return;if(e.key=='Delete'&&sel)erase();if(e.key=='Escape'){pts=[];sel=null;draft=null}if(e.key=='Enter'&&e.target.tagName!='BUTTON')finish()});
bar.before(aviso);pick('mover');frame();
// o tema segue só a configuração do app
const root=document.documentElement,forcar=()=>{if(root.dataset.theme!==S.cfg.theme)root.dataset.theme=S.cfg.theme;root.style.colorScheme=S.cfg.theme};
new MutationObserver(forcar).observe(root,{attributes:true,attributeFilter:['data-theme']});forcar();irPara(0);
})();
