"use strict";
/* ============================================================
   FORGE.JS · utilidades de la casa ATANOR
   Todo vive en localStorage. Sin servidor. Sin cuenta.
   ============================================================ */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const dkey = (d=new Date()) => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const fromKey = k => { const [y,m,d]=k.split("-").map(Number); return new Date(y,m-1,d); };
const fmtDate = ts => new Date(ts).toLocaleDateString("es-MX",{day:"numeric",month:"short",year:"numeric"});
const fmtKey = k => fromKey(k).toLocaleDateString("es-MX",{weekday:"long",day:"numeric",month:"long"});
const addDays = (k,n) => { const d=fromKey(k); d.setDate(d.getDate()+n); return dkey(d); };
const todayK = () => dkey(new Date());
const yesterK = () => addDays(todayK(),-1);
const daysBetween = (k1,k2) => Math.round((fromKey(k2)-fromKey(k1))/864e5);
const fmtMoney = n => "$"+Number(n).toLocaleString("es-MX",{maximumFractionDigits:0});

/* almacén: makeStore("atanor.habito.v1", {...defaults}) → {S, save} */
function makeStore(key, defaults){
  let S;
  try{ S = Object.assign(JSON.parse(JSON.stringify(defaults)), JSON.parse(localStorage.getItem(key)||"{}")); }
  catch(e){ S = JSON.parse(JSON.stringify(defaults)); }
  const save = () => localStorage.setItem(key, JSON.stringify(S));
  return {S, save};
}

/* racha: días consecutivos hasta hoy (o ayer si hoy aún no) sobre un Set de claves-día */
function streakOf(daysSet){
  if(!daysSet.size) return 0;
  let n=0, d = daysSet.has(todayK()) ? todayK() : yesterK();
  while(daysSet.has(d)){ n++; d = addDays(d,-1); }
  return n;
}

/* pestañas: <button class="room" data-room="x"> + <section class="panel" id="panel-x"> */
function initRooms(onShow){
  document.querySelectorAll(".room").forEach(t=>{
    t.addEventListener("click", ()=>{
      document.querySelectorAll(".room").forEach(x=>x.classList.toggle("active", x===t));
      document.querySelectorAll("section.panel").forEach(x=>x.classList.remove("active"));
      const p = document.getElementById("panel-"+t.dataset.room);
      if(p) p.classList.add("active");
      window.scrollTo({top:0});
      if(onShow) onShow(t.dataset.room);
    });
  });
}

/* cielo estrellado fijo */
function paintStars(){
  const svg = document.getElementById("stars");
  if(!svg) return;
  const W = innerWidth, H = innerHeight;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio","xMidYMid slice");
  const r=(a,b)=>a+Math.random()*(b-a);
  let h = "";
  for(let i=0;i<160;i++) h += `<circle cx="${r(0,W).toFixed(0)}" cy="${r(0,H).toFixed(0)}" r="${r(.5,1.4).toFixed(1)}" fill="#fff" opacity="${r(.12,.7).toFixed(2)}"/>`;
  for(let i=0;i<8;i++){
    const x=r(0,W), y=r(0,H), rr=r(3,6);
    h += `<path d="M ${x} ${y-rr} L ${x+rr*.28} ${y-rr*.28} L ${x+rr} ${y} L ${x+rr*.28} ${y+rr*.28} L ${x} ${y+rr} L ${x-rr*.28} ${y+rr*.28} L ${x-rr} ${y} L ${x-rr*.28} ${y-rr*.28} Z" fill="#fff" opacity="${r(.35,.7).toFixed(2)}"/>`;
  }
  svg.innerHTML = h;
}
paintStars();
