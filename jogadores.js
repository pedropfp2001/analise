// Menu lateral da tela inicial e área de jogadores analisados
(()=>{
const novoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
S.players=S.players||[];let atual=null,busca='';
document.head.append(el('style',{textContent:'#home{max-width:1040px}.lado{display:grid;grid-template-columns:200px minmax(0,1fr);gap:20px;align-items:start}.lado>nav{display:flex;flex-direction:column;gap:6px}#projects .card{border-left:8px solid #d7f25a}.jog{display:grid;grid-template-columns:240px minmax(0,1fr);gap:16px;align-items:start}.foto{width:44px;height:44px;border-radius:50%;object-fit:cover;background:#0f3b2a;color:#d7f25a;display:inline-flex;align-items:center;justify-content:center;font-weight:700;flex:none}.foto.g{width:110px;height:110px;font-size:36px}.jog input,.jog select,.jog textarea{width:100%;font:inherit;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:6px;padding:8px}@media(max-width:760px){.lado,.jog{grid-template-columns:minmax(0,1fr)}}'}));
const home0=$('home'),grade=el('div',{className:'lado'}),menu=el('nav',{}),corpo=el('div',{}),sec=el('section',{id:'t3',hidden:true});
corpo.append(...home0.children,sec);grade.append(menu,corpo);home0.append(grade);$('hbtn').style.display='none';
const bJog=el('button',{type:'button',textContent:'Jogadores',onclick:()=>{tab(3);desenharTela()}});
tabs[1].textContent='+ Novo projeto';tabs[1].classList.add('pri');menu.append(tabs[1],tabs[0],bJog,tabs[2]);
const trocar=tab;tab=n=>{trocar(n);sec.hidden=n!=3;bJog.setAttribute('aria-pressed',n==3)};
const gravar=j=>{j.u=Date.now();save()};
const foto=(j,g)=>j.foto?el('img',{className:'foto'+(g?' g':''),src:j.foto,alt:'Foto de '+j.nome}):el('span',{className:'foto'+(g?' g':''),textContent:(j.nome||'?')[0].toUpperCase()});
function reduzir(j,f){const img=new Image(),u=URL.createObjectURL(f);img.onload=()=>{const c=document.createElement('canvas'),m=Math.min(img.width,img.height);c.width=c.height=240;c.getContext('2d').drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,240,240);j.foto=c.toDataURL('image/jpeg',.8);URL.revokeObjectURL(u);gravar(j);desenharTela()};img.onerror=()=>say('Não foi possível abrir esta imagem.');img.src=u}
function assistir(p,l){enter(p);let n=0;const tenta=()=>{if(P!==p)return;if(v.duration)return ver([l]);if(++n<50)setTimeout(tenta,200);else say('Abra o vídeo desta partida para assistir ao corte.')};setTimeout(tenta,200)}
function campo(j,rotulo,chave,extra){const i=chave=='pe'?el('select',{},...['','Direito','Esquerdo','Ambidestro'].map(o=>el('option',{value:o,textContent:o||'Não informado'}))):el(chave=='obs'?'textarea':'input',{maxLength:chave=='obs'?1500:60,...extra});
  i.value=j[chave]||'';i.oninput=()=>{j[chave]=i.value;gravar(j);if(chave=='nome')listar()};return el('label',{},rotulo,i)}
let listaEl;
function listar(){listaEl.textContent='';const vistos=S.players.filter(j=>(j.nome||'').toLowerCase().includes(busca.toLowerCase()));
  if(!vistos.length)listaEl.append(el('small',{textContent:S.players.length?'Nenhum jogador com esse nome.':'Nenhum jogador ainda.'}));
  for(const j of vistos){const b=el('button',{type:'button',onclick:()=>{atual=j;desenharTela()}},foto(j),el('span',{textContent:j.nome||'Sem nome'}));b.style.justifyContent='flex-start';b.setAttribute('aria-pressed',j==atual);listaEl.append(b)}}
function desenharTela(){sec.textContent='';if(!S.players.includes(atual))atual=S.players[0]||null;
  const procura=el('input',{placeholder:'Buscar jogador',ariaLabel:'Buscar jogador',value:busca,oninput:e=>{busca=e.target.value;listar()}});listaEl=el('div',{className:'col'});
  const esq=el('div',{className:'col'},procura,listaEl,el('button',{type:'button',className:'pri',textContent:'+ Novo jogador',onclick:()=>{atual={id:novoId(),nome:'Novo jogador'};S.players.push(atual);busca='';gravar(atual);desenharTela()}}));
  const ficha=el('div',{className:'card col'});const j=atual;
  if(!j)ficha.append(el('p',{textContent:'Toque em “+ Novo jogador” para começar.'}));else{
    const arq=el('input',{type:'file',accept:'image/*',hidden:true,onchange:e=>e.target.files[0]&&reduzir(j,e.target.files[0])});
    ficha.append(el('div',{className:'row'},foto(j,true),el('label',{className:'file'},j.foto?'Trocar foto':'Incluir foto',arq)));
    if(j.foto)ficha.firstChild.append(el('button',{type:'button',textContent:'Remover foto',onclick:()=>{delete j.foto;gravar(j);desenharTela()}}));
    ficha.append(campo(j,'Nome','nome'),campo(j,'Posição','pos'),campo(j,'Ano de nascimento','nasc',{type:'number',min:1950,max:2030}),campo(j,'Pé dominante','pe'),campo(j,'Clube','clube'),campo(j,'Observações','obs',{rows:4}),el('h2',{textContent:'Cortes deste jogador'}));
    const cortes=S.projects.flatMap(p=>p.lances.filter(l=>l.j==j.id).map(l=>({p,l})));
    if(!cortes.length)ficha.append(el('small',{textContent:'Abra um projeto, vá em Meus cortes e escolha este jogador no corte.'}));
    for(const {p,l} of cortes)ficha.append(el('div',{className:'row'},el('span',{textContent:fmt(l.s)+' '+l.k+', '+p.name,style:'flex:1'}),el('button',{type:'button',textContent:'▶ Ver',onclick:()=>assistir(p,l)})));
    ficha.append(del(()=>{S.gone.push(j.id);S.players=S.players.filter(x=>x!=j);for(const p of S.projects)for(const l of p.lances)if(l.j==j.id)delete l.j;atual=null;save();desenharTela()},'Excluir jogador'))}
  sec.append(el('h2',{textContent:'Jogadores analisados'}),el('div',{className:'jog'},esq,ficha));listar()}
// escolha do jogador em cada corte
const listaBase=list;list=()=>{listaBase();if(!S.players.length)return;const vistos=P.lances.filter(l=>!filtro||l.k==filtro);
  document.querySelectorAll('#list .card').forEach((card,i)=>{const l=vistos[i],s=el('select',{ariaLabel:'Jogador do corte'},el('option',{value:'',textContent:'Ligar a um jogador'}),...S.players.map(j=>el('option',{value:j.id,textContent:j.nome||'Sem nome'})));s.value=l.j||'';s.onchange=()=>{if(s.value)l.j=s.value;else delete l.j;save()};card.append(s)})};
// sincronização dos jogadores entre aparelhos
const juntar=merge;merge=R=>{juntar(R);S.players=(S.players||[]).filter(j=>!S.gone.includes(j.id));for(const q of R.players||[]){if(S.gone.includes(q.id))continue;const i=S.players.findIndex(j=>j.id==q.id);if(i<0)S.players.push(q);else if(q.u>S.players[i].u)S.players[i]=q}};
const atualizar=refresh;refresh=()=>{atualizar();if(!sec.hidden&&!$('home').hidden&&!sec.contains(document.activeElement))desenharTela()};
tab(0);
})();
