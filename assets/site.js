const $=s=>document.querySelector(s);
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const url=u=>/^https?:\/\//i.test(u||"")?esc(u):"";
const link=(u,l)=>url(u)?`<a href="${url(u)}" target="_blank" rel="noopener">${l} →</a> `:"";
const paras=t=>String(t||"").split(/\n\s*\n/).filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join("");
const fmt=d=>{const x=new Date(d);return isNaN(x)?"":x.toLocaleDateString("en-GB",{year:"numeric",month:"short",day:"numeric"})};
const by=a=>[...(a||[])].sort((x,y)=>(y.date||"").localeCompare(x.date||""));
const draft=location.search.includes("preview")&&localStorage.getItem("portfolio_draft");
(draft?Promise.resolve(JSON.parse(draft)):fetch("data/content.json",{cache:"no-store"}).then(r=>r.json())).then(render);
function sec(id,title,items,fn){$("#"+id).innerHTML=`<div class="wrap"><h2>${title}</h2>`+(items.length?`<div class="grid">${items.map(fn).join("")}</div>`:`<p class="empty">Content will be added soon.</p>`)+`</div>`}
function render(d){
 const p=d.profile||{};
 document.title=(p.name||"Portfolio")+" — Portfolio";
 $("#brand").textContent=p.name||"Portfolio";
 $("#hero").innerHTML=`<div class="eyebrow">${esc(p.title)}</div><h1>${esc(p.name)}</h1><p>${esc(p.tagline)}</p>`;
 $("#about").innerHTML=`<div class="wrap"><h2>About</h2>${paras(p.about)}<p>${p.email?`<a href="mailto:${esc(p.email)}">${esc(p.email)}</a> · `:""}${link(p.github,"GitHub")}${link(p.linkedin,"LinkedIn")}</p></div>`;
 sec("projects","Projects",by(d.projects),x=>`<div class="card"><h3>${esc(x.title)}</h3><div class="meta">${fmt(x.date)}</div><p>${esc(x.description)}</p>${String(x.tech||"").split(",").map(t=>t.trim()).filter(Boolean).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}<p>${link(x.link,"View project")}</p></div>`);
 sec("certificates","Certificates",by(d.certificates),x=>`<div class="card"><h3>${esc(x.title)}</h3><div class="meta">${esc(x.issuer)} · ${fmt(x.date)}</div><p>${link(x.link,"View certificate")}</p></div>`);
 sec("competitions","Competitions",by(d.competitions),x=>`<div class="card"><h3>${esc(x.title)}</h3><div class="meta">${esc(x.organizer)} · ${fmt(x.date)}</div>${x.result?`<span class="tag">${esc(x.result)}</span>`:""}<p>${esc(x.description)}</p></div>`);
 sec("learning","Learning Progress",d.learning||[],x=>{const n=Math.max(0,Math.min(100,+x.progress||0));return `<div class="card"><h3>${esc(x.topic)}</h3><div class="bar"><i style="width:${n}%"></i></div><div class="meta">${n}% complete</div><p>${esc(x.notes)}</p></div>`});
 const S=by(d.stories);
 sec("stories","Stories &amp; Reflections",S,(x,i)=>`<div class="card"><span class="tag">${esc(x.category)}</span><h3>${esc(x.title)}</h3><div class="meta">${fmt(x.date)}</div><p>${esc(String(x.body||"").slice(0,150))}…</p><button class="alt" data-i="${i}">Read</button></div>`);
 $("#stories").onclick=e=>{const i=e.target.dataset.i;if(i==null)return;const x=S[i];$("#dbody").innerHTML=`<span class="tag">${esc(x.category)}</span><h2>${esc(x.title)}</h2><div class="meta">${fmt(x.date)} · ${esc(p.name)}</div><hr>${paras(x.body)}`;$("#dlg").showModal()};
 $("#foot").textContent=`© ${new Date().getFullYear()} ${p.name||""}`;
}
