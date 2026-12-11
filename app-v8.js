'use strict';
const labels={all:'전체',operations:'운영',planning:'기획',quality:'품질',data:'데이터'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const status=p=>`<span class="status ${esc(p.statusType)}">${esc(p.status)}</span>`;
const chips=p=>p.categories.map(c=>`<span>${labels[c]}</span>`).join('');
const link=p=>'#project/'+p.id;
let listFilter='all';
let currentScreen='';

function renderHome(){
 document.getElementById('home-featured-grid').innerHTML=featuredIds.map(id=>{const p=projects.find(x=>x.id===id),summary=p.home;return `<a class="featured-card" href="${link(p)}"><span class="featured-type">${esc(summary.type)}</span><h3>${esc(summary.title||p.title)}</h3><p>${esc(summary.desc||p.desc)}</p><div class="featured-outcome">${esc(summary.outcome)}</div><div class="featured-foot"><span class="featured-note">${esc(summary.note)}</span><span class="quiet-link">자세히 보기</span></div></a>`;}).join('');
}
function renderProfile(){
 document.getElementById('profile-careers').innerHTML=careers.map((c,i)=>`<article class="career-item"><div class="career-dates"><span>${esc(c.period)}</span>${c.current?'<span class="current-label">재직 중</span>':''}</div><div class="career-content"><span class="career-context">${careerContexts[i]}</span><h3>${esc(c.name)}</h3><p class="career-role">${esc(c.role)}</p><ul>${c.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul></div></article>`).join('');
}
function projectItem(p){return `<article class="list-project"><div class="list-project-head"><h3><a href="${link(p)}">${esc(p.title)}</a></h3>${status(p)}</div>${p.id==='voc'?'<p class="project-scope">컬리 상품 기반 개인 분석</p>':''}<p class="project-summary">${esc(p.desc)}</p><div class="result-tags"><span>${esc(shortRole[p.id])}</span><span class="result">${esc(p.result)}</span><span class="tool">${esc(p.tags.join(' · '))}</span></div><div class="list-project-footer"><a href="${link(p)}">상세 내용 보기</a></div></article>`;}
function companyGroup(key,items){
 const c=careers[key==='kurly'?0:1];
 return `<section class="company-group" data-company="${key}"><div class="year-marker"><strong>${c.year}</strong><small>${c.current?'현재':'입사'}</small></div><div class="company-panel"><header class="company-header"><div class="company-heading"><h2>${esc(c.name)}</h2>${c.current?'<span class="status current-status">재직 중</span>':'<span class="status">KPI·MBO</span>'}<span class="company-role">${esc(c.role)}</span></div><div class="full-date">${esc(c.period)}</div></header><div class="company-content"><span class="duty-label">주요 성과·개선 사례</span>${items.map(projectItem).join('')}</div></div></section>`;
}
function renderProjects(filter){
 const xs=projects.filter(p=>filter==='all'||p.categories.includes(filter));
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
 const groups=['kurly','sfood'].map(key=>({key,items:xs.filter(p=>p.company===key)})).filter(g=>g.items.length);
 document.getElementById('list-count').textContent=xs.length+'개 프로젝트 · '+careers.length+'개 회사 경력';
 document.getElementById('projects-timeline').innerHTML=groups.map(g=>companyGroup(g.key,g.items)).join('');
}
function detail(p){
 const problem=p.blocks.filter(b=>/문제|배경|대상|검토한 근거/.test(b[0]));
 const actions=p.blocks.filter(b=>!problem.includes(b)&&!/결과|적용 단계|산출물|개선 내용/.test(b[0]));
 const result=p.summary?`<div class="detail-result-grid">${p.summary.map(([a,b,c])=>`<div class="detail-result"><span>${esc(a)}</span><strong>${esc(b)}</strong><p>${esc(c)}</p></div>`).join('')}</div>`:`<div class="detail-single-result">${esc(p.result)}</div>`;
 const table=p.table?`<section class="detail-table"><h2>${esc(p.table.title)}</h2><div class="table-scroll"><table><thead><tr>${p.table.heads.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${p.table.rows.map(row=>'<tr>'+row.map((c,i)=>i===0?`<th scope="row">${esc(c)}</th>`:`<td>${esc(c)}</td>`).join('')+'</tr>').join('')}</tbody></table></div></section>`:'';
 document.getElementById('detail-content').innerHTML=`<header class="detail-header"><div class="project-chips">${chips(p)}</div><h1>${esc(p.title)}</h1><p class="detail-lead">${esc(p.desc)}</p></header><div class="detail-metadata"><div><span>프로젝트 구분</span><p>${esc(p.context)}</p></div><div><span>직접 맡은 역할</span><p>${esc(shortRole[p.id])}</p></div><div><span>도구·검토 자료</span><p>${esc(tooling[p.id])}</p></div><div><span>진행 상태</span><p>${status(p)}</p></div></div>${problem.length?`<section class="detail-section"><h2>배경과 문제</h2>${problem.map(([a,b])=>`<div class="detail-box"><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</section>`:''}${actions.length?`<section class="detail-section"><h2>직접 수행한 내용</h2>${actions.map(([a,b])=>`<div class="detail-method"><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</section>`:''}${table}<section class="detail-section"><h2>${esc(p.resultHeading||'결과·산출물')}</h2>${result}</section>${p.caption?`<p class="detail-caption">${esc(p.caption)}</p>`:''}`;
 const back='#projects'+(listFilter==='all'?'':'/'+listFilter);document.getElementById('detail-back-top').href=back;document.getElementById('detail-back-bottom').href=back;
}
function baseView(){const p=location.pathname.split('/').pop().replace(/\.html$/,'');return p==='portfolio'?'projects':p==='profile'||p==='resume'?'profile':'home';}
function route(){
 const [action,param]=location.hash.slice(1).split('/');
 let screen=action==='projects'||action==='filter'?'projects':action==='profile'||action==='resume'?'profile':action==='home'?'home':baseView();
 const filter=param==='personal'?'data':Object.hasOwn(labels,param)?param:'all';
 let project=null;
 if(action==='project'){project=projects.find(p=>p.id===param);if(project){screen='detail';detail(project);}else screen='projects';}
 if(screen==='home')listFilter='all';
 if(screen==='projects'){listFilter=filter;renderProjects(filter);}
 document.querySelectorAll('.view').forEach(v=>v.hidden=v.id!==screen+'-view');
 const active=screen==='detail'?'projects':screen;document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 document.title=screen==='home'?'김제은 | 경력과 프로젝트':(project?project.title:screen==='projects'?'프로젝트 리스트':'프로필')+' | 김제은';
 if(screen!==currentScreen||action==='project')window.scrollTo({top:0,behavior:'instant'});currentScreen=screen;
}
renderHome();renderProfile();
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{location.hash='projects/'+b.dataset.filter;}));
document.getElementById('print-profile').addEventListener('click',()=>window.print());
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();document.getElementById('content').focus();});
window.addEventListener('hashchange',route);route();
