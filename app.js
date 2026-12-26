"use strict";
/* Muse Gainer – eigenständige GitHub-Pages-Version.
   Alle Daten bleiben lokal auf dem Gerät (localStorage). */
const LS_KEY = "museGainerV1";
const GROUPS = ["Brust","Rücken","Beine","Gluteus","Schultern","Bizeps","Trizeps","Unterarm","Bauchmuskeln","Ganzkörpertraining","Cardio","Dehnen"];
const GROUP_ICON = {"Brust":"🫁","Rücken":"🦅","Beine":"🦵","Gluteus":"🍑","Schultern":"🏔️","Bizeps":"💪","Trizeps":"🔱","Unterarm":"✊","Bauchmuskeln":"🧱","Ganzkörpertraining":"🔥","Cardio":"❤️","Dehnen":"🧘"};
const DAY_NAMES = ["Mo","Di","Mi","Do","Fr","Sa","So"];
const $ = (s, el=document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);
const fmtKg = (w) => w == null || w === "" ? "–" : String(w).replace(".", ",") + " kg";
const fmtDur = (sec) => Math.floor(sec/60) + ":" + String(Math.round(sec%60)).padStart(2,"0");
const todayIdx = () => (new Date().getDay() + 6) % 7; // Mo=0

function planEx(name, sets, reps, weight, linked=false){
  const cat = (window.CATALOG||[]).find(c => c.name === name) || {};
  return { id: uid(), name, group: cat.group||"", equipment: cat.equipment||"", image: cat.image||"",
           targetSets: sets, targetReps: reps, targetWeight: weight, restSeconds: 150, linkedWithNext: linked };
}
function seedState(){
  const torso = { id: uid(), name:"Torso", category:"Torso", weekdays:[0,3], exercises:[
    planEx("Latzug mit breitem Obergriff",2,10,77),
    planEx("Universal Lat-Pulldown Maschine",2,10,55),
    planEx("Rudern sitzend Kabelzug mit engem Griff",2,10,77),
    planEx("Umgekehrte Fliegende sitzend am Gerät (umgekehrter Griff)",2,10,100),
    planEx("Butterfly am Gerät",3,10,107),
    planEx("Brustpresse Maschine",2,10,77),
    planEx("Brustpresse Maschine einarmig",1,10,70),
    planEx("Einarmige Kabelzug-Fliegende stehend (obere Brust)",2,12,12.5),
    planEx("Seitenheben stehend mit Kurzhanteln",3,10,15,true),
    planEx("Langhantelrudern auf der Schrägbank",3,10,30),
    planEx("Kniende Bauchpresse am Kabelzug",2,15,54),
    planEx("Ab-Roller",2,15,null),
    planEx("Seitheben Kabelzug einarmig stehend",2,10,18),
  ]};
  const limbs = { id: uid(), name:"Limbs", category:"Limbs", weekdays:[1,4], exercises:[
    planEx("Beinbeuger Maschine sitzend",3,10,70),
    planEx("Beinstrecker Maschine",3,10,90),
    planEx("Senkrechtes Wadenheben Maschine",3,10,100),
    planEx("Trizeps Push Downs am Kabelzug einarmig",2,10,14.7,true),
    planEx("Bizeps Curls am Kabelzug beidarmig",2,10,17),
    planEx("Einarmige Trizeps-Extension am Kabelzug seitlich",2,10,12.5,true),
    planEx("Hammer Curls am Kabelzug - stehend",2,10,21.6),
    planEx("Trizeps Extension mit SZ-Stange liegend",2,10,20),
    planEx("Bizeps-Curls sitzend mit Innendrehung",2,10,12.5),
    planEx("Ab-Roller",2,15,null),
  ]};
  const histSets = {
    "Latzug mit breitem Obergriff":[[77,9],[77,8]],
    "Universal Lat-Pulldown Maschine":[[55,10],[55,9]],
    "Rudern sitzend Kabelzug mit engem Griff":[[77,12],[77,10]],
    "Umgekehrte Fliegende sitzend am Gerät (umgekehrter Griff)":[[100,10],[100,9]],
    "Butterfly am Gerät":[[120,13],[120,10],[120,8]],
    "Brustpresse Maschine":[[77,12],[84,9]],
    "Brustpresse Maschine einarmig":[[70,8]],
    "Einarmige Kabelzug-Fliegende stehend (obere Brust)":[[12.5,12],[14.7,10]],
    "Seitenheben stehend mit Kurzhanteln":[[15,12],[17.5,9],[17.5,8]],
    "Langhantelrudern auf der Schrägbank":[[30,12],[35,9],[30,10]],
    "Kniende Bauchpresse am Kabelzug":[[54,13],[54,10]],
    "Ab-Roller":[[null,12],[null,10]],
    "Seitheben Kabelzug einarmig stehend":[[18,12],[23,8]],
  };
  const historyWorkout = {
    id: uid(), title: "Torso",
    startedAt: "2026-12-24T09:35:00+01:00", finishedAt: "2026-12-24T11:38:00+01:00", notes: "",
    exercises: torso.exercises.map(pe => ({
      id: uid(), name: pe.name, group: pe.group, equipment: pe.equipment, image: pe.image,
      targetReps: pe.targetReps, targetWeight: pe.targetWeight, restSeconds: pe.restSeconds,
      linkedWithNext: pe.linkedWithNext, notes: "",
      sets: (histSets[pe.name]||[]).map(([w,r]) => ({ id: uid(), weight: w, reps: r, done: true }))
    }))
  };
  return {
    plans: [torso, limbs],
    history: [historyWorkout],
    active: null,
    customExercises: [],
    settings: { defaultRestSeconds: 150, autoStartTimer: true, soundOn: true }
  };
}
let state;
try {
  const raw = localStorage.getItem(LS_KEY);
  state = raw ? JSON.parse(raw) : seedState();
  if (!raw) save();
} catch(e){ state = seedState(); }
function save(){ try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch(e){} }

function catalogAll(){
  const custom = (state.customExercises||[]).map(c => ({...c, custom:true}));
  const names = new Set(custom.map(c=>c.name));
  return [...custom, ...(window.CATALOG||[]).filter(c=>!names.has(c.name))];
}
function estimateMinutes(plan){
  let sec = 0;
  const exs = plan.exercises;
  exs.forEach((ex, i) => {
    sec += 60; // Rüstzeit
    const sets = ex.targetSets || 1;
    for (let s=0; s<sets; s++){
      sec += (ex.targetReps||10) * 3 + 15; // Arbeitszeit
      const lastSetOfWorkout = i === exs.length-1 && s === sets-1;
      if (!ex.linkedWithNext && !lastSetOfWorkout) sec += ex.restSeconds ?? state.settings.defaultRestSeconds;
    }
  });
  return Math.round(sec/60);
}
function lastPerformance(name, excludeId){
  const hist = [...state.history].sort((a,b)=> new Date(b.finishedAt||b.startedAt) - new Date(a.finishedAt||a.startedAt));
  for (const w of hist){
    if (excludeId && w.id === excludeId) continue;
    const ex = w.exercises.find(e => e.name === name);
    if (ex && ex.sets.some(s=>s.done)) return { date: w.finishedAt||w.startedAt, sets: ex.sets.filter(s=>s.done) };
  }
  return null;
}
function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(t._h); t._h = setTimeout(()=> t.hidden = true, 2600);
}

/* ---------- Navigation ---------- */
let tab = "start";
let exGroup = null, exQuery = "", exEquip = "";
const TABS = [
  ["start","🏠","Start"],["training","🏋️","Training"],["uebungen","📚","Übungen"],
  ["timer","⏱️","Timer"],["verlauf","🗂️","Verlauf"],["einstellungen","⚙️","Einstellungen"]
];
function render(){
  $("#tabbar").innerHTML = TABS.map(([id,ic,label]) =>
    `<button class="${tab===id?"active":""}" data-tab="${id}"><span class="ic">${ic}</span>${label}</button>`).join("");
  document.querySelectorAll("#tabbar button").forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); window.scrollTo(0,0); });
  const titles = {start:"Start",training:"Training",uebungen:"Übungen",timer:"Timer",verlauf:"Verlauf",einstellungen:"Einstellungen"};
  $("#appSub").textContent = state.active ? "Training läuft: " + state.active.title : titles[tab];
  ({start:viewStart, training:viewTraining, uebungen:viewExercises, timer:viewTimer,
    verlauf:viewHistory, einstellungen:viewSettings})[tab]();
}
function planForDay(idx){ return state.plans.find(p => (p.weekdays||[]).includes(idx)); }
function thumb(ex, cls="thumb"){
  return ex.image ? `<img class="${cls}" src="${esc(ex.image)}" alt="" loading="lazy">`
                  : `<div class="${cls} ph">${GROUP_ICON[ex.group]||"🏋️"}</div>`;
}
function viewStart(){
  const ti = todayIdx();
  const todayPlan = planForDay(ti);
  let totalSets=0, volume=0;
  const records = {};
  for (const w of state.history) for (const ex of w.exercises) for (const s of ex.sets){
    if (!s.done) continue;
    totalSets++;
    if (s.weight) { volume += s.weight * (s.reps||0);
      if (!records[ex.name] || s.weight > records[ex.name]) records[ex.name] = s.weight; }
  }
  const recList = Object.entries(records).sort((a,b)=>b[1]-a[1]).slice(0,8);
  $("#view").innerHTML = `
    <h2>${todayPlan ? "Heute: " + esc(todayPlan.name) : "Heute: Ruhetag"}</h2>
    <div class="week">${DAY_NAMES.map((d,i)=>{
      const p = planForDay(i);
      return `<div class="day ${i===ti?"today":""}"><b>${d}</b>${p?esc(p.name):"–"}</div>`;
    }).join("")}</div>
    ${state.active ? `<div class="card" style="margin-top:14px"><div class="row">
        <div class="grow"><b>Training läuft: ${esc(state.active.title)}</b>
        <div class="muted small">Seit ${new Date(state.active.startedAt).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})} Uhr</div></div>
        <button class="primary" id="resumeBtn">Weiter</button></div></div>`
      : todayPlan ? `<button class="primary" id="startToday" style="width:100%;margin-top:14px">
        Heute starten: ${esc(todayPlan.name)} · ≈ ${estimateMinutes(todayPlan)} Min.</button>` : ""}
    <h3>Statistik</h3>
    <div class="stats">
      <div class="stat"><b>${state.history.length}</b><span>Trainings</span></div>
      <div class="stat"><b>${Math.round(volume).toLocaleString("de-DE")}</b><span>Volumen (kg)</span></div>
      <div class="stat"><b>${totalSets}</b><span>Sätze</span></div>
    </div>
    <h3>Persönliche Rekorde</h3>
    ${recList.length ? `<div class="card">${recList.map(([n,w]) =>
      `<div class="row" style="padding:6px 0"><div class="grow">${esc(n)}</div><b>${fmtKg(w)}</b></div>`).join("")}</div>`
      : `<div class="card muted">Nach deinem ersten Training stehen hier deine Bestgewichte.</div>`}`;
  const st = $("#startToday"); if (st) st.onclick = () => startWorkout(todayPlan);
  const rb = $("#resumeBtn"); if (rb) rb.onclick = () => { tab="training"; render(); };
}
function viewTraining(){
  if (state.active) return viewActive();
  const cats = [...new Set(state.plans.map(p=>p.category||"Pläne"))];
  $("#view").innerHTML = `<h2>Training</h2>` + cats.map(cat => `
    <h3>${esc(cat)}</h3>` + state.plans.filter(p=>(p.category||"Pläne")===cat).map(p => `
    <div class="card"><div class="row">
      <div class="grow"><b style="font-size:18px">${esc(p.name)}</b>
        <div class="muted small">${(p.weekdays||[]).map(i=>DAY_NAMES[i]).join(" · ")||"Kein Wochentag"} · ≈ ${estimateMinutes(p)} Min. · ${p.exercises.length} Übungen</div></div>
      <button data-edit="${p.id}">Bearbeiten</button>
      <button class="primary" data-start="${p.id}">Start</button>
    </div></div>`).join("")).join("") + `
    <div class="btnRow"><button id="newPlan">+ Neuer Plan</button>
    <button id="emptyWorkout">Leeres Training</button></div>`;
  document.querySelectorAll("[data-start]").forEach(b => b.onclick = () =>
    startWorkout(state.plans.find(p=>p.id===b.dataset.start)));
  document.querySelectorAll("[data-edit]").forEach(b => b.onclick = () =>
    editPlan(state.plans.find(p=>p.id===b.dataset.edit)));
  $("#newPlan").onclick = () => {
    const p = { id: uid(), name:"Neuer Plan", category:"Pläne", weekdays:[], exercises:[] };
    state.plans.push(p); save(); editPlan(p);
  };
  $("#emptyWorkout").onclick = () => startWorkout({ name:"Training", exercises:[] });
}
function viewExercises(){
  const all = catalogAll();
  const equips = [...new Set(all.map(c=>c.equipment).filter(Boolean))].sort();
  let list = all;
  if (exGroup) list = list.filter(c=>c.group===exGroup);
  if (exEquip) list = list.filter(c=>c.equipment===exEquip);
  if (exQuery) list = list.filter(c=>c.name.toLowerCase().includes(exQuery.toLowerCase()));
  $("#view").innerHTML = `<h2>Übungen</h2>
    <input id="exSearch" type="search" placeholder="Übung suchen …" value="${esc(exQuery)}">
    <div style="margin-top:12px">
      <button class="chip ${!exGroup?"on":""}" data-group="">Alle Übungen (${all.length})</button>
      ${GROUPS.map(g=>`<button class="chip ${exGroup===g?"on":""}" data-group="${esc(g)}">${GROUP_ICON[g]} ${esc(g)}</button>`).join("")}
    </div>
    <label>Gerät</label>
    <select id="exEquip"><option value="">Alle Geräte</option>
      ${equips.map(e=>`<option ${exEquip===e?"selected":""}>${esc(e)}</option>`).join("")}</select>
    <div class="btnRow" style="justify-content:flex-start"><button id="newExercise">+ Eigene Übung</button></div>
    <h3>${exGroup?esc(exGroup):"Alle Übungen"} · ${list.length}</h3>
    ${list.slice(0,300).map(c=>`<div class="card" data-ex="${esc(c.name)}" style="cursor:pointer">
      <div class="row">${thumb(c)}<div class="grow"><b>${esc(c.name)}</b>
      <div class="muted small">${esc(c.group)}${c.equipment?" · "+esc(c.equipment):""}</div></div>
      <span class="muted">›</span></div></div>`).join("")}
    ${list.length>300?`<p class="muted small">Erste 300 Treffer – Suche verfeinern.</p>`:""}`;
  $("#exSearch").oninput = (e)=>{ exQuery = e.target.value;
    const pos = e.target.selectionStart; viewExercises();
    const inp = $("#exSearch"); inp.focus(); inp.setSelectionRange(pos,pos); };
  document.querySelectorAll("[data-group]").forEach(b=>b.onclick=()=>{ exGroup=b.dataset.group||null; viewExercises(); });
  $("#exEquip").onchange = (e)=>{ exEquip=e.target.value; viewExercises(); };
  document.querySelectorAll("[data-ex]").forEach(el=>el.onclick=()=>exerciseDetail(el.dataset.ex));
  $("#newExercise").onclick = newCustomExercise;
}
function exerciseDetail(name, onAdd){
  const c = catalogAll().find(x=>x.name===name) || {name, group:"", equipment:"", image:""};
  const last = lastPerformance(name);
  openModal(`
    ${c.image?`<img class="hero" src="${esc(c.image)}" alt="">`:`<div class="thumb ph" style="width:100%;height:180px;font-size:64px">${GROUP_ICON[c.group]||"🏋️"}</div>`}
    <h2 style="margin-top:14px">${esc(c.name)}</h2>
    <p class="muted">${esc(c.group)}${c.equipment?" · "+esc(c.equipment):""}</p>
    ${c.primary?`<p><b>Primär:</b> ${esc(c.primary)}${c.secondary?`<br><b>Sekundär:</b> ${esc(c.secondary)}`:""}</p>`:""}
    ${c.desc?`<p>${esc(c.desc)}</p>`:""}
    ${last?`<p class="muted small">Letztes Mal (${new Date(last.date).toLocaleDateString("de-DE")}):
      ${last.sets.map(s=>`${s.weight?fmtKg(s.weight):""}×${s.reps}`).join(", ")}</p>`:""}
    <div class="btnRow">
      ${onAdd?`<button class="primary" id="addExBtn">Zum Plan hinzufügen</button>`:""}
      <button id="closeModal">Schließen</button>
    </div>`);
  $("#closeModal").onclick = closeModal;
  const ab = $("#addExBtn"); if (ab) ab.onclick = ()=>{ closeModal(); onAdd(c); };
}
function newCustomExercise(){
  openModal(`<h2>Eigene Übung</h2>
    <label>Name</label><input id="ceName">
    <label>Muskelgruppe</label><select id="ceGroup">${GROUPS.map(g=>`<option>${g}</option>`).join("")}</select>
    <label>Gerät</label><input id="ceEquip" placeholder="z. B. Maschine">
    <label>Beschreibung</label><textarea id="ceDesc" rows="3"></textarea>
    <div class="btnRow"><button class="primary" id="ceSave">Speichern</button>
    <button id="closeModal">Abbrechen</button></div>`);
  $("#closeModal").onclick = closeModal;
  $("#ceSave").onclick = ()=>{
    const name = $("#ceName").value.trim(); if(!name) return toast("Name fehlt");
    state.customExercises.push({ name, group:$("#ceGroup").value, equipment:$("#ceEquip").value.trim(),
      image:"", primary:$("#ceGroup").value, secondary:"", desc:$("#ceDesc").value.trim() });
    save(); closeModal(); render(); toast("Übung gespeichert");
  };
}
function openModal(html){ const m=$("#modal"); m.innerHTML=`<div class="sheet">${html}</div>`; m.hidden=false;
  m.onclick=(e)=>{ if(e.target===m) closeModal(); }; }
function closeModal(){ $("#modal").hidden=true; $("#modal").innerHTML=""; }

/* ---------- Aktives Training ---------- */
function startWorkout(plan){
  if (state.active) { tab="training"; render(); return; }
  state.active = {
    id: uid(), title: plan.name, startedAt: new Date().toISOString(), notes:"",
    exercises: (plan.exercises||[]).map(pe => ({
      id: uid(), name: pe.name, group: pe.group, equipment: pe.equipment, image: pe.image,
      targetReps: pe.targetReps, targetWeight: pe.targetWeight,
      restSeconds: pe.restSeconds ?? state.settings.defaultRestSeconds,
      linkedWithNext: !!pe.linkedWithNext, notes:"",
      sets: Array.from({length: pe.targetSets||1}, () => ({
        id: uid(), weight: pe.targetWeight, reps: pe.targetReps, done:false }))
    }))
  };
  save(); tab="training"; render(); window.scrollTo(0,0);
}
function supersetBadges(exercises){
  const badges = {}; let letter = 0;
  for (let i=0;i<exercises.length;i++){
    if (exercises[i].linkedWithNext && i+1<exercises.length){
      const L = String.fromCharCode(65+letter++);
      let n=1; badges[exercises[i].id]=L+(n++);
      let j=i;
      while (exercises[j].linkedWithNext && j+1<exercises.length){ j++; badges[exercises[j].id]=L+(n++); }
      i=j;
    }
  }
  return badges;
}
function overloadForSet(ex, si, last){
  // „Nächstes Gewicht ↑“ individuell pro Satz, Referenz ist derselbe Satz
  // des vorherigen Trainings: Hinweis nur, wenn dort die Ziel-Wiederholungen
  // ÜBERTROFFEN wurden (z. B. 11 bei Ziel 10; genau 10 reicht nicht).
  // Axels Muster: Satz 1 immer 11, Satz 2 immer 9, Satz 3 immer 8 →
  // Hinweis nur bei Satz 1. Kein Hinweis aus heutigen Sätzen heraus
  // (Satz 1 heute 10/10 löst nichts für Satz 2 aus).
  const target = ex.targetReps || 10;
  const ref = last && last.sets[si];
  if (!ref || !(ref.weight>0) || !(ref.reps>target)) return false;
  const cur = ex.sets[si];
  return !(cur && cur.weight>ref.weight); // schon erhöht eingetragen → kein Hinweis
}
function viewActive(){
  const w = state.active;
  const badges = supersetBadges(w.exercises);
  $("#view").innerHTML = `
    <h2>${esc(w.title)}</h2>
    <p class="muted small">Gestartet ${new Date(w.startedAt).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})} Uhr</p>
    ${w.exercises.map((ex,ei)=>{
      const last = lastPerformance(ex.name);
      return `<div class="card ${ex.linkedWithNext||badges[ex.id]?"linked":""}" id="ex-${ex.id}">
      <div class="row">${thumb(ex)}<div class="grow"><b>${esc(ex.name)}</b>
        ${badges[ex.id]?`<span class="badge">Verbund ${badges[ex.id]}</span>`:""}
        <div class="muted small">Ziel ${ex.sets.length}×${ex.targetReps||"–"}${ex.targetWeight?" · "+fmtKg(ex.targetWeight):""} · Pause ${fmtDur(ex.restSeconds)}</div>
        ${last?`<div class="muted small">Letztes Mal (${new Date(last.date).toLocaleDateString("de-DE")}):
          ${last.sets.map(s=>`${s.weight?fmtKg(s.weight):""}×${s.reps}`).join(", ")}</div>`
          :`<div class="muted small">Noch keine Historie</div>`}
      </div></div>
      ${ex.sets.map((s,si)=>`
        ${overloadForSet(ex,si,last)?`<div class="overload">Nächstes Gewicht ↑</div>`:""}
        <div class="setRow">
          <b>${si+1}</b>
          <input type="number" step="0.1" inputmode="decimal" placeholder="kg" value="${s.weight??""}"
            data-w="${ei}:${si}" aria-label="Gewicht Satz ${si+1}">
          <input type="number" step="1" inputmode="numeric" placeholder="Wdh." value="${s.reps??""}"
            data-r="${ei}:${si}" aria-label="Wiederholungen Satz ${si+1}">
          <button class="check ${s.done?"done":""}" data-check="${ei}:${si}" aria-label="Satz abhaken">✓</button>
          ${last && last.sets[si] ? `<div class="prev">Vorher:
            <button data-prev="${ei}:${si}">${last.sets[si].weight?fmtKg(last.sets[si].weight):""} × ${last.sets[si].reps} übernehmen</button></div>`:""}
        </div>`).join("")}
      <div class="btnRow" style="justify-content:flex-start">
        <button data-addset="${ei}">+ Satz</button>
        <button data-delset="${ei}">− Satz</button>
        <button data-rest="${ei}">Pause ${fmtDur(ex.restSeconds)}</button>
        <button data-removeex="${ei}" class="danger">Übung entfernen</button>
      </div>
      <label>Notiz</label>
      <input data-note="${ei}" value="${esc(ex.notes||"")}" placeholder="Notiz zur Übung">
    </div>`;}).join("")}
    <div class="btnRow"><button id="addExercise">+ Übung hinzufügen</button></div>
    <label>Trainingsnotiz</label>
    <textarea id="workoutNotes" rows="2">${esc(w.notes||"")}</textarea>
    <div class="btnRow">
      <button class="primary" id="finishBtn" style="flex:1">Training beenden</button>
      <button class="danger" id="discardBtn">Verwerfen</button>
    </div>`;
  const num = (v)=> v===""?null:parseFloat(String(v).replace(",","."));
  document.querySelectorAll("[data-w]").forEach(inp=>inp.onchange=()=>{
    const [ei,si]=inp.dataset.w.split(":").map(Number);
    w.exercises[ei].sets[si].weight=num(inp.value); save(); viewActive(); });
  document.querySelectorAll("[data-r]").forEach(inp=>inp.onchange=()=>{
    const [ei,si]=inp.dataset.r.split(":").map(Number);
    w.exercises[ei].sets[si].reps=num(inp.value); save(); viewActive(); });
  document.querySelectorAll("[data-prev]").forEach(b=>b.onclick=()=>{
    const [ei,si]=b.dataset.prev.split(":").map(Number);
    const last=lastPerformance(w.exercises[ei].name);
    if(last&&last.sets[si]){ w.exercises[ei].sets[si].weight=last.sets[si].weight;
      w.exercises[ei].sets[si].reps=last.sets[si].reps; save(); viewActive(); }});
  document.querySelectorAll("[data-check]").forEach(b=>b.onclick=()=>{
    const [ei,si]=b.dataset.check.split(":").map(Number);
    const ex=w.exercises[ei], s=ex.sets[si];
    s.done=!s.done; save(); viewActive();
    if (s.done && state.settings.autoStartTimer){
      if (ex.linkedWithNext && w.exercises[ei+1]){
        toast("Weiter mit: "+w.exercises[ei+1].name+" (ohne Pause)");
        const el=document.getElementById("ex-"+w.exercises[ei+1].id);
        if(el) el.scrollIntoView({behavior:"smooth",block:"start"});
      } else {
        startRestTimer(ex.restSeconds, ex.name);
      }
    }});
  document.querySelectorAll("[data-addset]").forEach(b=>b.onclick=()=>{
    const ex=w.exercises[+b.dataset.addset];
    const lastSet=ex.sets[ex.sets.length-1];
    ex.sets.push({id:uid(),weight:lastSet?lastSet.weight:ex.targetWeight,
      reps:lastSet?lastSet.reps:ex.targetReps,done:false}); save(); viewActive(); });
  document.querySelectorAll("[data-delset]").forEach(b=>b.onclick=()=>{
    const ex=w.exercises[+b.dataset.delset];
    if(ex.sets.length>1) ex.sets.pop(); save(); viewActive(); });
  document.querySelectorAll("[data-removeex]").forEach(b=>b.onclick=()=>{
    if(confirm("Übung aus dem Training entfernen?")){
      w.exercises.splice(+b.dataset.removeex,1); save(); viewActive(); }});
  document.querySelectorAll("[data-rest]").forEach(b=>b.onclick=()=>{
    const ex=w.exercises[+b.dataset.rest];
    pickRest(ex.restSeconds, (sec)=>{ ex.restSeconds=sec; save(); viewActive(); }); });
  document.querySelectorAll("[data-note]").forEach(inp=>inp.onchange=()=>{
    w.exercises[+inp.dataset.note].notes=inp.value; save(); });
  $("#workoutNotes").onchange=(e)=>{ w.notes=e.target.value; save(); };
  $("#addExercise").onclick=()=>pickExercise((c)=>{
    w.exercises.push({ id:uid(), name:c.name, group:c.group, equipment:c.equipment, image:c.image,
      targetReps:10, targetWeight:null, restSeconds:state.settings.defaultRestSeconds,
      linkedWithNext:false, notes:"", sets:[{id:uid(),weight:null,reps:10,done:false},
      {id:uid(),weight:null,reps:10,done:false}] });
    save(); viewActive(); });
  $("#finishBtn").onclick=()=>{
    w.finishedAt=new Date().toISOString();
    w.exercises.forEach(ex=> ex.sets=ex.sets.filter(s=>s.done));
    w.exercises=w.exercises.filter(ex=>ex.sets.length);
    state.history.push(w); state.active=null; save();
    tab="verlauf"; render(); toast("Training gespeichert 💪"); };
  $("#discardBtn").onclick=()=>{
    if(confirm("Training wirklich verwerfen?")){ state.active=null; save(); render(); }};
}
function pickExercise(onPick){
  let q="";
  const draw=()=>{
    const list=catalogAll().filter(c=>!q||c.name.toLowerCase().includes(q.toLowerCase())).slice(0,80);
    openModal(`<h2>Übung hinzufügen</h2>
      <input id="pickSearch" type="search" placeholder="Suchen …" value="${esc(q)}">
      <div style="margin-top:12px">${list.map(c=>`<div class="card" data-pick="${esc(c.name)}" style="cursor:pointer">
        <div class="row">${thumb(c)}<div class="grow"><b>${esc(c.name)}</b>
        <div class="muted small">${esc(c.group)}${c.equipment?" · "+esc(c.equipment):""}</div></div></div></div>`).join("")}</div>
      <div class="btnRow"><button id="closeModal">Abbrechen</button></div>`);
    const inp=$("#pickSearch");
    inp.oninput=(e)=>{ q=e.target.value; const p=inp.selectionStart; draw();
      const n=$("#pickSearch"); n.focus(); n.setSelectionRange(p,p); };
    document.querySelectorAll("[data-pick]").forEach(el=>el.onclick=()=>{
      const c=catalogAll().find(x=>x.name===el.dataset.pick); closeModal(); onPick(c); });
    $("#closeModal").onclick=closeModal;
  };
  draw();
}
function pickRest(current, onSave){
  const m=Math.floor(current/60), s=current%60;
  const opts=(max,sel)=>Array.from({length:max+1},(_,i)=>
    `<option value="${i}" ${i===sel?"selected":""}>${i}</option>`).join("");
  openModal(`<h2>Pausenzeit</h2>
    <div class="wheel">
      <select id="restMin" aria-label="Minuten">${opts(15,m)}</select><span>Min.</span>
      <select id="restSec" aria-label="Sekunden">${opts(59,s)}</select><span>Sek.</span>
    </div>
    <div class="btnRow"><button class="primary" id="restSave">Übernehmen</button>
    <button id="closeModal">Abbrechen</button></div>`);
  $("#closeModal").onclick=closeModal;
  $("#restSave").onclick=()=>{
    const sec=(+$("#restMin").value)*60+(+$("#restSec").value);
    closeModal(); onSave(Math.max(5,sec)); };
}

/* ---------- Plan-Editor ---------- */
function editPlan(plan){
  const badges = supersetBadges(plan.exercises);
  $("#view").innerHTML = `
    <button class="ghost" id="backBtn">‹ Zurück</button>
    <h2>Plan bearbeiten</h2>
    <label>Name</label><input id="planName" value="${esc(plan.name)}">
    <label>Oberbegriff</label><input id="planCat" value="${esc(plan.category||"")}" placeholder="z. B. Torso">
    <label>Wochentage</label>
    <div>${DAY_NAMES.map((d,i)=>`<button class="chip ${(plan.weekdays||[]).includes(i)?"on":""}"
      data-day="${i}">${d}</button>`).join("")}</div>
    <p class="muted small">Geschätzte Dauer: ≈ ${estimateMinutes(plan)} Min.</p>
    <h3>Übungen</h3>
    ${plan.exercises.map((ex,ei)=>`
    <div class="card ${badges[ex.id]?"linked":""}">
      <div class="row">${thumb(ex)}<div class="grow"><b>${ei+1}. ${esc(ex.name)}</b>
        ${badges[ex.id]?`<span class="badge">Verbund ${badges[ex.id]}</span>`:""}</div>
        <button data-up="${ei}" aria-label="Nach oben">↑</button>
        <button data-down="${ei}" aria-label="Nach unten">↓</button>
        <button data-del="${ei}" class="danger" aria-label="Entfernen">✕</button></div>
      <div class="grid2" style="margin-top:10px">
        <div><label>Sätze</label><input type="number" min="1" data-f="targetSets:${ei}" value="${ex.targetSets}"></div>
        <div><label>Ziel-Wdh.</label><input type="number" min="1" data-f="targetReps:${ei}" value="${ex.targetReps??""}"></div>
        <div><label>Zielgewicht (kg)</label><input type="number" step="0.1" data-f="targetWeight:${ei}" value="${ex.targetWeight??""}"></div>
        <div><label>Pause</label><button data-prest="${ei}" style="width:100%">${fmtDur(ex.restSeconds)}</button></div>
      </div>
      ${ei<plan.exercises.length-1?`<label style="display:flex;gap:10px;align-items:center;margin-top:12px">
        <input type="checkbox" data-link="${ei}" ${ex.linkedWithNext?"checked":""} style="width:26px;height:26px;min-height:26px">
        Mit nächster Übung verbinden (Verbundübung, Timer erst danach)</label>`:""}
    </div>`).join("")}
    <div class="btnRow"><button id="addPlanEx">+ Übung hinzufügen</button></div>
    <div class="btnRow">
      <button class="primary" id="savePlan" style="flex:1">Plan speichern</button>
      <button class="danger" id="deletePlan">Plan löschen</button>
    </div>`;
  const rerender=()=>{ save(); editPlan(plan); };
  $("#backBtn").onclick=()=>{ save(); tab="training"; render(); };
  $("#planName").onchange=e=>{ plan.name=e.target.value.trim()||plan.name; save(); };
  $("#planCat").onchange=e=>{ plan.category=e.target.value.trim()||"Pläne"; save(); };
  document.querySelectorAll("[data-day]").forEach(b=>b.onclick=()=>{
    const d=+b.dataset.day; plan.weekdays=plan.weekdays||[];
    plan.weekdays=plan.weekdays.includes(d)?plan.weekdays.filter(x=>x!==d):[...plan.weekdays,d].sort();
    rerender(); });
  document.querySelectorAll("[data-f]").forEach(inp=>inp.onchange=()=>{
    const [f,ei]=inp.dataset.f.split(":");
    plan.exercises[+ei][f]=inp.value===""?null:parseFloat(String(inp.value).replace(",","."));
    rerender(); });
  document.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.up; if(i>0){ [plan.exercises[i-1],plan.exercises[i]]=[plan.exercises[i],plan.exercises[i-1]]; rerender(); }});
  document.querySelectorAll("[data-down]").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.down; if(i<plan.exercises.length-1){
      [plan.exercises[i+1],plan.exercises[i]]=[plan.exercises[i],plan.exercises[i+1]]; rerender(); }});
  document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{
    plan.exercises.splice(+b.dataset.del,1); rerender(); });
  document.querySelectorAll("[data-link]").forEach(cb=>cb.onchange=()=>{
    plan.exercises[+cb.dataset.link].linkedWithNext=cb.checked; rerender(); });
  document.querySelectorAll("[data-prest]").forEach(b=>b.onclick=()=>{
    const ex=plan.exercises[+b.dataset.prest];
    pickRest(ex.restSeconds, sec=>{ ex.restSeconds=sec; rerender(); }); });
  $("#addPlanEx").onclick=()=>pickExercise(c=>{
    plan.exercises.push(planEx(c.name,2,10,null)); rerender(); });
  $("#savePlan").onclick=()=>{ save(); tab="training"; render(); toast("Plan gespeichert"); };
  $("#deletePlan").onclick=()=>{
    if(confirm("Plan „"+plan.name+"“ wirklich löschen?")){
      state.plans=state.plans.filter(p=>p.id!==plan.id); save(); tab="training"; render(); }};
}
/* ---------- Timer, Ton, Wake Lock ----------
   Signalton-Strategie (iOS-Web-App), dritte Generation:
   WebAudio-Oszillatoren und praktisch unhörbares Audio reichen auf iOS
   nicht: Der AudioContext wird im Hintergrund unterbrochen, und eine
   „ambient“-Audio-Session wird beim App-Wechsel gestoppt. Deshalb wird
   beim Timerstart (in der Nutzer-Geste) die Audio-Session ausdrücklich
   auf „playback“ gesetzt und eine echte Audiodatei erzeugt (WAV als
   Blob): dezentes, aber hörbares 55-Hz-Brummen für die gesamte
   Pausendauer, am Ende die laute Pieps-Folge. Sie wird über ein im DOM
   hängendes <audio>-Element mit voller Lautstärke abgespielt –
   Medienwiedergabe, die per Nutzeraktion gestartet wurde, soll auf iOS
   auch mit anderer App im Vordergrund weiterlaufen. Pause/Weiter/
   +15/−15 steuern dieselbe Datei, damit Ton und Timer synchron bleiben.
   Intervalltimer: eine Alarmdatei je Phase.
   Beim Zurückkommen (visibilitychange/pageshow/focus) wird geprüft, ob
   der Timer in der Abwesenheit abgelaufen ist – Nachmeldung mit Ton nur,
   wenn die Alarmdatei nicht schon gespielt hat (kein Doppelton).
   Grenze: Bei vollständig gesperrtem iPhone oder aktivem Stummschalter
   kann eine Web-App weiterhin keinen Ton garantieren; Wake Lock hält den
   Bildschirm während des Timers an. */
const APP_VERSION = 7;
let audioCtx=null, wakeLock=null, timerInt=null, timerState=null;
let alarmAudio=null, alarmUrl=null, alarmSilenceSec=0, alarmState="none";
let alarmWatchdog=null, alarmFailToastShown=false;
let mediaSessionHandlersSet=false;
/* alarmState: none | playing | beeping | ended | failed | deferred */

/* iOS (Safari 16.4+): Audio-Session auf „playback“ stellen, sonst gilt
   die Wiedergabe als „ambient“ und wird im Hintergrund gestoppt.
   WICHTIG (Regression v6): NICHT vor dem Abspielen und nicht in
   ensureAudio() setzen – das Umstellen der Session vor play() kann auf
   iOS die laufende/gerade startende Wiedergabe und den WebAudio-Pieps
   unterbrechen (Ton kam dann nicht einmal im Vordergrund). Deshalb erst
   nach erfolgreichem play() der Alarmdatei setzen (siehe startAlarmAudio). */
function setPlaybackSession(){
  try{
    if(navigator.audioSession) navigator.audioSession.type = "playback";
  }catch(e){}
}
function ensureAudio(){
  try{
    audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==="suspended" || audioCtx.state==="interrupted"){
      const r=audioCtx.resume(); if(r && r.catch) r.catch(()=>{});
    }
  }catch(e){}
  return audioCtx;
}
/* Vordergrund-Pieps als Fallback (z. B. Ton-Test in den Einstellungen,
   Nachmeldung, wenn die Alarmdatei nicht spielen konnte). */
function beep(times=5, long=false){
  if(state.settings.soundOn && ensureAudio()){
    try{
      let t=audioCtx.currentTime + 0.02;
      for(let i=0;i<times;i++){
        const o=audioCtx.createOscillator(), g=audioCtx.createGain();
        o.type="square"; o.frequency.value = i%2?1175:880;
        const dur = (long && i===times-1) ? 0.7 : 0.28;
        g.gain.setValueAtTime(0.45,t);
        g.gain.exponentialRampToValueAtTime(0.001,t+dur);
        o.connect(g).connect(audioCtx.destination);
        o.start(t); o.stop(t+dur+0.02);
        t += dur + 0.14;
      }
    }catch(e){}
  }
  if(navigator.vibrate) navigator.vibrate([200,100,200,100,400]);
}
/* Dauer der Pieps-Folge in Sekunden (ohne Stille davor). */
function beepSeqDuration(times, long){
  let d=0;
  for(let i=0;i<times;i++) d += ((long && i===times-1) ? 0.7 : 0.28) + 0.14;
  return d;
}
/* WAV erzeugen: silenceSec dezentes 55-Hz-Brummen (Amplitude 12/127 –
   auf dem iPhone-Lautsprecher kaum wahrnehmbar, aber hörbar genug, damit
   iOS die Wiedergabe als echte Medienwiedergabe führt und nicht als
   „ambient“ im Hintergrund stoppt), danach laute Piepse 880/1175 Hz.
   8 Bit mono; Sample-Rate 8 kHz, bei sehr langen Zeiten 4 kHz. */
function makeAlarmWavBytes(silenceSec, times, long){
  silenceSec=Math.max(0, silenceSec);
  const rate = silenceSec>900 ? 4000 : 8000;
  const beepSec=beepSeqDuration(times,long);
  const nSil=Math.round(silenceSec*rate), nBeep=Math.round(beepSec*rate);
  const n=nSil+nBeep, bytes=new Uint8Array(44+n);
  const dv=new DataView(bytes.buffer);
  const wstr=(off,s)=>{ for(let i=0;i<s.length;i++) bytes[off+i]=s.charCodeAt(i); };
  wstr(0,"RIFF"); dv.setUint32(4,36+n,true); wstr(8,"WAVEfmt ");
  dv.setUint32(16,16,true); dv.setUint16(20,1,true); dv.setUint16(22,1,true);
  dv.setUint32(24,rate,true); dv.setUint32(28,rate,true);
  dv.setUint32(32,1,true); dv.setUint16(34,8,true);
  wstr(36,"data"); dv.setUint32(40,n,true);
  for(let i=0;i<nSil;i++)
    bytes[44+i]=128 + Math.round(12*Math.sin(2*Math.PI*55*i/rate));
  // Pieps-Folge: Sinus, hohe Amplitude, leichtes Ausklingen je Pieps.
  let pos=0;
  for(let b=0;b<times;b++){
    const freq=b%2?1175:880, dur=(long && b===times-1)?0.7:0.28;
    const cnt=Math.round(dur*rate);
    for(let i=0;i<cnt && pos<nBeep;i++,pos++){
      const env=1 - 0.55*(i/cnt);
      bytes[44+nSil+pos]=128 + Math.round(112*env*Math.sin(2*Math.PI*freq*i/rate));
    }
    const gap=Math.round(0.14*rate);
    for(let i=0;i<gap && pos<nBeep;i++,pos++) bytes[44+nSil+pos]=128;
  }
  return bytes;
}
function setMediaSession(title, playing){
  if(!("mediaSession" in navigator)) return;
  try{
    navigator.mediaSession.metadata=new MediaMetadata({title:title||"Muse Gainer Timer", artist:"Muse Gainer"});
    navigator.mediaSession.playbackState=playing?"playing":"paused";
    if(!mediaSessionHandlersSet && navigator.mediaSession.setActionHandler){
      mediaSessionHandlersSet=true;
      // Handler registrieren, damit iOS die Session als aktive
      // Medienwiedergabe führt. Play/Pause über die Systemsteuerung
      // steuern den Timer mit (über den Pause-/Weiter-Button im Sheet),
      // damit Ton und Timer synchron bleiben.
      navigator.mediaSession.setActionHandler("play", ()=>{
        if(timerState && timerState.paused){
          const b=document.querySelector('[data-t="pause"]');
          if(b) b.click();
        } else if(alarmAudio && alarmAudio.paused){
          const p=alarmAudio.play(); if(p && p.catch) p.catch(()=>{});
          setMediaSession(timerState?timerState.label:null, true);
        }
      });
      navigator.mediaSession.setActionHandler("pause", ()=>{
        if(timerState && !timerState.paused){
          const b=document.querySelector('[data-t="pause"]');
          if(b) b.click();
        } else if(alarmAudio && !alarmAudio.paused){
          alarmAudio.pause();
          setMediaSession(timerState?timerState.label:null, false);
        }
      });
    }
  }catch(e){}
}
/* Das <audio>-Element hängt versteckt im DOM (nicht detached) – manche
   iOS-Versionen behandeln detached Elemente anders. Einmalig erzeugt. */
function getAlarmAudio(){
  if(!alarmAudio){
    alarmAudio=document.createElement("audio");
    alarmAudio.id="alarmAudio";
    alarmAudio.setAttribute("playsinline","");
    alarmAudio.preload="auto";
    alarmAudio.hidden=true;
    if(document.body) document.body.appendChild(alarmAudio);
  } else if(document.body && !alarmAudio.isConnected){
    document.body.appendChild(alarmAudio);
  }
  return alarmAudio;
}
function clearAlarmAudio(revoke=true){
  clearTimeout(alarmWatchdog); alarmWatchdog=null;
  if(alarmAudio){
    alarmAudio.onended=null; alarmAudio.ontimeupdate=null;
    try{ alarmAudio.pause(); alarmAudio.removeAttribute("src"); alarmAudio.load(); }catch(e){}
  }
  if(revoke && alarmUrl){ try{ URL.revokeObjectURL(alarmUrl); }catch(e){} }
  alarmUrl=null; alarmState="none"; alarmSilenceSec=0;
}
/* Alarm als fehlgeschlagen markieren; Toast höchstens einmal pro Timer,
   damit Ablauf-Fallback und Nachmeldung greifen statt Stille. */
function failAlarm(showToast=true){
  if(alarmState==="failed") return;
  alarmState="failed";
  clearTimeout(alarmWatchdog); alarmWatchdog=null;
  if(showToast && !alarmFailToastShown){
    alarmFailToastShown=true;
    toast("Signalton konnte nicht gestartet werden – Stummschalter/Lautstärke prüfen");
  }
}
/* Piepst die Alarmdatei nachweislich gerade? Nur dann darf der
   Vordergrund-Fallback ausbleiben (kein Doppelton). Im Zweifel: Ton. */
function alarmBeepsAudible(){
  if(!alarmAudio || alarmAudio.paused || alarmAudio.ended) return false;
  if(alarmState!=="beeping" && alarmState!=="playing") return false;
  const t=alarmAudio.currentTime;
  return t >= alarmSilenceSec-0.35;
}
/* Alarmdatei für die Restzeit des laufenden Timers erzeugen und abspielen.
   Wird beim Start, bei Weiter, bei Ton-an und bei Korrekturen aufgerufen,
   die sich nicht per Seek abbilden lassen. */
function startAlarmAudio(){
  if(!timerState || timerState.paused || !state.settings.soundOn){ clearAlarmAudio(); return; }
  const remain=(timerState.endsAt - Date.now())/1000;
  if(remain < -0.5){ alarmState="failed"; return; }
  clearAlarmAudio();
  try{
    const bytes=makeAlarmWavBytes(Math.max(0,remain), timerState.beepTimes||5, !!timerState.beepLong);
    alarmUrl=URL.createObjectURL(new Blob([bytes],{type:"audio/wav"}));
    alarmSilenceSec=Math.max(0,remain);
    getAlarmAudio();
    alarmAudio.src=alarmUrl;
    alarmAudio.volume=1;
    alarmAudio.ontimeupdate=onAlarmTimeUpdate;
    alarmAudio.onended=onAlarmEnded;
    alarmState="playing";
    const myUrl=alarmUrl;
    const p=alarmAudio.play();
    if(p && p.then) p.then(()=>{
      // Erst jetzt, wo die Wiedergabe läuft, auf Playback-Session stellen.
      if(alarmUrl===myUrl && alarmState==="playing") setPlaybackSession();
    }).catch(()=>{ if(alarmUrl===myUrl && alarmState==="playing") failAlarm(); });
    else if(p && p.catch) p.catch(()=>{ if(alarmUrl===myUrl && alarmState==="playing") failAlarm(); });
    // Watchdog: Spielt die Datei nach 1 s immer noch nicht (pausiert oder
    // currentTime hängt bei 0), als failed markieren – dann piepst der
    // Ablauf im Vordergrund per WebAudio und die Nachmeldung greift.
    alarmWatchdog=setTimeout(()=>{
      alarmWatchdog=null;
      if(alarmUrl!==myUrl || alarmState!=="playing") return;
      if(!timerState || timerState.paused) return;
      if(!alarmAudio || alarmAudio.paused || alarmAudio.currentTime < 0.2) failAlarm();
    }, 1000);
    setMediaSession(timerState.label, true);
  }catch(e){
    failAlarm();
  }
}
function onAlarmTimeUpdate(){
  if(!alarmAudio || !timerState) return;
  if(alarmState==="playing" && alarmAudio.currentTime >= alarmSilenceSec-0.05){
    alarmState="beeping";
    // Piepse laufen: Timer gilt als abgelaufen, Audio aber zu Ende spielen lassen.
    if(!timerState.paused && Date.now()>=timerState.endsAt-300) expireTimer(false);
  }
}
function onAlarmEnded(){
  const wasDeferred = alarmState==="deferred";
  alarmState="ended";
  if(timerState && !timerState.paused && Date.now()>=timerState.endsAt-300){
    expireTimer(false);
  }
  // Nächste Intervallphase wartete auf das Ende dieser Datei:
  if(timerState && !timerState.paused && Date.now()<timerState.endsAt){
    startAlarmAudio();
  } else if(!timerState){
    clearAlarmAudio();
    setMediaSession(null,false);
  }
  void wasDeferred;
}
/* Ton-Einstellung / Korrekturen mit der Alarmdatei synchronisieren. */
function syncAlarmAudio(){
  if(!timerState || timerState.paused || !state.settings.soundOn){ clearAlarmAudio(); return; }
  startAlarmAudio();
}
async function requestWake(){
  try{ if("wakeLock" in navigator) wakeLock = await navigator.wakeLock.request("screen"); }catch(e){}
}
function releaseWake(){ try{ wakeLock && wakeLock.release(); }catch(e){} wakeLock=null; }
/* Timer abgelaufen (Tick, Alarmdatei oder Nachmeldung nach Rückkehr).
   Kein Doppelton: Hat die Alarmdatei die Piepse schon gespielt oder spielt
   sie gerade, kommt kein zusätzlicher Vordergrund-Pieps. */
function expireTimer(catchUp=false){
  if(!timerState || timerState.paused) return;
  const st=timerState;
  // Ton statt Stille: Immer per WebAudio piepsen (Vordergrund wie
  // Nachmeldung), außer die Alarmdatei piepst nachweislich gerade oder
  // ist bereits bis ans Pieps-Ende durchgelaufen (kein Doppelton).
  const alarmDone = alarmState==="ended" && alarmAudio &&
    alarmAudio.currentTime >= alarmSilenceSec-0.05;
  const audible = alarmBeepsAudible();
  if(state.settings.soundOn && !audible && !alarmDone){
    beep(st.beepTimes||5, !!st.beepLong);
  } else if(navigator.vibrate){
    navigator.vibrate([200,100,200,100,400]);
  }
  if(st.kind==="interval" && st.interval){ advanceInterval(st); return; }
  stopTimer({keepAlarm: audible});
  toast("Pause vorbei 💪");
}
function checkTimerOnReturn(){
  if(document.visibilityState && document.visibilityState!=="visible") return;
  if(!timerState || timerState.paused) return;
  requestWake();
  if(Date.now() >= timerState.endsAt){ expireTimer(true); return; }
  // Läuft noch: Alarmdatei ggf. wieder anwerfen / auf Zielzeit synchronisieren.
  if(state.settings.soundOn){
    const expected=alarmSilenceSec - (timerState.endsAt-Date.now())/1000;
    if(!alarmAudio || alarmState==="none" || alarmState==="failed" || alarmState==="ended"){
      startAlarmAudio();
    } else if(alarmAudio.paused){
      const p=alarmAudio.play(); if(p && p.catch) p.catch(()=>failAlarm());
      if(Math.abs(alarmAudio.currentTime-expected)>1.5){
        try{ alarmAudio.currentTime=Math.max(0,expected); }catch(e){}
      }
    }
  }
  if(!$("#timerSheet").hidden) drawTimerSheet();
}
document.addEventListener("visibilitychange", checkTimerOnReturn);
window.addEventListener("pageshow", checkTimerOnReturn);
window.addEventListener("focus", checkTimerOnReturn);
function timerTick(){
  if(!timerState) return;
  if(!timerState.paused && Date.now()>=timerState.endsAt){ expireTimer(false); return; }
  if(!$("#timerSheet").hidden) drawTimerSheet();
}
function armTimer(deferAlarm=false){
  clearInterval(timerInt);
  timerInt=setInterval(timerTick, 250);
  requestWake();
  if(deferAlarm && alarmAudio && !alarmAudio.paused && (alarmState==="beeping" || alarmState==="playing")){
    // Vorige Phase piepst noch: neue Alarmdatei startet in onAlarmEnded().
    alarmState="deferred";
  } else {
    startAlarmAudio();
  }
  drawTimerSheet();
}
function drawTimerSheet(){
  const sheet=$("#timerSheet");
  if(!timerState){ sheet.hidden=true; sheet.innerHTML=""; return; }
  const remain=Math.max(0, timerState.paused? timerState.remain
    : Math.ceil((timerState.endsAt-Date.now())/1000));
  const pct=timerState.total? Math.max(0,Math.min(100,remain/timerState.total*100)) : 0;
  sheet.hidden=false;
  sheet.innerHTML=`
    <div class="muted small">${esc(timerState.label)} · Bildschirm bleibt an</div>
    <div class="timerBig">${fmtDur(remain)}</div>
    <div class="timerBar"><div style="width:${pct}%"></div></div>
    <div class="btnRow">
      <button data-t="-15">−15 s</button>
      <button data-t="pause">${timerState.paused?"Weiter":"Pause"}</button>
      <button data-t="+15">+15 s</button>
      <button data-t="min">Minimieren</button>
      <button class="primary" data-t="done">Fertig</button>
    </div>`;
  sheet.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{
    const a=b.dataset.t;
    if(a==="-15"||a==="+15"){
      const d=+a;
      if(timerState.paused){
        timerState.remain=Math.max(0,timerState.remain+d);
      } else {
        timerState.endsAt+=d*1000;
        // Alarmdatei per Seek synchron halten; geht das nicht, neu erzeugen.
        if(alarmAudio && (alarmState==="playing") && state.settings.soundOn){
          const target=alarmAudio.currentTime - d;
          if(target>=0 && target<alarmSilenceSec){
            try{ alarmAudio.currentTime=target; }catch(e){ startAlarmAudio(); }
          } else if(target>=alarmSilenceSec){
            expireTimer(false); return;
          } else {
            startAlarmAudio(); // +15 über den Dateianfang hinaus: längere Stille
          }
        }
      }
      timerState.total=Math.max(1,timerState.total+d);
      drawTimerSheet();
      if(!timerState.paused && Date.now()>=timerState.endsAt) expireTimer(false);
    } else if(a==="pause"){
      if(timerState.paused){
        timerState.endsAt=Date.now()+timerState.remain*1000; timerState.paused=false;
        requestWake(); startAlarmAudio();
      } else {
        timerState.remain=Math.max(0,Math.ceil((timerState.endsAt-Date.now())/1000));
        timerState.paused=true;
        if(alarmAudio){ try{ alarmAudio.pause(); }catch(e){} }
        setMediaSession(timerState.label,false);
        releaseWake();
      }
      drawTimerSheet();
    } else if(a==="min"){ sheet.hidden=true; toast("Timer läuft weiter: "+fmtDur(remain)); }
    else if(a==="done"){ stopTimer(); }
  });
}
function startRestTimer(seconds,label){
  alarmFailToastShown=false;
  stopTimer();
  ensureAudio(); // Audio in der Nutzer-Geste entsperren
  timerState={ total:seconds, endsAt:Date.now()+seconds*1000, paused:false,
    remain:seconds, label:"Pause · "+label, kind:"rest", beepTimes:5, beepLong:true };
  armTimer();
}
function stopTimer(opts={}){
  clearInterval(timerInt); timerInt=null; timerState=null;
  if(!opts.keepAlarm){ clearAlarmAudio(); setMediaSession(null,false); }
  releaseWake();
  drawTimerSheet();
}
function viewTimer(){
  const presets=[["Tabata",20,10,8],["HIIT",40,20,10],["Zirkel",45,15,6],["Kraft-Ausdauer",60,30,5]];
  $("#view").innerHTML=`<h2>Intervalltimer</h2>
    <div class="grid2">${presets.map(([n,w,r,rounds],i)=>
      `<button data-preset="${i}"><b>${n}</b><br><span class="muted small">${w} s Belastung · ${r} s Pause · ${rounds} Runden</span></button>`).join("")}</div>
    <div class="card" style="margin-top:14px">
      <label>Belastung (Sekunden)</label><input type="number" id="ivWork" value="30" min="5">
      <label>Pause (Sekunden)</label><input type="number" id="ivRest" value="30" min="0">
      <label>Runden</label><input type="number" id="ivRounds" value="8" min="1">
      <div class="btnRow"><button class="primary" id="ivStart" style="flex:1">Start</button></div>
    </div>
    <div class="card">
      <b>Pausentimer</b>
      <p class="muted small">Standard-Pause: ${fmtDur(state.settings.defaultRestSeconds)}</p>
      <div class="btnRow" style="justify-content:flex-start">
        <button id="restStart">Pause starten</button>
        <button id="restPick">Zeit per Rad einstellen</button>
      </div>
    </div>`;
  document.querySelectorAll("[data-preset]").forEach(b=>b.onclick=()=>{
    const [n,w,r,rounds]=presets[+b.dataset.preset]; startInterval(w,r,rounds,n); });
  $("#ivStart").onclick=()=>startInterval(+$("#ivWork").value||30,+$("#ivRest").value||0,
    +$("#ivRounds").value||1,"Intervall");
  $("#restStart").onclick=()=>startRestTimer(state.settings.defaultRestSeconds,"Timer");
  $("#restPick").onclick=()=>pickRest(state.settings.defaultRestSeconds,sec=>{
    state.settings.defaultRestSeconds=sec; save(); viewTimer(); });
}
function intervalPhaseBeep(iv){
  // Letzte Belastung ohne folgende Pause/Runde = Endsignal, sonst Phasenwechsel.
  const isLast = iv.phase==="Belastung" && iv.round>=iv.rounds && !(iv.rest>0);
  const endsAfterRest = iv.phase==="Pause" && iv.round>=iv.rounds;
  return (isLast || endsAfterRest) ? {times:6,long:true} : {times:3,long:false};
}
function startIntervalPhase(iv, endsAt){
  const secs=iv.phase==="Belastung"?iv.work:iv.rest;
  const bp=intervalPhaseBeep(iv);
  const prevBeeping = alarmAudio && !alarmAudio.paused &&
    (alarmState==="beeping" || (alarmState==="playing" && alarmAudio.currentTime>=alarmSilenceSec-0.35));
  timerState={ total:secs, endsAt, paused:false,
    remain:Math.max(0,Math.ceil((endsAt-Date.now())/1000)),
    label:`${iv.name} · Runde ${iv.round}/${iv.rounds} · ${iv.phase}`,
    kind:"interval", interval:iv, beepTimes:bp.times, beepLong:bp.long };
  armTimer(prevBeeping);
}
/* Nächste Phase ab dem geplanten Ende der vorigen; in Abwesenheit
   verpasste Phasen werden übersprungen statt nachgeholt. */
function advanceInterval(st){
  const iv=st.interval;
  let cursor=st.endsAt;
  for(;;){
    if(iv.phase==="Belastung" && iv.rest>0) iv.phase="Pause";
    else if(iv.round<iv.rounds){ iv.round++; iv.phase="Belastung"; }
    else {
      stopTimer({keepAlarm: alarmBeepsAudible()});
      toast("Intervall fertig 🎉");
      return;
    }
    const secs=iv.phase==="Belastung"?iv.work:iv.rest;
    if(secs<=0) continue;
    const endsAt=cursor + secs*1000;
    if(endsAt > Date.now()){ startIntervalPhase(iv, endsAt); return; }
    cursor=endsAt; // Phase komplett verpasst: weiter zur nächsten
  }
}
function startInterval(work,rest,rounds,name){
  alarmFailToastShown=false;
  stopTimer();
  ensureAudio();
  const iv={work, rest, rounds, name, round:1, phase:"Belastung"};
  if(work<=0){ toast("Belastung muss größer als 0 sein"); return; }
  startIntervalPhase(iv, Date.now()+work*1000);
}

/* ---------- Verlauf & Einstellungen ---------- */
function viewHistory(){
  const hist=[...state.history].sort((a,b)=>new Date(b.finishedAt||b.startedAt)-new Date(a.finishedAt||a.startedAt));
  $("#view").innerHTML=`<h2>Verlauf</h2>`+(hist.length?hist.map(w=>{
    const sets=w.exercises.reduce((n,e)=>n+e.sets.filter(s=>s.done).length,0);
    const vol=w.exercises.reduce((n,e)=>n+e.sets.filter(s=>s.done&&s.weight)
      .reduce((m,s)=>m+s.weight*(s.reps||0),0),0);
    const badges=supersetBadges(w.exercises);
    return `<details class="card"><summary>${esc(w.title)} ·
      ${new Date(w.finishedAt||w.startedAt).toLocaleDateString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit",year:"numeric"})}
      <span class="muted small"> · ${sets} Sätze · ${Math.round(vol).toLocaleString("de-DE")} kg Volumen</span></summary>
      <div style="margin-top:10px">
      ${w.exercises.map(ex=>`<div class="${badges[ex.id]?"linked":""}" style="padding:6px 0">
        <b>${esc(ex.name)}</b>${badges[ex.id]?`<span class="badge">Verbund ${badges[ex.id]}</span>`:""}
        <div class="muted small">${ex.sets.filter(s=>s.done)
          .map(s=>`${s.weight?fmtKg(s.weight):""}×${s.reps}`).join(" · ")}</div></div>`).join("")}
      ${w.notes?`<p class="muted small">${esc(w.notes)}</p>`:""}
      <div class="btnRow" style="justify-content:flex-start">
        <button data-repeat="${w.id}">Wiederholen</button>
        <button class="danger" data-delhist="${w.id}">Löschen</button>
      </div></div></details>`;
  }).join(""):`<div class="card muted">Noch keine Trainings im Verlauf.</div>`);
  document.querySelectorAll("[data-repeat]").forEach(b=>b.onclick=()=>{
    const w=state.history.find(x=>x.id===b.dataset.repeat);
    startWorkout({ name:w.title, exercises:w.exercises.map(ex=>({
      name:ex.name, group:ex.group, equipment:ex.equipment, image:ex.image,
      targetSets:ex.sets.length, targetReps:ex.targetReps,
      targetWeight:ex.sets[0]?ex.sets[0].weight:ex.targetWeight,
      restSeconds:ex.restSeconds, linkedWithNext:ex.linkedWithNext })) }); });
  document.querySelectorAll("[data-delhist]").forEach(b=>b.onclick=()=>{
    if(confirm("Training aus dem Verlauf löschen?")){
      state.history=state.history.filter(x=>x.id!==b.dataset.delhist); save(); render(); }});
}
function viewSettings(){
  const s=state.settings;
  $("#view").innerHTML=`<h2>Einstellungen</h2>
    <div class="card">
      <label style="display:flex;gap:10px;align-items:center">
        <input type="checkbox" id="setAuto" ${s.autoStartTimer?"checked":""} style="width:26px;height:26px;min-height:26px">
        Pausentimer automatisch nach Satz starten</label>
      <label style="display:flex;gap:10px;align-items:center">
        <input type="checkbox" id="setSound" ${s.soundOn?"checked":""} style="width:26px;height:26px;min-height:26px">
        Signalton</label>
      <label>Standard-Pausenzeit</label>
      <button id="setRest" style="width:100%">${fmtDur(s.defaultRestSeconds)} · per Rad ändern</button>
      <div class="btnRow" style="justify-content:flex-start;margin-top:10px">
        <button id="soundTest">Ton-Test (5 Sekunden)</button>
      </div>
      <p class="muted small">Version ${APP_VERSION} · Ton-Test startet die Alarmdatei mit
      5 Sekunden leisem Brummen und dann den Piepsen. Zum Testen danach in eine
      andere App wechseln (iPhone nicht sperren) – der Ton muss trotzdem kommen.</p>
    </div>
    <h3>Daten</h3>
    <div class="card">
      <p class="muted small">Alle Daten (Pläne, Verlauf, Einstellungen) liegen nur lokal auf diesem Gerät.
      Exportiere regelmäßig eine Sicherung, z. B. vor einem Handywechsel.</p>
      <div class="btnRow" style="justify-content:flex-start">
        <button id="exportBtn">Export (JSON)</button>
        <button id="importBtn">Import</button>
        <input type="file" id="importFile" accept="application/json" hidden>
      </div>
    </div>
    <div class="card">
      <p class="muted small">Muse Gainer – eigenständige Version ${APP_VERSION}. Bilder sind eigene Illustrationen.
      Während der Pause spielt die App ein dezentes Brummen als Medienwiedergabe,
      am Ende kommen die lauten Piepse – so soll der Ton auch nach einem App-Wechsel
      kommen, solange das iPhone nicht gesperrt ist. Beim Zurückkommen meldet die App
      eine verpasste Pause sofort nach. Bei vollständig gesperrtem iPhone oder aktivem
      Stummschalter kann eine Web-App trotzdem keinen Ton garantieren – der Bildschirm
      bleibt während des Timers an, und die Restzeit stimmt beim Entsperren.</p>
    </div>`;
  $("#setAuto").onchange=e=>{ s.autoStartTimer=e.target.checked; save(); };
  $("#setSound").onchange=e=>{ s.soundOn=e.target.checked; save(); syncAlarmAudio(); if(s.soundOn) beep(2); };
  $("#setRest").onclick=()=>pickRest(s.defaultRestSeconds,sec=>{
    s.defaultRestSeconds=sec; save(); viewSettings(); });
  $("#soundTest").onclick=()=>{
    if(!s.soundOn){ toast("Signalton ist ausgeschaltet"); return; }
    if(timerState){ toast("Es läuft bereits ein Timer"); return; }
    // Gleicher Weg wie ein echter Pausentimer (Alarmdatei, Playback-Session),
    // damit der Test Vorder- und Hintergrund ehrlich abbildet.
    startRestTimer(5,"Ton-Test");
    toast("Ton-Test läuft: 5 Sekunden – jetzt App wechseln zum Testen");
  };
  $("#exportBtn").onclick=()=>{
    const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download="muse-gainer-sicherung-"+new Date().toISOString().slice(0,10)+".json";
    a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  };
  $("#importBtn").onclick=()=>$("#importFile").click();
  $("#importFile").onchange=e=>{
    const f=e.target.files[0]; if(!f) return;
    f.text().then(txt=>{
      try{
        const data=JSON.parse(txt);
        if(!data.plans||!data.history) throw new Error("format");
        if(confirm("Sicherung importieren und aktuelle Daten ersetzen?")){
          state=data; save(); tab="start"; render(); toast("Import fertig");
        }
      }catch(err){ toast("Datei konnte nicht gelesen werden"); }
    });
  };
}
/* ---------- Bediensperre ---------- */
(function(){
  const overlay=$("#lockOverlay"), btn=$("#lockBtn"), unlock=$("#unlockBtn"), prog=$("#lockProgress");
  btn.onclick=()=>{ overlay.hidden=false; };
  let start=null, raf=null;
  const step=()=>{
    if(!start) return;
    const p=Math.min(1,(Date.now()-start)/2000);
    prog.style.width=(p*100)+"%";
    if(p>=1){ overlay.hidden=true; start=null; prog.style.width="0"; return; }
    raf=requestAnimationFrame(step);
  };
  const begin=(e)=>{ e.preventDefault(); start=Date.now(); step(); };
  const cancel=()=>{ start=null; cancelAnimationFrame(raf); prog.style.width="0"; };
  unlock.addEventListener("pointerdown",begin);
  unlock.addEventListener("pointerup",cancel);
  unlock.addEventListener("pointerleave",cancel);
  unlock.addEventListener("pointercancel",cancel);
  overlay.addEventListener("touchmove",e=>e.preventDefault(),{passive:false});
})();
render();
