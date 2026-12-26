const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const ic=n=>`<svg class="i" aria-hidden="true"><use href="#${n}-i"/></svg>`;
const nome=k=>P[k].n,vivo=k=>VIVOS.includes(k),abre=k=>P[k]&&P[k].f&&!vivo(k);
const docs=Object.keys(D),peq=()=>innerWidth<=820,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
// O que se escolhe na tela continua valendo ao recarregar a página
const guarda=(k,v)=>{try{sessionStorage.setItem(k,v)}catch{}},lembra=(k,padrao)=>{try{return sessionStorage.getItem(k)??padrao}catch{return padrao}};
const LADO=['pai','mãe'];
const juntas=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a.at(-1),conta=(n,u,v)=>n+' '+(n==1?u:v);
const ini=k=>letras(nome(k));
// Vida de cada pessoa: os eventos da linha do tempo e os que só aparecem no painel dela, por data.
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const dia=t=>t[0]*400+(MES.findIndex(m=>t[1].includes(m))+1)*32+(parseInt(t[1])||0),VIDA=[...T,...EXTRA].sort((a,b)=>dia(a)-dia(b));
const quando=t=>(s=>s[0].toUpperCase()+s.slice(1))(t[1]?t[1]+' de '+t[0]:''+t[0]);
const CONTADOS=['Nascimento','Batismo','Chegada','Saída','Saída para o Brasil','Casamento','Morte'];// fatos que a vida já conta
const CIT=/ ?\[(\d+(?:, \d+)*)\]/g,cita=s=>s.replace(CIT,(_,n)=>`<sup>${n.split(', ').map(x=>`<a data-fonte="${x}" role="button" tabindex="0" aria-label="Fonte ${x}">${x}</a>`).join('')}</sup>`);
// Irmãos entram na família de quem está na linha direta e na dos pais. Meio-irmão só aparece do lado dele.
const irmaos=k=>IRMAOS[k]||[],filhosDe=(k,f)=>irmaos(f).filter(i=>!i[3]||LADO[PAIS[f].indexOf(k)]==i[3]);
const citadas=s=>[...s.matchAll(CIT)].flatMap(m=>m[1].split(', '));
for(const k in P){const p=P[k];p.vida=VIDA.filter(t=>t[5].includes(k));p.fatos=Object.entries(p.f||{}).filter(([a])=>!p.vida.length||!CONTADOS.includes(a));
 p.docs=[...new Set([...(p.d||[]),...p.vida.map(t=>t[4]).filter(Boolean)])].sort((a,b)=>docs.indexOf(a)-docs.indexOf(b));
 p.fontes=[...new Set(citadas([...p.vida.map(t=>t[3]),...p.fatos.map(f=>f[1]),p.a||'',BIO[k]||'',...irmaos(k).map(i=>i[2]||''),...Object.keys(PAIS).filter(f=>PAIS[f].includes(k)).flatMap(f=>filhosDe(k,f)).map(i=>i[2]||'')].join(' ')))].sort((a,b)=>a-b)}

// Leque: posição de cada antepassado
const COR=[[205,185,143],[168,202,160],[166,192,205],[214,176,176]];
// Cada cor é o lado de um avô. O nome dele vai junto do sobrenome, porque nem todo parente conhece os sobrenomes dos outros lados.
const LADOS=[['homero','Rezende'],['olinda','Krüger'],['jose','Vitorio'],['angelina','Knaak']],ladoDe=v=>'Lado de '+prim(nome(LADOS[v][0])),ladoCom=v=>`${ladoDe(v)} (${LADOS[v][1]})`;
// A árvore parte dos pais de quem olha. EU é o nome tocado em "Quem é você?" e BASE, quem dos irmãos está na linha direta ('leonardo' é a completa).
// Filho de um desses irmãos (VIA) tem dois lados: '_via', que sobe por BASE, e '_par', o outro, que fica aberto para a pessoa contar.
// A resposta fica só no aparelho, como 'vanderlei|Wilson' ou 'vanderlei|Ravi|Jane'. 'vista' abre a completa nesta visita, sem perder a escolha.
const TODA='leonardo',aparelho=v=>{try{return v?localStorage.setItem('quem',v):localStorage.getItem('quem')}catch{}};
const [BASE,EU,VIA]=(([b,n,v])=>PAIS[b]?.every(Boolean)&&n?[b,n,v]:[TODA,'Leonardo'])((lembra('vista','')||aparelho()||'').split('|')),completa=BASE==TODA,prim=n=>n.split(' ')[0];
const recomeca=v=>{for(const k of['ramo','geracoes','vista'])guarda(k,'');if(v)guarda('vista',v);location.reload()};
const casa=VIA&&SOBRINHOS.find(s=>s[0]==BASE&&s[1]==VIA&&s[4].includes(EU));
if(casa){P._via={n:VIA,docs:[],fontes:[]};P._par={n:casa[3]||(casa[2]=='pai'?'Mãe':'Pai'),docs:[],fontes:[]}}
const paisDe=k=>k=='_eu'?(casa[2]=='pai'?['_via','_par']:['_par','_via']):k=='_via'?PAIS[BASE]:PAIS[k]||[];
const folhas=k=>{if(k=='_par')return folhas('_via')/3;const p=paisDe(k).filter(Boolean);return p.length?p.reduce((s,q)=>s+folhas(q),0):1};
const GR=[['pai','mãe'],['avô','avó'],['bisavô','bisavó'],['trisavô','trisavó'],['tetravô','tetravó'],['pentavô','pentavó'],['hexavô','hexavó']];
const monta=(b,pos={})=>{
 (function põe(k,g,a0,a1,sexo,ramo,prov){pos[k]={g,a0,a1,sexo,ramo,prov};const p=paisDe(k);const tot=p.filter(Boolean).reduce((s,q)=>s+folhas(q),0);let a=a0;
 p.forEach((q,i)=>{if(!q)return;const w=(a1-a0)*folhas(q)/tot;põe(q,g+1,a,a+w,i,g==1?(k=='vanderlei'?i:2+i):ramo,prov||PROV.includes(k));a+=w})})(b,0,-116,116,0,0,false);
 if(b!=TODA)delete pos[b];return pos};
const POS=monta(TODA),pos=completa?POS:monta(casa?'_eu':BASE);// cor e ramo vêm sempre da árvore completa
const RAMOS=k=>k=='_par'?[]:k=='_via'?[...new Set(PAIS[BASE].flatMap(RAMOS))]:POS[k].g==1?(k=='vanderlei'?[0,1]:[2,3]):[POS[k].ramo];
const cor=(k,al=0)=>{const p=POS[k=='_via'?BASE:k];if(!p?.g)return'#e2e9e3';const c=p.g==1?(k=='vanderlei'?[190,191,143]:[180,182,188]):COR[p.ramo],t=Math.min(.62,al||((pos[k]||p).g-1)*.11);return`rgb(${c.map(v=>Math.round(v+(255-v)*t))})`};
const caminho=k=>{const c=[k];while(pos[c.at(-1)]?.g>1)c.push(Object.keys(pos).find(f=>paisDe(f).includes(c.at(-1))));return c};
const parente=k=>{const p=pos[k];if(!p||!p.g)return'';return GR[p.g-1][p.sexo]+' de '+EU};
const av=k=>`<span class="av" style="--c:${cor(k,.45)}" aria-hidden="true">${ini(k)}</span>`;
const refDoc=d=>d?`<button class="ref" data-doc="${d}">${ic('doc')}${D[d].t}</button>`:'';
const linha=(k,extra)=>{const t=abre(k)||k=='_par'?'button':'div';return`<${t} class="lin" ${abre(k)?`data-pessoa="${k}"`:k=='_par'?'data-lado':''}>${av(k)}<span><b>${nome(k)}</b><small>${[k=='_par'?'Conte sobre este lado':extra??parente(k),P[k].y].filter(Boolean).join(' · ')}</small></span>${abre(k)?ic('dir'):k=='_par'?ic('mais'):''}</${t}>`};
const letras=n=>n.split(' ').filter(w=>/^[A-ZÀ-Ý]/.test(w)).filter((w,i,a)=>i==0||i==a.length-1).map(w=>w[0]).join('');
const avIrmao=(i,k)=>`<span class="av" style="--c:${cor(k,.45)}" aria-hidden="true">${letras(i[0])}</span>`;
const linhaIrmao=(i,k)=>`<div class="lin irmao">${avIrmao(i,k)}<span><b>${i[0]}</b><small>${i[1]?i[1]+(/^ \[/.test(i[2])?'':' · '):''}${cita(i[2]||'')}</small></span></div>`;
const anoDe=s=>+(/\d{4}/.exec(s||'')?.[0]||9999);
// Quem sabe algo escreve pelo WhatsApp e escolhe Leonardo nos próprios contatos: nenhum número fica no site
const SITE='https://leonardovrezende.github.io/familia/';
const zap=(msg,rotulo)=>`<a class="conte" href="https://wa.me/?text=${encodeURIComponent('Oi, Leonardo! '+msg)}" target="_blank" rel="noopener">${ic('fala')}${rotulo}</a>`;
const entrar=()=>`<section class="ajuda"><h3>Falta você, ou alguém?</h3><p>Conte quem é e de quem é filho, que a pessoa entra na árvore.</p>${zap(`Falta gente na árvore da família.\n${SITE}\n\nNome de quem falta: \nPai e mãe: \nIrmãos: \nJá faleceu? `,'Pedir para entrar')}<small>Escolha Leonardo nos seus contatos. De quem está vivo, só o primeiro nome aparece no site.</small></section>`;
const conte=(assunto,onde)=>`${zap(`É sobre ${assunto}.\n${SITE}#${onde}\n\nO que eu sei: `,'Contar pelo WhatsApp')}<small>Escolha Leonardo nos seus contatos. Pode mandar foto e documento na mesma conversa. Ele confere tudo antes de pôr no site.</small>`;
const ajuda=k=>`<section class="ajuda"><h3>Você sabe algo sobre ${nome(k).split(' ')[0]}?</h3>${(FALTA[k]||[]).map(q=>`<p>${q}</p>`).join('')}${conte(nome(k)+(P[k].y?` (${P[k].y})`:''),'arvore/pessoa/'+k)}</section>`;
const gente=ks=>{const q=ks.filter(abre);return q.length?`<div class="gente"><div>${q.slice(0,4).map(av).join('')}</div><p>${juntas(q.map(k=>`<button data-pessoa="${k}">${nome(k)}</button>`))}</p></div>`:''};

// Arrastar, rolar e pinçar
function panzoom(el,aplica,min,max){const s={x:0,y:0,k:1,el,mv:0,
 set(x,y,k,an){Object.assign(s,{x,y,k});aplica(s,an)},
 zoom(f,cx=el.clientWidth/2,cy=el.clientHeight/2,an){const n=Math.min(max(),Math.max(min(),s.k*f));s.set(cx-(cx-s.x)*n/s.k,cy-(cy-s.y)*n/s.k,n,an)},
 // Vai até o ponto em meio segundo. Mover x e y na proporção da escala mantém parado o ponto que se aproxima.
 vai(x,y,k){cancelAnimationFrame(s.q);if(calmo)return s.set(x,y,k);const a=[s.x,s.y,s.k],t0=performance.now(),passo=t=>{const p=Math.min(1,Math.max(0,(t-t0)/520)),e=1-(1-p)**3,n=a[2]*(k/a[2])**e,u=Math.abs(k/a[2]-1)<.01?e:(n-a[2])/(k-a[2]);s.set(a[0]+(x-a[0])*u,a[1]+(y-a[1])*u,n);if(p<1)s.q=requestAnimationFrame(passo)};s.q=requestAnimationFrame(passo)},
 perto(f){const n=Math.min(max(),Math.max(min(),s.k*f)),cx=el.clientWidth/2,cy=el.clientHeight/2;s.vai(cx-(cx-s.x)*n/s.k,cy-(cy-s.y)*n/s.k,n)}};
 const pt=new Map(),r=()=>el.getBoundingClientRect();
 el.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(s.q);const b=r();s.zoom(Math.exp(-e.deltaY*.0015),e.clientX-b.left,e.clientY-b.top)},{passive:false});
 el.addEventListener('pointerdown',e=>{if(e.target.closest('.seta'))return;cancelAnimationFrame(s.q);s.mv=0;pt.set(e.pointerId,[e.clientX,e.clientY])});
 el.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];s.mv+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(s.mv>5&&!el.hasPointerCapture(e.pointerId))el.setPointerCapture(e.pointerId);
  if(pt.size==2){const q=[...pt].find(([i])=>i!=e.pointerId)[1],b=r();s.zoom(Math.hypot(n[0]-q[0],n[1]-q[1])/Math.max(1,Math.hypot(o[0]-q[0],o[1]-q[1])),(n[0]+q[0])/2-b.left,(n[1]+q[1])/2-b.top)}
  else s.set(s.x+n[0]-o[0],s.y+n[1]-o[1],s.k);pt.set(e.pointerId,n)});
 for(const t of['pointerup','pointercancel','pointerleave'])el.addEventListener(t,e=>{if(t!='pointerleave'||!el.hasPointerCapture(e.pointerId))pt.delete(e.pointerId)});
 el.addEventListener('click',e=>{if(s.mv>5){e.stopPropagation();e.preventDefault()}},true);return s}

const R=[84,166,252,388,524,660,796,932],GA=$('#arvore .palco g');
const xy=(r,a)=>{const t=(a-90)*Math.PI/180;return[r*Math.cos(t),r*Math.sin(t)].map(v=>v.toFixed(1))};
const quebra=(n,m)=>{const o=[''];for(const w of n.split(' '))(o.at(-1)+' '+w).trim().length<=m||!o.at(-1)?o[o.length-1]=(o.at(-1)+' '+w).trim():o.push(w);return o};
let html='',defs='';
for(const k in pos){const {g,a0,a1,prov}=pos[k];if(!g)continue;const r0=R[g-1],r1=R[g],gr=a1-a0>180?1:0,am=(a0+a1)/2;
 const d=`M${xy(r0,a0)}A${r0} ${r0} 0 ${gr} 1 ${xy(r0,a1)}L${xy(r1,a1)}A${r1} ${r1} 0 ${gr} 0 ${xy(r1,a0)}Z`;let t;
 if(g<3){const r=(r0+r1)/2;defs+=`<path id="c-${k}" d="M${xy(r-6,a0)}A${r-6} ${r-6} 0 ${gr} 1 ${xy(r-6,a1)}"/>`;const l=quebra(nome(k),Math.min(18,Math.floor((a1-a0)*Math.PI/180*(r0+r1)/2/5.4)));t=`<text class="longe" font-size="${g==1?25:23}" style="dominant-baseline:auto"><textPath href="#c-${k}" startOffset="50%">${nome(k).split(' ')[0]}</textPath></text><g class="perto" transform="rotate(${am}) translate(0 ${-r})">${l.map((s,i)=>`<text font-size="11" y="${((i-(l.length-1)/2)*12.5).toFixed(1)}">${s}</text>`).join('')}</g>`}
 else{const r=(r0+r1)/2,l=quebra(nome(k),14),fs=l.length>2&&a1-a0<12?14.5:16.5,lh=fs*1.12,y=(P[k].y||'').replace('n. por volta de ','c. ').replace('n. ','n. '),h=l.length*lh+(y?14:0),rot=am<-12?90:-90;
  t=`<g transform="rotate(${am}) translate(0 ${-r}) rotate(${rot})">${l.map((s,i)=>`<text font-size="${fs}" y="${(-h/2+lh*(i+.5)).toFixed(1)}">${s}</text>`).join('')}${y?`<text class="ano" y="${(h/2-6).toFixed(1)}">${y}</text>`:''}</g>`}
 html+=`<g class="g" data-q="${k}" data-g="${g}" ${abre(k)?`data-k="${k}" data-pessoa="${k}" tabindex="0" role="button"`:k=='_par'?'data-lado tabindex="0" role="button"':''} data-n="${nome(k)}${prov?' (provável)':''}" aria-label="${nome(k)}, ${parente(k)}"><path class="set" d="${d}" fill="${cor(k)}"/>${prov?`<path class="prov" d="${d}" fill="url(#risco)"/>`:''}${t}</g>`}
GA.innerHTML=`<defs>${defs}</defs>${html}<g class="g"><text font-size="${EU.length>8?19:23}" dominant-baseline="central">${EU}</text></g>`;
const pA=panzoom($('#arvore .palco'),s=>{GA.setAttribute('transform',`translate(${s.x} ${s.y}) scale(${s.k})`);GA.classList.toggle('de-perto',s.k/baseA>1.6);mostra(s.k/baseA)},()=>.15,()=>5);
// Enquadra as pessoas escolhidas, ou o leque todo, no espaço que as barras e o painel deixam livre
let baseA=1;const enquadrA=(els,max=9)=>{const b=els.reduce((a,e)=>{const q=e.getBBox();return[Math.min(a[0],q.x),Math.min(a[1],q.y),Math.max(a[2],q.x+q.width),Math.max(a[3],q.y+q.height)]},[1e9,1e9,-1e9,-1e9]),w=livre(),h=pA.el.clientHeight,m=peq()?[8,140,130]:[40,92,128],k=Math.min((w-m[0]*2)/(b[2]-b[0]),(h-m[1]-m[2])/(b[3]-b[1]),max);return[(w-(b[0]+b[2])*k)/2,m[1]+(h-m[1]-m[2]-(b[1]+b[3])*k)/2,k]};
const livre=()=>innerWidth-(peq()||!PN.classList.contains('on')?0:PN.offsetWidth+16);
const setores=f=>$$('.g[data-g] .set',GA).filter(e=>{const d=e.parentNode.dataset;return d.g<=geracoes&&(!f||f(d))});
const GMAX=Math.max(...Object.values(pos).map(p=>p.g));let geracoes=GMAX;
// Ramo escolhido no título ('' é a família toda): vale em todas as abas até escolher outro ou abrir algo de fora dele
let ramo=lembra('ramo','');const poeRamo=v=>{ramo=v;guarda('ramo',v);filtra()};
const doRamo=(k,v=ramo)=>v===''&&completa||!!pos[k]?.g&&(v===''||RAMOS(k).includes(+v));
const algum=ks=>ramo===''&&completa||ks.some(k=>doRamo(k));
const DOCDE={};for(const k in pos)for(const d of P[k].docs)(DOCDE[d]??=[]).push(k);
const docsDoRamo=()=>docs.filter(d=>algum(DOCDE[d]||[]));
// Ordem de folhear: a do ramo, ou a de todos se o documento aberto é de outro
const fila=k=>{const d=docsDoRamo();return d.includes(k)?d:docs};
const CAPDE=H.map(([c])=>[/Rezende/,/Krüger/,/Vitorio/,/Knaak|Ahnert|Queiroz/].flatMap((x,i)=>x.test(c)?[i]:[])),capDoRamo=i=>!CAPDE[i].length||(ramo===''||CAPDE[i].includes(+ramo))&&(completa||$$(`#cap${i} [data-pessoa]`).some(x=>pos[x.dataset.pessoa]));
const TITULO=completa?'Nossa família':'Família de '+EU;
{const rs=[3,1,2,0].filter(v=>Object.keys(pos).some(k=>pos[k].g&&RAMOS(k).includes(v)));$('#marca select').innerHTML=`<option value="">${completa?'Família toda':TITULO}</option>`+(rs.length>1?rs.map(v=>`<option value="${v}">${ladoCom(v)}</option>`).join(''):'')+'<option value="quem">Quem é você?</option>'}
// O leque esmaece os outros ramos; o resto do site os esconde
function filtra(){const e=$('#marca select');e.value=ramo;$('#marca span').textContent=ramo===''?TITULO:ladoDe(ramo);
 $$('.g[data-q]',GA).forEach(x=>x.classList.toggle('fora',!doRamo(x.dataset.q)));
 $$('#lista [data-q]').forEach(x=>x.hidden=!doRamo(x.dataset.q));$$('#lista section').forEach(x=>x.hidden=!$('[data-q]:not([hidden])',x));
 const ds=new Set(docsDoRamo());$$('#galeria [data-doc],#rol [data-doc]').forEach(x=>x.hidden=!ds.has(x.dataset.doc));$('#semdoc').hidden=ds.size;
 poeFatos(lembra('fatos','historias'));H.forEach((_,i)=>{$('#cap'+i).hidden=$$('#trilho button')[i].hidden=!capDoRamo(i)})}
function cabeA(an){if(modo!='leque')return;baseA=enquadrA(setores())[2];const q=enquadrA(setores(ramo&&(d=>doRamo(d.q)&&POS[d.q]?.g>1)));an?pA.vai(...q):pA.set(...q)}
const abreLeque=()=>{if(modo!='leque'){guarda('modo','leque');poeModo('leque');cabeA()}};
const naArvore=k=>{if(!pos[k]){guarda('mostra',k);return recomeca(TODA)}if(!doRamo(k))poeRamo('');abreLeque();if(pos[k].g>geracoes)poeGer(GMAX);const e=$(`.g[data-k=${k}] .set`,GA);if(e)pA.vai(...enquadrA([e],baseA*2.4))};
const poeGer=n=>{geracoes=+n;$$('.g[data-g]',GA).forEach(e=>e.style.display=e.dataset.g>geracoes?'none':'');$('#ger select').value=n;$('#ger span').textContent=conta(geracoes,'geração','gerações')};
// A cor diz o lado da família; o risco, que falta documento. Só entra na legenda o que está no leque, e uma cor sozinha não precisa de nome.
{const rs=[0,1,2,3].filter(v=>Object.keys(pos).some(k=>pos[k].g&&RAMOS(k).includes(v)));$('.legenda').innerHTML=(rs.length>1?rs:[]).map(v=>`<span><i style="background:rgb(${COR[v]})"></i>${ladoCom(v)}</span>`).join('')+(Object.values(pos).some(p=>p.prov)?'<span><i class="risco"></i>provável, falta documento</span>':'')}
const dica=$('#dica');GA.addEventListener('pointermove',e=>{const g=e.target.closest('.g[data-n]');dica.style.opacity=g&&e.pointerType=='mouse'?1:0;if(g){dica.textContent=g.dataset.n;dica.style.left=e.clientX+'px';dica.style.top=e.clientY+'px'}});GA.addEventListener('pointerleave',()=>dica.style.opacity=0);
// Lista
{const t=['','Pais','Avós','Bisavós','Trisavós','Tetravós','Pentavós','Hexavós'];$('#lista>div').innerHTML=t.map((n,g)=>g&&g<=GMAX?`<section><h2>${n}</h2>${Object.keys(pos).filter(k=>pos[k].g==g).map(k=>`<div data-q="${k}">${linha(k,pos[k].prov?'provável':'')}</div>`).join('')}</section>`:'').join('')}
let modo=lembra('modo',peq()?'lista':'leque');const poeModo=m=>{modo=m;$('#arvore').classList.toggle('lista',m=='lista');const e=$('#modo select');e.value=m;$('#modo span').textContent=e.selectedOptions[0].text;$('#modo use').setAttribute('href',`#${m}-i`);barras()};
$('#modo select').onchange=e=>{guarda('modo',e.target.value);poeModo(e.target.value);if(modo=='leque')cabeA()};
$('#ger select').innerHTML=Array.from({length:geracoes-1},(_,i)=>`<option value="${geracoes-i}">${geracoes-i} gerações</option>`).join('');$('#ger select').onchange=e=>{guarda('geracoes',e.target.value);poeGer(e.target.value);cabeA(1)};
// O título escolhe o ramo sem sair da aba
$('#marca select').onchange=e=>{const v=e.target.value;if(v=='quem'){e.target.value=ramo;return pergunta()}if(location.hash.includes('/'))location.hash=aba;setTimeout(()=>{poeRamo(v);if(aba=='arvore'){poeGer(GMAX);cabeA(1)}if(aba=='lugares')vaiMapa(1);for(const q of['#lista','#'+aba])$(q).scrollTop=0},60)};

// Documentos
$('#galeria').innerHTML=docs.map((k,i)=>`<button class="peca" data-doc="${k}" style="--r:${[-1.2,.7,-.5,1.1,-.8,.4][i%6]}deg"><img src="img/mini/${D[k].f}.jpg" alt=""><span><b>${D[k].t}</b><small>${D[k].d}</small></span></button>`).join('');

$('#rol').innerHTML=docs.map(k=>`<button class="lin" data-doc="${k}"><img src="img/trecho/${D[k].f}.jpg" alt=""><span><b>${D[k].t}</b><small>${D[k].d}</small></span>${ic('dir')}</button>`).join('');
const poeVisao=v=>{$('#documentos').classList.toggle('rol',v=='rol');$$('#visao button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==v))};poeVisao(lembra('visao','galeria'));
$$('#visao button').forEach(b=>b.onclick=()=>{guarda('visao',b.dataset.v);poeVisao(b.dataset.v);barras()});

let zg={documentos:1,tempo:1};const zoomG=f=>{const z=zg[aba]=f?Math.min(2.2,Math.max(.55,zg[aba]*f)):1;$(aba=='tempo'?'#linha':'#galeria').style.setProperty('--g',z);mostra(z)};

// Tempo
const semDia=t=>t[1]=='por volta'?'data aproximada':t[1];
const historias=ts=>ts.map((t,i)=>`<li><div class="ano">${i&&ts[i-1][0]==t[0]?'':t[0]}${t[1]?`<time>${semDia(t)}</time>`:''}</div><div class="fio"></div><div class="img">${t[4]?`<button data-doc="${t[4]}" aria-label="Abrir: ${D[t[4]].t}"><img src="img/trecho/${D[t[4]].f}.jpg" alt=""></button>`:''}</div><div class="tx"><h2>${t[2]}</h2><p>${cita(t[3])}</p>${gente(t[5])}</div></li>`).join('');
const todos=ts=>ts.map((t,i)=>`<li class="curto"><div class="ano">${i&&ts[i-1][0]==t[0]?'':t[0]}</div><div class="fio"></div><div class="tx"><time>${[semDia(t),t[6]].filter(Boolean).join(' · ')}</time><b>${t[2]}</b><p>${cita(t[3])}</p>${refDoc(t[4])}${gente(t[5])}</div></li>`).join('');
// Ramo com poucas histórias mostra direto todos os fatos dele
const poeFatos=v=>{const hs=T.filter(t=>algum(t[5])),poucas=hs.length<5;if(poucas)v='todos';$('#linha').innerHTML=v=='todos'?todos(VIDA.filter(t=>algum(t[5])))||'<li class="vazio">Ainda não achamos datas desta parte da família. Se você sabe alguma, toque no botão de mais.</li>':historias(hs);$('#tempo').scrollTop=0;$$('#fatos button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.v==v);b.disabled=poucas&&b.dataset.v!='todos'})};
$$('#fatos button').forEach(b=>b.onclick=()=>{guarda('fatos',b.dataset.v);poeFatos(b.dataset.v)});

// Lugares
const GM=$('#lugares .palco g'),merc=(la,lo)=>[lo*10,-Math.log(Math.tan(Math.PI/4+la*Math.PI/360))*1800/Math.PI];
const rota=[[53.55,10],[53.9,8.6],[54.1,7],[52.5,3.2],[51,1.5],[49.8,-2.5],[48.6,-6.5],[43,-12],[33,-18],[20,-24],[5,-27],[-8,-32],[-17,-36],[-20.5,-39],[-20.32,-40.3]].map(p=>merc(...p));
const curva=p=>p.slice(1).reduce((s,q,i)=>{const a=p[Math.max(0,i-1)],b=p[i],c=q,d=p[Math.min(p.length-1,i+2)];return s+`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(d[0]-b[0])/6} ${c[1]-(d[1]-b[1])/6} ${c[0]} ${c[1]}`},'M'+p[0]);
GM.innerHTML=`<path class="terra" d="${MAPA.land}"/><path class="rio" d="${MAPA.rio}"/><path class="front" d="${MAPA.bord}"/><path class="rota" d="${curva(rota)}"/>`;
// Fatos de cada lugar: os da vida de cada pessoa que se passam ali, mais os que só o mapa conta
const ondeFica=t=>(t||'').split(', ').find(n=>L[n]);
const FATOS=Object.fromEntries(Object.keys(L).map(n=>{const f=VIDA.filter(t=>ondeFica(t[6])==n).flatMap(t=>t[5].filter(abre).map(k=>({k,a:t[0],q:quando(t),t:t[2],l:t[6],d:t[4]})));for(const [a,k,t] of L[n][3])if(!f.some(x=>x.k==k&&(x.a==a||!a)))f.push({k,a:+a||0,q:a,t:t[0].toUpperCase()+t.slice(1),l:n});return[n,f]}));
let faixa=[0,9999];const noPrazo=f=>faixa[0]==0||f.a>=faixa[0]&&f.a<=faixa[1],doLugar=n=>FATOS[n].filter(f=>noPrazo(f)&&doRamo(f.k)),quantos=f=>new Set(f.map(x=>x.a+x.t)).size;
const pin=Object.entries(L).map(([n,l])=>{const b=document.createElement('button');b.className='pino';b.innerHTML=`<i></i><span>${n}</span>`;$('#pinos').append(b);const q={n,b,p:merc(l[0],l[1])};b.onclick=()=>q.junto?.length?pL.vai(...enquadraL([q,...q.junto])):nav('lugar',n);return q});
// Nomes de regiões, em cinza: [nome, latitude, longitude, aproximação em que aparece, em que some]
const REGIOES=[['Brasil',-9,-53,0,9],['Groenlândia',70,-41,0,9],['África',8,20,0,5],['América do Norte',43,-100,0,5],['Alemanha',51.3,10.2,4,60],['Polônia',52.3,19.3,4,60],['Holanda',52.3,5.6,9,80],['França',47,2.5,4,40],['Dinamarca',56,9.3,6,60],['Bahia',-13,-41.8,5,60],['Minas Gerais',-18.6,-44.6,5,90],['Rio de Janeiro',-22.2,-42.6,9,90],['Espírito Santo',-19.25,-40.45,9,140],['Pomerânia',53.95,16.6,22,400],['Saxônia',51.05,13.4,18,400]].map(([n,la,lo,de,ate])=>{const b=document.createElement('b');b.className='regiao';b.textContent=n;$('#pinos').prepend(b);return{b,p:merc(la,lo),w:n.length*4.6+6,de,ate}});
const larg=n=>n.length*7+8;
let abertoL='';// o lugar com o painel aberto nunca some dentro de um grupo
const pL=panzoom($('#lugares .palco'),s=>{GM.setAttribute('transform',`translate(${s.x} ${s.y}) scale(${s.k})`);const rs=[],vis=[];
 for(const q of[...pin].sort((a,b)=>(b.n==abertoL)-(a.n==abertoL)||quantos(doLugar(b.n))-quantos(doLugar(a.n)))){const x=q.p[0]*s.k+s.x,y=q.p[1]*s.k+s.y,n=quantos(doLugar(q.n));q.b.style.transform=`translate(${x}px,${y}px)`;q.junto=[];q.total=n;const dono=n&&q.n!=abertoL&&vis.find(o=>o.q.n!=abertoL&&Math.hypot(o.x-x,o.y-y)<40);q.b.style.display=dono||!n?'none':'';if(dono){dono.q.junto.push(q);dono.q.total+=n}else if(n)vis.push({q,x,y})}
 for(const {q,x,y} of vis){const r=q.total<2?6:Math.min(23,12+Math.log2(q.total)*1.9);q.b.style.setProperty('--d',r*2+'px');$('i',q.b).textContent=q.total<2?'':q.total;q.b.setAttribute('aria-label',`${q.n}, ${conta(q.total,'fato','fatos')}${q.junto.length?', com '+conta(q.junto.length,'lugar vizinho','lugares vizinhos'):''}`);q.r=r;rs.push([x-r-2,y-r-2,x+r+2,y+r+2])}
 for(const {q,x,y} of vis){const w=larg(q.n)/2,d=q.r+13,op=[[0,d],[0,-d],[w+q.r+4,0],[-w-q.r-4,0]].find(([a,b])=>x+a-w>4&&x+a+w<pL.el.clientWidth-4&&!rs.some(o=>x+a-w<o[2]&&x+a+w>o[0]&&y+b-9<o[3]&&y+b+9>o[1]));q.b.classList.toggle('mudo',!op);if(op){rs.push([x+op[0]-w,y+op[1]-9,x+op[0]+w,y+op[1]+9]);$('span',q.b).style.transform=`translate(calc(-50% + ${op[0]}px),calc(-50% + ${op[1]}px))`}}
 const z=s.k/baseL;for(const g of REGIOES){const x=g.p[0]*s.k+s.x,y=g.p[1]*s.k+s.y,ve=z>=g.de&&z<g.ate&&!rs.some(o=>x-g.w<o[2]&&x+g.w>o[0]&&y-9<o[3]&&y+9>o[1]);g.b.hidden=!ve;if(ve)g.b.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`}mostra(z)},()=>baseL*.6,()=>baseL*400);
let baseL=1;const caixa=(a,b,c,d)=>{const e=pL.el,w=e.clientWidth,h=e.clientHeight,[x0,y0]=merc(a,b),[x1,y1]=merc(c,d),m=peq()?[52,150,195]:[60,90,90];const k=Math.min((w-m[0]*2)/(x1-x0),(h-m[1]-m[2])/(y1-y0));return[(w-(x0+x1)*k)/2,m[1]+(h-m[1]-m[2]-(y1-y0)*k)/2-y0*k,k]};
const enquadraL=(qs,piso=pL.k*1.6,teto=baseL*400)=>{const X=qs.map(q=>q.p[0]),Y=qs.map(q=>q.p[1]),w=livre(),h=pL.el.clientHeight,x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),k=Math.min(teto,Math.max(piso,Math.min(w*.62/Math.max(1e-6,x1-x0),h*.5/Math.max(1e-6,y1-y0))));return[w/2-(x0+x1)/2*k,h/2-(y0+y1)/2*k,k]};
// Ramo que só tem lugares no Brasil abre perto deles, sem a rota do navio
function vaiMapa(an){let q=caixa(56,-46,-24,20);baseL=q[2];const ps=pin.filter(q=>doLugar(q.n).length),perto=ramo!==''&&ps.length&&ps.every(q=>L[q.n][1]<-30);$('.rota',GM).style.display=perto||!ps.length?'none':'';if(perto)q=enquadraL(ps,baseL*1.6,baseL*14);an?pL.vai(...q):pL.set(...q)}
{const e=$('#anos select');e.innerHTML=['Todos os anos','1800 a 1858','1859 a 1879','1880 a 1909','1910 a 1950'].map(t=>`<option>${t}</option>`).join('');e.onchange=()=>{faixa=(e.value.match(/\d+/g)||[0,9999]).map(Number);$('#anos span').textContent=e.value;pL.set(pL.x,pL.y,pL.k);const n=location.hash.match(/\/lugar\/(.+)/);if(n)lugar(decodeURIComponent(n[1]))}}

// História
const trata=s=>cita(s).replace(/\[\[(\w+)\|([^\]]+)\]\]/g,(_,k,t)=>`<a data-pessoa="${k}" role="button" tabindex="0">${t}</a>`);
$('#texto').innerHTML=`<h1>Nossa família</h1><p class="sub">As histórias dos Knaak, dos Krüger, dos Rezende e dos Vitorio, contadas pelos documentos.</p>`+H.map(([c,t,x],i)=>`<section id="cap${i}"><div class="cap">${c}</div><h2>${t}</h2>${x[0]=='-'?`<ul>${x.split('\n').map(l=>`<li>${l.slice(2)}</li>`).join('')}</ul>`:x.split('\n\n').map(p=>{const m=p.match(/^\{\{(\w+)\|(.+)\}\}$/);return m?`<figure><button data-doc="${m[1]}" aria-label="Abrir: ${D[m[1]].t}"><img src="img/trecho/${D[m[1]].f}.jpg" alt=""></button><figcaption>${m[2]}</figcaption></figure>`:`<p>${trata(p)}</p>`}).join('')}</section>`).join('')+`<section class="ajuda"><h3>Falta alguém ou alguma história?</h3><p>Uma foto antiga, uma certidão guardada ou uma lembrança podem resolver o que os arquivos não respondem.</p>${conte('a nossa família','historia')}</section>`;
$('#trilho').innerHTML=H.map((h,i)=>`<button data-c="${i}" aria-label="${h[1]}" title="${h[1]}"></button>`).join('');
$$('#trilho button').forEach(b=>b.onclick=()=>$('#cap'+b.dataset.c).scrollIntoView({behavior:'smooth'}));
$('#historia').addEventListener('scroll',()=>{let n=-1;H.forEach((_,i)=>{if(capDoRamo(i)&&$('#cap'+i).getBoundingClientRect().top<innerHeight*.5)n=i});$$('#trilho button').forEach((b,i)=>b.classList.toggle('on',i==n))});

// Painel
const PN=$('#painel');let secao='vida',naTela='';
const cartao=d=>`<button class="cart" data-doc="${d}"><img src="img/trecho/${D[d].f}.jpg" alt=""><b>${D[d].t}</b><small>${D[d].d}</small></button>`;
const semDoc=(n,ds)=>!(F[n][3]||[]).some(d=>ds.includes(d));
const evento=t=>`<li><div><time>${[quando(t),t[6]].filter(Boolean).join(' · ')}</time><b>${t[2]}</b><p>${cita(t[3])}</p>${refDoc(t[4])}</div>${t[4]?`<button class="foto" data-doc="${t[4]}" tabindex="-1" aria-hidden="true"><img src="img/trecho/${D[t[4]].f}.jpg" alt=""></button>`:''}</li>`;
const tira=(ds,mais='')=>ds.length?`<div class="tit"><h3>Documentos</h3>${mais}</div><div class="tira">${ds.map(d=>`<button data-doc="${d}" aria-label="Abrir: ${D[d].t}" title="${D[d].t}"><img src="img/mini/${D[d].f}.jpg" alt=""></button>`).join('')}</div>`:'';
// Todo painel tem a mesma forma: barra fixa com o nome pequeno, capa que rola e, na pessoa, abas que grudam na barra
function casca(id,{selo='',titulo,sub='',acoes='',abas='',corpo,topo=''}){const y=id==naTela?Math.min($('.rolo',PN)?.scrollTop||0,$('.capa',PN)?.offsetHeight||0):0;naTela=id;
 PN.innerHTML=`<div class="rolo"><div class="barra">${topo||`<div class="nominho">${selo}<b>${titulo}</b></div>`}<button class="x" data-fecha aria-label="Fechar">${ic('x')}</button></div><div class="capa">${selo}<div><h2>${titulo}</h2>${sub}</div></div>${acoes}${abas}<div id="corpo">${corpo}</div></div>`;
 const r=$('.rolo',PN),c=$('.capa',PN);r.onscroll=()=>r.classList.toggle('rolou',r.scrollTop>c.offsetHeight*.6);r.scrollTop=y;PN.classList.add('on')}
const terra=k=>{const c={};for(const n in FATOS)for(const f of FATOS[n])if(f.k==k)c[n]=(c[n]||0)+1;return Object.keys(c).sort((a,b)=>c[b]-c[a])[0]};
function pessoa(k){const p=P[k],pais=(PAIS[k]||[]).filter(Boolean),filhos=Object.keys(PAIS).filter(f=>PAIS[f].includes(k)),par=[...new Set([...filhos.flatMap(f=>PAIS[f]),...CASAL.filter(c=>c.includes(k)).flat()])].filter(q=>q&&q!=k);
 const tem={vida:1,familia:pais.length+filhos.length+par.length+irmaos(k).length,fontes:p.docs.length+p.fontes.length,notas:p.a},s=tem[secao]?secao:'vida',onde=terra(k),c=caminho(k);
 const gr=(t,l)=>l.length?`<h3>${t}</h3>${l.map(q=>linha(q)).join('')}`:'';
 const lista=(t,l)=>l.length?`<h3>${t}</h3>${l.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')}`:'';
 const corpo={vida:()=>(c.length>1?`<details class="caminho"><summary>${ic('fio')}Caminho até ${EU}${ic('dir')}</summary>${c.map(q=>linha(q)).join('')}</details>`:'')+(pos[k]?.prov?`<p class="aviso">Ligação provável com a família: ainda falta um documento que a prove.</p>`:'')+(BIO[k]?`<p class="bio">${cita(BIO[k])}</p>`:'')+(FALTA[k]&&p.vida.length>1?`<button class="falta" data-ajuda>${ic('fala')}${conta(FALTA[k].length,'pergunta','perguntas')} em aberto: você sabe?</button>`:'')
   +tira(p.docs,`<button data-ir="fontes">${conta(p.docs.length,'imagem','imagens')}${ic('dir')}</button>`)+(p.vida.length?`<div class="tit"><h3>Fatos da vida</h3><button class="redondo" data-ajuda aria-label="Acrescentar o que você sabe">${ic('mais')}</button></div><ol class="vida">${p.vida.map(evento).join('')}</ol>`:'')+(p.fatos.length?`<div class="tit"><h3>Outros dados</h3></div><dl>${p.fatos.map(([a,b])=>`<div><dt>${a}</dt><dd>${cita(b)}</dd></div>`).join('')}</dl>`:''),
  familia:()=>gr('Pais',pais)+lista('Irmãos',irmaos(k).map(i=>[anoDe(i[1]),linhaIrmao(i,k)]))+gr(par.length>1?'Cônjuges':'Cônjuge',par)+lista('Filhos',filhos.flatMap(f=>[[anoDe(P[f].y),linha(f)],...filhosDe(k,f).map(i=>[anoDe(i[1]),linhaIrmao(i,f)])])),
  fontes:()=>p.docs.map(cartao).join('')+(p.fontes.some(n=>semDoc(n,p.docs))?`<h3>${p.docs.length?'Outras fontes':'Fontes'}</h3>`:'')+p.fontes.filter(n=>semDoc(n,p.docs)).map(n=>`<button class="lin" data-fonte="${n}"><span class="av">${n}</span><span><b>${F[n][0]}</b><small>${F[n][1]}</small></span>${ic('dir')}</button>`).join(''),
  notas:()=>`<p class="bio">${cita(p.a)}</p>`}[s]();
 casca('p'+k,{selo:av(k),titulo:p.n,sub:`<small>${[parente(k),p.y].filter(Boolean).join(' · ')}</small>`,corpo:corpo+ajuda(k),
  acoes:`<div class="acoes"><button data-mostra="${k}">${ic('ramo')}Mostrar na árvore</button>${onde?`<button data-lugar="${onde}">${ic('pino')}Ver no mapa</button>`:''}</div>`,
  abas:`<div class="gruda"><div class="seg">${[['vida','Vida'],['familia','Família'],['fontes','Fontes'],['notas','Notas']].filter(a=>tem[a[0]]).map(([a,b])=>`<button data-ir="${a}" aria-pressed="${a==s}">${b}</button>`).join('')}</div></div>`});
 $$('[data-ir]',PN).forEach(b=>b.onclick=()=>{secao=b.dataset.ir;pessoa(k)});marca(k);
 $$('[data-ajuda]',PN).forEach(b=>b.onclick=()=>$('.ajuda',PN).scrollIntoView({behavior:calmo?'auto':'smooth',block:'center'}));
 $('[data-mostra]',PN).onclick=()=>{location.hash='arvore'+(peq()?'':'/pessoa/'+k);setTimeout(()=>naArvore(k),60)}}
function fonte(n){const [t,o,u,ds=[]]=F[n],q=Object.keys(P).filter(k=>abre(k)&&P[k].fontes.includes(n));
 casca('f'+n,{selo:`<span class="av" aria-hidden="true">${n}</span>`,titulo:t,sub:`<small>Fonte ${n}</small>`,corpo:`<p>${o}</p>${u?`<p class="orig"><a href="${u}" target="_blank" rel="noopener">Abrir o original na internet</a></p>`:''}${ds.length?'<h3>No site</h3>'+ds.map(cartao).join(''):''}${q.length?`<h3>Pessoas que citam esta fonte</h3>${q.map(k=>linha(k)).join('')}`:''}`});marca()}
// O botão de mais: contar qualquer coisa, ou responder ao que falta de cada um
function acrescentar(){casca('conte',{titulo:'O que você sabe?',sub:'<small>Uma foto, uma certidão ou uma lembrança podem resolver o que os arquivos não respondem.</small>',
 corpo:`<section class="ajuda">${conte('a nossa família','historia')}</section>${casa?convite():''}${entrar()}<h3>Perguntas em aberto</h3>${Object.keys(FALTA).filter(k=>pos[k]).sort((a,b)=>pos[a].g-pos[b].g).map(k=>linha(k,FALTA[k][0]).replace(` · ${P[k].y}</small>`,'</small>')).join('')}`});marca()}
// O outro lado de quem entrou por um irmão da linha direta: ainda vazio, à espera do que a pessoa contar
const deQuem=()=>casa[3]?'de '+casa[3]:casa[2]=='pai'?'da mãe':'do pai';
const convite=()=>`<section class="ajuda"><h3>Você sabe algo sobre o lado ${deQuem()}?</h3><p>Basta o nome dos avós para essa parte da árvore começar.</p>${zap(`Quero pôr o lado ${deQuem()} na árvore da família.\n${SITE}\n\nEu sou: ${EU}\nNome completo ${deQuem()}: \nPais: \nAvós: \nDe onde vieram: \nFotos ou documentos: `,'Contar pelo WhatsApp')}<small>Escolha Leonardo nos seus contatos. Ele confere tudo antes de pôr no site.</small></section>`;
function lado(){casca('lado',{selo:av('_par'),titulo:casa[3]||P._par.n,sub:`<small>${parente('_par')}</small>`,corpo:`<p>Esta parte da família de ${EU} ainda não está no site.</p>${convite()}`});marca()}
document.addEventListener('click',e=>{if(e.target.closest('[data-lado]'))location.hash=aba+'/lado'});
$('#soma button').onclick=()=>location.hash=aba+'/conte';
const km=(a,b)=>Math.hypot(L[a][0]-L[b][0],(L[a][1]-L[b][1])*Math.cos(L[a][0]*Math.PI/180))*111;
function lugar(n){const l=L[n],f=doLugar(n),ks=[...new Set(f.map(x=>x.k))],an=f.map(x=>x.a).filter(Boolean),ds=[...new Set(f.map(x=>x.d).filter(Boolean))],viz=Object.keys(L).filter(o=>o!=n&&doLugar(o).length&&km(n,o)<45).sort((a,b)=>km(n,a)-km(n,b));
 casca('l'+n,{titulo:n,topo:viz.length?`<label class="escolhe"><span>${conta(viz.length,'lugar próximo','lugares próximos')}</span>${ic('baixo')}<select aria-label="Lugares próximos">${viz.map(o=>`<option>${o}</option>`).join('')}</select></label>`:'<div></div>',
  sub:`<p>${[l[2],an.length?[...new Set([Math.min(...an),Math.max(...an)])].join(' a '):''].filter(Boolean).join(' · ')}</p><small>${[conta(ks.length,'pessoa','pessoas'),conta(quantos(f),'fato','fatos'),ds.length&&conta(ds.length,'imagem','imagens')].filter(Boolean).join(' · ')}</small>`,
  corpo:tira(ds)+`<div class="tit"><h3>Pessoas e fatos</h3></div><label class="filtro">${ic('lupa')}<input type="search" placeholder="Filtrar por nome, ano ou fato" autocomplete="off"></label>`+ks.map(k=>`<div class="quem">${linha(k,parente(k)).replace(` · ${P[k].y}</small>`,'</small>')}${f.filter(x=>x.k==k).sort((a,b)=>a.a-b.a).map(x=>`<p>${[x.q,x.t].filter(Boolean).join(' · ')}<small>${x.l}</small></p>`).join('')}</div>`).join('')});
 $('.filtro input',PN).oninput=e=>{const q=lim(e.target.value).split(/\s+/);$$('.quem',PN).forEach(x=>x.hidden=!q.every(w=>lim(x.textContent).includes(w)))};
 const v=$('.escolhe select',PN);if(v){v.selectedIndex=-1;v.onchange=()=>nav('lugar',v.value)}
 marca(null,n);centraL(n)}
function centraL(n,an=1){const q=pin.find(q=>q.n==n),viz1=Math.min(...pin.filter(o=>o!=q).map(o=>Math.hypot(o.p[0]-q.p[0],o.p[1]-q.p[1]))),k=Math.max(pL.k,Math.min(baseL*45,64/viz1));pL[an?'vai':'set'](livre()/2-q.p[0]*k,(peq()?innerHeight*.09+30:pL.el.clientHeight/2)-q.p[1]*k,k)}
const marca=(k,n='')=>{$$('.g.sel').forEach(e=>e.classList.remove('sel'));if(k)$(`.g[data-k=${k}]`)?.classList.add('sel');if(n!=abertoL){abertoL=n;pL.set(pL.x,pL.y,pL.k)}pin.forEach(q=>q.b.classList.toggle('sel',q.n==n))};

// Visor
const V=$('#visor'),FO=$('#folha');let cur;
const pV=panzoom($('.palco',V),(s,an)=>{FO.classList.toggle('anim',!!an);FO.style.transform=`translate(${s.x}px,${s.y}px) scale(${s.k})`;V.classList.toggle('sobre',s.x<74);$('.z output',V).textContent=Math.round(s.k/baseV*100)+'%'},()=>baseV*.5,()=>Math.max(4,baseV*2));
let baseV=1;const solta=()=>{$$('.hl',FO).forEach(x=>x.classList.remove('on'));$$('.alvos [aria-pressed]',V).forEach(b=>b.setAttribute('aria-pressed',false))};
const inteira=(e,d)=>{const k=Math.min((e.clientWidth-(peq()?16:150))/d.w,e.clientHeight/d.h);return[(e.clientWidth-d.w*k)/2,(e.clientHeight-d.h*k)/2,k]};
const mira=(e,d,s)=>{const w=s[3]*d.w,h=s[4]*d.h,k=Math.min(e.clientWidth*.86/w,e.clientHeight*.7/h,2.4);return[e.clientWidth/2-(s[1]*d.w+w/2)*k,e.clientHeight/2-(s[2]*d.h+h/2)*k,k]};
const areaHl=s=>`left:${s[1]*100}%;top:${s[2]*100}%;width:${s[3]*100}%;height:${s[4]*100}%`;
const cabeV=an=>{solta();const q=inteira(pV.el,cur);baseV=q[2];pV.set(...q,an)};
function foco(i){pV.set(...mira(pV.el,cur,cur.s[i]),1);$$('.hl',FO).forEach((x,j)=>x.classList.toggle('on',i==j));$$('.alvos [aria-pressed]',V).forEach((b,j)=>b.setAttribute('aria-pressed',i==j))}
const original=k=>{const c=D[k].o.match(/FamilySearch ([\w-]+)/);return c?'https://www.familysearch.org/ark:/61903/3:1:'+c[1]:Object.values(F).find(f=>f[3]?.includes(k))?.[2]};
const painelV=abre=>{V.classList.toggle('so',!abre);$('[data-info]',V).setAttribute('aria-pressed',abre)};
// O índice do documento e a transcrição inteira dividem o mesmo painel
let lingua='pt';const LING={pt:'Português',de:'Alemão'},idioma=()=>cur.de?`<label class="escolhe"><span>${LING[lingua]}</span>${ic('baixo')}<select aria-label="Idioma da transcrição">${Object.keys(LING).map(l=>`<option value="${l}"${l==lingua?' selected':''}>${LING[l]}</option>`).join('')}</select></label>`:'';
const texto=()=>cur.de&&lingua=='de'?['de',cur.de]:['pt-BR',cur.pt];
function troca(tela){const e=$('.escolhe select',V);if(e)e.onchange=()=>{lingua=e.value;const y=$('aside',V).scrollTop;tela();$('aside',V).scrollTop=y}}
function transcricao(){const [l,t]=texto();$('aside',V).innerHTML=`<button class="passo" data-volta>${ic('esq')}Voltar ao documento</button><div class="lin2"><h2>Transcrição</h2>${idioma()}</div>${cur.n?`<p class="s">${cur.n}</p>`:''}<blockquote lang="${l}">${t}</blockquote>`;$('aside',V).scrollTop=0;solta();
 $('[data-volta]',V).onclick=()=>{indice();cabeV(1)};troca(transcricao)}
function indice(){const k=cur.k,q=Object.keys(P).filter(p=>abre(p)&&P[p].docs.includes(k)),[l,t]=texto(),longa=t.length>190;
 $('aside',V).innerHTML=`<small>${cur.d}</small><h2>${cur.t}</h2>${cur.n?`<p class="s">${cur.n}</p>`:''}<div class="alvos">${cur.s.map(s=>`<button aria-pressed="false">${ic('alvo')}${s[0]}</button>`).join('')}${C.filter(c=>c[0]==k||c[2]==k).map(c=>`<button data-par="${c[0]}+${c[2]}">${ic('par')}<span>Comparar · ${D[c[0]==k?c[2]:c[0]].t}</span></button>`).join('')}</div><div class="lin2"><h3>Transcrição</h3>${idioma()}</div><blockquote lang="${l}"${longa?' class="trecho"':''}>${t}</blockquote>${longa?`<button class="passo" data-ler>Ler inteira</button>`:''}<h3>Fonte</h3><p>${(u=>u?`<a href="${u}" target="_blank" rel="noopener">${cur.o}</a>`:cur.o)(original(k))}</p>${q.length?`<h2 class="lig">Pessoas ligadas</h2>${q.map(p=>linha(p)).join('')}`:''}`;$('aside',V).scrollTop=0;
 $$('.alvos [aria-pressed]',V).forEach((b,i)=>b.onclick=()=>b.getAttribute('aria-pressed')=='true'?cabeV(1):foco(i));if(longa)$('[data-ler]',V).onclick=transcricao;troca(indice)}
function doc(k){const chega=!V.classList.contains('on');if(chega)painelV(false);cur=D[k];cur.k=k;const im=$('img',FO);FO.style.backgroundImage=`url(img/mini/${cur.f}.jpg)`;im.src=`img/${cur.f}.jpg`;im.alt=cur.t+', '+cur.d;FO.style.width=cur.w+'px';FO.style.height=cur.h+'px';$$('.hl',FO).forEach(e=>e.remove());
 FO.insertAdjacentHTML('beforeend',cur.s.map(s=>`<div class="hl" style="${areaHl(s)}"></div>`).join(''));
 $('.topo span',V).textContent=`${String(fila(k).indexOf(k)+1).padStart(String(fila(k).length).length,0)} / ${fila(k).length}`;$('.pe b',V).textContent=cur.t;$('.pe small',V).textContent=cur.o;{const u=original(k),a=$('.topo a',V);a.hidden=!u;if(u)a.href=u}
 indice();V.classList.add('on');cabeV();
 // A miniatura clicada cresce até virar a página
 if(chega&&origem&&!calmo){const b=origem.getBoundingClientRect(),e=pV.el.getBoundingClientRect(),f=b.width/cur.w;FO.animate([{transform:`translate(${b.left-e.left}px,${b.top-e.top}px) scale(${f})`},{transform:FO.style.transform}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})}origem=null}
let origem=null;
const passa=n=>{const f=fila(cur.k),i=(f.indexOf(cur.k)+n+f.length)%f.length;history.replaceState(null,'','#'+aba+'/doc/'+f[i]);rotear()};
$('.seta.a').onclick=()=>passa(-1);$('.seta.d').onclick=()=>passa(1);$('[data-x]',V).onclick=()=>fecha();
$('[data-info]',V).onclick=()=>painelV(V.classList.contains('so'));
new ResizeObserver(()=>{if(V.classList.contains('on'))cabeV()}).observe(pV.el);// acompanha a janela e o índice abrindo
$$('.z button',V).forEach(b=>b.onclick=()=>+b.dataset.z?pV.zoom(+b.dataset.z,undefined,undefined,1):cabeV(1));

// Comparação: dois documentos lado a lado, cada um no trecho que interessa
const PR=$('#par');let par;const lados=$$('.lado',PR).map(el=>{const f=$('.folha',el);let min=1;const s=panzoom($('.palco',el),(s,an)=>{f.classList.toggle('anim',!!an);f.style.transform=`translate(${s.x}px,${s.y}px) scale(${s.k})`},()=>min*.5,()=>Math.max(4,min*2));
 return{poe(d,t){const im=$('img',f);im.src=`img/${d.f}.jpg`;im.alt=d.t+', '+d.d;f.style.width=d.w+'px';f.style.height=d.h+'px';$('.hl',f).style.cssText=areaHl(t);const b=el.lastElementChild;b.dataset.doc=d.k;b.innerHTML=`<b>${d.t}</b><small>${d.d}</small>`},
  ve(d,t,toda,an){const q=inteira(s.el,d);min=q[2];s.set(...(toda?q:mira(s.el,d,t)),an)}}});
const enquadra=an=>{const toda=$('[data-inteira]',PR).getAttribute('aria-pressed')=='true';lados.forEach((l,i)=>l.ve(D[par[i*2]],D[par[i*2]].s[par[i*2+1]],toda,an))};
function compara(c){par=c;$('[data-inteira]',PR).setAttribute('aria-pressed',false);lados.forEach((l,i)=>{const k=c[i*2];D[k].k=k;l.poe(D[k],D[k].s[c[i*2+1]])});$('p',PR).textContent=c[4];PR.classList.add('on');enquadra()}
$('[data-inteira]',PR).onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!='true');enquadra(1)};
new ResizeObserver(()=>{if(PR.classList.contains('on'))enquadra()}).observe($('.palco',PR));

// Endereços: #aba, #aba/pessoa/x, #aba/doc/x, #aba/par/x+y, #aba/lugar/x, #aba/fonte/n. O botão voltar fecha o que estiver aberto.
let aba='';const nav=(t,k)=>{location.hash=`${aba}/${t}/${encodeURIComponent(k)}`},fecha=()=>{if(!PR.classList.contains('on'))return void(location.hash=aba);history.replaceState(null,'',`#${aba}/doc/${V.classList.contains('on')?cur.k:par[0]}`);rotear()};// da comparação, volta ao documento
function barras(){document.body.dataset.aba=aba;const ve=(id,s)=>$(id).hidden=!s,leque=aba=='arvore'&&modo=='leque',galeria=aba=='documentos'&&!$('#documentos').classList.contains('rol');
 ve('#modo',aba=='arvore');ve('#ger',leque&&GMAX>1);ve('#anos',aba=='lugares');ve('#visao',aba=='documentos');ve('#fatos',aba=='tempo');ve('#baixar',aba=='historia'&&top==self);ve('#zoom',leque||galeria||aba=='tempo'||aba=='lugares');ve('#cheio',!$('#zoom').hidden);if(zg[aba])mostra(zg[aba])}
const mostra=v=>$('#zoom output').textContent=Math.round(v*100)+'%';
function rotear(){const [a,t,q]=decodeURIComponent(location.hash.slice(1)).split('/'),n=['arvore','documentos','tempo','lugares','historia'].includes(a)?a:'arvore';
 if(n!=aba){aba=n;$$('.tela').forEach(s=>s.classList.toggle('on',s.id==n));$$('#abas button').forEach(b=>b.dataset.a==n?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));barras();dica.style.opacity=0;if(n=='arvore')cabeA();if(n=='lugares')vaiMapa()}
 if(t!='doc'&&t!='par')V.classList.remove('on');PR.classList.remove('on');if(!['pessoa','lugar','fonte','conte','lado'].includes(t)){PN.classList.remove('on');naTela='';marca()}
 if(t=='doc'&&D[q])doc(q);if(t=='par'){const c=C.find(c=>c[0]+'+'+c[2]==q);if(c)compara(c)}if(t=='pessoa'&&P[q]&&abre(q))pessoa(q);if(t=='lugar'&&L[q]){if(!FATOS[q].some(f=>doRamo(f.k)))poeRamo('');if(!FATOS[q].some(f=>doRamo(f.k)))return recomeca(TODA);lugar(q)}if(t=='fonte'&&F[q])fonte(q);if(t=='conte')acrescentar();if(t=='lado'&&casa)lado()}
addEventListener('hashchange',rotear);
$$('#abas button').forEach(b=>b.onclick=()=>location.hash=b.dataset.a);$('#baixar button').onclick=()=>print();
$$('#zoom button,#cheio button').forEach(b=>b.onclick=()=>{const z=+b.dataset.z;if(zg[aba])return zoomG(z);z?(aba=='lugares'?pL:pA).perto(z):aba=='lugares'?vaiMapa(1):cabeA(1)});
document.addEventListener('click',e=>{const x=e.target.closest('[data-pessoa],[data-doc],[data-par],[data-lugar],[data-fonte],[data-fecha]');if(!x)return;const d=x.dataset;if(d.fecha!=null)return fecha();if(B.classList.contains('on'))fechaB();origem=d.doc&&$('img[src*=mini]',x);secao=d.pessoa&&!x.closest('#painel')?'vida':secao;d.pessoa?nav('pessoa',d.pessoa):d.doc?nav('doc',d.doc):d.par?nav('par',d.par):d.fonte?nav('fonte',d.fonte):nav('lugar',d.lugar)});
let larguraAnt=innerWidth;addEventListener('resize',()=>{if(aba=='arvore'&&modo=='leque')cabeA();if(aba=='lugares'){cancelAnimationFrame(pL.q);vaiMapa();if(abertoL)centraL(abertoL,0)}});

// Busca
const B=$('#busca'),bi=$('input',B),ul=$('ul',B),lim=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();let sel=0,antes;
const IDX=[...Object.keys(P).filter(abre).map(k=>({n:nome(k),s:[parente(k),P[k].y].filter(Boolean).join(' · '),a:`data-pessoa="${k}"`,i:av(k)})),...Object.keys(IRMAOS).filter(k=>abre(k)||PAIS[k].some(abre)).flatMap(k=>IRMAOS[k].map(i=>({n:i[0],s:['Irmãos de '+nome(k),i[1]].filter(Boolean).join(' · '),t:(i[2]||'').replace(CIT,''),a:`data-pessoa="${abre(k)?k:PAIS[k].find(abre)}" data-familia`,i:avIrmao(i,k)}))),...docs.map(k=>({n:D[k].t,s:'Documento · '+D[k].d,a:`data-doc="${k}"`,i:`<span class="av">D</span>`})),...Object.keys(L).map(k=>({n:k,s:'Lugar · '+L[k][2],a:`data-lugar="${k}"`,i:`<span class="av">L</span>`}))];
const acha=()=>{const q=lim(bi.value).split(/\s+/).filter(Boolean),r=IDX.filter(x=>q.every(w=>lim(x.n+' '+x.s+' '+(x.t||'')).includes(w))).slice(0,q.length?40:8);sel=0;ul.innerHTML=r.length?r.map((x,i)=>`<li><button class="lin" ${x.a} aria-selected="${!i}">${x.i}<span><b>${x.n}</b><small>${x.s}</small></span></button></li>`).join(''):`<li class="lin"><small>Nada encontrado. Tente só o primeiro nome ou o sobrenome.</small></li>`};
const abreB=()=>{antes=document.activeElement;B.classList.add('on');bi.value='';acha();bi.focus()},fechaB=()=>{B.classList.remove('on');antes?.focus?.()};
$('#lupa button').onclick=abreB;bi.oninput=acha;B.addEventListener('click',e=>{if(e.target==B)fechaB();if(e.target.closest('[data-familia]'))secao='familia'});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='k'){e.preventDefault();return B.classList.contains('on')?fechaB():abreB()}
 if(B.classList.contains('on')){const b=$$('button',ul);if(e.key=='Escape')fechaB();if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();sel=(sel+(e.key=='ArrowDown'?1:-1)+b.length)%b.length;b.forEach((x,i)=>x.setAttribute('aria-selected',i==sel));b[sel]?.scrollIntoView({block:'nearest'})}if(e.key=='Enter'&&document.activeElement==bi)b[sel]?.click();return}
 if(e.key=='Escape'&&location.hash.includes('/'))fecha();if(V.classList.contains('on')&&!PR.classList.contains('on')){if(e.key=='ArrowLeft')passa(-1);if(e.key=='ArrowRight')passa(1)}
 if((e.key=='Enter'||e.key==' ')&&e.target.matches?.('.g[data-k],a[data-pessoa],a[data-fonte]')){e.preventDefault();const d=e.target.dataset;d.fonte?nav('fonte',d.fonte):nav('pessoa',d.pessoa)}});
poeGer(lembra('geracoes','')||GMAX);poeModo(modo);filtra();rotear();
{const k=lembra('mostra','');if(k){guarda('mostra','');setTimeout(()=>naArvore(k),60)}}

// Quem é você? Os irmãos de cada geração da linha direta. Meio-irmão fica de fora: só metade da árvore seria dele.
const QM=$('#quem'),grupos=Object.keys(PAIS).filter(k=>POS[k]?.g<4&&PAIS[k].every(Boolean)).sort((a,b)=>POS[a].g-POS[b].g||POS[b].ramo-POS[a].ramo);
// Quem já morreu não responde "sou eu": fica à parte, para os descendentes. Quem morreu criança não aparece.
const crianca=a=>{const m=/(\d{4})–(\d{4})/.exec(a||'');return m&&m[2]-m[1]<15};
// Ordem alfabética: ninguém vem antes por ser de um ramo ou de outro.
const gentes=grupos.flatMap(k=>[[nome(k),vivo(k)],...irmaos(k).filter(i=>!i[3]&&!/^Menin/.test(i[0])&&!crianca(i[1])).map(i=>[i[0],!i[1]&&!i[2]&&!FALECIDOS.includes(i[0])])].map(([n,v])=>({n,v,eu:`${k}|${prim(n)}`,de:PAIS[k].map(q=>prim(nome(q)))})))
 .concat(SOBRINHOS.flatMap(([k,pai,,par,fs])=>fs.map(n=>({n,v:true,eu:`${k}|${n}|${pai}`,de:[pai,par].filter(Boolean)})))).sort((a,b)=>a.n.localeCompare(b.n,'pt'));
const nomes=v=>`<div class="nomes">${gentes.filter(g=>g.v==v).map(g=>`<button data-eu="${g.eu}"><b>${g.n}</b><small>de ${juntas(g.de)}</small></button>`).join('')}</div>`;
$('#nomes').innerHTML=nomes(true)+`<details><summary>Quem já faleceu e gerações mais antigas${ic('baixo')}</summary>${nomes(false)}</details>`;
$('#falta').innerHTML=entrar();
function pergunta(){QM.hidden=false;$('.x',QM).hidden=!aparelho();QM.scrollTop=0;$('h1',QM).focus()}
$('input',QM).oninput=e=>{const q=lim(e.target.value.trim());$$('[data-eu]',$('#nomes')).forEach(b=>b.hidden=!lim($('b',b).textContent).includes(q));const d=$('details',QM);d.open=!!q;d.hidden=!$('[data-eu]:not([hidden])',d);$('.vazio',QM).hidden=!!$('[data-eu]:not([hidden])',$('#nomes'))};
QM.onclick=e=>{if(e.target.closest('[data-falta]'))$('#falta').scrollIntoView({behavior:calmo?'auto':'smooth',block:'center'});const b=e.target.closest('[data-eu]');if(e.target.closest('.x')){QM.hidden=true;$('#marca select').focus()}if(!b)return;aparelho(b.dataset.eu);history.replaceState(null,'','#arvore');recomeca()};
QM.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape'&&aparelho())QM.hidden=true};
// Quem chega por um link que já aponta algo vê primeiro o que lhe mandaram
if(!aparelho()&&!location.hash.includes('/'))pergunta();
