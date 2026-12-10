const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let me=null,cam=null,sendTimer=null;
const roleNames={admin:'Branch Administrator',student:'Student',representative:'Group Representative',operator:'Livestream Operator'};
function toast(message){const t=$('#toast');if(!t)return;t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3000)}
async function api(url,opts={}){const r=await fetch(url,{...opts,headers:{'Content-Type':'application/json',...(opts.headers||{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Something went wrong.');return d}
function formData(form){return Object.fromEntries(new FormData(form).entries())}
function formatEventDate(value){const d=new Date(value);return Number.isNaN(d.getTime())?String(value||'Date to be announced'):d.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})}
function showPage(name){
 const pages={overview:'overviewPage',events:'eventsPage',account:'accountPage'};
 Object.entries(pages).forEach(([key,id])=>{const el=$('#'+id);if(el)el.classList.toggle('hidden',key!==name)});
 $$('.nav[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===name));
 const titles={overview:'Branch Overview',account:'My Account',events:'Events & Intramurals'};
 $('#pageTitle').textContent=titles[name]||'Branch Overview';$('#crumb').textContent=(name||'overview').toUpperCase();
 if(name==='overview')loadDashboard();
 if(name==='events')loadDashboard();

}
function showApp(){
 $('#auth').classList.add('hidden');$('#app').classList.remove('hidden');
 $('#sideBranch').textContent=(me.branch||'STI BRANCH').toUpperCase();$('#sideRole').textContent=roleNames[me.role]||me.role;
 $('#userName').textContent=me.name;$('#userRole').textContent=roleNames[me.role]||me.role;
 $('#avatar').textContent=(me.name||'U')[0].toUpperCase();$('#welcomeName').textContent=me.name;
 $('#accountName').textContent=me.name;$('#accountAvatar').textContent=(me.name||'U')[0].toUpperCase();
 $('#accountId').textContent=me.school_id;$('#accountRole').textContent=roleNames[me.role]||me.role;
 $('#accountBranch').textContent=me.branch;$('#accountTeam').textContent=me.team||'Not assigned';
 const roleActions=$('#roleActions');if(roleActions)roleActions.innerHTML='';
 showPage('overview');
}
async function loadDashboard(){
 try{
  const d=await api('/api/dashboard');
  $('#eventCount').textContent=d.events.length;
  const next=$('#nextEvents');if(next){next.innerHTML=d.events.length?`<b>${escapeHtml(d.events[0].title)}</b><span>${escapeHtml(formatEventDate(d.events[0].event_date))} · ${escapeHtml(d.events[0].venue||'Venue to be announced')}</span>`:'<b>No upcoming events</b><span>There are no events scheduled for this branch yet.</span>'}
  const ev=$('#eventsList');if(ev){ev.innerHTML=d.events.length?d.events.map(e=>`<article class="event-feature"><div class="event-feature-content"><span class="event-category">${escapeHtml(e.category)} · ${escapeHtml(d.branch)}</span><h3>${escapeHtml(e.title)}</h3><p>${escapeHtml(e.details||'')}</p><div class="event-meta"><span>${escapeHtml(formatEventDate(e.event_date))}</span><span>${escapeHtml(e.venue||'Venue to be announced')}</span></div></div><span class="status-pill online">Upcoming</span></article>`).join(''):'<div class="panel empty"><b>No upcoming events</b><span>There are no events scheduled for this branch yet.</span></div>'}
  const lb=$('#leaderboardList');if(lb){lb.innerHTML=d.leaderboard.length?d.leaderboard.map((x,i)=>`<div class="leader-row"><b>${i+1}. ${escapeHtml(x.team_name)}</b><span>${x.points} pts · ${x.wins} wins · ${x.losses} losses</span></div>`).join(''):'<div class="empty"><b>No leaderboard rankings yet</b><span>Rankings will appear after match results are verified.</span></div>'}
  const lt=$('#leaderboardTitle');if(lt)lt.textContent=(d.branch||'Branch')+' Leaderboard';
  const sl=$('#scrimList');if(sl)sl.innerHTML=d.scrimmages.length?d.scrimmages.map(s=>`<article class="event-item"><b>${escapeHtml(s.opponent||'Scrimmage')}</b><span>${escapeHtml(s.category||'')} · ${escapeHtml(s.event_date||'')} · ${escapeHtml(s.status||'Pending')}</span></article>`).join(''):'<b>No scrimmages yet</b><span>There are currently no submitted or scheduled matches.</span>';
 }catch(e){if(e.message.includes('sign in')){me=null;$('#app').classList.add('hidden');$('#auth').classList.remove('hidden')}else toast(e.message)}
}
function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function loadLeaderboard(){try{const d=await api('/api/dashboard');$('#leaderboardList').innerHTML=d.leaderboard.length?d.leaderboard.map((x,i)=>`<div class="leader-row"><b>${i+1}. ${escapeHtml(x.team_name)}</b><span>${x.points} pts · ${x.wins} wins · ${x.losses} losses</span></div>`).join(''):'<b>No leaderboard rankings yet</b><span>Rankings will appear after approved matches are completed, livestreamed, and verified by an authorized official.</span>'}catch(e){toast(e.message)}}
async function loadBranches(){try{const d=await api('/api/branches');$('#branchList').innerHTML=d.branches.map(b=>`<button class="branch-option" data-branch="${escapeHtml(b.name)}"><b>${escapeHtml(b.name)}</b><span>${b.student_count} students</span></button>`).join('');$$('[data-branch]').forEach(b=>b.onclick=()=>loadBranchStudents(b.dataset.branch))}catch(e){toast(e.message)}}
async function loadBranchStudents(branch){try{const d=await api('/api/branches/'+encodeURIComponent(branch)+'/students');$('#branchDirectoryTitle').textContent=d.branch;$('#branchStudents').innerHTML=d.students.length?d.students.map(s=>`<div class="student-row"><b>${escapeHtml(s.name)}</b><span>${escapeHtml(s.team||'Not assigned')}</span></div>`).join(''):'<b>No students listed</b>'}catch(e){toast(e.message)}}
async function checkStream(){try{const d=await api('/api/dashboard');$('#viewerStatus').textContent=d.stream?'● LIVE':'● OFFLINE';$('#streamStatus').textContent=d.stream?'LIVE':'OFFLINE';if(d.stream){$('#viewerFrame').src='/api/stream/frame?branch='+encodeURIComponent(me.branch)+'&t='+Date.now();$('#viewerFrame').classList.remove('hidden');$('#streamPlaceholder').classList.add('hidden')}else{$('#viewerFrame').classList.add('hidden');$('#streamPlaceholder').classList.remove('hidden')}}catch(e){}}
$$('.nav[data-page]').forEach(button=>button.addEventListener('click',()=>showPage(button.dataset.page)));
$$('[data-open-events]').forEach(button=>button.addEventListener('click',()=>showPage('events')));
$('#loginForm').addEventListener('submit',async e=>{e.preventDefault();const btn=e.submitter||e.target.querySelector('button[type="submit"],button');btn.disabled=true;try{const d=await api('/api/login',{method:'POST',body:JSON.stringify(formData(e.target))});me=d.user;showApp();toast('Signed in successfully.')}catch(err){toast(err.message)}finally{btn.disabled=false}});
$('#logout').onclick=async()=>{try{await api('/api/logout',{method:'POST',body:'{}'})}finally{me=null;location.reload()}};
$('#passwordForm').onsubmit=async e=>{e.preventDefault();try{const d=await api('/api/password/change',{method:'POST',body:JSON.stringify(formData(e.target))});toast(d.message||'Password updated.');e.target.reset()}catch(x){toast(x.message)}};
(async()=>{try{const d=await api('/api/me');if(d.user){me=d.user;showApp()}else{$('#app').classList.add('hidden');$('#auth').classList.remove('hidden')}}catch(e){$('#app').classList.add('hidden');$('#auth').classList.remove('hidden')}})();
setInterval(()=>{if(me&&!$('#overviewPage').classList.contains('hidden'))loadDashboard()},30000);
