
/* ─────────────────────────────────────────
   STORAGE  (localStorage-backed)
───────────────────────────────────────── */
const S = {
  get users()   { try{ return JSON.parse(localStorage.getItem('nm_u')||'[]'); }catch(e){return[];} },
  get current() { try{ return JSON.parse(localStorage.getItem('nm_me')||'null'); }catch(e){return null;} },
  get requests(){ try{ return JSON.parse(localStorage.getItem('nm_r')||'null')||seedRequests(); }catch(e){return seedRequests();} },
  get offers()  { try{ return JSON.parse(localStorage.getItem('nm_o')||'[]'); }catch(e){return[];} },
  get notifs()  { try{ return JSON.parse(localStorage.getItem('nm_n')||'[]'); }catch(e){return[];} },
  saveU(v) { localStorage.setItem('nm_u',JSON.stringify(v)); },
  saveMe(v){ localStorage.setItem('nm_me',JSON.stringify(v)); },
  saveR(v) { localStorage.setItem('nm_r',JSON.stringify(v)); },
  saveO(v) { localStorage.setItem('nm_o',JSON.stringify(v)); },
  saveN(v) { localStorage.setItem('nm_n',JSON.stringify(v)); },
};

function seedRequests() {
  const r = [
    {id:'r1',title:'Help me shift my apartment',desc:'Moving from 3rd floor, no elevator. Need 2 energetic people — boxes + sofa + bed, about 4 hours total.',price:800,status:'open',name:'Arjun K.',lat:19.076,lng:72.877,city:'Mumbai',date:'2 hrs ago',emoji:'📦',color:'#E8650A',cat:'Moving',uid:'demo'},
    {id:'r2',title:'Teach my daughter basic Python',desc:"She's 14 and keen to learn programming. Patient, good-with-kids tutor needed. 3 sessions × 1 hour.",price:600,status:'open',name:'Meera T.',lat:12.971,lng:77.594,city:'Bangalore',date:'4 hrs ago',emoji:'📚',color:'#2A9D6F',cat:'Teaching',uid:'demo'},
    {id:'r3',title:'Fix my leaking kitchen tap',desc:'Kitchen tap leaking for a week. Basic plumbing skills needed. Tools available at home.',price:250,status:'in-progress',name:'Vikram S.',lat:28.613,lng:77.209,city:'Delhi',date:'Yesterday',emoji:'🔧',color:'#1B1340',cat:'Repairs',uid:'demo'},
    {id:'r4',title:'Grocery run for elderly aunt',desc:'Aunt is 78 and cannot step out. Need someone to shop and deliver. List + money provided.',price:150,status:'open',name:'Priya D.',lat:18.52,lng:73.856,city:'Pune',date:'3 hrs ago',emoji:'🛒',color:'#E05C7A',cat:'Shopping',uid:'demo'},
    {id:'r5',title:"Photography for sister's birthday",desc:'Camera person needed for 3-hr indoor evening event, ~50 guests.',price:1200,status:'open',name:'Rohan M.',lat:22.572,lng:88.363,city:'Kolkata',date:'5 hrs ago',emoji:'📷',color:'#F5B800',cat:'Other',uid:'demo'},
    {id:'r6',title:'Mock interview for SWE role',desc:'Software engineering interview next week. Need mock interviewer for 2 sessions.',price:500,status:'open',name:'Anika R.',lat:17.385,lng:78.486,city:'Hyderabad',date:'1 day ago',emoji:'💼',color:'#2A9D6F',cat:'Teaching',uid:'demo'},
    {id:'r7',title:'Assemble IKEA wardrobe + bookshelf',desc:'Instructions are confusing. Need handy person for 2–3 hours.',price:350,status:'done',name:'Suresh P.',lat:13.082,lng:80.27,city:'Chennai',date:'2 days ago',emoji:'🪑',color:'#7B6FA0',cat:'Repairs',uid:'demo'},
    {id:'r8',title:'Morning dog walks (weekdays)',desc:'Golden retriever, super friendly. 45-min walk. 5 days a week.',price:200,status:'open',name:'Kavya N.',lat:12.295,lng:76.639,city:'Mysore',date:'6 hrs ago',emoji:'🐕',color:'#E8650A',cat:'Other',uid:'demo'},
  ];
  S.saveR(r); return r;
}

/* ─────────────────────────────────────────
   PAGE ROUTING
───────────────────────────────────────── */
function goPage(id) {
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('on'));
  document.getElementById(id).classList.add('on');
  window.scrollTo(0,0);
}

function boot() {
  const me = S.current;
  renderPreview();
  if(!me) { goPage('pg-landing'); return; }
  goPage('pg-app');
  applyUser(me);
  switchV('feed');
}

function applyUser(u) {
  const ini = u.name[0].toUpperCase();
  const col = u.color||'#E8650A';
  document.getElementById('nav-av').textContent = ini;
  document.getElementById('nav-av').style.background = col;
  document.getElementById('nav-uname').textContent = u.name.split(' ')[0];
  document.getElementById('greeting-name').textContent = u.name.split(' ')[0];
  document.getElementById('pf-name').value = u.name;
  document.getElementById('d-av').textContent = ini;
  document.getElementById('d-av').style.background = col;
  document.getElementById('d-name').textContent = u.name;
  document.getElementById('d-email').textContent = u.email;
  const unread = S.notifs.filter(n=>!n.read).length;
  document.getElementById('ndot').style.display = unread ? 'block' : 'none';
}

/* ─────────────────────────────────────────
   VIEW SWITCHING
───────────────────────────────────────── */
let curV = 'feed';
function switchV(v) {
  curV = v;
  document.querySelectorAll('.view').forEach(el=>el.classList.remove('on'));
  document.querySelectorAll('.ntab').forEach(t=>t.classList.remove('on'));
  const vel = document.getElementById('v-'+v);
  const tel = document.getElementById('t-'+v);
  if(vel) vel.classList.add('on');
  if(tel) tel.classList.add('on');
  window.scrollTo(0,0);
  if(v==='feed')          { ffcount=6; renderFeed(); }
  if(v==='myrequests')    renderMyR();
  if(v==='dashboard')     renderDash();
  if(v==='notifications') renderNotifs();
}

/* ─────────────────────────────────────────
   AUTH — LOGIN
───────────────────────────────────────── */
function clrErr(id) { document.getElementById(id)?.classList.remove('err'); }
function setFErr(id){ document.getElementById(id)?.classList.add('err'); }
function showAlert(id,msg,type='err'){
  const el=document.getElementById(id);
  el.textContent=(type==='err'?'⚠️ ':'✅ ')+msg;
  el.className='alert '+type+' show';
}
function hideAlert(id){ document.getElementById(id).className='alert err'; }

function doLogin() {
  const email = document.getElementById('l-email').value.trim();
  const pass  = document.getElementById('l-pass').value;
  let ok = true;
  if(!email||!/\S+@\S+\.\S+/.test(email)){ setFErr('lf-em'); ok=false; }
  if(!pass){ setFErr('lf-pw'); ok=false; }
  if(!ok) return;
  const btn=document.getElementById('l-btn');
  btn.disabled=true; btn.innerHTML='<div class="spinner"></div> Logging in…';
  setTimeout(()=>{
    const user = S.users.find(u=>u.email.toLowerCase()===email.toLowerCase()&&u.password===pass);
    btn.disabled=false; btn.innerHTML='Log In';
    if(!user){ showAlert('lerr','Incorrect email or password. Try the Demo Account!'); return; }
    hideAlert('lerr');
    S.saveMe(user);
    addNotif('👋 Welcome back!',`Great to see you, ${user.name.split(' ')[0]}!`);
    goPage('pg-app'); applyUser(user); switchV('feed');
    showToast('👋 Welcome back, '+user.name.split(' ')[0]+'!');
  },900);
}

/* ─────────────────────────────────────────
   AUTH — SIGNUP
───────────────────────────────────────── */
const AV_COLS=['#E8650A','#2A9D6F','#1B1340','#E05C7A','#F5B800','#342873'];
function pstrength(){
  const p=document.getElementById('s-pass').value;
  const bar=document.getElementById('pbar');
  let s=0;
  if(p.length>=6)s++; if(p.length>=10)s++; if(/[A-Z]/.test(p))s++; if(/[0-9]/.test(p))s++; if(/[^A-Za-z0-9]/.test(p))s++;
  bar.style.width=(s/5*100)+'%';
  bar.style.background=['#E05C7A','#E05C7A','#F5B800','#F5B800','#2A9D6F','#2A9D6F'][s];
}

function doSignup(){
  const fn=document.getElementById('s-fn').value.trim();
  const ln=document.getElementById('s-ln').value.trim();
  const em=document.getElementById('s-email').value.trim();
  const ct=document.getElementById('s-city').value.trim();
  const pw=document.getElementById('s-pass').value;
  const tr=document.getElementById('s-terms').checked;
  let ok=true;
  if(!fn){setFErr('sf-fn');ok=false;} if(!ln){setFErr('sf-ln');ok=false;}
  if(!em||!/\S+@\S+\.\S+/.test(em)){setFErr('sf-em');ok=false;}
  if(!ct){setFErr('sf-city');ok=false;}
  if(!pw||pw.length<6){setFErr('sf-pw');ok=false;}
  if(!ok) return;
  if(!tr){showAlert('serr','Please agree to the Terms to continue.');return;}
  const users=S.users;
  if(users.find(u=>u.email.toLowerCase()===em.toLowerCase())){showAlert('serr','Email already registered. Log in instead.');return;}
  const btn=document.getElementById('s-btn');
  btn.disabled=true; btn.innerHTML='<div class="spinner"></div> Creating…';
  setTimeout(()=>{
    const col=AV_COLS[users.length%AV_COLS.length];
    const user={id:'u_'+Date.now(),name:`${fn} ${ln}`,email:em,city:ct,password:pw,color:col,joined:new Date().toISOString()};
    users.push(user); S.saveU(users); S.saveMe(user);
    addNotif('🎉 Welcome to Namaste!',`Your account is ready, ${fn}! Start browsing or post your first request.`);
    btn.disabled=false; btn.innerHTML='Create Account 🙏';
    goPage('pg-app'); applyUser(user); switchV('feed');
    showToast('🎉 Welcome to Namaste, '+fn+'!');
  },1100);
}

function demoLogin(){
  const users=S.users;
  let d=users.find(u=>u.id==='demo');
  if(!d){d={id:'demo',name:'Demo User',email:'demo@namaste.app',city:'Mumbai',password:'demo123',color:'#E8650A',joined:new Date().toISOString()};users.push(d);S.saveU(users);}
  S.saveMe(d);
  addNotif('🎮 Demo Mode Active','All features unlocked. Explore Namaste freely!');
  goPage('pg-app'); applyUser(d); switchV('feed');
  showToast('🎮 Demo account loaded!');
}

function logout(){
  S.saveMe(null);
  goPage('pg-landing');
  showToast('👋 Logged out. See you soon!');
}

/* ─────────────────────────────────────────
   FEED
───────────────────────────────────────── */
let ffilter='all', ffcount=6;
function renderFeed(){
  const all=S.requests;
  const me=S.current;
  const filtered = ffilter==='all' ? all : all.filter(r=>r.status===ffilter||(ffilter==='done'&&r.status==='done'));
  const slice=filtered.slice(0,ffcount);
  const grid=document.getElementById('feed-grid');
  if(!slice.length){
    grid.innerHTML=`<div class="empty-s" style="grid-column:1/-1;"><div class="ei">🙏</div><h3>No requests here</h3><p>Try a different filter or check back later.</p></div>`;
    document.getElementById('lmore-btn').style.display='none'; return;
  }
  grid.innerHTML=slice.map((r,i)=>{
    const isOwn=me&&r.uid===me.id;
    const offered=S.offers.some(o=>o.rid===r.id&&o.uid===me?.id);
    const aBtn=isOwn
      ?`<button class="cactbtn" style="background:var(--text-muted);cursor:default;font-size:11px;">Your post</button>`
      :offered
        ?`<button class="cactbtn accepted" disabled>✓ Offered</button>`
        :r.status==='open'
          ?`<button class="cactbtn" onclick="event.stopPropagation();quickOffer('${r.id}')">Help →</button>`
          :'';
    return `<div class="hcard" style="animation-delay:${i*.05}s" onclick="openMod('${r.id}')">
      <div class="ctop">
        <span class="cbadge ${r.status==='open'?'bo':r.status==='in-progress'?'bp':'bd'}">${r.status==='open'?'● Open':r.status==='in-progress'?'● In Progress':'✓ Done'}</span>
        <span class="cprice">₹${r.price}</span>
      </div>
      <div class="ctitle">${r.emoji||'📋'} ${r.title}</div>
      <div class="cdesc">${r.desc}</div>
      <div class="cfoot">
        <div class="cauth">
          <div class="cav" style="background:${r.color||'#E8650A'}">${r.name?r.name[0]:'?'}</div>
          <div><div class="caname">${r.name}</div><div class="cmeta">📍 ${r.city||'Nearby'} · ${r.date||'Recently'}</div></div>
        </div>
        ${aBtn}
      </div>
    </div>`;
  }).join('');
  document.getElementById('lmore-btn').style.display=filtered.length>ffcount?'block':'none';
}

document.getElementById('frow').addEventListener('click',e=>{
  if(!e.target.classList.contains('fchip')) return;
  document.querySelectorAll('#frow .fchip').forEach(c=>c.classList.remove('on'));
  e.target.classList.add('on');
  ffilter=e.target.dataset.f; ffcount=6; renderFeed();
});
document.getElementById('lmore-btn').onclick=()=>{ ffcount+=3; renderFeed(); };

function quickOffer(rid){
  const me=S.current;
  if(!me){showToast('⚠️ Please log in first!');return;}
  const offers=S.offers;
  if(offers.some(o=>o.rid===rid&&o.uid===me.id)){showToast('⚠️ You already offered help!');return;}
  offers.push({id:'o_'+Date.now(),rid,uid:me.id,at:new Date().toISOString()});
  S.saveO(offers);
  const req=S.requests.find(r=>r.id===rid);
  addNotif('🤝 Offer sent!',`You offered help for: "${req?.title||'a request'}"`);
  renderFeed(); renderDash();
  showToast('🙏 Offer sent! The requester will be notified.');
}

/* ─────────────────────────────────────────
   MODAL
───────────────────────────────────────── */
let modRid=null;
function openMod(id){
  const r=S.requests.find(x=>x.id===id);
  if(!r) return;
  modRid=id;
  const me=S.current;
  document.getElementById('m-price').textContent='₹'+r.price;
  document.getElementById('m-title').textContent=(r.emoji||'📋')+' '+r.title;
  document.getElementById('m-desc').textContent=r.desc;
  document.getElementById('m-status').textContent=r.status.replace('-',' ').replace(/^\w/,c=>c.toUpperCase());
  document.getElementById('m-auth').textContent=r.name;
  document.getElementById('m-cat').textContent=r.cat||'General';
  document.getElementById('m-loc').textContent=r.city||`${r.lat?.toFixed(3)},${r.lng?.toFixed(3)}`;
  const isOwn=me&&r.uid===me.id;
  const offered=S.offers.some(o=>o.rid===id&&o.uid===me?.id);
  const btns=document.getElementById('mbtns');
  if(isOwn){
    btns.innerHTML=`<button class="maccept" style="background:var(--rose);" onclick="delReq('${id}')">🗑 Delete Request</button><button class="mcancel" onclick="closeMod()">Close</button>`;
  } else if(offered){
    btns.innerHTML=`<button class="maccept" style="background:var(--jade);cursor:default;" disabled>✓ You already offered</button><button class="mcancel" onclick="closeMod()">Close</button>`;
  } else if(r.status==='open'){
    btns.innerHTML=`<button class="maccept" onclick="acceptMod()">✋ Offer to Help</button><button class="mcancel" onclick="closeMod()">Close</button>`;
  } else {
    btns.innerHTML=`<button class="mcancel" onclick="closeMod()" style="flex:1;padding:12px;">Close</button>`;
  }
  document.getElementById('mover').classList.add('on');
}
function closeMod(e){
  if(e&&e.target!==document.getElementById('mover')&&e.type==='click') return;
  if(e&&e.target!==document.getElementById('mover')) return;
  document.getElementById('mover').classList.remove('on');
}
function acceptMod(){ quickOffer(modRid); document.getElementById('mover').classList.remove('on'); }
function delReq(id){
  const reqs=S.requests.filter(r=>r.id!==id); S.saveR(reqs);
  document.getElementById('mover').classList.remove('on');
  renderFeed(); if(curV==='myrequests') renderMyR(); renderDash();
  showToast('🗑 Request deleted.');
}

/* ─────────────────────────────────────────
   POST REQUEST
───────────────────────────────────────── */
let selCat='';
document.getElementById('cat-grid').addEventListener('click',e=>{
  const b=e.target.closest('.catbtn'); if(!b) return;
  document.querySelectorAll('.catbtn').forEach(x=>x.classList.remove('on'));
  b.classList.add('on'); selCat=b.dataset.c;
});

function detectLoc(){
  const btn=document.getElementById('det-btn');
  if(!navigator.geolocation){showToast('⚠️ Geolocation not supported');return;}
  btn.textContent='⏳ Detecting…'; btn.disabled=true;
  navigator.geolocation.getCurrentPosition(pos=>{
    document.getElementById('pf-lat').value=pos.coords.latitude.toFixed(6);
    document.getElementById('pf-lng').value=pos.coords.longitude.toFixed(6);
    btn.textContent='✅ Detected'; btn.disabled=false;
    showToast('📍 Location detected!');
    setTimeout(()=>{btn.textContent='📍 Detect';},2500);
  },()=>{
    document.getElementById('pf-lat').value='19.076090';
    document.getElementById('pf-lng').value='72.877426';
    btn.textContent='📍 Detect'; btn.disabled=false;
    showToast('📍 Default coords used (Mumbai)');
  });
}

function submitPost(){
  const title=document.getElementById('pf-title').value.trim();
  const desc =document.getElementById('pf-desc').value.trim();
  const price=document.getElementById('pf-price').value;
  const name =document.getElementById('pf-name').value.trim();
  const lat  =document.getElementById('pf-lat').value;
  const lng  =document.getElementById('pf-lng').value;
  const me   =S.current;
  document.getElementById('perr').className='alert err';
  document.getElementById('pok').className='alert ok';
  if(!title||title.length<5){ showAlert('perr','Title must be at least 5 characters.'); return; }
  if(!desc||desc.length<10){  showAlert('perr','Description must be at least 10 characters.'); return; }
  if(!price||isNaN(price)||Number(price)<0){ showAlert('perr','Please enter a valid price (₹0 or more).'); return; }
  if(!lat||!lng){ showAlert('perr','Please provide location. Click "📍 Detect" or enter manually.'); return; }
  const btn=document.getElementById('p-submit');
  const txt=document.getElementById('p-submit-txt');
  btn.disabled=true; txt.innerHTML='<div class="spinner"></div> Posting…';
  setTimeout(()=>{
    const catEmoji={Moving:'📦',Teaching:'📚',Repairs:'🔧',Shopping:'🛒',Tech:'💻',Other:'✨'};
    const catCol  ={Moving:'#E8650A',Teaching:'#2A9D6F',Repairs:'#1B1340',Shopping:'#E05C7A',Tech:'#342873',Other:'#F5B800'};
    const cat=selCat||'Other';
    const nr={id:'r_'+Date.now(),title,desc,price:Number(price),status:'open',name:name||(me?.name||'Anonymous'),lat:parseFloat(lat),lng:parseFloat(lng),city:me?.city||'Your City',date:'Just now',emoji:catEmoji[cat]||'📋',color:catCol[cat]||'#E8650A',cat,uid:me?.id||'anon'};
    const reqs=S.requests; reqs.unshift(nr); S.saveR(reqs);
    ['pf-title','pf-desc','pf-price','pf-lat','pf-lng'].forEach(id=>document.getElementById(id).value='');
    document.getElementById('pf-name').value=me?.name||'';
    document.querySelectorAll('.catbtn').forEach(b=>b.classList.remove('on')); selCat='';
    btn.disabled=false; txt.innerHTML='🙏 Post Help Request';
    showAlert('pok','🎉 Your request is live! Helpers can see it now.','ok');
    setTimeout(()=>{ document.getElementById('pok').className='alert ok'; },4000);
    addNotif('📋 Request posted!',`"${title}" is now live in the feed.`);
    renderDash(); showToast('✅ Posted! Redirecting to feed…');
    setTimeout(()=>switchV('feed'),1600);
  },1100);
}

/* ─────────────────────────────────────────
   MY REQUESTS
───────────────────────────────────────── */
function renderMyR(){
  const me=S.current; if(!me) return;
  const mine=S.requests.filter(r=>r.uid===me.id);
  const cont=document.getElementById('mr-list');
  if(!mine.length){
    cont.innerHTML=`<div class="empty-s"><div class="ei">📋</div><h3>No requests yet</h3><p>Post your first help request!</p><button class="btn-p" style="margin-top:14px;padding:10px 20px;font-size:13px;" onclick="switchV('post')">+ Post Request</button></div>`;
    return;
  }
  const offers=S.offers;
  cont.innerHTML=mine.map(r=>{
    const oc=offers.filter(o=>o.rid===r.id).length;
    return `<div class="mritem">
      <div class="mremi">${r.emoji||'📋'}</div>
      <div class="mrbody">
        <div class="mrtit">${r.title}</div>
        <div class="mrmeta">📍 ${r.city} · ${r.date} · <span class="cbadge ${r.status==='open'?'bo':r.status==='in-progress'?'bp':'bd'}" style="font-size:10px;">${r.status}</span>${oc>0?` · <span style="color:var(--jade);font-weight:600;">🤝 ${oc} offer${oc>1?'s':''}</span>`:''}</div>
      </div>
      <div class="mrright">
        <span class="mrprice">₹${r.price}</span>
        <button class="icbtn" onclick="delReq('${r.id}')" title="Delete">🗑</button>
      </div>
    </div>`;
  }).join('');
}

/* ─────────────────────────────────────────
   DASHBOARD
───────────────────────────────────────── */
function renderDash(){
  const me=S.current; if(!me) return;
  const mine=S.requests.filter(r=>r.uid===me.id);
  const open=mine.filter(r=>r.status==='open').length;
  const myOff=S.offers.filter(o=>o.uid===me.id).length;
  document.getElementById('ps-posted').textContent=mine.length;
  document.getElementById('ps-helped').textContent=myOff;
  document.getElementById('ps-earned').textContent=myOff>0?`₹${myOff*120}`:'₹0';
  document.getElementById('dc-total').textContent=mine.length;
  document.getElementById('dc-open').textContent=open;
  document.getElementById('dc-off').textContent=myOff;
  document.getElementById('dc-rat').textContent=myOff>2?'4.8★':myOff>0?'4.5★':'New';
}

/* ─────────────────────────────────────────
   NOTIFICATIONS
───────────────────────────────────────── */
function addNotif(title,desc){
  const n=S.notifs; n.unshift({id:'n_'+Date.now(),title,desc,read:false,time:'Just now'});
  if(n.length>25) n.pop(); S.saveN(n);
  const dot=document.getElementById('ndot'); if(dot) dot.style.display='block';
}
function renderNotifs(){
  const n=S.notifs; const cont=document.getElementById('n-list');
  if(!n.length){cont.innerHTML=`<div class="empty-s"><div class="ei">🔔</div><h3>All caught up!</h3><p>No new notifications.</p></div>`;return;}
  const icMap={'👋':'#2A9D6F','🎉':'#F5B800','📋':'#E8650A','🤝':'#2A9D6F','🎮':'#E8650A','🔔':'#1B1340'};
  cont.innerHTML=n.map(x=>{
    const ic=x.title.match(/[\p{Emoji}]/u)?.[0]||'🔔';
    const bg=icMap[ic]||'#E8650A';
    return `<div class="nitem ${x.read?'':'unread'}" onclick="markRead('${x.id}')">
      <div class="nic" style="background:${bg}20;">${ic}</div>
      <div class="nbody"><div class="ntitle2">${x.title}</div><div class="ndesc">${x.desc}</div></div>
      <div class="ntime">${x.time}</div>
    </div>`;
  }).join('');
}
function markRead(id){const n=S.notifs;const x=n.find(y=>y.id===id);if(x)x.read=true;S.saveN(n);renderNotifs();}
function markAllRead(){const n=S.notifs.map(x=>({...x,read:true}));S.saveN(n);document.getElementById('ndot').style.display='none';renderNotifs();showToast('✅ All read.');}

/* ─────────────────────────────────────────
   LANDING PREVIEW
───────────────────────────────────────── */
function renderPreview(){
  const grid=document.getElementById('preview-grid'); if(!grid) return;
  const reqs=S.requests.filter(r=>r.status==='open').slice(0,3);
  grid.innerHTML=reqs.map((r,i)=>`
    <div class="hcard" style="animation-delay:${i*.08}s;cursor:default;">
      <div class="ctop"><span class="cbadge bo">● Open</span><span class="cprice">₹${r.price}</span></div>
      <div class="ctitle">${r.emoji||'📋'} ${r.title}</div>
      <div class="cdesc">${r.desc}</div>
      <div class="cfoot">
        <div class="cauth"><div class="cav" style="background:${r.color||'#E8650A'}">${r.name[0]}</div><div><div class="caname">${r.name}</div><div class="cmeta">📍 ${r.city}</div></div></div>
        <button class="cactbtn" onclick="goPage('pg-signup')">Sign up →</button>
      </div>
    </div>`).join('');
}

/* ─────────────────────────────────────────
   DROPDOWN
───────────────────────────────────────── */
function togDrop(){document.getElementById('udrop').classList.toggle('on');}
function closeDrop(){document.getElementById('udrop').classList.remove('on');}
document.addEventListener('click',e=>{if(!e.target.closest('#umtog')&&!e.target.closest('#udrop'))closeDrop();});

/* ─────────────────────────────────────────
   TOAST
───────────────────────────────────────── */
function showToast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg; t.classList.add('on');
  setTimeout(()=>t.classList.remove('on'),3200);
}

/* ─────────────────────────────────────────
   CHATBOT
───────────────────────────────────────── */
const BOT=[
  {p:['hello','hi','hey','namaste'],r:"🙏 Namaste! Welcome. Try:\n• \"How does this work?\"\n• \"How do I post?\"\n• \"Is it free?\""},
  {p:['how does','what is','explain','work'],r:"🌟 Namaste is a community help platform!\n\n1. Post what you need help with\n2. Set a fair price for a helper\n3. A nearby helper accepts & earns the reward\n\nSimple, human, community-driven! 🙏"},
  {p:['post','create','add','make'],r:"✍️ To post:\n\n• Log in → click \"✍️ Post\"\n• Pick a category, fill in title, description, price\n• Detect/enter your location\n• Hit Post — done in 2 minutes!"},
  {p:['help','support','assist'],r:"🆘 Ask me:\n• How does this work?\n• How do I post?\n• Is it free?\n• How do I find a helper?\n• Is it safe?"},
  {p:['free','price','cost','fee','money'],r:"💰 Namaste is 100% FREE!\n\nYou set the price for your helper. Zero commission — it all goes to the helper. ₹0 goodwill requests are welcome!"},
  {p:['safe','trust','secure'],r:"🔒 Safety first:\n\n• Community-verified members\n• Post-task rating system\n• Transparent profiles\n• Don't share private info in requests"},
  {p:['location','gps','where','coords'],r:"📍 When posting, click \"📍 Detect\" for GPS auto-fill, or type lat/lng manually.\n\nHelpers see your city/area only."},
  {p:['find','helper','who','accept'],r:"🤝 Any logged-in user can offer to help from the Feed. Most open requests get responses within 30 minutes!"},
  {p:['signup','register','join','account'],r:"👤 Signing up is free and takes 30 seconds! Just click \"Sign Up\" and fill in your name, email, city and a password."},
  {p:['bye','goodbye','thanks','thank'],r:"🌸 Namaste! Wonderful chatting with you. May you give and receive help freely! 🙏"},
];
let chatOn=false;
function togChat(){
  chatOn=!chatOn;
  const win=document.getElementById('cwin');
  const fab=document.getElementById('cfab');
  if(chatOn){
    win.classList.add('on'); fab.innerHTML='✕';
    if(!document.getElementById('cmsgs').children.length)
      addBot("🙏 Namaste! I'm your assistant. Ask me anything — or try \"How does this work?\"");
    document.getElementById('cinp').focus();
  } else {
    win.classList.remove('on'); fab.innerHTML='<div class="rp"></div>🙏';
  }
}
function addBot(t){addCM(t,true);} function addUser(t){addCM(t,false);}
function addCM(t,bot){
  const el=document.createElement('div');
  el.className='cmsg '+(bot?'cb':'cu'); el.textContent=t;
  document.getElementById('cmsgs').appendChild(el);
  el.scrollIntoView({behavior:'smooth'});
}
function getBotR(inp){
  const l=inp.toLowerCase();
  for(const {p,r} of BOT) if(p.some(k=>l.includes(k))) return r;
  return "🤔 I didn't quite get that. Try: \"How does this work?\" or say \"Help\"!";
}
function sendChat(){const i=document.getElementById('cinp');const t=i.value.trim();if(!t)return;addUser(t);i.value='';setTimeout(()=>addBot(getBotR(t)),380);}
function qsend(t){addUser(t);setTimeout(()=>addBot(getBotR(t)),380);}

/* ─────────────────────────────────────────
   BOOT
───────────────────────────────────────── */
boot();
