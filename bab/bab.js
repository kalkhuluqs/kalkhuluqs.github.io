(()=>{const OPT={delimiters:[{left:'$$',right:'$$',display:true},{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false},{left:'$',right:'$',display:false}],
    ignoredTags:['script','noscript','style','textarea','pre','code','option','svg'],throwOnError:false,strict:false};
document.querySelectorAll('.isi,.band,.strip,.toc,.pn').forEach(el=>{try{renderMathInElement(el,OPT)}catch(e){}});
const a=document.querySelector('.strip a.on'),box=a&&a.parentElement;
if(box&&box.scrollWidth>box.clientWidth)box.scrollLeft+=a.getBoundingClientRect().left-box.getBoundingClientRect().left-box.clientWidth/2+a.offsetWidth/2;
})();

(()=>{
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// angka bergaya Indonesia (koma desimal)
const num=(v,d=3)=>{if(!isFinite(v))return '—';let s=(Math.abs(v)<5e-13?0:v).toFixed(d);if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'');if(s==='-0')s='0';return s.replace('-','−').replace('.',',')};
const cx=(x,y)=>num(x,2)+(y<-5e-3?' − ':' + ')+num(Math.abs(y),2)+'i';
let uid=0;
const head=(t,d)=>`<p class="vz-h">${t}</p><p class="vz-d">${d}</p>`;
const sel=(k,l,o)=>`<label>${l}<select data-k="${k}">${o.map((x,i)=>`<option value="${i}">${x}</option>`).join('')}</select></label>`;
const rng=(k,l,a,b,s,v)=>`<label><span>${l} = <output data-o="${k}"></output></span><input type="range" data-k="${k}" min="${a}" max="${b}" step="${s}" value="${v}" aria-label="${l}"></label>`;
const btn=(k,t)=>`<button type="button" data-b="${k}">${t}</button>`;
const ctl=el=>{const k=n=>el.querySelector(`[data-k="${n}"]`);return{k,v:n=>+k(n).value,set:(n,x)=>{k(n).value=x},o:(n,t)=>{el.querySelector(`[data-o="${n}"]`).textContent=t},b:n=>el.querySelector(`[data-b="${n}"]`),
  on:fn=>el.querySelectorAll('[data-k]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>fn(i.dataset.k)))}};
// animasi singkat; langsung ke akhir bila pengguna meminta gerak minimal
const run=(ms,step)=>{if(still()){step(1);return}let t0=null;const f=t=>{if(t0===null)t0=t;const u=Math.min(1,(t-t0)/ms);step(u);if(u<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
// bidang koordinat
function plane(W,H,xa,xb,ya,yb,m=26){const X=x=>m+(x-xa)/(xb-xa)*(W-2*m),Y=y=>H-m-(y-ya)/(yb-ya)*(H-2*m),id='vzc'+(++uid);
  const L=(x1,y1,x2,y2,c)=>`<line class="${c}" x1="${X(x1).toFixed(2)}" y1="${Y(y1).toFixed(2)}" x2="${X(x2).toFixed(2)}" y2="${Y(y2).toFixed(2)}"/>`;
  const axes=(tx=1,ty=1,grid=true,low=false)=>{let s='';const ax=Math.min(Math.max(0,xa),xb),ay=Math.min(Math.max(0,ya),yb);
    for(let i=Math.ceil(xa/tx-1e-9)*tx;i<=xb+1e-9;i+=tx){if(grid)s+=L(i,ya,i,yb,'gr');if(Math.abs(i-ax)>1e-9)s+=`<text x="${X(i)}" y="${Y(low?ya:ay)+17}" text-anchor="middle">${num(i,1)}</text>`}
    for(let j=Math.ceil(ya/ty-1e-9)*ty;j<=yb+1e-9;j+=ty){if(grid)s+=L(xa,j,xb,j,'gr');if(Math.abs(j-ay)>1e-9)s+=`<text x="${X(ax)-6}" y="${Y(j)+5}" text-anchor="end">${num(j,1)}</text>`}
    return s+L(xa,ay,xb,ay,'ax')+L(ax,ya,ax,yb,'ax')};
  const path=(pts,c)=>`<path class="${c}" d="${pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(2)+' '+Y(p[1]).toFixed(2)).join('')}"/>`;
  const graph=(f,a,b,c,n=220)=>path(Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return[x,f(x)]}),c);
  const clip=s=>`<clipPath id="${id}"><rect x="${m}" y="${m}" width="${W-2*m}" height="${H-2*m}"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
  const dot=(x,y,c,r=5)=>`<circle class="${c}" cx="${X(x).toFixed(2)}" cy="${Y(y).toFixed(2)}" r="${r}"/>`;
  return{X,Y,L,axes,path,graph,clip,dot}}
const V={};
// 1. garis potong -> garis singgung
V.secant=el=>{const F=[['f(x) = x²/2',x=>x*x/2,x=>x,[-3,3,-1,5]],['f(x) = sin x',Math.sin,Math.cos,[-3.5,3.5,-2,2]],['f(x) = x³/3 − x',x=>x*x*x/3-x,x=>x*x-1,[-3,3,-3,3]]];
  el.innerHTML=head('Coba sendiri: garis potong menuju garis singgung','Geser h mendekati 0 dan amati kemiringan garis potong PQ.')+`<div class="vz-c">${sel('f','Fungsi',F.map(f=>f[0]))}${rng('x','x₀',-2,2,0.1,1)}${rng('h','h',-2,2,0.01,1.5)}</div><div class="vz-b">${btn('go','Dekatkan h ke 0')}</div><svg class="vs" viewBox="0 0 440 320" role="img" aria-label="Grafik fungsi, garis potong, dan garis singgung"></svg><p class="vz-r" aria-live="polite"></p>`;
  const c=ctl(el),svg=el.querySelector('svg'),r=el.querySelector('.vz-r');
  const draw=()=>{const[,f,df,w]=F[c.v('f')],x=c.v('x'),h=c.v('h'),P=plane(440,320,...w),y=f(x),d=df(x),z=Math.abs(h)<5e-3,m=z?d:(f(x+h)-y)/h;
    c.o('x',num(x,1));c.o('h',num(h,2));const line=(k,cl)=>P.L(w[0],y+k*(w[0]-x),w[1],y+k*(w[1]-x),cl);
    svg.innerHTML=P.axes()+P.clip(P.graph(f,w[0],w[1],'f')+line(d,'l2 dash')+(z?'':line(m,'l1')+P.L(x,y,x+h,y,'ax dash')+P.L(x+h,y,x+h,f(x+h),'ax dash'))+P.dot(x,y,'p1')+(z?'':P.dot(x+h,f(x+h),'p1')))+
      `<text class="lbl" x="${P.X(x)-10}" y="${P.Y(y)-9}" text-anchor="end">P</text>`+(z?'':`<text class="lbl" x="${P.X(x+h)+9}" y="${P.Y(f(x+h))-8}">Q</text>`);
    r.innerHTML=(z?'<b>h = 0</b>: hasil bagi selisih tidak terdefinisi. Garis singgung adalah limit garis potong.<br>':`Kemiringan garis potong: (f(x₀+h) − f(x₀))/h = <b>${num(m,4)}</b><br>`)+`Kemiringan garis singgung (putus-putus): f′(x₀) = <b>${num(d,4)}</b>`+(z?'':`<br>Selisih keduanya: ${num(Math.abs(m-d),4)}`)};
  c.on(draw);c.b('go').addEventListener('click',()=>{let a=c.v('h');if(Math.abs(a)<0.05)a=1.5;const b=a<0?-0.01:0.01;run(2200,u=>{const e=1-Math.pow(1-u,3);c.set('h',(a+(b-a)*e).toFixed(2));draw()})});draw()};
// 2. jumlah Riemann
V.riemann=el=>{const F=[['f(x) = x² pada [0, 2]',x=>x*x,0,2,8/3,[-0.1,2.1,-0.4,4.4],0.5,1],['f(x) = sin x pada [0, π]',Math.sin,0,Math.PI,2,[-0.1,3.3,-0.15,1.2],0.5,0.25],['f(x) = x² − 1 pada [0, 2]',x=>x*x-1,0,2,2/3,[-0.1,2.1,-1.4,3.3],0.5,1]];
  el.innerHTML=head('Coba sendiri: jumlah Riemann','Ubah banyak subinterval n dan titik sampelnya, lalu bandingkan dengan nilai integral.')+`<div class="vz-c">${sel('f','Fungsi',F.map(f=>f[0]))}${sel('m','Titik sampel',['Ujung kiri','Ujung kanan','Titik tengah'])}${rng('n','n',1,100,1,4)}</div><div class="vz-b">${btn('go','▶ Putar partisi')}</div><svg class="vs" viewBox="0 0 440 320" role="img" aria-label="Persegi panjang jumlah Riemann di bawah kurva"></svg><p class="vz-r" aria-live="polite"></p>`;
  const c=ctl(el),svg=el.querySelector('svg'),r=el.querySelector('.vz-r');
  const draw=()=>{const[,f,a,b,I,w,tx,ty]=F[c.v('f')],n=c.v('n'),k=[0,1,0.5][c.v('m')],P=plane(440,320,...w),dx=(b-a)/n;c.o('n',n);let S=0,q='';
    for(let i=0;i<n;i++){const x=a+i*dx,v=f(x+k*dx);S+=v*dx;q+=`<rect class="${v<0?'neg':'area'}" x="${P.X(x).toFixed(2)}" y="${P.Y(Math.max(v,0)).toFixed(2)}" width="${(P.X(x+dx)-P.X(x)).toFixed(2)}" height="${Math.abs(P.Y(v)-P.Y(0)).toFixed(2)}"/>`}
    svg.innerHTML=P.axes(tx,ty)+P.clip(q+P.graph(f,a,b,'f'));
    r.innerHTML=`Δx = ${num(dx,4)}<br>Jumlah Riemann: <b>${num(S,5)}</b><br>Nilai integral: <b>${num(I,5)}</b><br>Selisih: ${num(Math.abs(S-I),5)}`+(c.v('f')==2?'<br>Persegi panjang di bawah sumbu x bernilai negatif.':'')};
  c.on(draw);player(el,c.k('n'),c.b('go'),[1,2,3,4,6,8,10,12,16,20,25,32,40,50,64,80,100],draw);draw()};
// 3. definisi limit barisan
V.epsn=el=>{const F=[['aₙ = 1/n, L = 0',n=>1/n,0,n=>1/n,[-0.15,1.1],0.5],['aₙ = (−1)ⁿ/n, L = 0',n=>(n%2?-1:1)/n,0,n=>1/n,[-1.15,1.15],0.5],['aₙ = n/(n+1), L = 1',n=>n/(n+1),1,n=>1/(n+1),[-0.1,2.05],0.5],['aₙ = (−1)ⁿ, dicoba L = 1',n=>n%2?-1:1,1,null,[-1.5,2.1],1]];
  el.innerHTML=head('Coba sendiri: permainan ε dan N','Pilih ε sekecil apa pun, lalu lihat apakah ada N sehingga semua suku setelahnya masuk ke pita L ± ε.')+`<div class="vz-c">${sel('f','Barisan',F.map(f=>f[0]))}${rng('e','ε',0.02,1,0.01,0.25)}</div><svg class="vs" viewBox="0 0 440 300" role="img" aria-label="Suku-suku barisan dan pita di sekitar limit"></svg><p class="vz-r" aria-live="polite"></p>`;
  const c=ctl(el),svg=el.querySelector('svg'),r=el.querySelector('.vz-r');
  const draw=()=>{const[,a,L,err,y,ty]=F[c.v('f')],e=c.v('e'),P=plane(440,300,0,61,y[0],y[1]);c.o('e',num(e,2));let N=0;if(err){N=1;while(err(N)>=e)N++}
    let s=`<rect class="band" x="${P.X(0)}" y="${P.Y(L+e)}" width="${P.X(61)-P.X(0)}" height="${P.Y(L-e)-P.Y(L+e)}"/>`+P.L(0,L,61,L,'l2 dash');
    for(let n=1;n<=60;n++)s+=P.dot(n,a(n),Math.abs(a(n)-L)<e?'p1':'po',4.2);
    if(N)s+=P.L(N,y[0],N,y[1],'l1 dash');
    svg.innerHTML=P.axes(10,ty,false,true)+P.clip(s)+(N?`<text class="lbl" x="${P.X(N)+5}" y="36">N = ${N}</text>`:'');
    r.innerHTML=N?`Dengan ε = ${num(e,2)}, ambil <b>N = ${N}</b>. Untuk semua n ≥ N berlaku |aₙ − ${L}| &lt; ε.`:`<b>Tidak ada N.</b> Setiap suku ganjil berjarak 2 dari 1, jadi selalu di luar pita. Barisan ini tidak konvergen ke 1.`};
  c.on(draw);draw()};
// 4. transformasi linear 2x2
V.linear=el=>{const PS=[['Identitas',1,0,0,1],['Rotasi 90°',0,-1,1,0],['Cermin sumbu x',1,0,0,-1],['Geser',1,1,0,1],['Skala',2,0,0,0.5],['Proyeksi',1,0,0,0],['Simetrik',2,1,1,2]];
  el.innerHTML=head('Coba sendiri: matriks sebagai transformasi bidang','Ubah entri A = [a b; c d]. Vektor e₁ dipetakan ke (a, c) dan e₂ dipetakan ke (b, d).')+`<div class="vz-b">${PS.map((p,i)=>btn('p'+i,p[0])).join('')}</div><div class="vz-c">${rng('a','a',-2,2,0.25,1)}${rng('b','b',-2,2,0.25,1)}${rng('c','c',-2,2,0.25,0)}${rng('d','d',-2,2,0.25,1)}</div><svg class="vs" viewBox="0 0 420 420" role="img" aria-label="Kisi bidang sebelum dan sesudah transformasi" style="max-width:460px"></svg><p class="vz-r" aria-live="polite"></p>`;
  const c=ctl(el),svg=el.querySelector('svg'),r=el.querySelector('.vz-r');
  const show=(a,b,cc,d)=>{const P=plane(420,420,-4,4,-4,4,18),T=(x,y)=>[a*x+b*y,cc*x+d*y];
    let g='';for(let k=-16;k<=16;k++){g+=P.path([T(k,-16),T(k,16)],'l2" style="stroke-width:1;opacity:.55');g+=P.path([T(-16,k),T(16,k)],'l2" style="stroke-width:1;opacity:.55')}
    const sq=[[0,0],[1,0],[1,1],[0,1],[0,0]];g+=P.path(sq,'ax dash')+P.path(sq.map(p=>T(...p)),'area');
    const det=a*d-b*cc,tr=a+d,D=tr*tr-4*det;let eig;
    if(Math.abs(b)<1e-9&&Math.abs(cc)<1e-9&&Math.abs(a-d)<1e-9)eig=`Nilai eigen: λ = ${num(a,2)}. Setiap vektor tak nol adalah vektor eigen.`;
    else if(D<-1e-9)eig='Nilai eigennya tidak real: tidak ada arah yang dipertahankan.';
    else{const q=Math.sqrt(Math.max(D,0)),ls=q<1e-9?[tr/2]:[(tr+q)/2,(tr-q)/2];
      ls.forEach(l=>{let v=Math.abs(b)>1e-9?[b,l-a]:Math.abs(cc)>1e-9?[l-d,cc]:Math.abs(l-a)<1e-9?[1,0]:[0,1];const n=Math.hypot(...v);v=[v[0]*8/n,v[1]*8/n];g+=P.path([[-v[0],-v[1]],v],'f dash" style="stroke-width:1.6')});
      eig=ls.length>1?`Nilai eigen: λ₁ = ${num(ls[0],3)}, λ₂ = ${num(ls[1],3)} (arah eigen digambar putus-putus).`:`Nilai eigen: λ = ${num(ls[0],3)} (kembar), hanya satu arah eigen.`}
    const arrow=(v,cl,fc,t)=>{const x=P.X(v[0]),y=P.Y(v[1]),x0=P.X(0),y0=P.Y(0),n=Math.hypot(x-x0,y-y0);if(n<1)return'';const ux=(x-x0)/n,uy=(y-y0)/n;
      return`<line class="${cl}" style="stroke-width:3.5" x1="${x0}" y1="${y0}" x2="${x-ux*9}" y2="${y-uy*9}"/><path class="${fc}" d="M${x} ${y}L${x-ux*13-uy*7} ${y-uy*13+ux*7}L${x-ux*13+uy*7} ${y-uy*13-ux*7}Z"/><text class="lbl" x="${x+(ux+uy)*15}" y="${y+(uy-ux)*15+5}" text-anchor="middle">${t}</text>`};
    svg.innerHTML=P.axes(1,1,false)+P.clip(g)+arrow(T(1,0),'l1','p1','Ae₁')+arrow(T(0,1),'l2','p2','Ae₂');
    r.innerHTML=`A = [${num(a,2)}&ensp;${num(b,2)} ; ${num(cc,2)}&ensp;${num(d,2)}]<br>det A = <b>${num(det,4)}</b>. `+(Math.abs(det)<1e-9?'Bidang diratakan menjadi garis atau titik, sehingga A tidak memiliki invers.':`Luas persegi satuan menjadi ${num(Math.abs(det),4)}`+(det<0?' dan orientasinya terbalik.':'.'))+`<br>${eig}`};
  const draw=()=>{const v=['a','b','c','d'].map(k=>c.v(k));['a','b','c','d'].forEach((k,i)=>c.o(k,num(v[i],2)));show(...v)};
  c.on(draw);PS.forEach((p,i)=>c.b('p'+i).addEventListener('click',()=>{const from=['a','b','c','d'].map(k=>c.v(k)),to=p.slice(1);
    run(700,u=>{const e=u*u*(3-2*u),v=from.map((x,j)=>x+(to[j]-x)*e);if(u===1){['a','b','c','d'].forEach((k,j)=>c.set(k,to[j]));draw()}else show(...v)})}));draw()};
// 5. pewarnaan titik
V.warna=el=>{const ring=(n,R,x=220,y=170,s=0)=>Array.from({length:n},(_,i)=>{const t=-Math.PI/2+2*Math.PI*i/n+s;return[x+R*Math.cos(t),y+R*Math.sin(t)]});
  const cyc=n=>Array.from({length:n},(_,i)=>[i,(i+1)%n]);
  const G=[['Siklus C₅',ring(5,125),cyc(5),3],['Siklus C₆',ring(6,125),cyc(6),2],['Graf lengkap K₄',[[220,35],[345,250],[95,250],[220,175]],[[0,1],[1,2],[2,0],[0,3],[1,3],[2,3]],4],
    ['Bipartit lengkap K₃,₃',[[100,60],[220,60],[340,60],[100,270],[220,270],[340,270]],[0,1,2].flatMap(i=>[3,4,5].map(j=>[i,j])),2],
    ['Graf roda W₅',[...ring(5,130),[220,170]],[...cyc(5),...[0,1,2,3,4].map(i=>[i,5])],4],
    ['Graf Petersen',[...ring(5,140,220,172),...ring(5,68,220,172)],[...cyc(5),...[0,1,2,3,4].map(i=>[i,i+5]),...[0,1,2,3,4].map(i=>[i+5,(i+2)%5+5])],3]];
  const COL=['','#b3382c','#256580','#7d5c07','#37703f','#6f4391'];
  el.innerHTML=head('Coba sendiri: warnai titiknya','Ketuk sebuah titik untuk mengganti warnanya (angka 1–5). Warnai semua titik dengan sesedikit mungkin warna tanpa ada tetangga yang sama.')+`<div class="vz-c">${sel('g','Graf',G.map(g=>g[0]))}</div><div class="vz-b">${btn('clr','Hapus warna')}${btn('gre','Warnai serakah')}${btn('chi','Tampilkan χ(G)')}</div><svg class="vs" viewBox="0 0 440 340" role="group" aria-label="Graf yang diwarnai" style="max-width:480px"></svg><p class="vz-r" aria-live="polite"></p>`;
  const c=ctl(el),svg=el.querySelector('svg'),r=el.querySelector('.vz-r');let col,say=false;
  const paint=()=>{const[,P,E,chi]=G[c.v('g')];let bad=0;
    svg.querySelectorAll('.e').forEach((l,i)=>{const[a,b]=E[i],x=col[a]&&col[a]===col[b];l.classList.toggle('bad',!!x);if(x)bad++});
    svg.querySelectorAll('.v').forEach((g,i)=>{const k=col[i];g.classList.toggle('on',!!k);g.querySelector('.c').style.fill=k?COL[k]:'';g.querySelector('text').textContent=k||'v'+(i+1);g.setAttribute('aria-label',`titik v${i+1}, ${k?'warna '+k:'belum berwarna'}`)});
    const done=col.filter(Boolean).length,m=new Set(col.filter(Boolean)).size;
    let t=`Titik berwarna: ${done} dari ${P.length} · Warna dipakai: <b>${m}</b> · Sisi bentrok: <b>${bad}</b>`;
    if(done===P.length&&!bad)t+=m===chi?`<br><b>Optimal.</b> Pewarnaan sah dengan ${m} warna, dan χ(G) = ${chi}.`:`<br>Pewarnaan sudah sah dengan ${m} warna. Coba kurangi lagi.`;
    else if(say)t+=`<br>Bilangan kromatik: χ(G) = <b>${chi}</b>.`;
    r.innerHTML=t};
  const build=()=>{const[,P,E]=G[c.v('g')];col=P.map(()=>0);say=false;
    svg.innerHTML=E.map(([a,b])=>`<line class="e" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('')+P.map(([x,y],i)=>`<g class="v" tabindex="0" role="button" data-i="${i}"><circle class="hit" cx="${x}" cy="${y}" r="27"/><circle class="c" cx="${x}" cy="${y}" r="20"/><text x="${x}" y="${y+5}" text-anchor="middle"></text></g>`).join('');
    svg.querySelectorAll('.v').forEach(g=>{const next=()=>{const i=+g.dataset.i;col[i]=(col[i]+1)%COL.length;paint()};g.addEventListener('click',next);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();next()}})});paint()};
  c.on(build);c.b('clr').addEventListener('click',build);c.b('chi').addEventListener('click',()=>{say=true;paint()});
  c.b('gre').addEventListener('click',()=>{const[,P,E]=G[c.v('g')];col=P.map(()=>0);P.forEach((_,i)=>{const used=new Set(E.filter(e=>e.includes(i)).map(e=>col[e[0]===i?e[1]:e[0]]));let k=1;while(used.has(k))k++;col[i]=k});paint()});build()};
// 6. pemetaan kompleks
V.peta=el=>{const F=[['w = z²',(x,y)=>[x*x-y*y,2*x*y],[0,1.5,0,1.5],[-0.4,2,-0.4,2,0.5],[-2.6,2.6,-0.4,4.8,1]],
    ['w = eᶻ',(x,y)=>[Math.exp(x)*Math.cos(y),Math.exp(x)*Math.sin(y)],[-1,1,-3.14159,3.14159],[-3.5,3.5,-3.5,3.5,1],[-3,3,-3,3,1]],
    ['w = 1/z',(x,y)=>[x/(x*x+y*y),-y/(x*x+y*y)],[0.5,2,-1.5,1.5],[-0.5,2.5,-1.5,1.5,0.5],[-0.5,2.5,-1.5,1.5,0.5]],
    ['w = (1 + i)z + 1',(x,y)=>[x-y+1,x+y],[-1,1,-1,1],[-3.5,3.5,-3.5,3.5,1],[-3.5,3.5,-3.5,3.5,1]]];
  el.innerHTML=head('Coba sendiri: ke mana kisi dipetakan?','Garis x tetap dan y tetap pada bidang-z (kiri) menjadi kurva pada bidang-w (kanan). Perhatikan sudut potongnya.')+`<div class="vz-c">${sel('f','Pemetaan',F.map(f=>f[0]))}${rng('x','Re z₀',0,1,0.02,0.7)}${rng('y','Im z₀',0,1,0.02,0.6)}${rng('t','tahap',0,1,0.01,1)}</div><div class="vz-b">${btn('go','Putar transformasi')}</div><div class="vz-2"><figure><figcaption>bidang-z</figcaption><svg class="vs" viewBox="0 0 300 300" role="img" aria-label="Kisi pada bidang z"></svg></figure><figure><figcaption>bidang-w</figcaption><svg class="vs" viewBox="0 0 300 300" role="img" aria-label="Bayangan kisi pada bidang w"></svg></figure></div><p class="vz-r" aria-live="polite"></p>`;
  const c=ctl(el),[sz,sw]=el.querySelectorAll('svg'),r=el.querySelector('.vz-r');
  const draw=()=>{const[,f,[a,b,cc,d],vz,vw]=F[c.v('f')],t=c.v('t'),x0=a+(b-a)*c.v('x'),y0=cc+(d-cc)*c.v('y');
    c.o('x',num(x0,2));c.o('y',num(y0,2));c.o('t',num(t,2));
    const panel=(v,map)=>{const P=plane(300,300,v[0],v[1],v[2],v[3],22);let s='';
      for(let i=0;i<=8;i++){const x=a+(b-a)*i/8,y=cc+(d-cc)*i/8,N=90;
        s+=P.path(Array.from({length:N+1},(_,j)=>map(x,cc+(d-cc)*j/N)),'l1" style="stroke-width:1.6')+P.path(Array.from({length:N+1},(_,j)=>map(a+(b-a)*j/N,y)),'l2" style="stroke-width:1.6')}
      const q=map(x0,y0);return P.axes(v[4],v[4],false)+P.clip(s+P.dot(q[0],q[1],'p1" style="fill:var(--ink)',6))};
    sz.innerHTML=panel(vz,(x,y)=>[x,y]);sw.innerHTML=panel(vw,(x,y)=>{const w=f(x,y);return[x+(w[0]-x)*t,y+(w[1]-y)*t]});
    const w=f(x0,y0);r.innerHTML=`z₀ = ${cx(x0,y0)} dipetakan ke <b>w₀ = ${cx(w[0],w[1])}</b>`};
  c.on(draw);c.b('go').addEventListener('click',()=>run(2600,u=>{c.set('t',(u*u*(3-2*u)).toFixed(2));draw()}));draw()};
// ===== Visualisasi Kalkulus: partisi yang bisa diputar =====
const PLAY='▶ Putar partisi';
// menaikkan penggeser mengikuti urutan nilai; tombol yang sama untuk jeda
const player=(el,input,b,seq,draw,ms=650,label=PLAY)=>{let t=null,i=0;
  const stop=()=>{clearInterval(t);t=null;b.textContent=label};b.textContent=label;
  const step=()=>{if(!el.isConnected||i>=seq.length){stop();return}input.value=seq[i++];draw();if(i>=seq.length)stop()};
  b.addEventListener('click',()=>{if(t){stop();return}const now=+input.value;i=seq.findIndex(v=>v>now+1e-9);if(i<0)i=0;b.textContent='⏸ Jeda';t=setInterval(step,ms);step()});
  input.addEventListener('input',stop);el.querySelectorAll('select').forEach(s=>s.addEventListener('change',stop));return stop};
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const frame=(el,title,desc,controls,label,boxes,play=true)=>{el.innerHTML=head(title,desc)+`<div class="vz-c">${controls}</div>`+(play?`<div class="vz-b">${btn('go',PLAY)}</div>`:'')+boxes+`<p class="vz-r" aria-live="polite"></p>`;
  return{c:ctl(el),r:el.querySelector('.vz-r'),s:[...el.querySelectorAll('svg')]}};
const svgTag=(w,h,label,cls='')=>`<svg class="vs${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"></svg>`;
const rect=(P,x0,x1,y0,y1,cl)=>`<rect class="${cl}" x="${P.X(x0).toFixed(2)}" y="${P.Y(Math.max(y0,y1)).toFixed(2)}" width="${(P.X(x1)-P.X(x0)).toFixed(2)}" height="${Math.abs(P.Y(y1)-P.Y(y0)).toFixed(2)}"/>`;
const poly=(pts,cl,extra='')=>`<path class="${cl}" ${extra}d="M${pts.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')}Z"/>`;
const hasil=(label,S,I,rumus)=>`${label}: <b>${num(S,5)}</b><br>${rumus||'Nilai integral'}: <b>${num(I,5)}</b><br>Selisih: ${num(Math.abs(S-I),5)}`;

// --- jumlah bawah dan jumlah atas
V.darboux=el=>{const F=[['f(x) = x² pada [0, 2]',x=>x*x,0,2,8/3,[],[-0.1,2.1,-0.4,4.4],0.5,1],
    ['f(x) = x³ − 3x + 3 pada [−2, 2]',x=>x*x*x-3*x+3,-2,2,12,[-1,1],[-2.2,2.2,-0.5,5.6],1,1],
    ['f(x) = sin x pada [0, 2π]',Math.sin,0,2*Math.PI,0,[Math.PI/2,3*Math.PI/2],[-0.15,6.45,-1.25,1.25],1,0.5]];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: jumlah bawah dan jumlah atas','Perhalus partisinya. Kotak-kotak selisih antara jumlah atas dan jumlah bawah makin tipis, sehingga keduanya menjepit nilai integral.',sel('f','Fungsi',F.map(f=>f[0]))+rng('n','n',1,128,1,4),'',svgTag(440,320,'Jumlah bawah dan jumlah atas pada grafik fungsi'));
  const draw=()=>{const[,f,a,b,I,crit,w,tx,ty]=F[c.v('f')],n=c.v('n'),P=plane(440,320,...w),dx=(b-a)/n;c.o('n',n);let L=0,U=0,q='';
    for(let i=0;i<n;i++){const x=a+i*dx,xr=x+dx,vs=[f(x),f(xr),...crit.filter(k=>k>x&&k<xr).map(f)],m=Math.min(...vs),M=Math.max(...vs);L+=m*dx;U+=M*dx;q+=rect(P,x,xr,0,m,m<0?'neg':'area')+rect(P,x,xr,m,M,'gap')}
    svg.innerHTML=P.axes(tx,ty)+P.clip(q+P.graph(f,a,b,'f'));
    r.innerHTML=`Jumlah bawah L(f, P): <b>${num(L,5)}</b><br>Jumlah atas U(f, P): <b>${num(U,5)}</b><br>U − L: ${num(U-L,5)}<br>Nilai integral: <b>${num(I,5)}</b>`};
  c.on(draw);player(el,c.k('n'),c.b('go'),[1,2,4,8,16,32,64,128],draw,800);draw()};

// --- fungsi luas dan Teorema Fundamental Kalkulus
V.tfk=el=>{const F=[['f(t) = 2 − t',t=>2-t,x=>2*x-x*x/2,4,[-2.3,2.3],[-0.5,2.5]],['f(t) = t²/4 − 1',t=>t*t/4-1,x=>x*x*x/12-x,4,[-1.3,3.3],[-1.6,1.8]],['f(t) = cos t',Math.cos,Math.sin,6.28,[-1.3,1.3],[-1.3,1.3]]];
  const{c,r,s:[s1,s2]}=frame(el,'Coba sendiri: fungsi luas F(x)','F(x) adalah luas bertanda dari 0 sampai x. Gerakkan x, lalu amati bahwa kemiringan grafik F selalu sama dengan tinggi f.',sel('f','Fungsi',F.map(f=>f[0]))+rng('x','x',0,100,1,30),'',`<div class="vz-2"><figure><figcaption>grafik f dan luasnya</figcaption>${svgTag(440,250,'Grafik f dengan luas dari 0 sampai x')}</figure><figure><figcaption>grafik F</figcaption>${svgTag(440,250,'Grafik fungsi luas F beserta garis singgungnya')}</figure></div>`);
  c.b('go').dataset.label=1;
  const draw=()=>{const[,f,Fx,xm,wf,wF]=F[c.v('f')],x=xm*c.v('x')/100,A=plane(440,250,-0.2,xm+0.2,...wf),B=plane(440,250,-0.2,xm+0.2,...wF);c.o('x',num(x,2));
    const n=160,pts=Array.from({length:n+1},(_,i)=>x*i/n),area=(g,cl)=>x>0?poly([[A.X(0),A.Y(0)],...pts.map(t=>[A.X(t),A.Y(g(f(t)))]),[A.X(x),A.Y(0)]],cl):'';
    s1.innerHTML=A.axes(1,1)+A.clip(area(v=>Math.max(v,0),'area')+area(v=>Math.min(v,0),'neg')+A.graph(f,0,xm,'f')+A.L(x,0,x,f(x),'l1'))+A.dot(x,f(x),'p1');
    const y=Fx(x),m=f(x);
    s2.innerHTML=B.axes(1,1)+B.clip(B.graph(Fx,0,xm,'l2 dash')+(x>0?B.graph(Fx,0,x,'f'):'')+B.L(x-0.8,y-0.8*m,x+0.8,y+0.8*m,'l1'))+B.dot(x,y,'p1');
    r.innerHTML=`F(${num(x,2)}) = <b>${num(y,4)}</b><br>Kemiringan garis singgung F′(x) = f(x) = <b>${num(m,4)}</b>`};
  c.on(draw);player(el,c.k('x'),c.b('go'),range(1,100),draw,70,'▶ Gerakkan x');draw()};

// --- luas di antara dua kurva
V.antara=el=>{const F=[['y = x + 2 dan y = x²',x=>x+2,x=>x*x,-1,2,4.5,[-1.4,2.4,-0.4,4.4],1,1],['y = √x dan y = x²',Math.sqrt,x=>x*x,0,1,1/3,[-0.08,1.12,-0.1,1.15],0.5,0.5],['y = 2 − x² dan y = −x',x=>2-x*x,x=>-x,-1,2,4.5,[-1.4,2.4,-2.3,2.4],1,1]];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: partisi daerah di antara dua kurva','Setiap potongan tegak bertinggi f(x) − g(x) dan berlebar Δx. Jumlah luasnya mendekati luas daerah.',sel('f','Daerah',F.map(f=>f[0]))+rng('n','n',1,100,1,6),'',svgTag(440,320,'Potongan persegi panjang di antara dua kurva'));
  const draw=()=>{const[,f,g,a,b,I,w,tx,ty]=F[c.v('f')],n=c.v('n'),P=plane(440,320,...w),dx=(b-a)/n;c.o('n',n);let S=0,q='';
    for(let i=0;i<n;i++){const x=a+i*dx,m=x+dx/2;S+=(f(m)-g(m))*dx;q+=rect(P,x,x+dx,g(m),f(m),'area')}
    const lo=f===Math.sqrt?0:a-0.3;svg.innerHTML=P.axes(tx,ty)+P.clip(q+P.graph(f,lo,b+0.3,'f')+P.graph(g,lo,b+0.3,'l2'));
    r.innerHTML=hasil('Jumlah luas potongan',S,I,'Luas daerah')};
  c.on(draw);player(el,c.k('n'),c.b('go'),[1,2,3,4,6,8,12,16,24,32,48,64,100],draw);draw()};

// --- benda putar: sumbu x mendatar, penampang digambar sebagai elips
const EK=0.28;
function axis3(a,b,Rm){const sx=x=>48+(x-a)/(b-a)*340,s=112/Rm,cy=140;
  const ell=(x,R,cl)=>`<ellipse class="${cl}" cx="${sx(x).toFixed(2)}" cy="${cy}" rx="${(R*s*EK).toFixed(2)}" ry="${(R*s).toFixed(2)}"/>`;
  const slab=(x0,x1,R0,R1,cl)=>{const X0=sx(x0).toFixed(2),X1=sx(x1).toFixed(2),a0=R0*s,a1=R1*s;return`<path class="${cl}" d="M${X0} ${(cy-a0).toFixed(2)}L${X1} ${(cy-a1).toFixed(2)}A${(a1*EK).toFixed(2)} ${a1.toFixed(2)} 0 0 1 ${X1} ${(cy+a1).toFixed(2)}L${X0} ${(cy+a0).toFixed(2)}A${(a0*EK).toFixed(2)} ${a0.toFixed(2)} 0 0 1 ${X0} ${(cy-a0).toFixed(2)}Z"/>`};
  const prof=(f,sign)=>`<path class="f dash" d="${Array.from({length:121},(_,i)=>{const x=a+(b-a)*i/120;return(i?'L':'M')+sx(x).toFixed(2)+' '+(cy-sign*f(x)*s).toFixed(2)}).join('')}"/>`;
  const axis=`<line class="ax" x1="14" y1="${cy}" x2="428" y2="${cy}"/><text class="lbl" x="430" y="${cy-8}" text-anchor="end">x</text>`;
  const tick=x=>`<text x="${sx(x)}" y="${cy+Rm*s+24}" text-anchor="middle">${x===Math.PI?'π':num(x,1)}</text>`;
  return{sx,ell,slab,prof,axis,tick}}
V.cakram=el=>{const F=[['y = x, 0 ≤ x ≤ 2 (kerucut)',x=>x,null,0,2,8*Math.PI/3,2],['y = √x, 0 ≤ x ≤ 4 (cakram)',Math.sqrt,null,0,4,8*Math.PI,2],['y = sin x, 0 ≤ x ≤ π (cakram)',Math.sin,null,0,Math.PI,Math.PI*Math.PI/2,1],['antara y = √x dan y = x (cincin)',Math.sqrt,x=>x,0,1,Math.PI/6,1]];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: partisi benda putar','Daerah diputar mengelilingi sumbu x, lalu diiris menjadi cakram atau cincin setebal Δx.',sel('f','Daerah',F.map(f=>f[0]))+rng('n','n',1,64,1,5),'',svgTag(440,290,'Susunan cakram hasil partisi benda putar'));
  const draw=()=>{const[,f,g,a,b,I,Rm]=F[c.v('f')],n=c.v('n'),A=axis3(a,b,Rm),dx=(b-a)/n;c.o('n',n);let S=0,q='';
    for(let i=0;i<n;i++){const x=a+i*dx,m=x+dx/2,R=f(m),h=g?g(m):0;S+=Math.PI*(R*R-h*h)*dx;q+=A.slab(x,x+dx,R,R,'side')+A.ell(x+dx,R,'face')+(g?A.ell(x+dx,h,'hole'):'')}
    svg.innerHTML=A.axis+q+A.prof(f,1)+A.prof(f,-1)+A.tick(a)+A.tick(b);
    r.innerHTML=`Δx = ${num(dx,4)}<br>`+hasil(g?'Jumlah volume cincin':'Jumlah volume cakram',S,I,'Volume benda')};
  c.on(draw);player(el,c.k('n'),c.b('go'),[1,2,3,4,6,8,12,16,24,32,48,64],draw);draw()};
V.putar=el=>{const F=[['y = √x, 0 ≤ x ≤ 4',Math.sqrt,0,4,4*Math.PI/3*(Math.pow(4.25,1.5)-0.125),2],['y = x, 0 ≤ x ≤ 2 (kerucut)',x=>x,0,2,4*Math.SQRT2*Math.PI,2],['y = √(4 − x²), −1 ≤ x ≤ 1 (sabuk bola)',x=>Math.sqrt(4-x*x),-1,1,8*Math.PI,2],['y = x³, 0 ≤ x ≤ 1',x=>x*x*x,0,1,Math.PI/27*(Math.pow(10,1.5)-1),1]];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: luas permukaan dari pita-pita','Kurva dipotong menjadi ruas garis. Setiap ruas yang diputar menjadi pita kerucut terpancung.',sel('f','Kurva',F.map(f=>f[0]))+rng('n','n',1,40,1,3),'',svgTag(440,290,'Pita kerucut terpancung yang mendekati permukaan putar'));
  const draw=()=>{const[,f,a,b,I,Rm]=F[c.v('f')],n=c.v('n'),A=axis3(a,b,Rm),dx=(b-a)/n;c.o('n',n);let S=0,q='';
    for(let i=0;i<n;i++){const x=a+i*dx,y0=f(x),y1=f(x+dx);S+=Math.PI*(y0+y1)*Math.hypot(dx,y1-y0);q+=A.slab(x,x+dx,y0,y1,'side')+A.ell(x+dx,y1,'hole')}
    svg.innerHTML=A.axis+q+A.prof(f,1)+A.prof(f,-1)+A.tick(a)+A.tick(b);
    r.innerHTML=hasil('Jumlah luas pita',S,I,'Luas permukaan')};
  c.on(draw);player(el,c.k('n'),c.b('go'),[1,2,3,4,6,8,12,16,24,32,40],draw);draw()};

// --- kulit tabung: diputar mengelilingi sumbu y
V.kulit=el=>{const F=[['y = x², 0 ≤ x ≤ 2',x=>x*x,2,8*Math.PI,4],['y = 4 − x², 0 ≤ x ≤ 2',x=>4-x*x,2,8*Math.PI,4],['y = sin x, 0 ≤ x ≤ π',Math.sin,Math.PI,2*Math.PI*Math.PI,1]];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: partisi kulit tabung','Daerah di bawah kurva diputar mengelilingi sumbu y. Setiap potongan tegak menjadi satu kulit tabung.',sel('f','Daerah',F.map(f=>f[0]))+rng('n','n',1,24,1,4),'',svgTag(440,300,'Kulit-kulit tabung sepusat'));
  const draw=()=>{const[,f,b,I,hm]=F[c.v('f')],n=c.v('n'),dx=b/n,cx0=220,base=232,s=190/b,k=0.3,hs=150/hm;c.o('n',n);let S=0;const H=[];
    for(let i=0;i<n;i++){const m=(i+0.5)*dx;H.push(f(m));S+=2*Math.PI*m*f(m)*dx}
    const F2=v=>v.toFixed(2),arc=(R,y,sw)=>`A${F2(R)} ${F2(R*k)} 0 0 ${sw} `;
    // dinding tabung berjari-jari R setinggi h: belakang (side 0) atau depan (side 1)
    const wall=(R,h,front,cl)=>{if(R<=0)return'';const t=base-h*hs,sw=front?0:1;return`<path class="${cl}" d="M${F2(cx0-R)} ${F2(t)}${arc(R,t,sw)}${F2(cx0+R)} ${F2(t)}L${F2(cx0+R)} ${base}${arc(R,base,1-sw)}${F2(cx0-R)} ${base}Z"/>`};
    const half=(Ro,Ri,h,front)=>{const t=base-h*hs,sw=front?0:1;return`<path class="face kl" d="M${F2(cx0-Ro)} ${F2(t)}${arc(Ro,t,sw)}${F2(cx0+Ro)} ${F2(t)}L${F2(cx0+Ri)} ${F2(t)}`+(Ri>0?`${arc(Ri,t,1-sw)}${F2(cx0-Ri)} ${F2(t)}`:'')+'Z"/>'};
    let back='',front='';
    for(let i=n-1;i>=0;i--)back+=wall(i*dx*s,H[i],false,'hole kl')+half((i+1)*dx*s,i*dx*s,H[i],false);
    for(let i=0;i<n;i++)front+=half((i+1)*dx*s,i*dx*s,H[i],true)+wall((i+1)*dx*s,H[i],true,'side kl');
    svg.innerHTML=`<line class="ax" x1="14" y1="${base}" x2="426" y2="${base}"/>`+back+front+`<line class="ax dash" x1="${cx0}" y1="14" x2="${cx0}" y2="${base}"/><text class="lbl" x="${cx0+8}" y="22">y</text><text x="${cx0+b*s+10}" y="${base-7}" text-anchor="middle">${b===Math.PI?'π':num(b,1)}</text>`;
    r.innerHTML=`Δx = ${num(dx,4)}<br>`+hasil('Jumlah 2π x f(x) Δx',S,I,'Volume benda')};
  c.on(draw);player(el,c.k('n'),c.b('go'),[1,2,3,4,6,8,12,16,24],draw,750);draw()};

// --- panjang kurva dengan garis patah
V.busur=el=>{const F=[['y = sin x, 0 ≤ x ≤ π',Math.sin,0,Math.PI,3.820197789,[-0.2,3.35,-0.3,1.45],240],['y = x^(3/2), 0 ≤ x ≤ 4',x=>Math.pow(x,1.5),0,4,8/27*(Math.pow(10,1.5)-1),[-0.3,4.3,-0.6,8.6],320],['y = √(4 − x²), setengah lingkaran',x=>Math.sqrt(Math.max(0,4-x*x)),-2,2,2*Math.PI,[-2.25,2.25,-0.3,2.3],277]];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: panjang kurva dari ruas-ruas garis','Kurva didekati garis patah. Makin halus partisinya, panjang garis patah makin dekat dengan panjang kurva.',sel('f','Kurva',F.map(f=>f[0]))+rng('n','n',1,60,1,3),'',svgTag(440,320,'Garis patah yang mendekati kurva'));
  const draw=()=>{const[,f,a,b,I,w,H]=F[c.v('f')],n=c.v('n'),P=plane(440,H,...w),pts=range(0,n).map(i=>{const x=a+(b-a)*i/n;return[x,f(x)]});c.o('n',n);svg.setAttribute('viewBox',`0 0 440 ${H}`);
    let S=0;for(let i=1;i<=n;i++)S+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    svg.innerHTML=P.axes(1,c.v('f')==1?2:0.5)+P.clip(P.graph(f,a,b,'f dash',400)+P.path(pts,'l1')+(n<=30?pts.map(p=>P.dot(p[0],p[1],'p1',4)).join(''):''));
    r.innerHTML=hasil('Panjang garis patah',S,I,'Panjang kurva')};
  c.on(draw);player(el,c.k('n'),c.b('go'),[1,2,3,4,6,8,12,16,24,32,48,60],draw);draw()};

// --- integral tak wajar
V.takwajar=el=>{const F=[['∫ 1/x² dx pada [1, ∞)',x=>1/(x*x),1,s=>Math.pow(100,s/100),b=>1-1/b,1,1.15],['∫ 1/x dx pada [1, ∞)',x=>1/x,1,s=>Math.pow(100,s/100),Math.log,Infinity,1.15],['∫ e^(−x) dx pada [0, ∞)',x=>Math.exp(-x),0,s=>0.12*s,b=>1-Math.exp(-b),1,1.15],['∫ 1/√x dx pada (0, 1]',x=>1/Math.sqrt(x),1,s=>Math.pow(10,-4*s/100),a=>2-2*Math.sqrt(a),2,8]];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: batas menuju tak hingga','Geser batasnya sejauh mungkin, lalu lihat apakah luasnya menuju suatu bilangan atau terus membesar.',sel('f','Integral',F.map(f=>f[0]))+`<label><span><output data-o="s"></output></span><input type="range" data-k="s" min="1" max="100" value="25" aria-label="Batas integral"></label>`,'',svgTag(440,300,'Daerah yang diintegralkan sampai batas yang dipilih'));
  const draw=()=>{const i=c.v('f'),[,f,start,map,Fn,lim,ym]=F[i],t=map(c.v('s')),kiri=i==3,lo=kiri?t:start,hi=kiri?1:t,xm=kiri?1.08:i==2?12.4:Math.max(8,t*1.05),P=plane(440,300,-0.02*xm,xm,-0.06*ym,ym);
    c.o('s',kiri?'a = '+num(t,4):'b = '+num(t,2));
    const n=240,pts=range(0,n).map(k=>{const u=k/n,x=lo+(hi-lo)*u*u;return[P.X(x),P.Y(Math.min(f(x),ym*1.2))]});
    svg.innerHTML=P.axes(kiri?0.25:i==2?2:xm<=12?2:Math.ceil(xm/50)*10,ym>2?2:0.5,false)+P.clip(poly([[P.X(lo),P.Y(0)],...pts,[P.X(hi),P.Y(0)]],'area')+P.graph(f,kiri?0.008:start,xm,'f',600));
    const v=Fn(t);r.innerHTML=(kiri?`Luas dari a sampai 1: <b>${num(v,5)}</b>`:`Luas dari ${start} sampai b: <b>${num(v,5)}</b>`)+'<br>'+(isFinite(lim)?`Limitnya <b>${lim}</b>, jadi integral ini <b>konvergen</b>. Selisih: ${num(lim-v,5)}`:'Luasnya ln b, membesar tanpa batas. Integral ini <b>divergen</b>.')};
  c.on(draw);player(el,c.k('s'),c.b('go'),range(1,100),draw,70,'▶ Jalankan batas');draw()};

// --- polinom Taylor
V.taylor=el=>{const fk=k=>{let p=1;for(let i=2;i<=k;i++)p*=i;return p};
  const F=[['sin x',Math.sin,k=>k%2?((k-1)/2%2?-1:1)/fk(k):0,[-7,7,-2.6,2.6],1,2.5],['cos x',Math.cos,k=>k%2?0:(k/2%2?-1:1)/fk(k),[-7,7,-2.6,2.6],1,2.5],['eˣ',Math.exp,k=>1/fk(k),[-4,3,-2,12],2,2],['1/(1 − x)',x=>1/(1-x),()=>1,[-2,2,-2,6],1,0.6],['ln(1 + x)',x=>Math.log(1+x),k=>k?(k%2?1:-1)/k:0,[-1.6,2.2,-3,2.2],1,0.6]];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: polinom Taylor di sekitar 0','Naikkan derajat n dan perhatikan seberapa jauh polinomnya menempel pada grafik fungsi.',sel('f','Fungsi',F.map(f=>f[0]))+rng('n','derajat n',0,19,1,1)+rng('x','x',-100,100,1,40),'',svgTag(440,320,'Grafik fungsi dan polinom Taylor'));
  const draw=()=>{const i=c.v('f'),[,f,co,w,ty]=F[i],n=c.v('n'),P=plane(440,320,...w),T=x=>{let s=0,p=1;for(let k=0;k<=n;k++){s+=co(k)*p;p*=x}return s};
    const x=(c.v('x')/100)*Math.min(-w[0],w[1])*(i>2?0.9:1),cl=y=>Math.max(-60,Math.min(60,y));c.o('n',n);c.o('x',num(x,2));
    const g=i==3?P.graph(f,w[0],0.96,'f',300)+P.graph(f,1.04,w[1],'f',80):P.graph(t=>cl(f(t)),i==4?-0.995:w[0],w[1],'f',300);
    svg.innerHTML=P.axes(i>2?0.5:i==2?1:2,ty)+P.clip(g+P.graph(t=>cl(T(t)),w[0],w[1],'l1',300)+(i>2?P.L(-1,w[2],-1,w[3],'ax dash')+P.L(1,w[2],1,w[3],'ax dash'):'')+P.L(x,w[2],x,w[3],'l2 dash')+P.dot(x,cl(T(x)),'p1'));
    const luar=i>2&&(Math.abs(x)>1);
    r.innerHTML=`T<sub>${n}</sub>(${num(x,2)}) = <b>${num(T(x),5)}</b><br>f(${num(x,2)}) = <b>${isFinite(f(x))?num(f(x),5):'tidak terdefinisi'}</b><br>Galat: ${isFinite(f(x))?num(Math.abs(f(x)-T(x)),5):'—'}`+(i>2?`<br>Deretnya hanya konvergen di sekitar |x| &lt; 1${luar?': di titik ini menambah derajat tidak membantu.':'.'}`:'')};
  c.on(draw);player(el,c.k('n'),c.b('go'),range(1,19),draw,600,'▶ Naikkan derajat');draw()};

// --- uji integral
V.ujiintegral=el=>{const ps=[2,1.5,1,0.5],lim=[Math.PI*Math.PI/6,2.612375];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: uji integral','Tiap suku deret Σ 1/kᵖ digambar sebagai persegi panjang berlebar 1. Bandingkan luasnya dengan luas di bawah kurva y = 1/xᵖ.',sel('p','Deret',['p = 2','p = 3/2','p = 1 (deret harmonik)','p = 1/2'])+rng('n','N',1,60,1,5),'',svgTag(440,300,'Persegi panjang suku deret dan kurva pembanding'));
  const draw=()=>{const i=c.v('p'),p=ps[i],N=c.v('n'),xm=Math.max(8,N+2),P=plane(440,300,0,xm,-0.06,1.15),f=x=>Math.pow(x,-p),Int=b=>p===1?Math.log(b):(Math.pow(b,1-p)-1)/(1-p);c.o('n',N);
    let S=0,q='';for(let k=1;k<=N;k++){S+=f(k);q+=rect(P,k,k+1,0,f(k),'area')}
    svg.innerHTML=P.axes(xm<=12?1:xm<=30?5:10,0.5,false)+P.clip(q+P.graph(f,1,xm,'f',400));
    r.innerHTML=`Jumlah parsial S<sub>${N}</sub>: <b>${num(S,5)}</b><br>∫ dari 1 sampai ${N+1}: <b>${num(Int(N+1),5)}</b> ≤ S<sub>${N}</sub> ≤ ${num(1+Int(N),5)}<br>`+(p>1?`Integralnya terbatas, jadi deret <b>konvergen</b> (jumlahnya ${num(lim[i],5)}).`:'Integralnya membesar tanpa batas, jadi deret <b>divergen</b>.')};
  c.on(draw);player(el,c.k('n'),c.b('go'),[1,2,3,4,5,6,8,10,12,15,20,25,30,40,50,60],draw,500,'▶ Tambah suku');draw()};

// --- integral lipat dua: prisma di atas partisi persegi
V.dua=el=>{const F=[['z = 4 − x² − y² pada [0,1]×[0,1]',(x,y)=>4-x*x-y*y,1,4,10/3],['z = x² + y² pada [0,2]×[0,2]',(x,y)=>x*x+y*y,2,8,32/3],['z = sin x sin y pada [0,π]×[0,π]',(x,y)=>Math.sin(x)*Math.sin(y),Math.PI,1,4],['z = 1 + xy/2 pada [0,2]×[0,2]',(x,y)=>1+x*y/2,2,3,6]];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: partisi integral lipat dua','Daerah dibagi n × n persegi kecil. Di atas tiap persegi berdiri satu balok setinggi nilai fungsi.',sel('f','Fungsi',F.map(f=>f[0]))+sel('m','Titik sampel',['Titik tengah','Pojok dekat (0,0)'])+rng('n','n',1,16,1,3),'',svgTag(440,350,'Balok-balok di atas partisi persegi'));
  const draw=()=>{const[,f,L,M,I]=F[c.v('f')],n=c.v('n'),k=c.v('m')?0:0.5,d=L/n,P=(x,y,z)=>[220+(x-y)/L*190,170+(x+y)/L*82-z/M*140];c.o('n',n);let S=0,q='';
    const cells=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)cells.push([i,j]);cells.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
    for(const[i,j]of cells){const x=i*d,y=j*d,h=f(x+k*d,y+k*d);S+=h*d*d;const X=x+d,Y=y+d;
      q+=poly([P(X,y,0),P(X,Y,0),P(X,Y,h),P(X,y,h)],'side pr')+poly([P(x,Y,0),P(X,Y,0),P(X,Y,h),P(x,Y,h)],'hole pr')+poly([P(x,y,h),P(X,y,h),P(X,Y,h),P(x,Y,h)],'face pr')}
    const ax=(a,b,t,dx,dy)=>{const p=P(...a),e=P(...b);return`<line class="ax" x1="${p[0]}" y1="${p[1]}" x2="${e[0]}" y2="${e[1]}"/><text class="lbl" x="${e[0]+dx}" y="${e[1]+dy}" text-anchor="middle">${t}</text>`};
    svg.innerHTML=ax([0,0,0],[L*1.18,0,0],'x',10,12)+ax([0,0,0],[0,L*1.18,0],'y',-10,12)+ax([0,0,0],[0,0,M*1.12],'z',0,-6)+q;
    r.innerHTML=`${n*n} balok, ΔA = ${num(d*d,4)}<br>`+hasil('Jumlah volume balok',S,I,'Nilai integral lipat')};
  c.on(draw);player(el,c.k('n'),c.b('go'),[1,2,3,4,6,8,12,16],draw,800);draw()};

// --- partisi dalam koordinat polar
V.polar=el=>{const TP=2*Math.PI;const F=[['f = x² + y², cakram r ≤ 1',(x,y)=>x*x+y*y,0,1,TP,Math.PI/2,1],['f = y, setengah cakram r ≤ 2',(x,y)=>y,0,2,Math.PI,16/3,2],['f = e^(−x²−y²), cakram r ≤ 2',(x,y)=>Math.exp(-x*x-y*y),0,2,TP,Math.PI*(1-Math.exp(-4)),1],['f = 1, cincin 1 ≤ r ≤ 2',()=>1,1,2,TP,3*Math.PI,1]];
  const{c,r,s:[s1,s2]}=frame(el,'Coba sendiri: partisi koordinat polar','Persegi panjang di bidang (r, θ) dipetakan menjadi juring di bidang (x, y). Luas tiap juring sekitar r Δr Δθ.',sel('f','Integral',F.map(f=>f[0]))+rng('n','n',1,14,1,3),'',`<div class="vz-2"><figure><figcaption>bidang (r, θ)</figcaption>${svgTag(300,300,'Partisi persegi panjang di bidang r theta')}</figure><figure><figcaption>bidang (x, y)</figcaption>${svgTag(300,300,'Partisi juring di bidang xy')}</figure></div>`);
  const draw=()=>{const[,f,r0,r1,T,I,fm]=F[c.v('f')],n=c.v('n'),nt=Math.max(3,Math.round(n*T/Math.PI*1.5)),dr=(r1-r0)/n,dt=T/nt;c.o('n',n);
    const A=plane(300,300,0,r1*1.08,0,T*1.06,30),R=r1*1.12,B=plane(300,300,-R,R,-R,R,12),Q=(p,t)=>[B.X(p*Math.cos(t)),B.Y(p*Math.sin(t))];let S=0,qa='',qb='';const hi=[n-1,Math.floor(nt/8)];
    for(let i=0;i<n;i++)for(let j=0;j<nt;j++){const a=r0+i*dr,t=j*dt,pm=a+dr/2,tm=t+dt/2,v=f(pm*Math.cos(tm),pm*Math.sin(tm));S+=v*pm*dr*dt;
      const op=(0.12+0.6*Math.min(1,Math.abs(v)/fm)).toFixed(2),H=i===hi[0]&&j===hi[1],cl=H?'cell pick':'cell',ex=H?'':`style="fill-opacity:${op}" `;
      qa+=poly([[A.X(a),A.Y(t)],[A.X(a+dr),A.Y(t)],[A.X(a+dr),A.Y(t+dt)],[A.X(a),A.Y(t+dt)]],cl,ex);
      const arc=(p,u,w)=>range(0,6).map(s=>Q(p,u+(w-u)*s/6));qb+=poly([...arc(a+dr,t,t+dt),...arc(a,t+dt,t)],cl,ex)}
    s1.innerHTML=qa+A.L(0,0,r1*1.06,0,'ax')+A.L(0,0,0,T*1.04,'ax')+`<text class="lbl" x="${A.X(r1)}" y="${A.Y(0)+20}" text-anchor="middle">${r1}</text><text class="lbl" x="${A.X(r1*1.06)}" y="${A.Y(0)-6}">r</text><text class="lbl" x="${A.X(0)-6}" y="${A.Y(T)+5}" text-anchor="end">${T>4?'2π':'π'}</text><text class="lbl" x="${A.X(0)+8}" y="${A.Y(T*1.04)+4}">θ</text>`;
    s2.innerHTML=B.L(-R,0,R,0,'ax')+B.L(0,-R,0,R,'ax')+qb;
    const pm=r0+(n-1)*dr+dr/2;
    r.innerHTML=`Juring berwarna gelap: ΔA ≈ r Δr Δθ = ${num(pm,3)} × ${num(dr,3)} × ${num(dt,3)} = ${num(pm*dr*dt,4)}<br>`+hasil('Jumlah f · r Δr Δθ',S,I)};
  c.on(draw);player(el,c.k('n'),c.b('go'),[1,2,3,4,6,8,10,14],draw,800);draw()};

// --- integral garis sebagai jumlah F · Δr
V.garis=el=>{const F=[['F = (−y, x)',(x,y)=>[-y,x],[2*Math.PI,4,0]],['F = (2x, 1), konservatif',(x)=>[2*x,1],[-2,-2,-2]]];
  const C=[['seperempat lingkaran',u=>[2*Math.cos(u*Math.PI/2),2*Math.sin(u*Math.PI/2)]],['ruas garis lurus',u=>[2-2*u,2*u]],['lewat titik asal (siku)',u=>u<0.5?[2-4*u,0]:[0,4*u-2]]];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: integral garis dari potongan lintasan','Dari A(2, 0) ke B(0, 2). Pada tiap potongan, ambil kerja F · Δr, lalu jumlahkan. Ganti lintasannya dan bandingkan.',sel('f','Medan',F.map(f=>f[0]))+sel('p','Lintasan',C.map(x=>x[0]))+rng('n','n',1,40,1,4),'',svgTag(440,400,'Medan vektor, lintasan, dan potongan lintasan'));
  const draw=()=>{const[,V2,I]=F[c.v('f')],p=C[c.v('p')][1],n=c.v('n'),P=plane(440,400,-0.8,2.8,-0.55,2.75);c.o('n',n);
    const arrow=(x,y,u,v,cl,k=8)=>{const X=P.X(x),Y=P.Y(y),X2=P.X(x+u),Y2=P.Y(y+v),L=Math.hypot(X2-X,Y2-Y);if(L<3)return'';const a=(X2-X)/L,b=(Y2-Y)/L,h=Math.min(k,L*0.6);return`<path class="${cl}" d="M${X} ${Y}L${X2} ${Y2}M${X2-h*a-h*0.5*b} ${Y2-h*b+h*0.5*a}L${X2} ${Y2}L${X2-h*a+h*0.5*b} ${Y2-h*b-h*0.5*a}"/>`};
    let fld='';for(let x=-0.5;x<=2.6;x+=0.5)for(let y=-0.25;y<=2.6;y+=0.5){const[u,v]=V2(x,y),m=Math.hypot(u,v)||1,k=Math.min(0.3,0.09*m)/m;fld+=arrow(x-u*k/2,y-v*k/2,u*k,v*k,'vec',6)}
    let S=0,seg='',fs='',dots='';
    for(let i=0;i<n;i++){const a=p(i/n),b=p((i+1)/n),m=p((i+0.5)/n),[u,v]=V2(m[0],m[1]),w=u*(b[0]-a[0])+v*(b[1]-a[1]);S+=w;
      seg+=arrow(a[0],a[1],b[0]-a[0],b[1]-a[1],w<-1e-9?'l2':'l1',10);if(n<=16){const k=0.16;fs+=arrow(m[0],m[1],u*k,v*k,'f',7);dots+=P.dot(m[0],m[1],'p1',3.5)}}
    svg.innerHTML=P.axes(1,1,false)+fld+P.path(range(0,200).map(i=>p(i/200)),'ax dash')+seg+fs+dots+`<text class="lbl" x="${P.X(2)+6}" y="${P.Y(0)-8}">A</text><text class="lbl" x="${P.X(0)+10}" y="${P.Y(2)-8}">B</text>`;
    r.innerHTML=hasil('Σ F · Δr',S,I[c.v('p')],'Nilai integral garis')+(c.v('f')?'<br>Untuk medan konservatif, nilainya sama pada ketiga lintasan.':'<br>Nilainya bergantung pada lintasan.')};
  c.on(draw);player(el,c.k('n'),c.b('go'),[1,2,3,4,6,8,12,16,24,32,40],draw);draw()};

// --- luas permukaan dari keping-keping datar
V.tambal=el=>{const F=[['Setengah bola berjari-jari 1',(u,t)=>[Math.sin(u*Math.PI/2)*Math.cos(t),Math.sin(u*Math.PI/2)*Math.sin(t),Math.cos(u*Math.PI/2)],2*Math.PI],['Paraboloid z = 1 − x² − y²',(u,t)=>[u*Math.cos(t),u*Math.sin(t),1-u*u],Math.PI/6*(5*Math.sqrt(5)-1)],['Kerucut z = 1 − √(x² + y²)',(u,t)=>[u*Math.cos(t),u*Math.sin(t),1-u],Math.PI*Math.SQRT2]];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: partisi permukaan','Daerah parameter dibagi menjadi kotak kecil. Tiap kotak menjadi keping pada permukaan, dan luas semua keping dijumlahkan.',sel('f','Permukaan',F.map(f=>f[0]))+rng('n','n',1,16,1,2),'',svgTag(440,300,'Keping-keping datar yang mendekati permukaan'));
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],area=(a,b,d)=>{const p=sub(b,a),q=sub(d,a);return Math.hypot(p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0])/2};
  const draw=()=>{const[,S3,I]=F[c.v('f')],n=c.v('n'),nt=Math.max(4,4*n),el0=0.5;c.o('n',n);
    const pr=([x,y,z])=>[220+x*175,205+y*175*Math.sin(el0)-z*175*Math.cos(el0)],dep=([x,y,z])=>y*Math.cos(el0)+z*Math.sin(el0);let S=0;const Q=[];
    for(let i=0;i<n;i++)for(let j=0;j<nt;j++){const a=S3(i/n,2*Math.PI*j/nt),b=S3((i+1)/n,2*Math.PI*j/nt),d=S3((i+1)/n,2*Math.PI*(j+1)/nt),e=S3(i/n,2*Math.PI*(j+1)/nt);S+=area(a,b,d)+area(a,d,e);
      const q=[a,b,d,e];Q.push([q.reduce((s,p)=>s+dep(p),0)/4,poly(q.map(pr),(i+j)%2?'face pr':'side pr')])}
    Q.sort((a,b)=>a[0]-b[0]);
    svg.innerHTML=Q.map(x=>x[1]).join('');
    r.innerHTML=`${n*nt} keping<br>`+hasil('Jumlah luas keping',S,I,'Luas permukaan')};
  c.on(draw);player(el,c.k('n'),c.b('go'),[1,2,3,4,6,8,12,16],draw,800);draw()};

// --- medan vektor: gumpalan titik (divergensi) dan roda dayung (curl)
V.medan=el=>{
  // [nama, medan, div, curl (komponen k), keterangan, lama aliran]
  const F=[
    ['Sumber: F = (x, y)/2',(x,y)=>[x/2,y/2],()=>1,()=>0,'Gumpalan mengembang di mana pun diletakkan, tetapi roda tidak berputar.',1.8],
    ['Serapan: F = −(x, y)/2',(x,y)=>[-x/2,-y/2],()=>-1,()=>0,'Gumpalan menyusut ke arah titik asal, roda tidak berputar.',4],
    ['Pusaran kaku: F = (−y, x)/2',(x,y)=>[-y/2,x/2],()=>0,()=>1,'Luas gumpalan tetap, sedangkan roda berputar berlawanan arah jarum jam.',6.3],
    ['Geser: F = (y/2, 0)',(x,y)=>[y/2,0],()=>0,()=>-0.5,'Garis alirnya lurus, tetapi roda tetap berputar karena aliran atas dan bawah berbeda laju.',5],
    ['Pelana: F = (x, −y)/2',(x,y)=>[x/2,-y/2],()=>0,()=>0,'Gumpalan melar ke satu arah dan menipis ke arah lain dengan luas tetap.',2],
    ['Pusaran bebas: F = (−y, x)/(x² + y²)',(x,y)=>{const q=Math.max(x*x+y*y,0.04);return[-y/q,x/q]},()=>0,()=>0,'Titik mengitari pusat, tetapi roda tidak berputar pada porosnya: curl nol di luar titik asal.',3],
    ['Campuran: F = (x − y, x + y)/4',(x,y)=>[(x-y)/4,(x+y)/4],()=>0.5,()=>0.5,'Gumpalan mengembang sekaligus berputar.',3]];
  const{c,r,s:[svg]}=frame(el,'Coba sendiri: alirkan medan vektor','Ketuk bidang untuk meletakkan gumpalan titik dan roda dayung, lalu jalankan. Gumpalan memperlihatkan divergensi, roda memperlihatkan curl.',
    sel('f','Medan',F.map(f=>f[0])),'',`<div class="vz-b">${btn('run','▶ Alirkan')}${btn('rst','Ulang dari awal')}</div>`+svgTag(440,440,'Medan vektor dengan gumpalan titik dan roda dayung yang dapat digerakkan'),false);
  const L=2.5,P=plane(440,440,-L,L,-L,L,22),R=0.4,N=360;
  const lama=()=>F[c.v('f')][5];
  let pos=[0.7,0.5],blob,wheel,ang,t,raf=null,last=null;
  const rk=(f,[x,y],h)=>{const a=f(x,y),b=f(x+h/2*a[0],y+h/2*a[1]),d=f(x+h/2*b[0],y+h/2*b[1]),e=f(x+h*d[0],y+h*d[1]);return[x+h/6*(a[0]+2*b[0]+2*d[0]+e[0]),y+h/6*(a[1]+2*b[1]+2*d[1]+e[1])]};
  const luas=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0))/2;
  const arrow=(x,y,u,v)=>{const X=P.X(x),Y=P.Y(y),X2=P.X(x+u),Y2=P.Y(y+v),l=Math.hypot(X2-X,Y2-Y);if(l<3)return'';const a=(X2-X)/l,b=(Y2-Y)/l,h=Math.min(6,l*0.6);return`<path class="vec" d="M${X.toFixed(1)} ${Y.toFixed(1)}L${X2.toFixed(1)} ${Y2.toFixed(1)}M${(X2-h*a-h*0.5*b).toFixed(1)} ${(Y2-h*b+h*0.5*a).toFixed(1)}L${X2.toFixed(1)} ${Y2.toFixed(1)}L${(X2-h*a+h*0.5*b).toFixed(1)} ${(Y2-h*b-h*0.5*a).toFixed(1)}"/>`};
  let bg='';
  const field=()=>{const f=F[c.v('f')][1];let s=P.axes(1,1,false);for(let x=-2.25;x<=2.3;x+=0.5)for(let y=-2.25;y<=2.3;y+=0.5){const[u,v]=f(x,y),m=Math.hypot(u,v)||1,k=Math.min(0.36,0.08+0.2*m)/m;s+=arrow(x-u*k/2,y-v*k/2,u*k,v*k)}bg=s};
  const draw=()=>{const[,f,dv,cu,ket]=F[c.v('f')];
    const w=wheel,X=P.X(w[0]),Y=P.Y(w[1]),rr=20;let spokes='';
    for(let k=0;k<4;k++){const a=ang+k*Math.PI/2,x=X+rr*Math.cos(a),y=Y-rr*Math.sin(a);spokes+=`<line class="${k?'ax':'l1'}" x1="${X.toFixed(1)}" y1="${Y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" style="stroke-width:${k?2.4:4}"/><circle class="${k?'po':'p1'}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/>`}
    const d='M'+blob.map(p=>P.X(p[0]).toFixed(1)+' '+P.Y(p[1]).toFixed(1)).join('L')+'Z';
    svg.innerHTML=bg+P.clip(`<path class="area" d="${d}"/>`+blob.filter((_,i)=>i%24===0).map(p=>P.dot(p[0],p[1],'p2',3)).join('')+spokes+`<circle class="p1" cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="4"/>`);
    const D=dv(),C=cu(),A0=N/2*R*R*Math.sin(2*Math.PI/N),A=luas(blob);
    r.innerHTML=`div F = <b>${num(D,3)}</b> · (curl F)·k = <b>${num(C,3)}</b><br>Waktu t = ${num(t,2)} · Luas gumpalan: <b>${num(A/A0,3)}</b> × luas awal`+(D?` (teori e<sup>t·div F</sup> = ${num(Math.exp(D*t),3)})`:'')+`<br>Roda sudah berputar <b>${num(ang*180/Math.PI,0)}°</b><br>${ket}`};
  const stop=()=>{if(raf!==null)cancelAnimationFrame(raf);raf=null;last=null;c.b('run').textContent=t>=lama()?'▶ Alirkan lagi':'▶ Alirkan'};
  // pusaran bebas tidak terdefinisi di titik asal, jadi gumpalan dijauhkan darinya
  const reset=()=>{if(c.v('f')===5){const d=Math.hypot(...pos);if(d<0.9)pos=d<1e-6?[0.9,0]:[pos[0]*0.9/d,pos[1]*0.9/d]}t=0;stop();blob=range(0,N-1).map(i=>[pos[0]+R*Math.cos(2*Math.PI*i/N),pos[1]+R*Math.sin(2*Math.PI*i/N)]);wheel=pos.slice();ang=0;draw()};
  const advance=h=>{const[,f,,cu]=F[c.v('f')],n=Math.max(1,Math.ceil(h/0.02)),d=h/n;for(let i=0;i<n;i++){blob=blob.map(p=>rk(f,p,d));wheel=rk(f,wheel,d);ang+=cu(wheel[0],wheel[1])/2*d}t+=h};
  const tick=now=>{if(!el.isConnected){stop();return}if(last===null)last=now;const h=Math.min(0.05,(now-last)/1000*0.8,lama()-t);last=now;if(h>0)advance(h);draw();if(t>=lama()-1e-9){t=lama();stop()}else raf=requestAnimationFrame(tick)};
  c.b('run').addEventListener('click',()=>{if(raf!==null){stop();return}if(t>=lama())reset();if(still()){advance(lama()-t);t=lama();draw();stop();return}c.b('run').textContent='⏸ Jeda';raf=requestAnimationFrame(tick)});
  c.b('rst').addEventListener('click',reset);
  svg.style.cursor='crosshair';svg.style.touchAction='manipulation';
  svg.addEventListener('click',e=>{const m=svg.getScreenCTM();if(!m)return;const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()),x=(q.x-P.X(0))/(P.X(1)-P.X(0)),y=(q.y-P.Y(0))/(P.Y(1)-P.Y(0)),cl=v=>Math.max(-2,Math.min(2,v));pos=[cl(x),cl(y)];reset()});
  el.querySelector('select').addEventListener('change',()=>{field();reset()});
  field();reset()};
window.vz=root=>{root.querySelectorAll('.viz[data-v]').forEach(el=>{if(el.dataset.on||!V[el.dataset.v])return;el.dataset.on=1;try{V[el.dataset.v](el)}catch(e){console.error('viz',el.dataset.v,e);el.remove()}})};
window.vz(document);
})();
