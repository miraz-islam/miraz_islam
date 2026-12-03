const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const url=u=>/^https?:\/\//i.test(u||"")?esc(u):"";
const link=(u,l)=>url(u)?`<a href="${url(u)}" target="_blank" rel="noopener">${l}</a> `:"";
const im=u=>/^(images\/|data:image\/|https?:\/\/)/i.test(u||"")?esc(u):"";
const paras=t=>String(t||"").split(/\n\s*\n/).filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join("");
const dt=(d,o)=>{const x=new Date(d);return isNaN(x)?"":x.toLocaleDateString("en-GB",o)};
const fmt=d=>dt(d,{year:"numeric",month:"short",day:"numeric"}),ym=d=>dt(d,{year:"numeric",month:"short"});
const by=a=>[...(a||[])].sort((x,y)=>(y.date||"").localeCompare(x.date||""));
const draft=location.search.includes("preview")&&localStorage.getItem("portfolio_draft");
(draft?Promise.resolve(JSON.parse(draft)):fetch("data/content.json",{cache:"no-store"}).then(r=>r.json())).then(render);
function sec(id,title,items,fn,pre="",cls="grid"){$("#"+id).innerHTML=`<div class="wrap"><h2>${title}</h2>${pre}`+(items.length?`<div class="${cls}">${items.map(fn).join("")}</div>`:`<p class="empty">Content will be added soon.</p>`)+`</div>`}
function wave(cv){
 const x=cv.getContext("2d");let W,H,m=.55,t=0;
 const fit=()=>{const r=devicePixelRatio||1;W=cv.clientWidth;H=cv.clientHeight;cv.width=W*r;cv.height=H*r;x.setTransform(r,0,0,r,0,0)};fit();addEventListener("resize",fit);
 cv.parentElement.addEventListener("pointermove",e=>{const b=cv.getBoundingClientRect();m=Math.max(.2,Math.min(1.5,1.5-(e.clientY-b.top)/b.height*1.2))});
 function draw(){
  x.clearRect(0,0,W,H);const c=getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
  [[.3,1,.9],[.2,1.6,.5],[.12,2.4,.3]].forEach(([a,k,o],i)=>{
   x.beginPath();
   for(let px=0;px<=W;px+=3){
    const u=px/W*7+t*k;
    const y=H/2+Math.sin(u*2.1+i)*Math.sin(u*.6)*H*a*m*(.7+.3*Math.sin(u*.35))+Math.sin(u*11+i*2)*H*.018*m;
    px?x.lineTo(px,y):x.moveTo(px,y)}
   x.strokeStyle=c;x.globalAlpha=o;x.lineWidth=i?1:1.8;x.stroke()});
  t+=.014;if(!RM)requestAnimationFrame(draw)}
 draw()}
function render(d){
 const p=d.profile||{},P=by(d.projects),S=by(d.stories);
 document.title=(p.name||"Portfolio")+" — Portfolio";
 $("#brand").textContent=p.name||"Portfolio";
 $("#hero").innerHTML=`<h1>${esc(p.name)}</h1><p class="sub">${esc(p.title)}</p><p class="lead">${esc(p.tagline)}</p><p><a class="btn" href="#projects">View projects</a><a class="btn alt" href="#about">About me</a></p>`;
 [...$("#hero").children].forEach((el,i)=>el.style.animationDelay=i*.12+"s");
 wave($("#cv"));
 $("#about").innerHTML=`<div class="wrap"><h2>About</h2>${paras(p.about)}<p>${p.email?`<a href="mailto:${esc(p.email)}">${esc(p.email)}</a> `:""}${link(p.github,"GitHub")}${link(p.linkedin,"LinkedIn")}</p></div>`;
 const tg=x=>String(x.tech||"").split(",").map(t=>t.trim()).filter(Boolean);
 const tags=[...new Set(P.flatMap(tg))].slice(0,10);
 const chips=tags.length>1?`<div class="chips"><button class="chip on" data-f="">All</button>${tags.map(t=>`<button class="chip" data-f="${esc(t.toLowerCase())}">${esc(t)}</button>`).join("")}</div>`:"";
 sec("projects","Projects",P,x=>`<article class="proj" data-t="${esc(tg(x).join("|").toLowerCase())}"><h3>${esc(x.title)}</h3><div class="meta">${fmt(x.date)}</div><p>${esc(x.description)}</p>${tg(x).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}<p>${link(x.link,"View project")}</p></article>`,chips);
 $("#projects").onclick=e=>{const f=e.target.dataset.f;if(f==null)return;$$("#projects .chip").forEach(b=>b.classList.toggle("on",b===e.target));$$("#projects .proj").forEach(c=>c.hidden=!!f&&!(c.dataset.t||"").split("|").includes(f))};
 const tl=(id,title,items,sub)=>sec(id,title,items,x=>`<div class="it"><time>${ym(x.date)}</time><div><h3>${esc(x.title)}</h3><div class="meta">${esc(x[sub])}</div>${x.result?`<span class="tag">${esc(x.result)}</span>`:""}${x.description?`<p>${esc(x.description)}</p>`:""}${im(x.image)?`<img class="th" src="${im(x.image)}" alt="${esc(x.title)}" loading="lazy">`:""}<p>${link(x.link,"View certificate")}</p></div></div>`,"","tl");
 tl("certificates","Certificates",by(d.certificates),"issuer");
 tl("competitions","Competitions",by(d.competitions),"organizer");
 const St=by(d.studies),G={};St.forEach(x=>(G[x.semester||"Other"]??=[]).push(x));
 $("#learning").innerHTML=`<div class="wrap"><h2>Learned topics</h2>`+(St.length?Object.entries(G).map(([s,a])=>`<h3 class="sem">${esc(s)}</h3><div class="grid">${a.map(x=>`<article class="proj">${x.code?`<span class="tag">${esc(x.code)}</span>`:""}<h3>${esc(x.course)}</h3><div class="meta">${fmt(x.date)}</div>${x.topics?`<ul class="tp">${String(x.topics).split(/\n/).map(l=>l.trim()).filter(Boolean).map(l=>`<li>${esc(l)}</li>`).join("")}</ul>`:""}${x.notes?paras(x.notes):""}${im(x.image)?`<img class="th" src="${im(x.image)}" alt="${esc(x.course)}" loading="lazy">`:""}<p>${link(x.link,"Notes and resources")}</p></article>`).join("")}</div>`).join(""):`<p class="empty">Content will be added soon.</p>`)+`</div>`;
 sec("stories","Stories and reflections",S,(x,i)=>`<button class="st" data-i="${i}"><span class="meta">${esc(x.category)}, ${fmt(x.date)}</span><h3>${esc(x.title)}</h3><p>${esc(String(x.body||"").slice(0,180))}…</p></button>`,"","stl");
 $("#stories").onclick=e=>{const b=e.target.closest(".st");if(!b)return;const x=S[b.dataset.i];$("#dbody").innerHTML=`<span class="tag">${esc(x.category)}</span><h2>${esc(x.title)}</h2><div class="meta">${fmt(x.date)}, ${esc(p.name)}</div><hr>${paras(x.body)}`;$("#dlg").showModal()};
 $("#foot").textContent=`© ${new Date().getFullYear()} ${p.name||""}`;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.3});
 $$(".lr").forEach(el=>io.observe(el));
 const links=$$("#links a[href^='#']");
 const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle("act",a.getAttribute("href")=="#"+e.target.id))}),{rootMargin:"-45% 0px -50% 0px"});
 $$("section").forEach(s=>so.observe(s));
}
addEventListener("scroll",()=>{$("#prog").style.width=scrollY/(document.documentElement.scrollHeight-innerHeight)*100+"%"},{passive:true});
$("#theme").onclick=()=>{const r=document.documentElement,n=r.dataset.theme=="dark"?"light":"dark";r.dataset.theme=n;try{localStorage.theme=n}catch{}};
document.addEventListener("click",e=>{const i=e.target.closest("img.th");if(!i)return;$("#dbody").innerHTML=`<img src="${i.src}" alt="${esc(i.alt)}" style="max-width:100%;height:auto"><p class="meta">${esc(i.alt)}</p>`;$("#dlg").showModal()});
