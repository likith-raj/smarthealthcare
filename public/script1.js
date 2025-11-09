/* script.js — SmartHealth v5
   Professional visual polish: smooth UI transitions, card reveals, ripple buttons,
   modal/stepper animations, parallax background upgrades, performance tweaks.
   Core app logic remains fully compatible with your previous version.
*/

/* --------------------
   State and DOM helpers
   -------------------- */
const STATE_KEY = 'smarthealth_v5';
const state = {
  name:'', age:null, gender:'', phone:'', email:'',
  issues:[], notes:'', lat:null, lon:null, city:'',
  hospitals:[], checks:[]
};

function $(id){ return document.getElementById(id); }
function saveState(){ localStorage.setItem(STATE_KEY, JSON.stringify(state)); }
function loadState(){ const s = localStorage.getItem(STATE_KEY); if(s) Object.assign(state, JSON.parse(s)); }
function now(){ return new Date().toLocaleString(); }

/* ---------- Inject minimal CSS for animations (no CSS file required) ---------- */
(function injectStyles(){
  if(document.getElementById('smarthealth-anim-css')) return;
  const css = `
  :root{
    --easing: cubic-bezier(.22,.61,.36,1);
    --fast: 200ms; --normal: 360ms; --slow: 700ms;
  }
  /* Canvas stack */
  #bgParticles,#bgWaves{position:fixed;inset:0;z-index:-2;display:block}
  #bgWaves{z-index:-1}
  /* Step panels */
  .step-panel{opacity:0;transform:translateY(12px);transition:opacity var(--normal) var(--easing),transform var(--normal) var(--easing)}
  .step-panel.active{opacity:1;transform:translateY(0)}
  /* Step item pulse */
  .step-item.active .dot{transform:scale(1);box-shadow:0 6px 24px rgba(67,97,238,.35)}
  .step-item .dot{transition:transform var(--fast) var(--easing), box-shadow var(--fast) var(--easing);transform:scale(.9)}
  /* Modal */
  .modal{opacity:0;pointer-events:none;transition:opacity var(--normal) var(--easing)}
  .modal.show{opacity:1;pointer-events:auto}
  .modal .modal-card{transform:translateY(10px) scale(.98);opacity:.96;transition:transform var(--normal) var(--easing),opacity var(--normal) var(--easing)}
  .modal.show .modal-card{transform:translateY(0) scale(1);opacity:1}
  /* Hospital card reveal */
  .hospital-card{opacity:0;transform:translateY(16px);transition:opacity var(--normal) var(--easing),transform var(--normal) var(--easing), box-shadow var(--fast) var(--easing)}
  .hospital-card.revealed{opacity:1;transform:translateY(0)}
  .hospital-card:hover{box-shadow:0 10px 30px rgba(0,0,0,.18)}
  /* Ripple buttons */
  .action-btn, .btn{position:relative;overflow:hidden}
  .ripple{position:absolute;border-radius:999px;transform:translate(-50%,-50%);pointer-events:none;animation:ripple var(--slow) var(--easing) forwards}
  @keyframes ripple{0%{opacity:.25;transform:translate(-50%,-50%) scale(.5)}100%{opacity:0;transform:translate(-50%,-50%) scale(14)}}
  /* Micro-interactions */
  .press{transform:translateY(0);transition:transform var(--fast) var(--easing)}
  .press:active{transform:translateY(1px)}
  /* Toast */
  .toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%) translateY(20px);background:rgba(20,24,36,.9);color:#fff;padding:10px 14px;border-radius:12px;opacity:0;transition:opacity var(--fast) var(--easing), transform var(--fast) var(--easing);z-index:50}
  .toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
  /* Reduced motion */
  @media (prefers-reduced-motion: reduce){
    *{animation:none!important;transition:none!important}
  }
  `;
  const style = document.createElement('style');
  style.id = 'smarthealth-anim-css';
  style.innerHTML = css;
  document.head.appendChild(style);
})();

/* ---------- Initialize UI ---------- */
loadState();
// set inputs if present
if(state.name) { $('inputName').value = state.name; }
if(state.age) { $('inputAge').value = state.age; }
if(state.gender) { $('inputGender').value = state.gender; }
if(state.phone) { $('inputPhone').value = state.phone; }
if(state.email) { $('inputEmail').value = state.email; }
if(state.notes) { $('inputNotes').value = state.notes; }

/* ---------- Helper: toasts ---------- */
function toast(msg){
  let t = document.querySelector('.toast');
  if(!t){ t = document.createElement('div'); t.className='toast'; document.body.appendChild(t); }
  t.textContent = msg; requestAnimationFrame(()=>{ t.classList.add('show'); });
  setTimeout(()=> t.classList.remove('show'), 1800);
}

/* ---------- Stepper control with animated handoff ---------- */
function setActiveStep(n){
  document.querySelectorAll('.step-item').forEach(el => el.classList.toggle('active', Number(el.dataset.step) === n));
  const panels = document.querySelectorAll('.step-panel');
  panels.forEach(p => p.classList.remove('active'));
  const panel = document.querySelector(`#panel-${n}`);
  if(panel){
    // slight stagger on children for polish
    const children = [...panel.querySelectorAll(':scope > *')];
    children.forEach((c,i)=>{ c.style.transitionDelay = `${i*18}ms`; });
    panel.classList.add('active');
  }
  drawMiniChart();
}
setActiveStep(1);

/* ---------- Button bindings (with ripple + micro-interactions) ---------- */
function bindPress(selector){ document.querySelectorAll(selector).forEach(b=> b.classList.add('press')); }
function bindRipple(selector){
  document.addEventListener('click', e => {
    const btn = e.target.closest(selector); if(!btn) return;
    const r = document.createElement('span'); r.className='ripple';
    const rect = btn.getBoundingClientRect();
    r.style.left = (e.clientX-rect.left)+ 'px'; r.style.top = (e.clientY-rect.top)+ 'px';
    r.style.width = r.style.height = Math.max(rect.width, rect.height) + 'px';
    r.style.background = 'rgba(255,255,255,.35)';
    btn.appendChild(r); setTimeout(()=> r.remove(), 650);
  });
}

bindPress('.btn, .action-btn');
bindRipple('.btn, .action-btn');

$('toStep2').addEventListener('click', ()=> {
  state.name = $('inputName').value.trim();
  state.age = Number($('inputAge').value) || null;
  state.gender = $('inputGender').value || '';
  state.phone = $('inputPhone').value.trim();
  state.email = $('inputEmail').value.trim();
  saveState();
  setActiveStep(2);
  toast('Profile saved');
});
$('backTo1').addEventListener('click', ()=> setActiveStep(1));

$('toStep3').addEventListener('click', ()=> {
  const issuesEls = document.querySelectorAll('.checkbox-grid input[type="checkbox"]');
  state.issues = Array.from(issuesEls).filter(b=>b.checked).map(b=>b.value);
  state.notes = $('inputNotes').value.trim();
  saveState();
  setActiveStep(3);
});
$('backTo2').addEventListener('click', ()=> setActiveStep(2));

$('btnGeo').addEventListener('click', ()=> requestGeolocation());
$('btnManual').addEventListener('click', ()=> $('latManual').focus());
$('btnSetManual').addEventListener('click', ()=> {
  const lat = Number($('latManual').value), lon = Number($('lonManual').value);
  if(!lat || !lon){ alert('Enter valid latitude and longitude'); return; }
  state.lat = lat; state.lon = lon; state.city = 'Manual location';
  $('locStatus').innerText = `Manual location set: ${lat.toFixed(6)}, ${lon.toFixed(6)}`;
  saveState();
  showMiniMap();
  toast('Manual location set');
});
$('toStep4').addEventListener('click', ()=> {
  if(!state.lat || !state.lon){ alert('Please set location first.'); return; }
  const radius = Number($('radiusSelect').value || 5);
  fetchNearbyHospitals(state.lat, state.lon, state.city, radius);
  setActiveStep(4);
});
$('backTo3').addEventListener('click', ()=> setActiveStep(3));

$('btnRefresh').addEventListener('click', ()=> {
  if(state.lat && state.lon){
    fetchNearbyHospitals(state.lat, state.lon, state.city, Number($('radiusSelect').value));
  }
});

$('radiusSelect').addEventListener('change', ()=> {
  if(state.lat && state.lon){
    fetchNearbyHospitals(state.lat, state.lon, state.city, Number($('radiusSelect').value));
  }
});

$('btnDone').addEventListener('click', ()=> {
  state.checks.push({ ts: now(), lat: state.lat, lon: state.lon, city: state.city, issues: state.issues });
  if(state.checks.length > 500) state.checks.shift();
  saveState();
  updateStats();
  $('lastSubmission').innerText = `Last: ${now()} — ${state.name || 'Guest'}`;
  toast('Saved to device');
});

$('btnReset').addEventListener('click', ()=> {
  if(!confirm('Clear demo data?')) return;
  localStorage.removeItem(STATE_KEY);
  location.reload();
});

/* modal */
const modal = $('modal'), modalClose = $('modalClose'), modalContent = $('modalContent');
modalClose.addEventListener('click', ()=> modal.classList.remove('show'));
modal.addEventListener('click', (e)=> { if(e.target === modal) modal.classList.remove('show'); });

/* ---------- Geolocation and Nominatim reverse geocode ---------- */
function requestGeolocation(){
  $('locStatus').innerText = 'Requesting location...';
  if(!navigator.geolocation){ $('locStatus').innerText = 'Geolocation not supported.'; return; }
  navigator.geolocation.getCurrentPosition(async pos => {
    state.lat = pos.coords.latitude; state.lon = pos.coords.longitude;
    $('locStatus').innerText = `Location: ${state.lat.toFixed(6)}, ${state.lon.toFixed(6)}`;
    const city = await reverseGeocode(state.lat, state.lon);
    state.city = city || 'your area';
    $('locStatus').innerText += ` — ${state.city}`;
    saveState();
    showMiniMap();
    toast('Location detected');
  }, err => {
    console.warn('geo error', err);
    $('locStatus').innerText = 'Permission denied or unavailable.';
  }, { enableHighAccuracy:true, timeout:10000 });
}

async function reverseGeocode(lat, lon){
  try{
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
    if(!res.ok) return null;
    const data = await res.json();
    const addr = data.address || {};
    return addr.city || addr.town || addr.village || addr.county || addr.state || null;
  }catch(e){ console.warn(e); return null; }
}

/* ---------- Overpass API query for hospitals ---------- */
async function fetchNearbyHospitals(lat, lon, city='your area', radiusKm=5){
  $('hospitalList').innerHTML = `<div class="muted">Searching hospitals within ${radiusKm} km...</div>`;
  const radiusDegrees = radiusKm / 111; // approximate degrees
  const lat1 = lat - radiusDegrees, lon1 = lon - radiusDegrees, lat2 = lat + radiusDegrees, lon2 = lon + radiusDegrees;

  const query = `[out:json][timeout:25];(node["amenity"="hospital"](${lat1},${lon1},${lat2},${lon2});way["amenity"="hospital"](${lat1},${lon1},${lat2},${lon2});relation["amenity"="hospital"](${lat1},${lon1},${lat2},${lon2}););out center;`;
  const url = 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(query);

  try{
    const res = await fetch(url);
    if(!res.ok) throw new Error('Overpass fetch failed');
    const data = await res.json();
    const elements = (data.elements || []).map(el => {
      const latv = el.lat || (el.center && el.center.lat) || null;
      const lonv = el.lon || (el.center && el.center.lon) || null;
      return { id: el.id, lat: latv, lon: lonv, tags: el.tags || {} };
    }).filter(e => e.lat && e.lon);

    // dedupe
    const seen = new Map(); const uniq = [];
    for(const h of elements){
      const key = `${h.lat.toFixed(5)}|${h.lon.toFixed(5)}`;
      if(!seen.has(key)){ seen.set(key,true); uniq.push(h); }
    }

    const hospitals = uniq.map(h => {
      const distance = haversine(lat, lon, h.lat, h.lon);
      const name = h.tags.name || `Hospital near ${city || 'your area'}`;
      const beds = Math.floor(Math.random()*60) + 5; // simulated
      const phone = h.tags.phone || h.tags['contact:phone'] || fakePhone();
      return { id:h.id, name, lat:h.lat, lon:h.lon, distance: Number(distance.toFixed(2)), beds, phone, rawTags: h.tags };
    });

    const sortBy = $('sortSelect').value || 'distance';
    hospitals.sort((a,b) => sortBy === 'beds' ? b.beds - a.beds : a.distance - b.distance);

    state.hospitals = hospitals;
    saveState();
    renderHospitalList(hospitals);
    renderMapLarge(hospitals, radiusKm);
    updateStats();
    showTips(hospitals);
    return hospitals;
  }catch(err){
    console.error(err);
    $('hospitalList').innerHTML = `<div class="muted">Failed to fetch hospitals. Try again later.</div>`;
    return [];
  }
}

/* ---------- Haversine distance ---------- */
function haversine(lat1, lon1, lat2, lon2){
  const R = 6371;
  const dLat = deg2rad(lat2-lat1), dLon = deg2rad(lon2-lon1);
  const a = Math.sin(dLat/2)**2 + Math.cos(deg2rad(lat1))*Math.cos(deg2rad(lat2))*Math.sin(dLon/2)**2;
  const c = 2*Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}
function deg2rad(d){ return d * (Math.PI/180); }

/* ---------- Helpers: fake phone ---------- */
function fakePhone(){ return '+91-' + (Math.floor(900000000 + Math.random()*100000000)).toString(); }

/* ---------- Render hospital list UI + animated reveal ---------- */
function renderHospitalList(hospitals){
  const container = $('hospitalList'); container.innerHTML = '';
  if(!hospitals || hospitals.length===0){ container.innerHTML = '<div class="muted">No hospitals found.</div>'; return; }
  $('insHosp').innerText = hospitals.length;

  const obs = new IntersectionObserver((entries)=>{
    entries.forEach(ent=>{ if(ent.isIntersecting){ ent.target.classList.add('revealed'); obs.unobserve(ent.target); } });
  },{threshold:0.12});

  hospitals.forEach((h, idx) => {
    const card = document.createElement('div'); card.className = 'hospital-card';
    card.innerHTML = `
      <h3>${escapeHtml(h.name)}</h3>
      <div class="hospital-meta">📍 ${h.distance} km • 🛏 ${h.beds} beds</div>
      <div class="hospital-meta">📞 ${h.phone}</div>
      <div class="hospital-actions">
        <button class="action-btn call btn" data-idx="${idx}">Call</button>
        <button class="action-btn directions btn" data-idx="${idx}">Directions</button>
        <button class="action-btn details btn" data-idx="${idx}">Details</button>
      </div>
    `;
    container.appendChild(card);
    obs.observe(card);

    // bind
    card.querySelector('.call').addEventListener('click', ()=> { window.location.href = `tel:${h.phone.replace(/\s+/g,'')}`; });
    card.querySelector('.directions').addEventListener('click', ()=> {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lon}`, '_blank');
    });
    card.querySelector('.details').addEventListener('click', ()=> openHospitalModal(h));
  });
}

/* ---------- Modal ---------- */
function openHospitalModal(h){
  modalContent.innerHTML = `
    <div class="modal-card">
      <h2>${escapeHtml(h.name)}</h2>
      <p class="small muted">Distance: ${h.distance} km • Beds: ${h.beds}</p>
      <p>Phone: <a href="tel:${h.phone}">${h.phone}</a></p>
      <p class="small muted">Tags: ${Object.keys(h.rawTags||{}).join(', ') || 'n/a'}</p>
      <div class="mt">
        <button class="btn" onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lon}','_blank')">Get Directions</button>
        <button class="btn ghost" onclick="document.getElementById('modal').classList.remove('show')">Close</button>
      </div>
    </div>
  `;
  modal.classList.add('show');
}

/* ---------- Map: mini map preview and large map ---------- */
let miniMap=null, largeMap=null, markers = [], userMarker=null, radiusCircle=null;
function showMiniMap(){
  if(!state.lat || !state.lon) return;
  if(!miniMap){
    miniMap = L.map('miniMap', { zoomControl:false, attributionControl:false }).setView([state.lat, state.lon], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(miniMap);
  } else miniMap.setView([state.lat, state.lon], 12);

  if(userMarker){ try{ miniMap.removeLayer(userMarker); }catch(e){} }
  userMarker = L.marker([state.lat, state.lon]).addTo(miniMap).bindPopup('You are here').openPopup();
}

function renderMapLarge(hospitals, radiusKm){
  if(!state.lat || !state.lon) return;
  if(!largeMap){
    largeMap = L.map('mapLarge').setView([state.lat, state.lon], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(largeMap);
  } else largeMap.setView([state.lat, state.lon], 13);

  // remove old markers except tiles
  if(Array.isArray(markers) && markers.length) markers.forEach(m=>{ try{ largeMap.removeLayer(m);}catch(e){} });
  markers = [];

  if(userMarker){ try{ largeMap.removeLayer(userMarker);}catch(e){} }
  userMarker = L.marker([state.lat, state.lon], { title:'You' }).addTo(largeMap).bindPopup('You are here');

  if(radiusCircle){ largeMap.removeLayer(radiusCircle); radiusCircle = null; }
  radiusCircle = L.circle([state.lat, state.lon], { radius: radiusKm*1000, color:'#3f80ff', fillColor:'#3f80ff', fillOpacity:0.08 }).addTo(largeMap);

  hospitals.forEach(h => {
    const m = L.marker([h.lat, h.lon]).addTo(largeMap).bindPopup(`<b>${h.name}</b><br>${h.distance} km • ${h.beds} beds`);
    markers.push(m);
  });
}

/* ---------- Tips ---------- */
function showTips(hospitals){
  const tips = [
    "Call the hospital before visiting to confirm bed availability.",
    "Carry a government ID and any medical records.",
    "In emergencies, contact local emergency services immediately.",
    "Prefer hospitals with higher bed availability for quicker admission.",
    "Follow local health protocols and wear a mask when visiting."
  ];
  const tip = tips[Math.floor(Math.random()*tips.length)];
  $('tipsBox').innerHTML = `<strong>Tip:</strong> ${tip}`;
}

/* ---------- Mini sparkline chart ---------- */
function drawMiniChart(){
  const canvas = $('miniChart'); if(!canvas) return;
  const ctx = canvas.getContext('2d'); ctx.clearRect(0,0,canvas.width, canvas.height);
  const data = state.checks.slice(-12).map((c,i)=> (i+1) );
  const w = canvas.width, h = canvas.height;
  if(data.length === 0){
    ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(0,0,w,h);
    ctx.fillStyle = '#9aa4b2'; ctx.font='12px Inter'; ctx.fillText('No checks yet', 12, 22); return;
  }
  const max = Math.max(...data);
  ctx.beginPath();
  data.forEach((v,i) => {
    const x = 12 + i * ((w-24) / Math.max(1,data.length-1));
    const y = h - 12 - ((v/max) * (h-24));
    if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
  });
  const grad = ctx.createLinearGradient(0,0,w,0); grad.addColorStop(0,'#00d4ff'); grad.addColorStop(1,'#7b61ff');
  ctx.strokeStyle = grad; ctx.lineWidth = 2; ctx.stroke();
}

/* ---------- Utilities ---------- */
function escapeHtml(s){ if(!s) return ''; return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c])); }
function updateStats(){ $('statChecks').innerText = state.checks.length || 0; $('insChecks').innerText = state.checks.length || 0; $('statHosp').innerText = state.hospitals.length || 0; $('insHosp').innerText = state.hospitals.length || 0; }

/* ---------- Background Canvas Animations ----------
   Layers: gradient • particles • links • waves • mouse drift
----------------------------------------------- */
(function backgroundAnimations(){
  const pCanvas = document.getElementById('bgParticles');
  const pCtx = pCanvas.getContext('2d');
  const wCanvas = document.getElementById('bgWaves');
  const wCtx = wCanvas.getContext('2d');

  let particles = [], waves = [];
  let mouse = {x:null,y:null};

  function resize(){
    pCanvas.width = window.innerWidth; pCanvas.height = window.innerHeight;
    wCanvas.width = window.innerWidth; wCanvas.height = window.innerHeight;
    initParticles();
    initWaves();
  }
  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('mousemove', e=>{ mouse.x=e.clientX; mouse.y=e.clientY; });

  // particles
  function initParticles(){
    particles = [];
    const count = Math.max(40, Math.floor(window.innerWidth * window.innerHeight / 80000));
    for(let i=0;i<count;i++){
      particles.push({
        x: Math.random()*pCanvas.width,
        y: Math.random()*pCanvas.height,
        r: 3 + Math.random()*4,
        vx: (Math.random()-0.5)*0.6,
        vy: (Math.random()-0.5)*0.6,
        col: ['#00d4ff','#7b61ff','#6ef6c5','#ff8cc6'][Math.floor(Math.random()*4)],
        a: 0.45 + Math.random()*0.45
      });
    }
  }

  // waves
  function initWaves(){
    waves = [];
    for(let i=0;i<4;i++){
      waves.push({ amp: 20+Math.random()*50, freq: 0.0015 + Math.random()*0.003, phase: Math.random()*Math.PI*2, speed: 0.15 + Math.random()*0.3, color: `hsla(${200+Math.random()*120},70%,60%,${0.05+Math.random()*0.08})` });
    }
  }

  function drawGradient(ctx,w,h){
    const g = ctx.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'#0f2027'); g.addColorStop(0.5,'#203a43'); g.addColorStop(1,'#2c5364');
    ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
  }

  function loop(){
    // gradient background
    drawGradient(pCtx, pCanvas.width, pCanvas.height);

    // particles
    for(const p of particles){
      p.x += p.vx; p.y += p.vy;
      if(p.x < 0 || p.x > pCanvas.width) p.vx *= -1;
      if(p.y < 0 || p.y > pCanvas.height) p.vy *= -1;

      // light parallax: drift away from cursor
      if(mouse.x!=null){
        const dx = p.x - mouse.x, dy = p.y - mouse.y; const dist = Math.hypot(dx,dy);
        if(dist < 120){ p.x += dx*0.02; p.y += dy*0.02; }
      }

      const g = pCtx.createRadialGradient(p.x,p.y,1,p.x,p.y,p.r*3);
      g.addColorStop(0, rgbaHex(p.col, p.a)); g.addColorStop(1, rgbaHex(p.col, 0));
      pCtx.fillStyle = g; pCtx.beginPath(); pCtx.arc(p.x,p.y,p.r*3,0,Math.PI*2); pCtx.fill();
    }

    // particle links
    for(let i=0;i<particles.length;i++){
      for(let j=i+1;j<particles.length;j++){
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y; const d = Math.hypot(dx,dy);
        if(d < 140){
          pCtx.strokeStyle = `rgba(255,255,255,${0.1*(1-d/140)})`;
          pCtx.lineWidth = 1; pCtx.beginPath(); pCtx.moveTo(a.x,a.y); pCtx.lineTo(b.x,b.y); pCtx.stroke();
        }
      }
    }

    // waves
    wCtx.clearRect(0,0,wCanvas.width,wCanvas.height);
    const t = Date.now()/1000;
    for(const w of waves){
      wCtx.beginPath(); wCtx.fillStyle = w.color; wCtx.moveTo(0,wCanvas.height);
      for(let x=0;x<wCanvas.width;x+=6){
        const y = wCanvas.height*0.7 + Math.sin(x*w.freq + t*w.speed + w.phase)*w.amp;
        wCtx.lineTo(x,y);
      }
      wCtx.lineTo(wCanvas.width,wCanvas.height); wCtx.closePath(); wCtx.fill();
    }

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  function rgbaHex(hex, a){
    const c = hex.replace('#','');
    const r = parseInt(c.substring(0,2),16), g = parseInt(c.substring(2,4),16), b = parseInt(c.substring(4,6),16);
    return `rgba(${r},${g},${b},${a})`;
  }
})();

/* ---------- Initial UI update ---------- */
updateStats();
drawMiniChart();


/* End of script.js v5 */
