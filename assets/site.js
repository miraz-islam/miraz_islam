const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const url=u=>/^https?:\/\//i.test(u||"")?esc(u):"";
const link=(u,l)=>url(u)?`<a href="${url(u)}" target="_blank" rel="noopener">${l}</a> `:"";
const im=u=>/^(images\/|data:image\/|https?:\/\/)/i.test(u||"")?esc(u):"";
const ri=t=>esc(t).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\*(.+?)\*/g,"<em>$1</em>");
const paras=t=>String(t||"").split(/\n\s*\n/).filter(Boolean).map(p=>`<p>${ri(p)}</p>`).join("");
const dt=(d,o)=>{const x=new Date(d);return isNaN(x)?"":x.toLocaleDateString("en-GB",o)};
const fmt=d=>dt(d,{year:"numeric",month:"short",day:"numeric"}),ym=d=>dt(d,{year:"numeric",month:"short"});
const by=a=>[...(a||[])].sort((x,y)=>(y.date||"").localeCompare(x.date||""));
const draft=location.search.includes("preview")&&localStorage.getItem("portfolio_draft");
(draft?Promise.resolve(JSON.parse(draft)):fetch("data/content.json",{cache:"no-store"}).then(r=>r.json())).then(render);
const rail=h=>`<div class="rail"><button class="nv prev" aria-label="Previous">‹</button><div class="trk">${h}</div><button class="nv next" aria-label="Next">›</button></div>`;
function sec(id,title,items,fn,pre="",cls="grid"){const b=items.map(fn).join("");$("#"+id).innerHTML=`<div class="wrap"><h2>${title}</h2>${pre}`+(items.length?(cls=="rail"?rail(b):`<div class="${cls}">${b}</div>`):`<p class="empty">Content will be added soon.</p>`)+`</div>`}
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
 $("#hero").classList.toggle("hasme",!!im(p.image));$("#hero").innerHTML=`${im(p.image)?`<img class="me" src="${im(p.image)}" alt="${esc(p.name)}">`:""}<h1>${esc(p.name)}</h1><p class="sub">${esc(p.title)}</p><p class="lead">${esc(p.tagline)}</p><p><a class="btn" href="#projects">View projects</a><a class="btn alt" href="#about">About me</a></p>`;
 [...$("#hero").children].forEach((el,i)=>el.style.animationDelay=i*.12+"s");
 wave($("#cv"));
 $("#about").innerHTML=`<div class="wrap"><h2>About</h2>${paras(p.about)}<p>${p.email?`<a href="mailto:${esc(p.email)}">${esc(p.email)}</a> `:""}${link(p.github,"GitHub")}${link(p.linkedin,"LinkedIn")}</p></div>`;
 const tg=x=>String(x.tech||"").split(",").map(t=>t.trim()).filter(Boolean);
 const tags=[...new Set(P.flatMap(tg))].slice(0,10);
 const chips=tags.length>1?`<div class="chips"><button class="chip on" data-f="">All</button>${tags.map(t=>`<button class="chip" data-f="${esc(t.toLowerCase())}">${esc(t)}</button>`).join("")}</div>`:"";
 sec("projects","Projects",P,x=>`<article class="proj" data-t="${esc(tg(x).join("|").toLowerCase())}"><h3>${esc(x.title)}</h3><div class="meta">${fmt(x.date)}</div><p>${ri(x.description)}</p>${tg(x).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}<p>${link(x.link,"View project")}</p></article>`,chips,"rail");
 $("#projects").onclick=e=>{const f=e.target.dataset.f;if(f==null)return;$$("#projects .chip").forEach(b=>b.classList.toggle("on",b===e.target));$$("#projects .proj").forEach(c=>c.hidden=!!f&&!(c.dataset.t||"").split("|").includes(f));const t=$("#projects .trk");if(t){t.scrollTo({left:0});t.dispatchEvent(new Event("scroll"))}};
 const tl=(id,title,items,sub)=>sec(id,title,items,x=>`<article class="proj"><h3>${esc(x.title)}</h3><div class="meta">${esc(x[sub])}</div><div class="meta">${ym(x.date)}</div>${x.result?`<span class="tag">${esc(x.result)}</span>`:""}${x.description?`<p>${ri(x.description)}</p>`:""}${im(x.image)?`<img class="th" src="${im(x.image)}" alt="${esc(x.title)}" loading="lazy">`:""}<p>${link(x.link,"View certificate")}</p></article>`,"","rail");
 tl("certificates","Certificates",by(d.certificates),"issuer");
 tl("competitions","Competitions",by(d.competitions),"organizer");
 // Keep courses from the same semester together in one horizontal row.
 const semesters=new Map();
 for(const course of by(d.studies)){
  const semester=course.semester||"Other";
  if(!semesters.has(semester))semesters.set(semester,[]);
  semesters.get(semester).push(course);
 }
 const courses=[...semesters.values()].flat();
 const courseInfo=(x,full=false)=>{
  const topics=String(x.topics||"").split(/\n/).map(t=>t.trim()).filter(Boolean);
  const title=full?"h2":"h3";
  return `<div class="meta" style="color:var(--accent);font-weight:600;margin-bottom:6px">${esc(x.semester||"Other")}</div>
   <${title}>${esc(x.course)}</${title}>
   <div class="meta">${x.code?`<span class="tag">${esc(x.code)}</span> `:""}${fmt(x.date)}</div>
   ${topics.length?`<ul class="tp" style="display:flex;flex-wrap:wrap;list-style:none;padding:0">${topics.map(t=>`<li class="tag" style="font-size:.88rem">${ri(t)}</li>`).join("")}</ul>`:""}
   ${paras(x.notes)}
   ${full&&im(x.image)?`<img src="${im(x.image)}" alt="${esc(x.course)}" style="display:block;max-width:100%;height:auto;margin:1rem auto">`:""}`;
 };
 sec("learning","Learned topics",courses,(x,i)=>`
  <article class="proj" style="display:flex;flex-direction:column;min-width:0;height:20rem;overflow-wrap:anywhere">
   <div class="course-preview" style="flex:1;min-height:0;overflow:hidden">
    <div>
     ${im(x.image)?`<img class="th" src="${im(x.image)}" alt="${esc(x.course)}" loading="lazy" style="float:right;width:3.5rem;height:3.5rem;margin:0 0 6px 10px;object-fit:cover">`:""}
     ${courseInfo(x)}
    </div>
   </div>
   <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;border-top:1px solid var(--line);padding-top:10px;margin-top:10px;font-size:.85rem">
    <button class="alt sm" type="button" data-course="${i}" aria-haspopup="dialog" aria-label="See more about ${esc(x.course)}">See more</button>
    ${link(x.link,"Resources ↗")}
   </div>
  </article>`,"","rail");

 // Fade only previews that overflow, including after a resize or font change.
 const fadePreview=box=>{
  box.style.maskImage=box.scrollHeight>box.clientHeight+1
   ?"linear-gradient(black calc(100% - 2rem), transparent)":"none";
 };
 const observer=new ResizeObserver(entries=>{
  for(const {target} of entries)fadePreview(target.closest(".course-preview"));
 });
 $$("#learning .course-preview").forEach(box=>{
  observer.observe(box);
  observer.observe(box.firstElementChild);
 });
 $("#learning").onclick=e=>{
  const button=e.target.closest("[data-course]");
  if(!button)return;
  const x=courses[button.dataset.course],dialog=$("#dlg");
  const resource=link(x.link,"Notes and resources");
  $("#dbody").innerHTML=`<div style="overflow-wrap:anywhere">${courseInfo(x,true)}${resource?`<p>${resource}</p>`:""}</div>`;
  dialog.setAttribute("aria-label",x.course||"Course details");
  dialog.addEventListener("close",()=>dialog.removeAttribute("aria-label"),{once:true});
  dialog.showModal();
  dialog.scrollTop=0;
 };
 sec("stories","Stories and reflections",S,(x,i)=>`<button class="st" data-i="${i}"><span class="meta">${esc(x.category)}, ${fmt(x.date)}</span><h3>${esc(x.title)}</h3><p>${esc(String(x.body||"").replace(/\*+/g,"").slice(0,180))}…</p></button>`,"","stl");
 $("#stories").onclick=e=>{const b=e.target.closest(".st");if(!b)return;const x=S[b.dataset.i];$("#dbody").innerHTML=`<span class="tag">${esc(x.category)}</span><h2>${esc(x.title)}</h2><div class="meta">${fmt(x.date)}, ${esc(p.name)}</div><hr>${paras(x.body)}`;$("#dlg").showModal()};
 $("#foot").textContent=`© ${new Date().getFullYear()} ${p.name||""}`;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.3});
 $$(".lr").forEach(el=>io.observe(el));
 const links=$$("#links a[href^='#']");
 const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle("act",a.getAttribute("href")=="#"+e.target.id))}),{rootMargin:"-45% 0px -50% 0px"});
 $$("section").forEach(s=>so.observe(s));
 $$(".rail").forEach(initRail);
}
addEventListener("scroll",()=>{$("#prog").style.width=scrollY/(document.documentElement.scrollHeight-innerHeight)*100+"%"},{passive:true});
$("#theme").onclick=()=>{const r=document.documentElement,n=r.dataset.theme=="dark"?"light":"dark";r.dataset.theme=n;try{localStorage.theme=n}catch{}};
document.addEventListener("click",e=>{const i=e.target.closest("img.th");if(!i)return;$("#dbody").innerHTML=`<img src="${i.src}" alt="${esc(i.alt)}" style="max-width:100%;height:auto"><p class="meta">${esc(i.alt)}</p>`;$("#dlg").showModal()});

function initRail(r){
 const t=r.querySelector(".trk"),pv=r.querySelector(".prev"),nx=r.querySelector(".next");
 const learning=r.closest("#learning");
 if(learning)t.style.scrollPaddingInline=getComputedStyle(t).paddingLeft;
 const step=()=>learning&&t.children.length>1
  ?t.children[1].offsetLeft-t.children[0].offsetLeft
  :t.clientWidth*.8;
 const upd=()=>{pv.disabled=t.scrollLeft<4;nx.disabled=t.scrollLeft+t.clientWidth>=t.scrollWidth-4};
 pv.onclick=()=>t.scrollBy({left:-step()});nx.onclick=()=>t.scrollBy({left:step()});
 t.addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd);upd();
 let d=0,x0=0,s0=0,moved=0;
 t.addEventListener("pointerdown",e=>{if(e.pointerType!="mouse"||e.target.closest("a,button"))return;d=1;moved=0;x0=e.clientX;s0=t.scrollLeft});
 addEventListener("pointermove",e=>{if(!d)return;const dx=e.clientX-x0;if(Math.abs(dx)>4){moved=1;t.classList.add("drag")}t.scrollLeft=s0-dx});
 addEventListener("pointerup",()=>{d=0;t.classList.remove("drag")});
 t.addEventListener("click",e=>{if(moved){e.preventDefault();e.stopPropagation();moved=0}},true);
 if(RM)return;
 let p=0;
 setInterval(()=>{const b=r.getBoundingClientRect();if(p||document.hidden||(learning&&$("#dlg").open)||b.bottom<0||b.top>innerHeight||t.scrollWidth<=t.clientWidth+8)return;t.scrollLeft+t.clientWidth>=t.scrollWidth-4?t.scrollTo({left:0}):t.scrollBy({left:step()})},4500);
 ["mouseenter","focusin","touchstart"].forEach(n=>r.addEventListener(n,()=>p=1,{passive:true}));
 ["mouseleave","focusout"].forEach(n=>r.addEventListener(n,()=>p=0));
 r.addEventListener("touchend",()=>setTimeout(()=>p=0,6000),{passive:true});
}
