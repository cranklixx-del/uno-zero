(()=> {
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], hero=$('.hero'), app=$('.app');
if(!hero||!app||$('#zeroStudio'))return;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n||0).toLocaleString('de-DE'), colors=['#ff5268','#4b9dff','#27c995','#ffc94f','#a78bfa','#ff8b45','#50c6d6','#e879bd','#a4d16b','#8b9cfb','#d8a66a','#9ba4b5'], color=i=>colors[i%colors.length];
const studio=document.createElement('section');studio.id='zeroStudio';
studio.innerHTML='<div class="zs-topline"><span class="zs-live"><i></i> SPIELZENTRALE</span><span class="zs-round-label" id="zsRoundLabel">RUNDE 1 VON 9</span></div>'+
'<div class="zs-hero"><div class="zs-copy"><div class="zs-eyebrow">DAS SPIEL LÄUFT</div><h2 id="zsHeadline">Jede Runde zählt.</h2><p id="zsSubline">Behalte den Überblick – vom ersten Punkt bis zum letzten Zug.</p></div>'+
'<div class="zs-orbit" aria-hidden="true"><div class="zs-orbit-card zs-red">7</div><div class="zs-orbit-card zs-blue">0</div><div class="zs-orbit-card zs-yellow">2</div><div class="zs-orbit-card zs-green">9</div><div class="zs-orbit-center">UNO<br><b>ZERO</b></div></div>'+
'<div class="zs-hero-foot"><div class="zs-progress" id="zsProgress"></div><span id="zsProgressText">0 / 9 RUNDEN GESPIELT</span></div></div>'+
'<div class="zs-stats"><article class="zs-stat"><span>AKTUELLE RUNDE</span><strong id="zsRound">01<span>/09</span></strong><small id="zsRoundHint">Bereit zum Start</small></article>'+
'<article class="zs-stat"><span>AM TISCH</span><strong id="zsPlayers">0</strong><small>Mitspieler</small></article>'+
'<article class="zs-stat zs-stat-accent"><span>AKTUELL VORN</span><strong id="zsLeader">–</strong><small id="zsLeaderScore">Niedrigste Punktzahl</small></article></div>'+
'<div class="zs-section-head"><div><span class="zs-eyebrow">LIVE-RANGLISTE</span><h3>Wer liegt vorne?</h3></div><span class="zs-small">Wenigste Punkte gewinnen</span></div><div class="zs-rankings" id="zsRankings"></div>'+
'<div class="zs-section-head"><div><span class="zs-eyebrow">SPIELVERLAUF</span><h3>Die Punkte im Blick</h3></div><span class="zs-small">Kumulierte Punkte</span></div>'+
'<div class="zs-chart-card"><div class="zs-chart-legend" id="zsLegend"></div><div class="zs-chart" id="zsChart"><div class="zs-chart-empty">Nach der ersten Runde erscheint hier euer Punkteverlauf.</div></div></div>'+
'<div class="zs-actions"><button type="button" class="zs-action zs-action-main" id="zsJump">Punkte eintragen <b>↓</b></button><button type="button" class="zs-action" id="zsCalc">Rechner öffnen</button><button type="button" class="zs-action" id="zsExport">Spielstand sichern</button></div>';
hero.after(studio);
function get(){const rows=$$('#rows tr'),names=rows.map((r,i)=>r.querySelector('.name')?.value.trim()||'Spieler '+(i+1)),totals=rows.map(r=>Number(r.querySelector('.sum')?.textContent)||0),count=Number((($('#count')?.textContent||'').match(/\d+/)||['0'])[0]);let history=[];try{const saved=JSON.parse(localStorage.getItem('uno-zero-ipad-v5')||localStorage.getItem('uno-zero-ipad-v4')||'{}');history=saved.rounds||[]}catch(e){}return {names,totals,count,history};}
function chart(d){if(!d.history.length){$('#zsLegend').innerHTML='';$('#zsChart').innerHTML='<div class="zs-chart-empty">Nach der ersten Runde erscheint hier euer Punkteverlauf.</div>';return;}
const cumulative=d.names.map((_,i)=>d.history.reduce((sum,r)=>sum+(Number(r.scores?.[i])||0),0));const w=760,h=190,p=30,left=48,max=Math.max(10,...cumulative);
const paths=d.names.map((name,i)=>{const vals=[0,...d.history.map(r=>Number(r.scores?.[i])||0)].map((v,j,a)=>a.slice(0,j+1).reduce((s,n)=>s+n,0));const pts=vals.map((v,j)=>[left+j*(w-left-p)/Math.max(1,vals.length-1),h-p-v/max*(h-2*p)]);return '<polyline points="'+pts.map(q=>q.join(',')).join(' ')+'" fill="none" stroke="'+color(i)+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+pts[pts.length-1][0]+'" cy="'+pts[pts.length-1][1]+'" r="4.5" fill="'+color(i)+'"/>';}).join('');
const grid=[0,1,2,3].map(i=>'<line x1="'+left+'" y1="'+(p+i*(h-2*p)/3)+'" x2="'+(w-p)+'" y2="'+(p+i*(h-2*p)/3)+'" stroke="#ffffff20" stroke-dasharray="4 7"/><text x="'+(left-9)+'" y="'+(p+i*(h-2*p)/3+4)+'" fill="#9aabc1" font-size="10" text-anchor="end">'+fmt(Math.round(max*(3-i)/3))+'</text>').join('');
$('#zsChart').innerHTML='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Punkteverlauf aller Spieler">'+grid+paths+'</svg><div class="zs-axis"><span>START</span><span>RUNDE '+d.history.length+'</span></div>';
$('#zsLegend').innerHTML=d.names.map((n,i)=>'<span><i style="background:'+color(i)+'"></i>'+esc(n)+'</span>').join('');
}
function update(){const d=get(),count=Math.min(9,d.count),sorted=d.names.map((name,i)=>({name,score:d.totals[i],i})).sort((a,b)=>a.score-b.score);
$('#zsRound').innerHTML=(count>=9?'09':String(count+1).padStart(2,'0'))+'<span>/09</span>';$('#zsRoundLabel').textContent=count>=9?'SPIEL ABGESCHLOSSEN':'RUNDE '+(count+1)+' VON 9';
$('#zsRoundHint').textContent=count>=9?'Alle Runden gespielt':count?'Nächste Runde vorbereiten':'Bereit zum Start';$('#zsPlayers').textContent=d.names.length;
$('#zsLeader').textContent=sorted[0]?.name||'–';$('#zsLeaderScore').textContent=sorted.length?fmt(sorted[0].score)+' Punkte insgesamt':'Niedrigste Punktzahl';
$('#zsHeadline').textContent=count>=9?(sorted[0]?.name||'Ihr')+' gewinnt!':count?(sorted[0]?.name||'Noch offen')+' liegt vorn.':'Macht den Tisch bereit.';
$('#zsSubline').textContent=count>=9?'Neun Runden. Ein Sieger. Zeit für die Revanche.':count?'Die Rangliste aktualisiert sich mit jeder Eingabe.':'Tragt eure Namen ein und startet eure erste Runde.';
$('#zsProgress').innerHTML=Array.from({length:9},(_,i)=>'<i class="'+(i<count?'done':i===count?'next':'')+'"></i>').join('');$('#zsProgressText').textContent=count+' / 9 RUNDEN GESPIELT';
$('#zsRankings').innerHTML=sorted.map((x,rank)=>'<article class="zs-rank '+(rank===0?'is-leading':'')+'"><span class="zs-rank-no">'+String(rank+1).padStart(2,'0')+'</span><span class="zs-avatar" style="--player:'+color(x.i)+'">'+esc(x.name.trim().slice(0,1).toUpperCase()||'?')+'</span><span class="zs-rank-name">'+esc(x.name)+'<small>'+(rank===0?'Aktuell auf Platz 1':rank===1?'Verfolger':'Im Rennen')+'</small></span><strong>'+fmt(x.score)+'<small> Pkt.</small></strong><span class="zs-rank-mark">'+(rank===0?'★':'·')+'</span></article>').join('');chart(d);}
$('#zsJump').onclick=()=>$('.card')?.scrollIntoView({behavior:'smooth',block:'start'});$('#zsCalc').onclick=()=>$('#uzCalc')?.click();$('#zsExport').onclick=()=>$('#uzExport')?.click();
const observer=new MutationObserver(update);observer.observe($('#rows'),{childList:true,subtree:true,characterData:true,attributes:true});observer.observe($('#count'),{childList:true,subtree:true,characterData:true});document.addEventListener('input',e=>{if(e.target.closest('#rows'))update()});document.addEventListener('change',e=>{if(e.target.closest('#rows'))update()});update();
})();