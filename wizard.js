/* Dolap Sihirbazı — 3D dolap konfigüratörü, kesim listesi ve plaka yerleşimi */
(()=>{
const $=id=>document.getElementById(id);
const root=$('wz');if(!root)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const T=18,BK=8,GAP=3,SHEET={w:2800,h:2100},TRIM=10,KERF=4;
const MATS={
  oak:{n:'Meşe',c:'#c99b66',c2:'#9c6a38',grain:1,r:.62},
  walnut:{n:'Ceviz',c:'#7a4d2e',c2:'#3f2414',grain:1,r:.55},
  white:{n:'Beyaz lake',c:'#e6e1d6',grain:0,r:.32},
  anth:{n:'Antrasit',c:'#3b3e43',grain:0,r:.4},
  sage:{n:'Adaçayı yeşili',c:'#86a080',grain:0,r:.36}};
const PRESETS={
  gardrop:{n:'Gardırop',w:1200,h:2200,d:600,cols:2,sh:3,dr:2,doors:'auto',plinth:100,handle:'bar',body:'white',front:'oak'},
  mutfak:{n:'Mutfak alt',w:800,h:820,d:560,cols:1,sh:1,dr:0,doors:'auto',plinth:100,handle:'gola',body:'white',front:'sage'},
  cekmece:{n:'Çekmeceli',w:600,h:820,d:560,cols:1,sh:0,dr:4,doors:'none',plinth:100,handle:'bar',body:'anth',front:'walnut'},
  kitaplik:{n:'Kitaplık',w:1000,h:2000,d:350,cols:3,sh:4,dr:0,doors:'none',plinth:60,handle:'knob',body:'oak',front:'oak'}};
let S=Object.assign({},PRESETS.gardrop,{preset:'gardrop'});
const V={open:0,openT:0,ex:0,exT:0,dims:true};

/* ---------- part model (mm, origin floor-centre, +z = front) ---------- */
function model(){
  const W=S.w,H=S.h,D=S.d,P=S.plinth,iw=W-2*T,y0=P+T,y1=H-T,ih=y1-y0,parts=[];
  const add=(o)=>{parts.push(o);return o};
  add({k:'side',name:'Yan dikme',m:'body',sz:[T,H,D],p:[-(W/2-T/2),H/2,0],ex:[-1,0,0],cut:[H,D,1],g:'y'});
  add({k:'side',name:'Yan dikme',m:'body',sz:[T,H,D],p:[W/2-T/2,H/2,0],ex:[1,0,0],cut:[H,D,1],g:'y'});
  add({k:'top',name:'Üst tabla',m:'body',sz:[iw,T,D],p:[0,H-T/2,0],ex:[0,1,0],cut:[iw,D,1],g:'x'});
  add({k:'bot',name:'Alt tabla',m:'body',sz:[iw,T,D],p:[0,P+T/2,0],ex:[0,-.6,0],cut:[iw,D,1],g:'x'});
  if(P>0)add({k:'plinth',name:'Baza',m:'body',sz:[iw,P-2,T],p:[0,P/2,D/2-40-T/2],ex:[0,-.4,.6],cut:[iw,P-2,1],g:'x'});
  const bkSplit=Math.min(W-4,H-P-4)>2070;
  add({k:'back',name:'Arkalık',m:'back',sz:[W-4,H-P-4,BK],p:[0,P+(H-P)/2,-D/2-BK/2],ex:[0,0,-1.2],cut:bkSplit?[H-P-4,Math.round((W-4)/2),0]:[H-P-4,W-4,0],qty:bkSplit?2:1,g:'y'});
  const k=S.dr;let fh=0,yu0=y0;
  if(k>0){fh=Math.round(Math.min(230,Math.max(130,ih*.42/k)));const Z=k*fh;
    add({k:'fix',name:'Sabit raf',m:'body',sz:[iw,T,D-BK-2],p:[0,y0+Z+T/2,BK/2],ex:[0,0,.5],cut:[iw,D-BK-2,1],g:'x'});yu0=y0+Z+T;}
  const uh=y1-yu0,n=Math.max(1,S.cols),c=n-1,cw=(iw-c*T)/n,divX=[];
  for(let i=0;i<c;i++){const x=-iw/2+(i+1)*cw+i*T+T/2;divX.push(x);
    add({k:'div',name:'Ara dikme',m:'body',sz:[T,uh,D-BK-2],p:[x,yu0+uh/2,BK/2],ex:[0,0,.7],cut:[uh,D-BK-2,1],g:'y'});}
  for(let j=0;j<n;j++){const cx=-iw/2+j*(cw+T)+cw/2;
    for(let m=1;m<=S.sh;m++){const y=yu0+uh*m/(S.sh+1);
      add({k:'shelf',name:'Raf',m:'body',sz:[cw-2,T,D-BK-22],p:[cx,y,BK/2-10],ex:[0,0,.9+m*.05],cut:[Math.round(cw-2),D-BK-22,1],g:'x'});}}
  // fronts
  const fz=k>0?yu0-T/2:P;
  for(let i=0;i<k;i++){const yb=P+i*(fz-P)/k,yt=P+(i+1)*(fz-P)/k,fhh=yt-yb-GAP;
    const bodyH=Math.max(80,fhh-50),bd=D-BK-60,bw=iw-26;
    add({k:'drawer',name:'Çekmece önü',m:'front',sz:[W-GAP,fhh,T],p:[0,yb+GAP/2+fhh/2,D/2+T/2+1],ex:[0,0,1.6],cut:[Math.round(W-GAP),Math.round(fhh),4],g:'x',dw:{i,bw,bh:bodyH,bd,yb:yb+GAP/2}});
    parts.push({k:'cut',name:'Çekmece yanı',m:'body',cut:[bd,Math.round(bodyH),1],qty:2,noMesh:1});
    parts.push({k:'cut',name:'Çekmece arkası',m:'body',cut:[Math.round(bw-2*16),Math.round(bodyH),1],qty:2,noMesh:1});
    parts.push({k:'cut',name:'Çekmece tabanı',m:'back',cut:[Math.round(bw),bd,0],qty:1,noMesh:1});}
  if(S.doors!=='none'){
    const bounds=[-W/2,...divX,W/2],dzB=k>0?fz:P,dh=H-dzB-GAP;
    for(let j=0;j<n;j++){const xa=bounds[j],xb=bounds[j+1],span=xb-xa,lc=(n===1?(W>620?2:1):(span>640?2:1));
      for(let l=0;l<lc;l++){const la=xa+span*l/lc,lb=xa+span*(l+1)/lc,lw=lb-la-GAP;
        let hinge=lc===2?(l===0?-1:1):(j===n-1&&n>1?1:-1);
        add({k:'door',name:'Kapak kanadı',m:'front',sz:[lw,dh,T],p:[(la+lb)/2,dzB+GAP/2+dh/2,D/2+T/2+1],ex:[0,0,2],cut:[Math.round(dh),Math.round(lw),4],g:'y',door:{hinge,lw,dh}});}}}
  return parts;
}

/* ---------- cut list + nesting ---------- */
function cutList(parts){
  const map=new Map();
  for(const p of parts){if(!p.cut)continue;const mk=p.m==='back'?'back':S[p.m];const key=p.name+'|'+mk+'|'+p.cut[0]+'|'+p.cut[1];
    const e=map.get(key)||{name:p.name,mat:mk,thick:p.m==='back'?BK:T,L:Math.max(p.cut[0],p.cut[1]),W:Math.min(p.cut[0],p.cut[1]),edges:p.cut[2],qty:0,grain:p.m!=='back'&&MATS[S[p.m]].grain};
    e.qty+=p.qty||1;map.set(key,e);}
  return [...map.values()].sort((a,b)=>b.L*b.W-a.L*a.W);
}
function nest(rows){
  const groups=new Map();
  rows.forEach((r,idx)=>{const gk=r.mat+'|'+r.thick;if(!groups.has(gk))groups.set(gk,{mat:r.mat,thick:r.thick,items:[]});for(let q=0;q<r.qty;q++)groups.get(gk).items.push({w:r.L,h:r.W,no:idx+1,grain:r.grain});});
  const SW=SHEET.w-2*TRIM,SH=SHEET.h-2*TRIM,out=[];
  for(const g of groups.values()){
    const items=g.items.sort((a,b)=>b.h-a.h||b.w-a.w);const sheets=[];let area=0;
    for(const it0 of items){let it={...it0};if(it.w>SW&&!it.grain&&it.h<=SW)it={...it,w:it0.h,h:it0.w};area+=it.w*it.h;let placed=false;
      for(const sh of sheets){for(const row of sh.rows){if(it.h<=row.h&&row.x+it.w<=SW){sh.parts.push({...it,x:row.x,y:row.y});row.x+=it.w+KERF;placed=true;break}
          if(!it.grain&&it.w<=row.h&&row.x+it.h<=SW&&it.h>it.w){sh.parts.push({...it,w:it.h,h:it.w,x:row.x,y:row.y});row.x+=it.h+KERF;placed=true;break}}
        if(placed)break;
        if(sh.y+it.h<=SH){sh.rows.push({y:sh.y,h:it.h,x:it.w+KERF});sh.parts.push({...it,x:0,y:sh.y});sh.y+=it.h+KERF;placed=true;break}}
      if(!placed){const sh={rows:[{y:0,h:it.h,x:it.w+KERF}],parts:[{...it,x:0,y:0}],y:it.h+KERF};sheets.push(sh)}}
    out.push({...g,sheets,util:area/(sheets.length*SHEET.w*SHEET.h)});}
  return out;
}

/* ---------- UI ---------- */
const swatch=(grp)=>Object.entries(MATS).map(([k,m])=>'<button type="button" data-v="'+k+'" aria-label="'+m.n+'" title="'+m.n+'" style="background:'+(m.grain?'repeating-linear-gradient(100deg,'+m.c+' 0 6px,'+m.c2+' 7px 8px,'+m.c+' 9px 14px)':m.c)+'"></button>').join('');
const seg=(key,opts)=>'<div class="wz-seg" data-k="'+key+'">'+opts.map(([v,l])=>'<button type="button" data-v="'+v+'">'+l+'</button>').join('')+'</div>';
const rng=(key,lab,min,max,step)=>'<label class="wz-r"><span>'+lab+'<input type="number" data-k="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" inputmode="numeric"> mm</span><input type="range" data-k="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>';
$('wzc').innerHTML=
 '<div class="wz-g"><h4>Hazır tip</h4>'+seg('preset',Object.entries(PRESETS).map(([k,p])=>[k,p.n]))+'</div>'+
 '<div class="wz-g"><h4>Ölçüler</h4>'+rng('w','Genişlik',300,2400,10)+rng('h','Yükseklik',400,2600,10)+rng('d','Derinlik',250,700,10)+'</div>'+
 '<div class="wz-g"><h4>İç düzen</h4><div class="wz-row"><span>Bölme</span>'+seg('cols',[[1,'1'],[2,'2'],[3,'3'],[4,'4']])+'</div><div class="wz-row"><span>Raf</span>'+seg('sh',[[0,'0'],[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']])+'</div><div class="wz-row"><span>Çekmece</span>'+seg('dr',[[0,'0'],[1,'1'],[2,'2'],[3,'3'],[4,'4']])+'</div></div>'+
 '<div class="wz-g"><h4>Kapak ve detay</h4><div class="wz-row"><span>Kapak</span>'+seg('doors',[['auto','Var'],['none','Yok']])+'</div><div class="wz-row"><span>Kulp</span>'+seg('handle',[['bar','Çubuk'],['knob','Düğme'],['gola','Gola']])+'</div><div class="wz-row"><span>Baza</span>'+seg('plinth',[[0,'Yok'],[60,'60'],[100,'100']])+'</div></div>'+
 '<div class="wz-g"><h4>Malzeme</h4><div class="wz-row"><span>Gövde</span><div class="wz-sw" data-k="body">'+swatch()+'</div></div><div class="wz-row"><span>Kapak</span><div class="wz-sw" data-k="front">'+swatch()+'</div></div></div>';
const syncUI=()=>{
  root.querySelectorAll('.wz-seg').forEach(g=>{const k=g.dataset.k;g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(S[k])===b.dataset.v))});
  root.querySelectorAll('.wz-sw').forEach(g=>{const k=g.dataset.k;g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',S[k]===b.dataset.v))});
  root.querySelectorAll('input[data-k]').forEach(i=>{if(document.activeElement!==i)i.value=S[i.dataset.k]});
  $('wzdim').textContent=S.w+' × '+S.h+' × '+S.d+' mm';
};
root.addEventListener('click',e=>{const b=e.target.closest('.wz-seg button,.wz-sw button');if(!b)return;const k=b.parentElement.dataset.k;let v=b.dataset.v;
  if(k==='preset'){S=Object.assign({},PRESETS[v],{preset:v});V.openT=0}else{S[k]=/^\d+$/.test(v)?+v:v;if(k!=='preset')S.preset='custom'}
  update(true)});
root.addEventListener('input',e=>{const i=e.target.closest('input[data-k]');if(!i)return;const v=+i.value;if(!v)return;const k=i.dataset.k;
  if(i.type==='number'&&(v<+i.min||v>+i.max))return;S[k]=Math.round(v);S.preset='custom';update(false)});
root.addEventListener('change',e=>{const i=e.target.closest('input[type=number][data-k]');if(!i)return;const k=i.dataset.k;S[k]=Math.max(+i.min,Math.min(+i.max,Math.round(+i.value||S[k])));update(true)});

/* ---------- results ---------- */
const pct=n=>document.documentElement.lang==='tr'?'%'+n:n+'%';
const fmt=(n,d=1)=>n.toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
let rowsCache=[];
function results(parts){
  const rows=cutList(parts);rowsCache=rows;const ng=nest(rows);
  const pcs=rows.reduce((s,r)=>s+r.qty,0),area=rows.reduce((s,r)=>s+r.qty*r.L*r.W,0)/1e6;
  const edge=rows.reduce((s,r)=>{const e=r.edges===4?2*(r.L+r.W):r.edges===1?r.L:0;return s+e*r.qty},0)/1000;
  const sheets=ng.reduce((s,g)=>s+g.sheets.length,0),util=ng.reduce((s,g)=>s+g.util*g.sheets.length,0)/Math.max(1,sheets);
  $('wzsum').innerHTML=[[pcs,'Parça'],[fmt(area,2)+' m²','Toplam alan'],[sheets,'Plaka (2800×2100)'],[pct(Math.round((1-util)*100)),'Fire'],[fmt(edge)+' m','PVC bant']].map(x=>'<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('');
  $('wzt').innerHTML='<thead><tr><th>#</th><th>Parça</th><th>Malzeme</th><th class="n">Adet</th><th class="n">Boy × En (mm)</th><th class="n">Kalınlık</th><th class="n">Bant</th></tr></thead><tbody>'+
    rows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+r.name+'</td><td><i class="wz-dot" style="background:'+(r.mat==='back'?'#d8c8ae':MATS[r.mat].c)+'"></i>'+(r.mat==='back'?'Sunta':MATS[r.mat].n)+'</td><td class="n">'+r.qty+'</td><td class="n">'+r.L+' × '+r.W+'</td><td class="n">'+r.thick+' mm</td><td class="n">'+(r.edges===4?'4 kenar':r.edges===1?'1 kenar':'—')+'</td></tr>').join('')+'</tbody>';
  const host=$('wzn');host.innerHTML=ng.map((g,gi)=>'<div class="wz-ng"><div class="wz-nh"><b>'+(g.mat==='back'?'Sunta':MATS[g.mat].n)+' · '+g.thick+' mm</b><span>'+g.sheets.length+' plaka · doluluk %'+Math.round(g.util*100)+'</span></div><div class="wz-sheets">'+g.sheets.map((s,si)=>'<canvas data-g="'+gi+'" data-s="'+si+'"></canvas>').join('')+'</div></div>').join('');
  host.querySelectorAll('canvas').forEach(cv=>{const g=ng[+cv.dataset.g],sh=g.sheets[+cv.dataset.s],col=g.mat==='back'?'#d8c8ae':MATS[g.mat].c,dark=g.mat==='anth'||g.mat==='walnut';
    const Wc=280,Hc=Math.round(Wc*SHEET.h/SHEET.w),dpr=Math.min(2,devicePixelRatio||1);cv.width=Wc*dpr;cv.height=Hc*dpr;cv.style.width=Wc+'px';cv.style.height=Hc+'px';
    const x=cv.getContext('2d');x.scale(dpr,dpr);const k=Wc/SHEET.w;x.fillStyle='#2a2119';x.fillRect(0,0,Wc,Hc);
    x.strokeStyle='#ffffff22';x.setLineDash([3,3]);x.strokeRect(TRIM*k,TRIM*k,(SHEET.w-2*TRIM)*k,(SHEET.h-2*TRIM)*k);x.setLineDash([]);
    for(const p of sh.parts){const px=(p.x+TRIM)*k,py=(p.y+TRIM)*k,pw=p.w*k,ph=p.h*k;x.fillStyle=col;x.fillRect(px,py,pw,ph);x.strokeStyle='#110d0a';x.lineWidth=1;x.strokeRect(px+.5,py+.5,pw-1,ph-1);
      if(pw>14&&ph>10){x.fillStyle=dark?'#f3e9d8':'#1d1510';x.font='600 10px Inter,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(p.no,px+pw/2,py+ph/2)}}
  });
}
$('wzcopy').addEventListener('click',async e=>{const csv=['No;Parca;Malzeme;Adet;Boy;En;Kalinlik;Bant',...rowsCache.map((r,i)=>[i+1,r.name,r.mat==='back'?'Sunta':MATS[r.mat].n,r.qty,r.L,r.W,r.thick,r.edges].join(';'))].join('\n');
  try{await navigator.clipboard.writeText(csv);e.target.textContent='Kopyalandı'}catch(err){e.target.textContent='Kopyalanamadı'}setTimeout(()=>e.target.textContent='Kesim listesini kopyala (CSV)',1800)});
root.querySelectorAll('.wz-tabs button').forEach(b=>b.addEventListener('click',()=>{root.querySelectorAll('.wz-tabs button').forEach(x=>x.setAttribute('aria-selected',x===b));root.querySelectorAll('.wz-pane').forEach(p=>p.hidden=p.id!==b.dataset.p)}));

/* ---------- 3D ---------- */
let three=null;
function init3D(){
  const THREE=window.THREE,vp=$('wzv');
  if(!THREE)return null;
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});}catch(e){return null}
  if(!renderer.getContext())return null;
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;
  vp.prepend(renderer.domElement);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.05,50);
  scene.add(new THREE.HemisphereLight(0xfff1dd,0x2a1d12,.6));
  const key=new THREE.DirectionalLight(0xffe6c8,1.6);key.position.set(2.2,3.4,2.6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera,{left:-2.2,right:2.2,top:3,bottom:-1,near:.5,far:10});key.shadow.bias=-.0004;key.shadow.radius=4;scene.add(key);
  const rim=new THREE.DirectionalLight(0x9fb4ff,.45);rim.position.set(-3,2,-2);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xffd2a8,.35);fill.position.set(-2,1,3);scene.add(fill);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.ShadowMaterial({opacity:.38}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const gcv=document.createElement('canvas');gcv.width=gcv.height=256;const gx=gcv.getContext('2d'),gr=gx.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'rgba(255,190,130,.22)');gr.addColorStop(1,'rgba(255,190,130,0)');gx.fillStyle=gr;gx.fillRect(0,0,256,256);
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(5,5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(gcv),transparent:true,depthWrite:false}));glow.rotation.x=-Math.PI/2;glow.position.y=.001;scene.add(glow);
  // textures
  const texCache={};
  const woodTex=(k)=>{if(texCache[k])return texCache[k];const m=MATS[k],cv=document.createElement('canvas');cv.width=512;cv.height=1024;const x=cv.getContext('2d');
    x.fillStyle=m.c;x.fillRect(0,0,512,1024);
    if(m.grain){let seed=k.length*97;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
      for(let i=0;i<220;i++){const x0=rnd()*512,w=.6+rnd()*2.4,a=.05+rnd()*.16,amp=4+rnd()*14,f=.004+rnd()*.01,ph=rnd()*6;x.strokeStyle=(rnd()<.7?m.c2:'#ffffff');x.globalAlpha=a*(x.strokeStyle==='#ffffff'?.35:1);x.lineWidth=w;x.beginPath();
        for(let y=0;y<=1024;y+=16){const xx=x0+Math.sin(y*f+ph)*amp+Math.sin(y*f*3.1+ph)*amp*.25;y?x.lineTo(xx,y):x.moveTo(xx,y)}x.stroke()}
      x.globalAlpha=1;}
    const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=renderer.capabilities.getMaxAnisotropy();texCache[k]=t;return t};
  const matFor=(k,sx,sy,g)=>{const m=MATS[k];if(!m.grain)return new THREE.MeshStandardMaterial({color:m.c,roughness:m.r,metalness:0});
    const t=woodTex(k).clone();t.needsUpdate=true;const L=g==='y'?sy:sx;t.repeat.set(Math.max(.4,(g==='y'?sx:sy)/600),Math.max(.4,L/1200));if(g==='x'){t.rotation=Math.PI/2;t.center.set(.5,.5)}
    return new THREE.MeshStandardMaterial({map:t,roughness:m.r,metalness:0})};
  const backMat=new THREE.MeshStandardMaterial({color:'#d8c8ae',roughness:.9});
  const metal=new THREE.MeshStandardMaterial({color:'#c9c4bc',roughness:.28,metalness:.85});
  const inner=new THREE.MeshStandardMaterial({color:'#e7ddcf',roughness:.8});
  const group=new THREE.Group();scene.add(group);
  const dimG=new THREE.Group();scene.add(dimG);
  const lineMat=new THREE.LineBasicMaterial({color:0xff5a1f});
  const labels=[...$('wzv').querySelectorAll('.wz-lbl')];
  let items=[],dimPts=[];
  const box=(sx,sy,sz,mat)=>{const me=new THREE.Mesh(new THREE.BoxGeometry(sx/1000,sy/1000,sz/1000),mat);me.castShadow=true;me.receiveShadow=true;return me};
  function build(parts){
    group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.map&&o.material!==metal)o.material.map.dispose();if(o.material!==metal&&o.material!==backMat&&o.material!==inner)o.material.dispose()}});
    group.clear();items=[];
    for(const p of parts){if(p.noMesh)continue;const mk=p.m==='back'?null:S[p.m];
      const mat=p.m==='back'?backMat:matFor(mk,p.sz[0],p.sz[1],p.g);
      const holder=new THREE.Group();const base=new THREE.Vector3(p.p[0]/1000,p.p[1]/1000,p.p[2]/1000);holder.position.copy(base);group.add(holder);
      let pivot=holder,mesh;
      if(p.door){pivot=new THREE.Group();pivot.position.x=p.door.hinge*p.door.lw/2000;holder.add(pivot);mesh=box(...p.sz,mat);mesh.position.x=-p.door.hinge*p.door.lw/2000;pivot.add(mesh);
        if(S.handle!=='gola'){const hx=-p.door.hinge*(p.door.lw/2-38)/1000,hy=Math.min(p.door.dh/2-60,Math.max(-p.door.dh/2+80,(S.h>1300?1050:S.h-160)-(p.p[1])))/1000;
          const h=S.handle==='bar'?box(12,Math.min(320,p.door.dh*.35),12,metal):new THREE.Mesh(new THREE.SphereGeometry(.014,20,14),metal);h.castShadow=true;h.position.set(hx,hy,(T/2+(S.handle==='bar'?22:14))/1000);mesh.add(h);
          if(S.handle==='bar'){[-1,1].forEach(s=>{const st=box(8,8,18,metal);st.position.set(hx,hy+s*Math.min(300,p.door.dh*.32)/2000,(T/2+9)/1000);mesh.add(st)})}}
        else{const gl=box(p.door.lw,14,6,new THREE.MeshStandardMaterial({color:'#1b1612',roughness:.5}));gl.position.set(0,(p.door.dh/2-7)/1000,(T/2+1)/1000);mesh.add(gl)}}
      else if(p.dw){mesh=box(...p.sz,mat);holder.add(mesh);
        const body=box(p.dw.bw,p.dw.bh,p.dw.bd,inner);body.position.set(0,(p.dw.bh/2+20-p.sz[1]/2)/1000,-(T/2+p.dw.bd/2)/1000);mesh.add(body);
        if(S.handle==='bar'){const h=box(Math.min(320,p.sz[0]*.4),12,12,metal);h.position.set(0,(p.sz[1]/2-40)/1000,(T/2+22)/1000);mesh.add(h)}
        else if(S.handle==='knob'){const h=new THREE.Mesh(new THREE.SphereGeometry(.014,20,14),metal);h.position.set(0,(p.sz[1]/2-45)/1000,(T/2+14)/1000);mesh.add(h)}}
      else{mesh=box(...p.sz,mat);holder.add(mesh)}
      items.push({p,holder,base,pivot,mesh});}
    // dimensions
    dimG.clear();const W=S.w/1000,H=S.h/1000,D=S.d/1000,o=.09;
    const seg=(a,b)=>{const g=new THREE.BufferGeometry().setFromPoints([a,b]);dimG.add(new THREE.Line(g,lineMat))};
    const dline=(a,b,tick)=>{seg(a,b);[a,b].forEach(pt=>seg(pt.clone().add(tick),pt.clone().sub(tick)))};
    const V3=THREE.Vector3;
    dline(new V3(-W/2,.005,D/2+o),new V3(W/2,.005,D/2+o),new V3(0,0,.025));
    dline(new V3(-W/2-o,0,D/2),new V3(-W/2-o,H,D/2),new V3(.025,0,0));
    dline(new V3(W/2+o,H,-D/2),new V3(W/2+o,H,D/2),new V3(.025,0,0));
    dimPts=[new V3(0,.005,D/2+o),new V3(-W/2-o,H/2,D/2),new V3(W/2+o,H,0)];
    labels[0].textContent=S.w+' mm';labels[1].textContent=S.h+' mm';labels[2].textContent=S.d+' mm';
    fit();
  }
  // camera orbit
  const C={th:-.62,ph:1.22,r:4,tr:4,tx:0,ty:1,auto:!reduce,last:0};
  const fit=()=>{const a=cam.aspect||1.4,hz=Math.max(S.w,S.d)/1000;C.tr=Math.max(1.7,S.h/1000*2.9,hz*3.1/Math.min(a,1.6));C.ty=S.h/2000};
  let drag=null;const cvs=renderer.domElement;cvs.style.touchAction='pan-y';
  cvs.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,th:C.th,ph:C.ph,id:e.pointerId};cvs.setPointerCapture(e.pointerId);C.auto=false;vp.classList.add('drag')});
  cvs.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;C.th=drag.th-(e.clientX-drag.x)*.008;C.ph=Math.max(.35,Math.min(1.52,drag.ph-(e.clientY-drag.y)*.006))});
  const up=()=>{drag=null;vp.classList.remove('drag');C.last=performance.now()};cvs.addEventListener('pointerup',up);cvs.addEventListener('pointercancel',up);
  cvs.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.altKey)return;e.preventDefault();C.tr=Math.max(.8,Math.min(9,C.tr*(1+e.deltaY*.001)))},{passive:false});
  const zoom=f=>{C.tr=Math.max(.8,Math.min(9,C.tr*f))};$('wzzi').onclick=()=>zoom(.85);$('wzzo').onclick=()=>zoom(1.18);
  $('wzreset').onclick=()=>{C.th=-.62;C.ph=1.22;fit();C.auto=!reduce};
  // resize
  const size=()=>{const w=vp.clientWidth,h=vp.clientHeight;renderer.setSize(w,h,false);renderer.domElement.style.width=w+'px';renderer.domElement.style.height=h+'px';cam.aspect=w/h;cam.updateProjectionMatrix();fit()};
  new ResizeObserver(size).observe(vp);size();
  let visible=true;new IntersectionObserver(es=>{visible=es[0].isIntersecting}).observe(vp);
  const tmp=new THREE.Vector3();
  const frame=t=>{requestAnimationFrame(frame);if(!visible)return;
    if(C.auto&&!drag&&t-C.last>2500)C.th+=.0016;
    C.r+=(C.tr-C.r)*.12;V.open+=(V.openT-V.open)*(reduce?1:.09);V.ex+=(V.exT-V.ex)*(reduce?1:.08);
    cam.position.set(Math.sin(C.th)*Math.sin(C.ph)*C.r,C.ty+Math.cos(C.ph)*C.r,Math.cos(C.th)*Math.sin(C.ph)*C.r);cam.lookAt(0,C.ty,0);
    const sc=Math.max(S.w,S.h,S.d)/1000*.28;
    for(const it of items){const e=it.p.ex;it.holder.position.set(it.base.x+e[0]*V.ex*sc,it.base.y+e[1]*V.ex*sc,it.base.z+e[2]*V.ex*sc);
      if(it.p.door)it.pivot.rotation.y=-it.p.door.hinge*V.open*1.75;
      if(it.p.dw)it.mesh.position.z=V.open*(it.p.dw.bd*.55+ it.p.dw.i*40)/1000;}
    dimG.visible=V.dims&&V.ex<.05;
    labels.forEach((l,i)=>{if(!dimG.visible||!dimPts[i]){l.style.opacity=0;return}tmp.copy(dimPts[i]).project(cam);l.style.opacity=1;l.style.transform='translate('+((tmp.x*.5+.5)*vp.clientWidth)+'px,'+((-tmp.y*.5+.5)*vp.clientHeight)+'px) translate(-50%,-50%)'});
    renderer.render(scene,cam)};
  requestAnimationFrame(frame);
  return {build};
}

function update(rebuild){syncUI();const parts=model();results(parts);if(three)three.build(parts);}
$('wzopen').addEventListener('click',e=>{V.openT=V.openT?0:1;e.currentTarget.setAttribute('aria-pressed',!!V.openT)});
$('wzex').addEventListener('click',e=>{V.exT=V.exT?0:1;e.currentTarget.setAttribute('aria-pressed',!!V.exT)});
$('wzdims').addEventListener('click',e=>{V.dims=!V.dims;e.currentTarget.setAttribute('aria-pressed',V.dims)});
let started=false;const start=()=>{if(started)return;started=true;try{three=init3D()}catch(err){console.warn('3D başlatılamadı',err);three=null}
  if(!three){root.classList.add('no3d')}update(true);
  if(three&&!reduce)setTimeout(()=>{V.openT=1;$('wzopen').setAttribute('aria-pressed','true');setTimeout(()=>{V.openT=0;$('wzopen').setAttribute('aria-pressed','false')},2200)},1200);};
new MutationObserver(()=>update(false)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
const CDN=['https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js','https://unpkg.com/three@0.147.0/build/three.min.js'];
const load=i=>{if(window.THREE||i>=CDN.length){start();return}const sc=document.createElement('script');sc.src=CDN[i];sc.onload=()=>start();sc.onerror=()=>load(i+1);document.head.appendChild(sc)};
load(0);
})();
