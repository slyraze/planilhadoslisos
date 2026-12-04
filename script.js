(function(){
var $=function(s){return document.querySelector(s)};
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var clamp=function(x){return Math.max(0,Math.min(1,x))};
var fmt=function(n){return n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
var view='sobre';

/* titulo palavra por palavra */
var t=$('#t');t.insertAdjacentHTML('beforebegin','<span class="pill">Controle financeiro sem complicação</span>');
'Seu dinheiro com direção.'.split(' ').forEach(function(w,i){var s=document.createElement('span');s.className='w';s.textContent=w;if(i===3)s.style.color='var(--acc)';s.style.transitionDelay=(i*110)+'ms';t.appendChild(s);t.appendChild(document.createTextNode(' '))});
requestAnimationFrame(function(){requestAnimationFrame(function(){t.querySelectorAll('.w').forEach(function(e){e.classList.add('on')});$('#hero').classList.add('go')})});

/* cenas presas */
var dotsEl=$('#dots');for(var i=0;i<12;i++)dotsEl.appendChild(document.createElement('i'));
var dots=dotsEl.children,lines=document.querySelectorAll('#s-prob h2'),rail=$('#rail');
function P(el){var r=el.getBoundingClientRect(),s=el.firstElementChild.offsetHeight,top=56;return clamp((top-r.top)/Math.max(1,r.height-s))}
function tick(){
  if(view!=='sobre')return;
  var p1=reduce?1:P($('#s-prob')),p2=reduce?1:P($('#s-peak')),p3=0;
  lines.forEach(function(h,i){var on=p1>=.06+i*.24,last=i===lines.length-1;h.className=(h.className.indexOf('acc')>-1?'acc ':'')+(on?(p1>=.06+(i+1)*.24&&!last?'dim':'on'):'')});
  var m=Math.round(p2*12);
  $('#num').textContent='R$ '+(m*100).toLocaleString('pt-BR');
  $('#mes').textContent='Mês '+m+' de 12';
  $('#fill').style.height=(p2*100)+'%';var lb=$('#lbl');lb.textContent=p2>=1?'META BATIDA!':'META';lb.style.color=p2>=.5?'#0b3a29':'#eafff3';
  for(var i=0;i<12;i++)dots[i].className=i<m?'on':'';
  var max=Math.max(0,rail.scrollWidth-innerWidth+40);
  rail.style.transform='translateX('+(-p3*max)+'px)';
}
addEventListener('scroll',function(){requestAnimationFrame(tick)},{passive:true});
addEventListener('resize',tick);

/* abas por hash */
function route(){
  var h=location.hash.replace('#','');view=(h==='calculadora'||h==='dicas')?h:'sobre';
  document.querySelectorAll('.view').forEach(function(v){v.classList.toggle('on',v.id==='v-'+view)});
  document.querySelectorAll('nav a').forEach(function(a){a.classList.toggle('on',a.dataset.v===view)});
  scrollTo(0,0);tick();
}
addEventListener('hashchange',route);route();

/* cliques e proximidade */
function burst(x,y){for(var i=0;i<8;i++){var c=document.createElement('span');c.className='coin';var a=Math.PI*2*i/8,d=50+Math.random()*30;c.style.cssText='left:'+x+'px;top:'+y+'px;--dx:'+Math.cos(a)*d+'px;--dy:'+Math.sin(a)*d+'px';document.body.appendChild(c);setTimeout(function(c){return function(){c.remove()}}(c),800)}}
document.addEventListener('pointerdown',function(e){var b=e.target.closest('.btn,.add,nav a,.x');if(!b||reduce)return;var r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,p=document.createElement('span');p.className='rip';p.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';b.appendChild(p);setTimeout(function(){p.remove()},650);if(b.matches('.add,.btn'))burst(e.clientX,e.clientY)});

/* calculadora */
var rows=[{d:'',t:'in',v:''},{d:'',t:'out',v:''},{d:'',t:'out',v:''}],tb=$('#rows');
function render(){
  tb.innerHTML='';
  rows.forEach(function(r,i){
    var tr=document.createElement('tr');
    tr.innerHTML='<td><input type="text" placeholder="Ex.: salário, aluguel, mercado" aria-label="Descrição"></td><td><select aria-label="Tipo"><option value="in">Entrada</option><option value="out">Saída</option></select></td><td><input type="number" inputmode="decimal" min="0" step="0.01" placeholder="0,00" aria-label="Valor"></td><td><button class="x" type="button" aria-label="Remover linha">×</button></td>';
    var c=tr.querySelectorAll('input,select');
    c[0].value=r.d;c[1].value=r.t;c[2].value=r.v;
    c[0].oninput=function(){r.d=c[0].value};
    c[1].onchange=function(){r.t=c[1].value;upd()};
    c[2].oninput=function(){r.v=c[2].value;setAct(r.t);upd()};c[2].onfocus=function(){setAct(r.t)};c[2].onblur=function(){setAct()};
    tr.querySelector('.x').onclick=function(){rows.splice(i,1);if(!rows.length)rows.push({d:'',t:'out',v:''});render();upd()};
    tb.appendChild(tr);
  });
}
function setAct(t){$('#cE').classList.toggle('act',t==='in');$('#cS').classList.toggle('act',t==='out')}
function upd(){
  var e=0,s=0;rows.forEach(function(r){var v=parseFloat(r.v)||0;if(r.t==='in')e+=v;else s+=v});
  var so=e-s;
  $('#ent').textContent=fmt(e);$('#sai').textContent=fmt(s);['#ent','#sai','#sob'].forEach(function(q){var el=$(q);el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')});
  var sb=$('#sob');sb.textContent=fmt(so);sb.className=so<0?'neg':(so>0?'pos':'');
  $('#ob').style.width=(e>0?Math.min(100,s/e*100):(s>0?100:0))+'%';
  var g=parseFloat($('#g').value)||0,m=parseInt($('#m').value,10)||0,r1=$('#res'),r2=$('#res2');
  if(g>0&&m>0){
    var need=g/m;
    r1.textContent='Para juntar '+fmt(g)+' em '+m+(m===1?' mês':' meses')+', guarde '+fmt(need)+' por mês.';
    if(e===0&&s===0)r2.textContent='Preencha suas entradas e saídas para ver se a meta cabe no seu mês.';
    else if(so>=need)r2.textContent='Cabe na sua sobra: depois de guardar, ainda sobram '+fmt(so-need)+' por mês.';
    else if(so>0)r2.textContent='Sua sobra é de '+fmt(so)+': faltam '+fmt(need-so)+' por mês. Guardando só a sobra, você chega lá em '+Math.ceil(g/so)+' meses.';
    else r2.textContent='Sua sobra está zerada ou negativa. Reduza algumas saídas para abrir espaço para a meta.';
  }else{r1.textContent='Informe a meta e o prazo para ver quanto guardar por mês.';r2.textContent=''}
}
$('#add').onclick=function(){rows.push({d:'',t:'out',v:''});render();tb.lastChild.classList.add('new')};
$('#g').oninput=upd;$('#m').oninput=upd;
render();upd();
var T={termos:['Termos de uso','A Planilha dos Lisos é um projeto educacional feito por estudantes. Os cálculos e as dicas servem de apoio para organizar o dinheiro e não substituem a orientação de um profissional de finanças. Os resultados dependem dos valores que você digita, e os autores não se responsabilizam por decisões financeiras tomadas apenas com base no site.'],priv:['Política de privacidade','O site não pede cadastro e não coleta nem guarda os valores digitados na calculadora. Eles ficam só na tela do seu aparelho e desaparecem quando a página é recarregada. As fontes são carregadas do Google Fonts, que pode registrar o acesso.']},md=$('#md');
document.querySelectorAll('.fl').forEach(function(b){b.onclick=function(){var d=T[b.dataset.m];$('#mt').textContent=d[0];$('#mp').textContent=d[1];md.hidden=false;$('#mx').focus()}});
function fechar(){md.hidden=true}
$('#mx').onclick=fechar;md.onclick=function(e){if(e.target===md)fechar()};
addEventListener('keydown',function(e){if(e.key==='Escape')fechar()});

/* fundo interativo */
(function(){var cv=$('#bg'),cx=cv.getContext('2d'),W,H,ps=[],m={x:-999,y:-999},dpr=Math.min(devicePixelRatio||1,2),col={};
function colors(){var s=getComputedStyle(document.documentElement);col.sun=s.getPropertyValue('--sun').trim();col.acc=s.getPropertyValue('--acc').trim()}
function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);colors();var n=Math.min(60,Math.max(22,Math.round(W*H/24000)));ps=[];for(var i=0;i<n;i++)ps.push({x:Math.random()*W,y:Math.random()*H,r:7+Math.random()*13,d:.3+Math.random()*.7,vx:0,vy:0,bx:(Math.random()-.5)*.3,by:(Math.random()-.5)*.3,g:Math.random()<.3})}
var last=0;
function draw(t){var dt=Math.min(2.5,(t-last)/16.67||1);last=t;cx.clearRect(0,0,W,H);var sy=scrollY;ps.forEach(function(p){
var yy=((p.y-sy*p.d*.25)%H+H)%H;
var dx=p.x-m.x,dy=yy-m.y,d=Math.hypot(dx,dy);if(d<150&&d>0){var f=(150-d)/150*.7*dt;p.vx+=dx/d*f;p.vy+=dy/d*f}
var sp=Math.hypot(p.vx,p.vy);if(sp>10){p.vx*=10/sp;p.vy*=10/sp}
var k=Math.pow(.94,dt);p.vx*=k;p.vy*=k;p.x+=(p.vx+p.bx)*dt;p.y+=(p.vy+p.by)*dt;
if(p.x<-30)p.x=W+30;if(p.x>W+30)p.x=-30;
cx.globalAlpha=p.g?.3:.55;
if(p.g){cx.fillStyle=col.acc;cx.beginPath();cx.arc(p.x,yy,p.r*.55,0,7);cx.fill()}
else{var rx=p.r*(.35+.65*Math.abs(Math.cos(t/900*p.d+p.r)));cx.fillStyle=col.sun;cx.strokeStyle=col.acc;cx.lineWidth=2;cx.beginPath();cx.ellipse(p.x,yy,rx,p.r,0,0,7);cx.fill();cx.stroke()}});
cx.globalAlpha=1}
function loop(t){draw(t);requestAnimationFrame(loop)}
size();addEventListener('resize',function(){if(Math.abs(innerWidth-W)>60)size();else{W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}if(reduce)draw(0)});
addEventListener('pointermove',function(e){m.x=e.clientX;m.y=e.clientY});
addEventListener('pointerup',function(e){if(e.pointerType!=='mouse')m.x=m.y=-999});
addEventListener('pointercancel',function(){m.x=m.y=-999});
document.addEventListener('pointerleave',function(){m.x=m.y=-999});
addEventListener('pointerdown',function(e){ps.forEach(function(p){var yy=((p.y-scrollY*p.d*.25)%H+H)%H,dx=p.x-e.clientX,dy=yy-e.clientY,d=Math.hypot(dx,dy);if(d<260&&d>0){var f=(260-d)/260*6;p.vx+=dx/d*f;p.vy+=dy/d*f}})});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',colors);
if(reduce)draw(0);else requestAnimationFrame(loop)})();
})();
