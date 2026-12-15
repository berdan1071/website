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
  gardrop:{n:'Gardırop',w:1200,h:2200,d:600,cols:2,sh:3,dr:2,rail:1,doors:'auto',plinth:100,handle:'bar',body:'white',front:'oak'},
  mutfak:{n:'Mutfak alt',w:800,h:820,d:560,cols:1,sh:1,dr:0,rail:0,doors:'auto',plinth:100,handle:'gola',body:'white',front:'sage'},
  cekmece:{n:'Çekmeceli',w:600,h:820,d:560,cols:1,sh:0,dr:4,rail:0,doors:'none',plinth:100,handle:'bar',body:'anth',front:'walnut'},
  kitaplik:{n:'Kitaplık',w:1000,h:2000,d:350,cols:3,sh:4,dr:0,rail:0,doors:'none',plinth:60,handle:'knob',body:'oak',front:'oak'}};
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
  const hang=S.rail&&uh>1100;
  for(let j=0;j<n;j++){const cx=-iw/2+j*(cw+T)+cw/2,shelf=y=>add({k:'shelf',name:'Raf',m:'body',sz:[cw-2,T,D-BK-22],p:[cx,y,BK/2-10],ex:[0,0,.95],cut:[Math.round(cw-2),D-BK-22,1],g:'x'});
    if(hang&&j===0){const ys=y1-Math.min(380,uh*.22);shelf(ys);add({k:'rail',name:'Askı borusu',hw:1,len:cw-6,p:[cx,ys-T/2-65,BK/2],ex:[0,0,1.1]});continue}
    for(let m=1;m<=S.sh;m++){const y=yu0+uh*m/(S.sh+1);shelf(y)}}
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
        add({k:'door',name:'Kapak kanadı',m:'front',sz:[lw,dh,T],p:[(la+lb)/2,dzB+GAP/2+dh/2,D/2+T/2+1],ex:[0,0,2],cut:[Math.round(dh),Math.round(lw),4],g:'y',door:{hinge,lw,dh,hn:dh>2000?4:dh>1500?3:2}});}}}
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
const swatch=(grp)=>Object.entries(MATS).map(([k,m])=>'<button type="button" data-v="'+k+'" aria-label="'+m.n+'" title="'+m.n+'" style="background:'+(m.grain?'url(tex/'+k+'_sw.jpg) center/cover':m.c)+'"></button>').join('');
const seg=(key,opts)=>'<div class="wz-seg" data-k="'+key+'">'+opts.map(([v,l])=>'<button type="button" data-v="'+v+'">'+l+'</button>').join('')+'</div>';
const rng=(key,lab,min,max,step)=>'<label class="wz-r"><span>'+lab+'<input type="number" data-k="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" inputmode="numeric"> mm</span><input type="range" data-k="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>';
$('wzc').innerHTML=
 '<div class="wz-g"><h4>Hazır tip</h4>'+seg('preset',Object.entries(PRESETS).map(([k,p])=>[k,p.n]))+'</div>'+
 '<div class="wz-g"><h4>Ölçüler</h4>'+rng('w','Genişlik',300,2400,10)+rng('h','Yükseklik',400,2600,10)+rng('d','Derinlik',250,700,10)+'</div>'+
 '<div class="wz-g"><h4>İç düzen</h4><div class="wz-row"><span>Bölme</span>'+seg('cols',[[1,'1'],[2,'2'],[3,'3'],[4,'4']])+'</div><div class="wz-row"><span>Raf</span>'+seg('sh',[[0,'0'],[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']])+'</div><div class="wz-row"><span>Çekmece</span>'+seg('dr',[[0,'0'],[1,'1'],[2,'2'],[3,'3'],[4,'4']])+'</div><div class="wz-row"><span>Askı</span>'+seg('rail',[[1,'Var'],[0,'Yok']])+'</div></div>'+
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
  const hw=[],cnt=(f)=>parts.filter(f);
  const doors=cnt(p=>p.door),drs=cnt(p=>p.dw),rails=cnt(p=>p.k==='rail'),shelves=cnt(p=>p.k==='shelf');
  const hn=doors.reduce((a,p)=>a+p.door.hn,0);
  if(hn)hw.push(['Gizli menteşe 35 mm (110°)',hn,'adet']);
  if(drs.length)hw.push(['Tam açılım çekmece rayı',drs.length,'çift']);
  if(S.handle!=='gola'&&(doors.length+drs.length))hw.push([S.handle==='bar'?'Çubuk kulp':'Düğme kulp',doors.length+drs.length,'adet']);
  if(S.handle==='gola'&&(doors.length+drs.length))hw.push(['Gola profil',fmt(S.w/1000*Math.max(1,drs.length),1)+' m','']);
  if(rails.length)hw.push(['Askı borusu Ø25',fmt(rails.reduce((a,p)=>a+p.len,0)/1000,2)+' m',''],['Askı rozeti',rails.length*2,'adet']);
  if(shelves.length)hw.push(['Raf pimi',shelves.length*4,'adet']);
  if(S.plinth)hw.push(['Ayarlı baza ayağı',S.w>900?6:4,'adet']);
  const conn=parts.filter(p=>p.cut&&p.m==='body'&&!p.noMesh).length*4;hw.push(['Minifix bağlantı (tahmini)',conn,'adet']);
  $('wzh').innerHTML='<thead><tr><th>Donanım</th><th class="n">Miktar</th></tr></thead><tbody>'+hw.map(r=>'<tr><td>'+r[0]+'</td><td class="n">'+r[1]+(r[2]?' <span>'+r[2]+'</span>':'')+'</td></tr>').join('')+'</tbody>';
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
  if(THREE.ColorManagement)THREE.ColorManagement.legacyMode=false;
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch(e){return null}
  if(!renderer.getContext())return null;
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
  renderer.physicallyCorrectLights=false;
  vp.prepend(renderer.domElement);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.05,60);
  scene.background=new THREE.Color('#c9c1b4');scene.fog=new THREE.Fog('#c9c1b4',7,16);
  // image-based lighting for real reflections
  if(THREE.RoomEnvironment){const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;pm.dispose()}
  scene.add(new THREE.HemisphereLight(0xfff4e6,0x6b5a48,scene.environment?.12:.7));
  const key=new THREE.DirectionalLight(0xffeedb,scene.environment?1.25:2.2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0003;key.shadow.normalBias=.01;key.shadow.radius=5;
  scene.add(key);scene.add(key.target);
  const fill=new THREE.DirectionalLight(0xdfe8ff,.35);fill.position.set(-3,2.2,3);scene.add(fill);
  // textures
  const TL=new THREE.TextureLoader(),aniso=renderer.capabilities.getMaxAnisotropy();
  const tex=(f,srgb,wrap)=>{const t=TL.load('tex/'+f,()=>{t.needsUpdate=true});if(srgb)t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=wrap||THREE.MirroredRepeatWrapping;t.anisotropy=aniso;return t};
  const WOOD={};
  ['oak','walnut'].forEach(k=>{WOOD[k]={map:tex(k+'_col.jpg',1),normalMap:tex(k+'_nrm.jpg'),roughnessMap:tex(k+'_rgh.jpg')}});
  const MAT={};
  const matOf=k=>{if(MAT[k])return MAT[k];const m=MATS[k];let mt;
    if(WOOD[k])mt=new THREE.MeshPhysicalMaterial({...WOOD[k],color:k==='oak'?'#e9cfae':'#f0e2d6',roughness:1,metalness:0,normalScale:new THREE.Vector2(.55,.55),clearcoat:.25,clearcoatRoughness:.45,envMapIntensity:.65});
    else if(k==='anth')mt=new THREE.MeshPhysicalMaterial({color:m.c,roughness:.62,metalness:0,clearcoat:.1,clearcoatRoughness:.6,envMapIntensity:.5});
    else mt=new THREE.MeshPhysicalMaterial({color:m.c,roughness:.4,metalness:0,clearcoat:.5,clearcoatRoughness:.2,envMapIntensity:.55});
    return MAT[k]=mt};
  const backMat=new THREE.MeshStandardMaterial({color:'#e3dccf',roughness:.85,envMapIntensity:.4});
  const metal=new THREE.MeshStandardMaterial({color:'#cfcac2',roughness:.22,metalness:1,envMapIntensity:1.2});
  const darkMetal=new THREE.MeshStandardMaterial({color:'#2b2b2b',roughness:.35,metalness:.9});
  const inner=new THREE.MeshStandardMaterial({color:'#e6e0d6',roughness:.7,envMapIntensity:.4});
  const runner=new THREE.MeshStandardMaterial({color:'#9a9a98',roughness:.4,metalness:.8});
  // room: real plank floor + wall + skirting
  const fc=tex('floor_col.jpg',1,THREE.RepeatWrapping),fr=tex('floor_rgh.jpg',0,THREE.RepeatWrapping);fc.repeat.set(16/2.2,16/1.1);fr.repeat.copy(fc.repeat);fc.rotation=fr.rotation=Math.PI/2;
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(16,16),new THREE.MeshStandardMaterial({map:fc,roughnessMap:fr,roughness:1,color:'#7e6f63',envMapIntensity:.4}));
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const wallMat=new THREE.MeshStandardMaterial({color:'#d2cabd',roughness:.95});
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(16,3.4),wallMat);wall.receiveShadow=true;scene.add(wall);
  const skirt=new THREE.Mesh(new THREE.BoxGeometry(16,.08,.012),new THREE.MeshStandardMaterial({color:'#f2efe9',roughness:.5}));skirt.receiveShadow=true;scene.add(skirt);
  const group=new THREE.Group();scene.add(group);
  const dimG=new THREE.Group();scene.add(dimG);
  const lineMat=new THREE.LineBasicMaterial({color:0x8a5a2b});
  const labels=[...$('wzv').querySelectorAll('.wz-lbl')];
  let items=[],dimPts=[];
  // real-scale UVs: texture = 0.8 m across grain × 2.4 m along grain
  const FACES=[['z','y'],['z','y'],['x','z'],['x','z'],['x','y'],['x','y']];
  const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
  const veneer=(sx,sy,sz,g,seed)=>{const geo=new THREE.BoxGeometry(sx/1000,sy/1000,sz/1000),uv=geo.attributes.uv,d={x:sx/1000,y:sy/1000,z:sz/1000};
    const ou=hash(seed)*.8,ov=hash(seed+3)*1.6;
    for(let f=0;f<6;f++){const[a,b]=FACES[f];for(let q=0;q<4;q++){const i=f*4+q,A=uv.getX(i)*d[a],B=uv.getY(i)*d[b];
      let al,ac;if(a===g){al=A;ac=B}else{al=B;ac=A}
      uv.setXY(i,(ac+ou)/.8,(al+ov)/2.4)}}
    uv.needsUpdate=true;return geo};
  const mesh=(geo,mat)=>{const me=new THREE.Mesh(geo,mat);me.castShadow=true;me.receiveShadow=true;return me};
  const box=(sx,sy,sz,mat)=>mesh(new THREE.BoxGeometry(sx/1000,sy/1000,sz/1000),mat);
  const cyl=(r,l,mat,seg=24)=>mesh(new THREE.CylinderGeometry(r/1000,r/1000,l/1000,seg),mat);
  const panel=(p,mat,seed)=>mesh(veneer(p.sz[0],p.sz[1],p.sz[2],p.g||'y',seed),mat);
  function handleFor(len,vertical){const g=new THREE.Group();
    if(S.handle==='bar'){const L=Math.min(320,len);const b=cyl(6,L,metal);if(!vertical)b.rotation.z=Math.PI/2;b.position.z=.024;g.add(b);
      [-1,1].forEach(s=>{const st=cyl(4,22,metal,12);st.rotation.x=Math.PI/2;st.position.set(vertical?0:s*(L/2-20)/1000,vertical?s*(L/2-20)/1000:0,.012);g.add(st)})}
    else if(S.handle==='knob'){const k=mesh(new THREE.SphereGeometry(.015,24,16),metal);k.scale.z=.8;k.position.z=.022;g.add(k);const st=cyl(5,12,metal,12);st.rotation.x=Math.PI/2;st.position.z=.008;g.add(st)}
    return g}
  function build(parts){
    group.traverse(o=>{if(o.isMesh)o.geometry.dispose()});group.clear();items=[];
    const W=S.w/1000,H=S.h/1000,D=S.d/1000;
    wall.position.set(0,1.7,-D/2-BK/1000-.004);skirt.position.set(0,.04,wall.position.z+.006);
    key.position.set(W*.9+1.2,H+1.6,D/2+2.4);key.target.position.set(0,H*.45,0);
    const sb=Math.max(W,H)*.85+.6;Object.assign(key.shadow.camera,{left:-sb,right:sb,top:sb,bottom:-sb,near:.5,far:12});key.shadow.camera.updateProjectionMatrix();
    parts.forEach((p,pi)=>{if(p.noMesh)return;const mat=p.m==='back'?backMat:p.m?matOf(S[p.m]):metal;
      const holder=new THREE.Group();const base=new THREE.Vector3(p.p[0]/1000,p.p[1]/1000,p.p[2]/1000);holder.position.copy(base);group.add(holder);
      let pivot=holder,m;
      if(p.k==='rail'){m=cyl(12.5,p.len,metal);m.rotation.z=Math.PI/2;holder.add(m);
        [-1,1].forEach(s=>{const c=cyl(14,8,metal,16);c.rotation.z=Math.PI/2;c.position.x=s*(p.len/2+2)/1000;holder.add(c)});items.push({p,holder,base,pivot,mesh:m});return}
      if(p.door){pivot=new THREE.Group();pivot.position.x=p.door.hinge*p.door.lw/2000;holder.add(pivot);m=panel(p,mat,pi*7+1);m.position.x=-p.door.hinge*p.door.lw/2000;pivot.add(m);
        if(S.handle!=='gola'){const h=handleFor(Math.min(320,p.door.dh*.3),true);h.position.set(-p.door.hinge*(p.door.lw/2-40)/1000,Math.min(p.door.dh/2-90,Math.max(-p.door.dh/2+120,(S.h>1300?1050:S.h-170)-p.p[1]))/1000,T/2000);m.add(h)}
        // concealed cup hinges on the inside face
        for(let i=0;i<p.door.hn;i++){const y=(p.door.dh/2-100-i*(p.door.dh-200)/Math.max(1,p.door.hn-1))/1000;
          const cup=cyl(17.5,4,darkMetal,20);cup.rotation.x=Math.PI/2;cup.position.set(p.door.hinge*(p.door.lw/2-22)/1000,y,-(T/2+1)/1000);m.add(cup);
          const arm=box(14,48,10,metal);arm.position.set(p.door.hinge*(p.door.lw/2-6)/1000,y,-(T/2+6)/1000);m.add(arm)}}
      else if(p.dw){m=panel(p,mat,pi*7+2);holder.add(m);
        const body=box(p.dw.bw,p.dw.bh,p.dw.bd,inner);body.position.set(0,(p.dw.bh/2+20-p.sz[1]/2)/1000,-(T/2+p.dw.bd/2)/1000);m.add(body);
        [-1,1].forEach(s=>{const r=box(10,35,p.dw.bd,runner);r.position.set(s*(p.dw.bw/2+6)/1000,(28-p.sz[1]/2)/1000,-(T/2+p.dw.bd/2)/1000);m.add(r)});
        if(S.handle!=='gola'){const h=handleFor(Math.min(320,p.sz[0]*.4),false);h.position.set(0,(p.sz[1]/2-Math.min(45,p.sz[1]*.25))/1000,T/2000);m.add(h)}
        else{const gl=box(p.sz[0],12,8,darkMetal);gl.position.set(0,(p.sz[1]/2+5)/1000,-.002);m.add(gl)}}
      else{m=panel(p,mat,pi*7+3);holder.add(m)}
      items.push({p,holder,base,pivot,mesh:m})});
    // dimensions
    dimG.clear();const o=.09;
    const seg=(a,b)=>{const g=new THREE.BufferGeometry().setFromPoints([a,b]);dimG.add(new THREE.Line(g,lineMat))};
    const dline=(a,b,tick)=>{seg(a,b);[a,b].forEach(pt=>seg(pt.clone().add(tick),pt.clone().sub(tick)))};
    const V3=THREE.Vector3;
    dline(new V3(-W/2,.006,D/2+o),new V3(W/2,.006,D/2+o),new V3(0,0,.025));
    dline(new V3(-W/2-o,0,D/2),new V3(-W/2-o,H,D/2),new V3(.025,0,0));
    dline(new V3(W/2+o,H,-D/2),new V3(W/2+o,H,D/2),new V3(.025,0,0));
    dimPts=[new V3(0,.006,D/2+o),new V3(-W/2-o,H/2,D/2),new V3(W/2+o,H,0)];
    labels[0].textContent=S.w+' mm';labels[1].textContent=S.h+' mm';labels[2].textContent=S.d+' mm';
    fit();
  }
  // camera orbit — stays in front of the wall
  const TH0=-.5,C={th:TH0,ph:1.3,r:4,tr:4,ty:1,auto:!reduce,last:0,t0:0};
  const fit=()=>{const a=cam.aspect||1.4,hz=Math.max(S.w,S.d)/1000;C.tr=Math.max(2.6,S.h/1000*2.05,hz*2.7/Math.min(a,1.6));C.ty=S.h/2000};
  let drag=null;const cvs=renderer.domElement;cvs.style.touchAction='pan-y';
  cvs.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,th:C.th,ph:C.ph,id:e.pointerId};cvs.setPointerCapture(e.pointerId);C.auto=false;vp.classList.add('drag')});
  cvs.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;C.th=Math.max(-1.25,Math.min(1.25,drag.th-(e.clientX-drag.x)*.008));C.ph=Math.max(.55,Math.min(1.5,drag.ph-(e.clientY-drag.y)*.006))});
  const up=()=>{drag=null;vp.classList.remove('drag');C.last=performance.now()};cvs.addEventListener('pointerup',up);cvs.addEventListener('pointercancel',up);
  cvs.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.altKey)return;e.preventDefault();C.tr=Math.max(.8,Math.min(9,C.tr*(1+e.deltaY*.001)))},{passive:false});
  const zoom=f=>{C.tr=Math.max(.8,Math.min(9,C.tr*f))};$('wzzi').onclick=()=>zoom(.85);$('wzzo').onclick=()=>zoom(1.18);
  $('wzreset').onclick=()=>{C.th=TH0;C.ph=1.3;fit();C.auto=!reduce;C.t0=performance.now()};
  const size=()=>{const w=vp.clientWidth,h=vp.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);renderer.domElement.style.width=w+'px';renderer.domElement.style.height=h+'px';cam.aspect=w/h;cam.updateProjectionMatrix();fit()};
  new ResizeObserver(size).observe(vp);size();
  let visible=true;const vis=()=>{const r=vp.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth-1};
  const tmp=new THREE.Vector3();
  const frame=t=>{requestAnimationFrame(frame);visible=vis();if(!visible)return;
    if(C.auto&&!drag&&t-C.last>2500){C.th+=((TH0+Math.sin((t-C.t0)*.00022)*.55)-C.th)*.02}
    C.r+=(C.tr-C.r)*.12;V.open+=(V.openT-V.open)*(reduce?1:.08);V.ex+=(V.exT-V.ex)*(reduce?1:.08);
    cam.position.set(Math.sin(C.th)*Math.sin(C.ph)*C.r,C.ty+Math.cos(C.ph)*C.r,Math.cos(C.th)*Math.sin(C.ph)*C.r);cam.lookAt(0,C.ty,0);
    const sc=Math.max(S.w,S.h,S.d)/1000*.28;
    for(const it of items){const e=it.p.ex;it.holder.position.set(it.base.x+e[0]*V.ex*sc,it.base.y+e[1]*V.ex*sc,it.base.z+e[2]*V.ex*sc);
      if(it.p.door)it.pivot.rotation.y=-it.p.door.hinge*V.open*1.75;
      if(it.p.dw)it.mesh.position.z=V.open*(it.p.dw.bd*.55+it.p.dw.i*40)/1000;}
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
const env=()=>{if(!window.THREE||THREE.RoomEnvironment){start();return}const sc=document.createElement('script');sc.src='room-env.js';sc.onload=start;sc.onerror=start;document.head.appendChild(sc)};
const load=i=>{if(window.THREE||i>=CDN.length){env();return}const sc=document.createElement('script');sc.src=CDN[i];sc.onload=env;sc.onerror=()=>load(i+1);document.head.appendChild(sc)};
load(0);
})();
