/* Phase 1-2: bản đồ đảo + 5 loại trạm, đọc dữ liệu từ data/units.json */
const app=document.getElementById('app'),hud=document.getElementById('hud');
let D,P={done:{}};
try{P=JSON.parse(localStorage.getItem('pu1'))||P}catch(e){}
const TEACHER=new URLSearchParams(location.search).has('teacher'); // thêm ?teacher=1 để mở khoá tất cả
const save=()=>{try{localStorage.setItem('pu1',JSON.stringify(P))}catch(e){}};
const star=(u,i)=>P.done[u+'_'+i]||0;
const total=()=>Object.values(P.done).reduce((a,b)=>a+b,0);
const unitDone=u=>u.stations.every((_,i)=>star(u.id,i)>0);
const stOpen=(u,i)=>TEACHER||i===0||star(u.id,i-1)>0;
const unOpen=n=>TEACHER||n===0||unitDone(D.units[n-1]);
const say=t=>{try{speechSynthesis.cancel();const s=new SpeechSynthesisUtterance(t);s.lang='en-US';s.rate=.8;speechSynthesis.speak(s)}catch(e){}};
const shuf=a=>[...a].sort(()=>Math.random()-.5);
const theme=u=>`--c1:${u.c1};--c2:${u.c2}`;

function map(){
  hud.textContent=`⭐ ${total()}`;
  app.innerHTML=`<h2>Chọn đảo để chinh phục</h2><div class="sea ${D.settings.view==='3d'?'v3d':''}">`+
   D.units.map((u,n)=>`<button class="island ${unOpen(n)?'':'lock'}" style="${theme(u)}" data-n="${n}"><div class="big">${u.emoji}</div><b>${u.title}</b><div>${u.vi}</div><div>${'⭐'.repeat(unitDone(u)?1:0)||''}${unOpen(n)?'':'🔒'}</div>${unOpen(n)?'':'<span class="cloud">☁️</span>'}</button>`).join('')+
   `<div class="island lock" style="--c1:#9aa;--c2:#cdd"><div class="big">🌫️</div><b>Sắp mở thêm đảo</b></div></div>`;
  app.querySelectorAll('.island[data-n]').forEach(b=>b.onclick=()=>{const n=+b.dataset.n;unOpen(n)?isle(D.units[n]):alert('Hãy chinh phục đảo trước nhé!')});
}
function isle(u){
  const cur=u.stations.findIndex((_,i)=>stOpen(u,i)&&!star(u.id,i));
  const pts=u.stations.map(s=>`${s.x*10},${s.y*6.25}`).join(' ');
  app.innerHTML=`<button class="alt" id="bk">← Bản đồ</button><h2>${u.emoji} ${u.title}</h2>
  <div class="isle" style="${theme(u)}"><svg viewBox="0 0 1000 625" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="4 22" stroke-linecap="round"/></svg>`+
  u.stations.map((s,i)=>`<button class="st ${stOpen(u,i)?'':'lock'} ${i===cur?'cur':''}" style="left:${s.x}%;top:${s.y}%" data-i="${i}">${stOpen(u,i)?s.e:'🔒'}<small>${s.n}</small><small>${'⭐'.repeat(star(u.id,i))}</small></button>`).join('')+`</div>`;
  $('bk').onclick=map;
  app.querySelectorAll('.st').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;stOpen(u,i)?play(u,i):alert('Hoàn thành trạm trước nhé!')});
}
const $=id=>document.getElementById(id);
function play(u,i){
  const s=u.stations[i];
  app.innerHTML=`<button class="alt" id="bk">← ${u.title}</button><h2>${s.e} ${s.n}</h2><div class="card" id="g"></div>`;
  $('bk').onclick=()=>isle(u);
  ({flash,listen,sentence,spell,treasure})[s.t](u,i,$('g'));
}
function end(u,i,g,score){
  const st=score>=.9?3:score>=.7?2:1;
  P.done[u.id+'_'+i]=Math.max(star(u.id,i),st);save();hud.textContent=`⭐ ${total()}`;
  g.innerHTML=`<div class="center"><div class="big" style="font-size:64px">🎉</div><h2>${'⭐'.repeat(st)}</h2><p>${st===3?'Siêu đỉnh!':'Giỏi lắm! Chơi lại để được 3 sao nhé.'}</p><button class="alt" id="again">Chơi lại</button> <button id="nx">Về đảo</button></div>`;
  $('again').onclick=()=>play(u,i);$('nx').onclick=()=>isle(u);
}
function flash(u,i,g){
  let k=0,show=false,seen=new Set;
  const d=()=>{const w=u.words[k];g.innerHTML=`<div class="flip" id="f">${show?`<b>${w[0]}</b><div class="mute">${w[1]}</div>`:w[2]}</div><p class="mute center">Chạm vào thẻ để nghe (${seen.size}/${u.words.length})</p><div class="center"><button class="alt" id="p">←</button> <button id="n">${k<u.words.length-1?'Tiếp →':'Xong'}</button></div>`;
   $('f').onclick=()=>{show=!show;if(show){seen.add(k);say(w[0])}d()};
   $('p').onclick=()=>{if(k>0){k--;show=false;d()}};
   $('n').onclick=()=>k<u.words.length-1?(k++,show=false,d()):seen.size===u.words.length?end(u,i,g,1):($('n').textContent='Lật hết thẻ nhé!')};
  d();
}
function listen(u,i,g){
  const qs=shuf(u.words).slice(0,5);let k=0,ok=0;
  const d=()=>{const q=qs[k],o=shuf([q,...shuf(u.words.filter(w=>w!==q)).slice(0,3)]);
   g.innerHTML=`<p class="center">Câu ${k+1}/5 <button id="pl">🔊 Nghe</button></p><div class="opts">${o.map(w=>`<button data-w="${w[0]}">${w[2]}</button>`).join('')}</div><p id="fb" class="center"></p>`;
   say(q[0]);$('pl').onclick=()=>say(q[0]);
   g.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{const r=b.dataset.w===q[0];r&&ok++;b.classList.add(r?'ok':'no');
    $('fb').textContent=r?'✅ Đúng rồi!':`❌ Đáp án: ${q[0]} (${q[1]})`;g.querySelectorAll('.opts button').forEach(x=>x.onclick=null);
    setTimeout(()=>++k<5?d():end(u,i,g,ok/5),1300)})};
  d();
}
function sentence(u,i,g){
  const qs=shuf(u.patterns);let k=0,ok=0;
  const d=()=>{const [en,vi,tip]=qs[k],ws=en.split(' ');let got=[];
   const r=()=>{g.innerHTML=`<p class="center">${vi}</p><div class="card center" style="min-height:64px">${got.join(' ')}</div><div class="chips">${shuf(ws.map((w,j)=>[w,j])).filter(([w,j])=>!got.includes(w)||ws.filter(x=>x===w).length>1).map(([w])=>`<button>${w}</button>`).join('')}</div><button class="alt" id="rs">Làm lại</button><p id="fb" class="center"></p>`;
    g.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{got.push(b.textContent);if(got.length<ws.length)r();else{const c=got.join(' ')===en;c&&ok++;r();$('fb').innerHTML=(c?'✅ Đúng rồi!':`❌ Câu đúng: ${en}`)+`<br><span class="mute">${tip}</span>`;g.querySelectorAll('button').forEach(x=>x.onclick=null);say(en);setTimeout(()=>++k<qs.length?d():end(u,i,g,ok/qs.length),2200)}});
    $('rs').onclick=()=>{got=[];r()}};r()};
  d();
}
function spell(u,i,g){
  const qs=shuf(u.words).slice(0,4);let k=0,ok=0;
  const d=()=>{const q=qs[k];g.innerHTML=`<div class="flip">${q[2]}</div><p class="center mute">${q[1]} <button class="alt" id="pl">🔊</button></p><div class="center"><input id="a" autocomplete="off" placeholder="Gõ từ tiếng Anh"> <button id="go">OK</button></div><p id="fb" class="center"></p>`;
   say(q[0]);$('pl').onclick=()=>say(q[0]);
   const c=()=>{const r=$('a').value.trim().toLowerCase()===q[0];r&&ok++;$('fb').textContent=r?'✅ Đúng rồi!':`❌ Từ đúng: ${q[0]}`;$('go').onclick=null;setTimeout(()=>++k<qs.length?d():end(u,i,g,ok/qs.length),1300)};
   $('go').onclick=c;$('a').onkeydown=e=>e.key==='Enter'&&c()};
  d();
}
function treasure(u,i,g){
  const t=u.treasure;let k=0,ok=0;
  g.innerHTML=`<p class="center">Nghe đoạn văn, rồi trả lời câu hỏi nhé!</p><div class="center"><button id="pl">🔊 Nghe</button> <button id="go">Con sẵn sàng</button></div>`;
  $('pl').onclick=()=>say(t.text.join(' '));say(t.text.join(' '));
  $('go').onclick=()=>{const d=()=>{const [q,o,a,why]=t.qs[k];
    g.innerHTML=`<p class="center"><button class="alt" id="pl">🔊 Nghe lại</button></p><h3>${q}</h3><div class="chips">${o.map((x,j)=>`<button data-j="${j}">${x}</button>`).join('')}</div><p id="fb"></p>`;
    $('pl').onclick=()=>say(t.text.join(' '));
    g.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{const r=+b.dataset.j===a;r&&ok++;$('fb').innerHTML=(r?'✅ Đúng rồi!':`❌ Đáp án: ${o[a]}`)+`<br><span class="mute">${why}</span>`;g.querySelectorAll('.chips button').forEach(x=>x.onclick=null);
     setTimeout(()=>++k<t.qs.length?d():(g.innerHTML=`<div class="card">${t.text.join('<br>')}</div><button id="fin">Mở kho báu</button>`,$('fin').onclick=()=>end(u,i,g,ok/t.qs.length)),2600)})};d()};
}
fetch('data/units.json').then(r=>r.json()).then(j=>{D=j;map()}).catch(()=>app.textContent='Không tải được dữ liệu. Hãy chạy qua máy chủ (xem README).');
