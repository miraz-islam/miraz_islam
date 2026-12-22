const $=s=>document.querySelector(s),enc=new TextEncoder(),KEY="portfolio_draft",A=window.ADMIN||{};
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
async function hash(pw,salt){const k=await crypto.subtle.importKey("raw",enc.encode(pw),"PBKDF2",false,["deriveBits"]);return hex(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:enc.encode(salt),iterations:250000},k,256))}
const PROFILE=[["image","Profile picture","i"],["name","Full name"],["title","Title / affiliation"],["tagline","Tagline"],["about","About (blank line = new paragraph)","T"],["email","Email"],["github","GitHub URL (https://…)"],["linkedin","LinkedIn URL (https://…)"]];
const SCHEMA={
projects:{label:"Projects",f:[["title","Title"],["description","Description","t"],["tech","Technologies (comma separated)"],["link","Link (https://…)"],["date","Date","d"]]},
certificates:{label:"Certificates",f:[["title","Certificate title"],["issuer","Issued by"],["date","Date","d"],["link","Certificate link (https://…)"],["image","Certificate picture","i"]]},
competitions:{label:"Competitions",f:[["title","Competition"],["organizer","Organizer"],["date","Date","d"],["result","Result / role"],["description","Description","t"],["image","Competition picture (optional)","i"]]},
studies:{label:"Learned Topics",f:[["course","Course / subject"],["code","Course code (optional)"],["semester","Semester or year (for example 3rd Year, 1st Semester)"],["date","Date","d"],["topics","Topics covered (one per line)","t"],["notes","What I learned (summary)","T"],["link","Notes or resource link (https://…)"],["image","Picture (optional)","i"]]},
stories:{label:"Stories & Opinions",f:[["title","Title"],["category","Category","c"],["date","Date","d"],["body","Write here (blank line = new paragraph)","T"]]}};
let D,tab="profile",edit=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));return true}catch{alert("Browser storage is full. The latest changes are only in this tab. Download content.json before leaving or use smaller pictures.");return false}};
const GH=()=>{try{return JSON.parse(localStorage.gh_cfg||"{}")}catch{return{}}};
const guess=()=>{const o=location.hostname.split(".")[0],p=location.pathname.split("/")[1];return{owner:o,repo:p&&!p.includes(".")?p:o+".github.io",branch:"main"}};
async function publish(){
 if(tab=="publish"&&$("#f"))localStorage.gh_cfg=JSON.stringify(Object.fromEntries(new FormData($("#f"))));
 save();const c={...guess(),...GH()};
 if(!c.token)return alert("Add your GitHub access token in the Publish tab first.");
 const api=`https://api.github.com/repos/${c.owner}/${c.repo}/contents/data/content.json`,h={Authorization:"Bearer "+c.token,Accept:"application/vnd.github+json"};
 try{
  let n=0;
  const pictures=[["profile",D.profile]];
  for(const [key,section] of Object.entries(SCHEMA)){
   if(section.f.some(field=>field[2]==="i")){
    for(const item of D[key]||[])pictures.push([key,item]);
   }
  }
  for(const [k,it] of pictures){
   if(String(it.image||"").startsWith("data:")){
    const name=`images/${k}-${Date.now()}-${n++}.jpg`;
    const u=await fetch(`https://api.github.com/repos/${c.owner}/${c.repo}/contents/${name}`,{method:"PUT",headers:h,body:JSON.stringify({message:"Add image",content:it.image.split(",")[1],branch:c.branch})});
    if(!u.ok)throw new Error("Picture upload failed ("+u.status+"). Check the token permissions.");
    it.image=name;save();
   }}
  const r=await fetch(api+"?ref="+encodeURIComponent(c.branch),{headers:h,cache:"no-store"});
  if(!r.ok&&r.status!=404)throw new Error("Could not read the repository ("+r.status+"). Check the username, repository, branch and token.");
  const sha=r.ok?(await r.json()).sha:undefined;
  const w=await fetch(api,{method:"PUT",headers:h,body:JSON.stringify({message:"Update content from admin panel",content:btoa(unescape(encodeURIComponent(JSON.stringify(D,null,2)))),branch:c.branch,sha})});
  if(!w.ok)throw new Error("Publish failed ("+w.status+"): "+((await w.json()).message||""));
  alert("Published. Your site updates in about a minute.");
 }catch(e){alert(e.message)}
}
function gate(){
 const g=$("#gate");
 if(!A.hash){
  g.innerHTML=`<div class="login"><h2>Set your admin password</h2><p class="meta">First-time setup. Choose a long, unique password (12+ characters).</p><form id="s"><label>New password</label><input type="password" id="p1" autocomplete="new-password"><label>Repeat password</label><input type="password" id="p2" autocomplete="new-password"><p><button>Generate</button></p></form><div id="out"></div></div>`;
  $("#s").onsubmit=async e=>{e.preventDefault();const a=$("#p1").value;if(a.length<12||a!==$("#p2").value)return $("#out").innerHTML='<p class="meta">Passwords must match and be at least 12 characters.</p>';
   const s=hex(crypto.getRandomValues(new Uint8Array(16)));
   $("#out").innerHTML=`<p class="meta">Replace the contents of <b>assets/config.js</b> with this line, then commit and push:</p><textarea rows="4" readonly>window.ADMIN={salt:"${s}",hash:"${await hash(a,s)}"};</textarea>`};
  return}
 if(sessionStorage.ok)return start();
 g.innerHTML=`<div class="login"><h2>Admin login</h2><form id="l"><label>Password</label><input type="password" id="pw" autocomplete="current-password"><p><button>Log in</button> <span id="err" class="meta"></span></p></form></div>`;
 $("#l").onsubmit=async e=>{e.preventDefault();if(await hash($("#pw").value,A.salt)===A.hash){sessionStorage.ok=1;start()}else{await new Promise(r=>setTimeout(r,1500));$("#err").textContent="Incorrect password."}};
}
async function start(){
 $("#gate").classList.add("hide");$("#app").classList.remove("hide");
 const dr=localStorage.getItem(KEY);
 D=dr?JSON.parse(dr):await (await fetch("data/content.json",{cache:"no-store"})).json();
 delete D.learning;D.profile=D.profile||{};for(const k in SCHEMA)D[k]=D[k]||[];
 view();
}
function input([k,l,t],v){const val=esc(v??"");
 const el=t=="t"||t=="T"?`<div class="tb"><button type="button" class="alt sm" data-fmt="**">Bold</button><button type="button" class="alt sm" data-fmt="*">Italic</button><span class="meta">Select text, then click</span></div><textarea name="${k}" rows="${t=="T"?12:4}">${val}</textarea>`
 :t=="i"?`<div data-picture>
  <input type="file" accept="image/*" data-img aria-label="${esc(l)}">
  <input type="hidden" name="${k}" value="${val}">
  <img ${v?`src="${val}"`:"hidden"} alt="Picture preview" style="max-width:min(220px,100%);display:block;margin-top:8px">
  <button type="button" class="alt sm" data-rmimg style="margin-top:8px"${v?"":" hidden"}>Remove picture</button>
  <span class="meta" role="status"></span>
 </div>`
 :t=="c"?`<select name="${k}">${["Story","Opinion","Observation"].map(o=>`<option${o==v?" selected":""}>${o}</option>`).join("")}</select>`
 :`<input name="${k}" value="${val}" type="${t=="d"?"date":t=="n"?"number":"text"}"${t=="n"?' min="0" max="100"':""}>`;
 return `<label>${esc(l)}</label>${el}`}
function view(){
 const tabs=[["profile","Profile"],...Object.entries(SCHEMA).map(([k,v])=>[k,v.label]),["publish","Publish"]];
 let h=`<div class="tabs">${tabs.map(([k,l])=>`<button data-tab="${k}" class="${k==tab?"on":""}">${l}</button>`).join("")}</div>`;
 if(tab=="publish"){
  const c={...guess(),...GH()};
  h+=`<p class="meta">One-time setup: on GitHub open Settings, Developer settings, Personal access tokens, Fine-grained tokens, Generate new token. Choose this repository only, set Contents to Read and write, set an expiry, then paste the token below. It is saved only in this browser, never in your repository.</p><form id="f">${[["owner","GitHub username"],["repo","Repository name"],["branch","Branch"]].map(x=>input(x,c[x[0]])).join("")}<label>Access token</label><input name="token" type="password" value="${esc(c.token||"")}" autocomplete="off"><p><button>Save settings</button> <button type="button" class="alt" data-act="publish">Publish now</button> <button type="button" class="alt" data-act="notoken">Remove saved token</button></p></form>`;
 }else if(tab=="profile"||edit!==null){
  const P=tab=="profile",f=P?PROFILE:SCHEMA[tab].f,o=P?D.profile:(edit>=0?D[tab][edit]:{});
  h+=`<form id="f">${f.map(x=>input(x,o[x[0]])).join("")}<p><button>Save</button> ${P?"":'<button type="button" class="alt" data-cancel>Cancel</button>'}</p></form>`;
 }else{
  const L=D[tab];h+=`<p><button data-add>+ Add new</button></p>`+(L.length?L.map((it,i)=>`<div class="row"><span>${esc(it.title||it.course)}</span><span><button class="alt" data-edit="${i}">Edit</button> <button class="del" data-del="${i}">Delete</button></span></div>`).join(""):`<p class="empty">Nothing added yet.</p>`);
 }
 $("#panel").innerHTML=h;
}
document.addEventListener("submit",e=>{if(e.target.id!="f")return;e.preventDefault();
 if(e.target.querySelector("[data-img]:disabled"))return;
 const o=Object.fromEntries(new FormData(e.target));if("progress"in o)o.progress=Math.max(0,Math.min(100,+o.progress||0));
 if(tab=="publish"){localStorage.gh_cfg=JSON.stringify(o);alert("Publish settings saved.");return}
 if(tab=="profile")D.profile=o;else if(edit>=0)D[tab][edit]=o;else D[tab].push(o);
 edit=null;const saved=save();view();if(saved)alert("Saved to draft. Use Publish to GitHub or download content.json.")});
document.addEventListener("click",e=>{const t=e.target.dataset;
 if(t.tab){tab=t.tab;edit=null;view()}
 else if("add"in t){edit=-1;view()}else if(t.edit){edit=+t.edit;view()}else if("cancel"in t){edit=null;view()}
 else if(t.del&&confirm("Delete this entry?")){D[tab].splice(+t.del,1);save();view()}
 else if(t.act=="export"){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(D,null,2)],{type:"application/json"}));a.download="content.json";a.click()}
 else if(t.act=="import")$("#file").click();
 else if(t.act=="preview")window.open("index.html?preview=1");
 else if(t.act=="discard"&&confirm("Discard the draft and reload the published content?")){localStorage.removeItem(KEY);start()}
 else if(t.fmt){const ta=e.target.closest(".tb").nextElementSibling,m=t.fmt,s=ta.selectionStart,f=ta.selectionEnd;ta.value=ta.value.slice(0,s)+m+ta.value.slice(s,f)+m+ta.value.slice(f);ta.focus();ta.setSelectionRange(s+m.length,f+m.length)}
 else if("rmimg"in t)setPicture(e.target.closest("[data-picture]"),"");
 else if(t.act=="publish")publish();
 else if(t.act=="notoken"){const c=GH();delete c.token;localStorage.gh_cfg=JSON.stringify(c);view()}
 else if(t.act=="logout"){sessionStorage.clear();location.reload()}});
$("#file").onchange=async e=>{try{D=JSON.parse(await e.target.files[0].text());save();view()}catch{alert("Invalid JSON file.")}};

function setPicture(box,src){
 const preview=box.querySelector("img");
 box.querySelector('input[type="hidden"]').value=src;
 if(src)preview.src=src;
 else{
  box.querySelector("[data-img]").value="";
  preview.removeAttribute("src");
 }
 preview.hidden=box.querySelector("[data-rmimg]").hidden=!src;
}

async function shrink(file){
 const img=new Image(),url=URL.createObjectURL(file);
 try{
  img.src=url;
  await img.decode();
  const scale=Math.min(1,1100/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
  canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#fff";
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(img,0,0,canvas.width,canvas.height);
  return canvas.toDataURL("image/jpeg",.8);
 }finally{URL.revokeObjectURL(url)}
}

document.addEventListener("change",async e=>{
 const input=e.target;
 if(!input.matches("[data-img]")||!input.files[0])return;
 const box=input.closest("[data-picture]"),status=box.querySelector('[role="status"]');
 const submit=input.form.querySelector("button:not([type])"),remove=box.querySelector("[data-rmimg]");
 const file=input.files[0];
 input.disabled=submit.disabled=remove.disabled=true;
 status.textContent="Preparing picture…";
 try{
  setPicture(box,await shrink(file));
 }catch{
  input.value="";
  if(box.isConnected)alert("This picture could not be read. Try a JPG or PNG file.");
 }finally{
  input.disabled=submit.disabled=remove.disabled=false;
  status.textContent="";
 }
});
gate();
