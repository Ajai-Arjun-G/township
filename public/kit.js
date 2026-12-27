/* Township kit: the small engine every scene is built with.
   - B / K / C / S build crisp chamfered voxels in a colour and a "kind" (brick, planks, grass, slate ...)
   - every kind is a pixel texture computed in the shader, so there are no image files
   - bake() merges a whole platform into a few draws and computes a 3D light volume for it:
     alpha = corner shading (ambient occlusion), rgb = light from lamps and windows, used at night */
import * as THREE from './lib/three.module.js';

export const KIND={plain:0,grass:1,brick:2,plankx:3,plankz:4,board:5,stone:6,asphalt:7,leaf:8,plaster:9,tile:10,pave:11,slate:12,dirt:13,soil:14,water:15,metal:16,glass:17,straw:18,cloth:19,marble:20,cloud:21,food:22};
/* uAway: 1 in a friend's town, where the reds are other colours (LOOK) */
export const U={uAway:{value:0},uNight:{value:0},uTime:{value:0}};
/* What takes the place of red there: strong reds, corals and pinks, and the orange-red of the trim each get a colour of their own.
   b is the colour a block was given, which decides; c is that colour with its grain, which is changed. Wood, brick, clay, skin, food
   and whatever glows (signals, flames) keep theirs. */
const lin=h=>new THREE.Color(h);
export const LOOK={red:{value:lin('#3a6ca8')},pink:{value:lin('#bba4e2')},trim:{value:lin('#2f8a84')}};
Object.assign(U,{uRed:LOOK.red,uPink:LOOK.pink,uTrim:LOOK.trim});
const AWAY=`uniform float uAway;uniform vec3 uRed;uniform vec3 uPink;uniform vec3 uTrim;
vec3 away(vec3 c,vec3 b){if(uAway<.5||b.r<max(b.g,b.b))return c;float lo=min(b.g,b.b),d=max(b.r-lo,1e-4),t=(b.g-lo)/d,pale=lo/b.r;
 float w=smoothstep(.27,.22,t)*smoothstep(.5,.35,(b.b-lo)/d)*smoothstep(.78,.6,pale)*(1.-step(.07,t)*step(b.r,.5));if(w<=0.)return c;
 vec3 q=mix(uRed*b.r/.76,mix(uPink*b.r/.81,vec3(b.r),smoothstep(.3,.75,pale)),smoothstep(.1,.18,pale));q=mix(q,uTrim*b.r/.8,step(.14,t));
 return mix(c,q*dot(c,vec3(1.))/max(dot(b,vec3(1.)),1e-3),w);}
`;

/* ---------- geometry: chamfered box, optionally tapered towards the top ---------- */
const gcache=new Map();
function boxGeo(w,h,d,c,tp=1){
 const key=[w,h,d,c,tp].map(v=>v.toFixed(3)).join();let g=gcache.get(key);if(g)return g;
 const X=w/2,Y=h/2,Z=d/2,pos=[],nor=[],idx=[];
 const face=(pts,n)=>{const l=Math.hypot(...n);n=n.map(v=>v/l);const [a,b,e]=pts,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[e[0]-a[0],e[1]-a[1],e[2]-a[2]];
  const cr=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2]<0)pts=pts.slice().reverse();
  const s=pos.length/3;for(const p of pts){const k=tp===1?1:1+(tp-1)*(p[1]+Y)/h;pos.push(p[0]*k,p[1],p[2]*k);nor.push(...n)}
  idx.push(s,s+1,s+2);if(pts.length>3)idx.push(s,s+2,s+3)};
 const P=(ax,s)=>[s[0]*(ax===0?X:X-c),s[1]*(ax===1?Y:Y-c),s[2]*(ax===2?Z:Z-c)];
 for(let ax=0;ax<3;ax++)for(const q of [-1,1]){const o=[0,1,2].filter(a=>a!==ax);
  face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const s=[0,0,0];s[ax]=q;s[o[0]]=a;s[o[1]]=b;return P(ax,s)}),[0,1,2].map(a=>a===ax?q:0))}
 if(c>0){for(let ax=0;ax<3;ax++){const [a,b]=[0,1,2].filter(v=>v!==ax);for(const i of [-1,1])for(const j of [-1,1]){const s=(e)=>{const t=[0,0,0];t[ax]=e;t[a]=i;t[b]=j;return t};
   const n=[0,0,0];n[a]=i;n[b]=j;face([P(a,s(-1)),P(a,s(1)),P(b,s(1)),P(b,s(-1))],n)}}
  for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1])face([P(0,[i,j,k]),P(1,[i,j,k]),P(2,[i,j,k])],[i,j,k])}
 g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);gcache.set(key,g);return g}
const DUMMY=new THREE.MeshBasicMaterial();

/* ---------- builders ---------- */
let TAG=null;export function tag(id,fn){const o=TAG;TAG=id;fn();TAG=o}
function spec(c,o){return {c,k:KIND[o.k]??0,r:o.r??(o.k==='tile'?.4:o.k==='glass'?.15:o.k==='metal'?.35:.85),m:o.m??(o.k==='metal'?.45:0),e:o.e??0,a:o.a??1}}
export function put(p,geo,x,y,z,c,o={}){const m=new THREE.Mesh(geo,DUMMY);m.position.set(x,y,z);m.userData.m=spec(c,o);m.userData.cs=o.cs!==false&&o.a==null;if(TAG)m.userData.tag=TAG;if(o.nv)m.userData.nv=true;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;if(o.rx)m.rotation.x=o.rx;p.add(m);return m}
/* box by min corner x,z and base y */
export function B(p,x,y,z,w,h,d,c,o={}){const s=Math.min(w,h,d),ch=o.ch??(s<.07?0:Math.min(.028,s*.16));return put(p,boxGeo(w,h,d,ch,o.tp??1),x+w/2,y+h/2,z+d/2,c,o)}
/* box centred on x,z, base y */
export function K(p,x,y,z,w,h,d,c,o={}){return B(p,x-w/2,y,z-d/2,w,h,d,c,o)}
/* square "cylinder" and cube "sphere" so everything stays voxel */
export function C(p,x,y,z,r,h,c,o={}){return K(p,x,y,z,r*1.6,h,r*1.6,c,{...o,tp:o.r2!=null?Math.max(.05,o.r2/r):1})}
export function S(p,x,y,z,r,c,o={}){const s=o.sc||[1,1,1];return K(p,x,y-r*.9*s[1],z,r*1.8*s[0],r*1.8*s[1],r*1.8*s[2],c,o)}
/* a group that moves on its own: merged separately, and lit but not solid in the light volume */
export function unit(p,x=0,y=0,z=0,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.userData.unit=true;g.userData.dyn=true;p&&p.add(g);return g}
export function group(p,x=0,y=0,z=0,ry=0,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);p&&p.add(g);return g}

/* ---------- the one shader ---------- */
const PATTERN=`
float h3(vec3 p){p=fract(p*.1031+.07);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 pat(vec3 col,int k,vec3 p,vec3 n,inout float rough){
 vec3 an=abs(n);if(max(an.x,max(an.y,an.z))<.93)return col*1.07;
 vec3 q=p-n*.012;vec2 uv=an.y>.6?q.xz:an.x>.6?q.zy:q.xy;bool top=an.y>.6;
 vec3 c=col;float h=h3(floor(q*8.));
 if(k==0){c*=.985+.03*h;}
 else if(k==1){float g=h3(floor(q*vec3(1.1,1.,1.1))+3.);c*=.97+.07*g;c*=h>.84?1.11:h<.2?.92:1.;if(!top)c*=.93;}
 else if(k==2){if(!top){float r=floor(uv.y/.15);float x=uv.x/.36+.5*mod(r,2.);vec3 b=vec3(floor(x),r,2.);float mo=max(step(fract(x),.1),step(fract(uv.y/.15),.2));float hb=h3(b);c=mix(c*(.88+.2*hb),mix(c,vec3(1.,.95,.88),.38),mo);}}
 else if(k==3||k==4||k==5){float a,b;if(k==5){a=q.y;b=an.x>.6?q.z:q.x;}else if(k==3){a=q.x;b=top?q.z:q.y;if(an.x>.6){a=q.y;b=q.z;}}else{a=q.z;b=top?q.x:q.y;if(an.z>.6){a=q.y;b=q.x;}}
  float id=floor(b/.28),j=a/1.7+h3(vec3(id,4.,1.))*3.;float hb=h3(vec3(id,floor(j),7.));c*=.9+.18*hb;c*=.96+.08*h3(vec3(floor(a*2.5),floor(b*18.),id));if(fract(b/.28)<.09||(fract(j)<.025&&k!=5))c*=.74;}
 else if(k==6){float r=floor(uv.y/.3);float x=uv.x/.58+.5*mod(r,2.)+h3(vec3(r,1.,1.))*.3;float hb=h3(vec3(floor(x),r,5.));c*=.86+.24*hb;c*=.97+.05*h;if(fract(x)<.06||fract(uv.y/.3)<.12)c*=.78;}
 else if(k==7){float a=h3(floor(q*11.));c*=.95+.09*a;if(a>.965)c*=1.2;}
 else if(k==8){float a=h3(floor(q*6.));c*=a>.72?1.17:a<.28?.82:1.;c*=.96+.08*h;}
 else if(k==9){float a=h3(floor(q*vec3(3.,3.,3.)));c*=.975+.035*a+.015*h;}
 else if(k==10){vec2 g=uv/.25;float hb=h3(vec3(floor(g),9.));c*=.95+.08*hb;if(fract(g.x)<.09||fract(g.y)<.09){c*=.84;rough=.9;}}
 else if(k==11){float r=floor(uv.y/.55);float x=uv.x/.8+.5*mod(r,2.);float hb=h3(vec3(floor(x),r,5.));c*=.93+.1*hb;c*=.98+.03*h;if(fract(x)<.045||fract(uv.y/.55)<.065)c*=.85;}
 else if(k==12){float r=floor(uv.y/.2);float x=uv.x/.3+.5*mod(r,2.);float f=fract(uv.y/.2);float hb=h3(vec3(floor(x),r,3.));c*=.84+.26*hb;c*=f<.18?.72:1.;if(fract(x)<.08)c*=.82;}
 else if(k==13){vec3 g=floor(q*4.);float b=h3(vec3(3.,g.y,1.));c*=.86+.2*b;float a=h3(g);c*=.95+.09*a;if(a>.93)c=mix(c,vec3(.93,.87,.76),.32);if(a<.06)c*=.8;}
 else if(k==14){c*=.86+.26*h;}
 else if(k==15){vec3 g=floor(q*5.);float a=h3(g+vec3(floor(uTime*1.6+h3(g)*4.),0.,0.));c=a>.86?mix(c,vec3(1.),.55):c*(.94+.1*a);rough=.12;}
 else if(k==16){c*=.97+.05*h3(vec3(floor(uv.y*14.),1.,1.));}
 else if(k==17){float d=fract((uv.x+uv.y)*.75+.1);d=floor(d*12.)/12.;if(d<.16||(d>.24&&d<.32))c=mix(c,vec3(1.),.5);}
 else if(k==18){float a=h3(vec3(floor(uv*vec2(4.,16.)),1.));c*=.84+.28*a;}
 else if(k==19){vec2 g=floor(uv*12.);c*=.95+.07*mod(g.x+g.y,2.);}
 else if(k==20){float a=sin(uv.x*5.+sin(uv.y*4.)*1.6+h3(floor(q*2.))*.8);c*=a>.9?.93:1.;c*=.985+.025*h;rough=.35;}
 return c;}
`;
const mats=[];
function kitMaterial(env,{glass=false}={}){
 const m=new THREE.MeshStandardMaterial({color:'#fff',roughness:1,metalness:1,transparent:glass,depthWrite:!glass});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,env.u,{uGlow:m.userData.glow,uAo:m.userData.ao});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 aC;attribute vec4 aM;attribute float aZ;varying vec4 vKC;varying vec4 vKM;varying vec3 vKP;varying vec3 vKL;varying vec3 vKN;varying vec3 vKW;uniform mat4 uInv;`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
vKC=aC;vKM=aM;vKP=position;vKN=normal;vec4 kl=uInv*modelMatrix*vec4(position,1.);vKL=kl.xyz;vKW=normalize((uInv*modelMatrix*vec4(normal,0.)).xyz);`);
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
gl_Position.z+=projectionMatrix[2][2]*aZ*6e-5;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler3D;varying vec4 vKC;varying vec4 vKM;varying vec3 vKP;varying vec3 vKL;varying vec3 vKN;varying vec3 vKW;
uniform sampler3D uVol;uniform vec3 uVolO;uniform vec3 uVolS;uniform float uCell;uniform float uVolOn;uniform float uNight;uniform float uTime;uniform float uGlow;uniform float uAo;
${AWAY}${PATTERN}`)
  .replace('#include <color_fragment>',`
 float kRough=vKM.y;int kk=int(vKM.x*255.+.5);float ke=vKM.w*2.;
 {float fw=length(fwidth(vKP));float kf=clamp(1.35-fw*7.,0.,1.);float r2=kRough;vec3 pc=pat(vKC.rgb,kk,vKP,normalize(vKN),r2);kRough=mix(kRough,r2,kf);diffuseColor=vec4(mix(vKC.rgb,pc,kf),vKC.a);}
 if(ke<.3&&kk!=22)diffuseColor.rgb=away(diffuseColor.rgb,vKC.rgb);
 if(kk==21)diffuseColor.rgb*=1.-.45*uNight;if(kk==17&&ke>1.02)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.72,.34),uNight*.85);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=kRough;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vKM.z;')
  .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance=diffuseColor.rgb*(ke>1.02?(ke-1.)*(uNight*1.25+.04):kk==21?ke*(1.-uNight):ke)+vec3(1.,.86,.55)*uGlow;`)
  .replace('#include <aomap_fragment>',`
 {vec4 kv=vec4(0.,0.,0.,1.);if(uVolOn>.5){vec3 kq=(vKL+normalize(vKW)*uCell*.95-uVolO)/uVolS;kv=texture(uVol,kq);}
 float ao=mix(1.,kv.a,uAo);reflectedLight.indirectDiffuse*=mix(.22,1.,ao);reflectedLight.indirectSpecular*=ao;reflectedLight.directDiffuse*=mix(.55,1.,ao);
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*kv.rgb*mix(.1,1.5,uNight);}`)};
 m.userData.glow={value:0};m.userData.ao={value:1};m.customProgramCacheKey=()=>'kit';return m}
const NOVOL=new THREE.Data3DTexture(new Uint8Array([0,0,0,255]),1,1,1);NOVOL.needsUpdate=true;
export function makeEnv(){return {u:{uVol:{value:NOVOL},uVolO:{value:new THREE.Vector3()},uVolS:{value:new THREE.Vector3(1,1,1)},uCell:{value:.2},uVolOn:{value:0},uInv:{value:new THREE.Matrix4()}},lamps:[],halos:[]}}
export const FREE=makeEnv();

/* ---------- bake ---------- */
const col=new THREE.Color(),m4=new THREE.Matrix4(),nm=new THREE.Matrix3(),v3=new THREE.Vector3();
/* Blocks often share a surface. Each gets its own hair's breadth of depth (under 0.01, smaller blocks nearer), so two
   colours in one plane always settle the same way instead of flickering when the platform moves. */
let nth=0;const layer=g=>{g.boundingBox||g.computeBoundingBox();g.boundingBox.getSize(v3);return Math.round(Math.max(0,Math.min(31,9-1.35*Math.log2(Math.max(1e-6,v3.x*v3.y*v3.z)))))*4+(nth++&3)};
function attrs(mesh,rel,out){const s=mesh.userData.m,g=mesh.geometry,p=g.attributes.position.array,n=g.attributes.normal.array,ix=g.index.array,base=out.n;
 const lay=layer(g);nm.getNormalMatrix(rel);col.set(s.c);const e=rel.elements,c4=[col.r,col.g,col.b,s.a].map(v=>Math.round(Math.min(1,v)*255)),mm=[s.k,Math.round(s.r*255),Math.round(s.m*255),Math.round(Math.min(2,s.e)/2*255)];
 for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2];out.pos.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);
  v3.set(n[i],n[i+1],n[i+2]).applyMatrix3(nm).normalize();out.nor.push(Math.round(v3.x*127),Math.round(v3.y*127),Math.round(v3.z*127),0);out.c.push(...c4);out.m.push(...mm);out.z.push(lay)}
 for(let i=0;i<ix.length;i++)out.idx.push(ix[i]+base);out.n+=p.length/3}
/* merge every kit mesh below root; returns the merged meshes */
export function merge(root,env){
 root.updateMatrixWorld(true);const buckets=new Map(),kill=[];
 root.traverse(o=>{if(!o.isMesh||!o.userData.m)return;let u=o;while(u!==root&&!u.userData.unit)u=u.parent;
  const glass=o.userData.m.a<1,k=[u.uuid,glass,o.userData.cs,o.userData.tag||''].join('|');let b=buckets.get(k);if(!b){b={u,glass,cs:o.userData.cs,tag:o.userData.tag,inv:u.matrixWorld.clone().invert(),pos:[],nor:[],c:[],m:[],z:[],idx:[],n:0};buckets.set(k,b)}
  attrs(o,m4.multiplyMatrices(b.inv,o.matrixWorld),b);kill.push(o)});
 kill.forEach(o=>o.parent.remove(o));const res=[];
 env.mat=env.mat||{};const mat=(name,o)=>env.mat[name]||(env.mat[name]=kitMaterial(env,o));
 for(const b of buckets.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b.pos),3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b.nor),4,true));
  g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(b.c),4,true));g.setAttribute('aM',new THREE.BufferAttribute(new Uint8Array(b.m),4,true));g.setAttribute('aZ',new THREE.BufferAttribute(new Uint8Array(b.z),1));g.setIndex(new THREE.BufferAttribute(b.n>65535?new Uint32Array(b.idx):new Uint16Array(b.idx),1));g.computeBoundingSphere();
  let gl=null;for(let q=b.u;q;q=q.parent)if(q.userData.ownMat){gl=q;break}
  const mt=b.glass?mat('glass',{glass:true}):gl?(gl.userData.mat=gl.userData.mat||kitMaterial(env)):b.tag?mat('item'):mat('solid');
  const me=new THREE.Mesh(g,mt);me.castShadow=b.cs;me.receiveShadow=!b.glass;if(b.tag)me.userData.item=b.tag;if(b.glass)me.renderOrder=2;b.u.add(me);res.push(me)}
 return res}
export function bake(root,env,{cell=.2}={}){
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),boxes=[],lo=new THREE.Vector3(1e9,1e9,1e9),hi=lo.clone().negate(),bb=new THREE.Box3();
 root.traverse(o=>{if(!o.isMesh||!o.userData.m||o.userData.m.a<1||o.userData.nv)return;for(let u=o;u!==root;u=u.parent)if(u.userData.dyn)return;
  o.geometry.boundingBox||o.geometry.computeBoundingBox();bb.copy(o.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv,o.matrixWorld));if(bb.max.y<-.75)return;boxes.push([bb.min.x,Math.max(-.6,bb.min.y),bb.min.z,bb.max.x,bb.max.y,bb.max.z]);lo.min(bb.min);hi.max(bb.max)});
 lo.y=-.6;const pad=cell*4;lo.subScalar(pad);hi.addScalar(pad);const N=[0,1,2].map(i=>Math.ceil((hi.getComponent(i)-lo.getComponent(i))/cell)),[nx,ny,nz]=N,tot=nx*ny*nz,occ=new Uint8Array(tot),at=(x,y,z)=>x+nx*(y+ny*z);
 for(const b of boxes){const r=[0,1,2].map(i=>{const a=(b[i]-lo.getComponent(i))/cell,e=(b[i+3]-lo.getComponent(i))/cell;let i0=Math.round(a),i1=Math.round(e);if(i1<=i0){if(e-a<.35)return null;i0=Math.floor((a+e)/2);i1=i0+1}return [i0,i1]});if(r.includes(null))continue;
  for(let z=r[2][0];z<r[2][1];z++)for(let y=r[1][0];y<r[1][1];y++)for(let x=r[0][0];x<r[0][1];x++)occ[at(x,y,z)]=1}
 const D=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){const s=Math.abs(a)+Math.abs(b)+Math.abs(c);if(s===1||s===3)D.push([a,b,c,s===1?1:1.6])}
 const data=new Float32Array(tot*4),done=new Uint8Array(tot);
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const i=at(x,y,z);if(occ[i])continue;let bl=0;
  for(const d of D){let X=x,Y=y,Z=z;for(let s=1;s<=5;s++){X+=d[0];Y+=d[1];Z+=d[2];if(X<0||Y<0||Z<0||X>=nx||Y>=ny||Z>=nz)break;if(occ[at(X,Y,Z)]){bl+=Math.max(0,1-(s-1)*d[3]/6);break}}}
  data[i*4+3]=Math.pow(Math.min(1,(1-bl/14)/.64),1.35);done[i]=1}
 for(let i=0;i<tot;i++)if(!occ[i]&&!done[i])data[i*4+3]=1;
 for(const L of env.lamps){const cx=(L.x-lo.x)/cell,cy=(L.y-lo.y)/cell,cz=(L.z-lo.z)/cell,R=L.r/cell;col.set(L.c);
  for(let z=Math.max(0,cz-R|0);z<Math.min(nz,cz+R);z++)for(let y=Math.max(0,cy-R|0);y<Math.min(ny,cy+R);y++)for(let x=Math.max(0,cx-R|0);x<Math.min(nx,cx+R);x++){const i=at(x,y,z);if(occ[i])continue;
   const dx=cx-x-.5,dy=cy-y-.5,dz=cz-z-.5,d=Math.hypot(dx,dy,dz);if(d>=R)continue;let v=1;const st=Math.floor(d-1.6);for(let s=1;s<=st;s+=1){const t=s/d;if(occ[at(x+.5+dx*t|0,y+.5+dy*t|0,z+.5+dz*t|0)]){v=.06;break}}
   const I=L.i*v*Math.pow(1-d/R,1.7);data[i*4]+=col.r*I;data[i*4+1]+=col.g*I;data[i*4+2]+=col.b*I}}
 const out=new Uint8Array(tot*4),nb=[1,-1,nx,-nx,nx*ny,-nx*ny];
 for(let i=0;i<tot;i++){let a=i*4;if(!occ[i]){for(let k=0;k<4;k++)out[a+k]=Math.min(255,data[a+k]*255);continue}
  let n=0,s=[0,0,0,0];for(const o of nb){const j=i+o;if(j>=0&&j<tot&&!occ[j]){n++;for(let k=0;k<4;k++)s[k]+=data[j*4+k]}}for(let k=0;k<4;k++)out[a+k]=n?Math.min(255,s[k]/n*255):0}
 const t=new THREE.Data3DTexture(out,nx,ny,nz);t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;
 env.u.uVol.value=t;env.u.uVolO.value.copy(lo);env.u.uVolS.value.set(nx*cell,ny*cell,nz*cell);env.u.uCell.value=cell;env.u.uVolOn.value=1;env.root=root;
 return merge(root,env)}
export function syncEnv(env){if(env.root){env.root.updateWorldMatrix(true,false);env.u.uInv.value.copy(env.root.matrixWorld).invert()}}

/* ---------- canvas textures and flat panels ---------- */
export const panels=[];
export function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export function panel(p,t,w,h,x,y,z,ry=0,o={}){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,opacity:o.op??1,depthWrite:!o.glow}));
 m.position.set(x,y,z);m.rotation.y=ry;if(o.rx)m.rotation.x=o.rx;if(TAG)m.userData.item=TAG;p.add(m);if(!o.glow){panels.push(m);m.material.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\n'+AWAY).replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=away(diffuseColor.rgb,diffuseColor.rgb);')};m.material.customProgramCacheKey=()=>'panel'}return m}
export const HALO=tex(64,64,g=>{const r=g.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'rgba(255,255,255,.75)');r.addColorStop(.35,'rgba(255,255,255,.22)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
export const halos=[];
export function halo(p,x,y,z,s,c='#ffca6b',k=1){const h=new THREE.Sprite(new THREE.SpriteMaterial({map:HALO,color:c,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,toneMapped:false}));h.scale.set(s,s,1);h.position.set(x,y,z);if(TAG)h.userData.item=TAG;p.add(h);halos.push({h,k});return h}
export function lamp(env,x,y,z,r,c='#ffc878',i=1){env.lamps.push({x,y,z,r,c,i})}
let seed=7;export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
/* build something new without changing the chance (and the layers) of everything that is built after it */
export function aside(fn){const s=seed,n=nth;fn();seed=s;nth=n}
export const shade=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();
export const mix=(a,b,k)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),k).getHexString();
