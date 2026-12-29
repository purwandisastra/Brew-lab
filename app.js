const $=s=>document.querySelector(s);
const steps=[
 {title:"Bloom",time:0,at:"0:00",instruction:"Pour 45 g. Gently swirl, lalu tunggu sampai 0:40."},
 {title:"Pour 2",time:40,at:"0:40",instruction:"Tuang perlahan hingga total 120 g dengan gerakan melingkar kecil."},
 {title:"Pour 3",time:75,at:"1:15",instruction:"Lanjutkan hingga 180 g. Jaga permukaan coffee bed tetap rata."},
 {title:"Final pour",time:110,at:"1:50",instruction:"Tuang hingga total 240 g, lalu lakukan swirl lembut."},
 {title:"Drawdown",time:140,at:"2:20",instruction:"Biarkan air turun. Target total seduh sekitar 2:30–3:15."}
];
$("#steps").innerHTML=steps.map((s,i)=>`<div class="step"><div class="step-no">0${i+1}</div><div><b>${s.title}</b><p>${s.instruction}</p></div><time>${s.at}</time></div>`).join("");
let page="home",elapsed=0,running=false,interval=null,current=0;
function showPage(id){page=id;document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===id));window.scrollTo(0,0)}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
function updateTimer(){const m=Math.floor(elapsed/60),s=elapsed%60;$("#timerDisplay").textContent=`${m}:${String(s).padStart(2,"0")}`;let idx=0;for(let i=0;i<steps.length;i++){if(elapsed>=steps[i].time)idx=i}current=idx;$("#stepCount").textContent=`STEP ${idx+1} / ${steps.length}`;$("#timerTitle").textContent=steps[idx].title;$("#timerInstruction").textContent=steps[idx].instruction}
function pause(){running=false;clearInterval(interval);interval=null;$("#toggleTimer").textContent="Resume"}
$("#toggleTimer").addEventListener("click",()=>{if(running){pause();return}running=true;$("#toggleTimer").textContent="Pause";interval=setInterval(()=>{elapsed++;updateTimer()},1000)});
$("#nextStep").addEventListener("click",()=>{let next=steps.find(s=>s.time>elapsed);elapsed=next?next.time:elapsed+1;updateTimer();});
$("#resetTimer").addEventListener("click",()=>{pause();elapsed=0;current=0;$("#toggleTimer").textContent="Start";updateTimer()});
$("#startBrew").addEventListener("click",()=>{showPage("timer");pause();elapsed=0;$("#toggleTimer").textContent="Start";updateTimer()});
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function getEntries(){try{return JSON.parse(localStorage.getItem("brewlab-journal")||"[]")}catch{return[]}}
function renderJournal(){const entries=getEntries();$("#journalList").innerHTML=entries.length?entries.map(e=>`<article class="journal-entry"><b>${escapeHTML(e.bean||"Unnamed coffee")}</b><small> · ${"★".repeat(e.rating)}${"☆".repeat(5-e.rating)} · ${e.date}</small><p>${escapeHTML([e.process,e.notes].filter(Boolean).join(" — ")||"No tasting note")}</p></article>`).join(""):'<div class="empty">Belum ada catatan. Seduh kopi pertamamu dan simpan hasilnya di sini.</div>'}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("#saveNote").addEventListener("click",()=>{const entries=getEntries();entries.unshift({bean:$("#bean").value.trim(),process:$("#process").value.trim(),rating:Number($("#rating").value),notes:$("#notes").value.trim(),date:new Date().toLocaleDateString("id-ID")});localStorage.setItem("brewlab-journal",JSON.stringify(entries.slice(0,50)));$("#bean").value="";$("#process").value="";$("#notes").value="";renderJournal();toast("Tasting note saved")});
$("#installHint").addEventListener("click",()=>toast("Di Safari: Share → Add to Home Screen"));
renderJournal();updateTimer();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
