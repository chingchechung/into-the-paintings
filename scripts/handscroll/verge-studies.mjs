// Offline oblique geometry studies from the two extracted sites. No WebGL,
// model substitution, or browser. Show local reaches on the same terrain.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { Color, Matrix4, Vector3 } from 'three';

const out='.review-output/phase-12c5a/gallery';
mkdirSync(out,{recursive:true});
async function site(phase){
  const open=name=>import(`../../.review-output/phase-${phase}/final/static/src/worlds/qingming-riverside/${name}.js`);
  const {groundY}=await open('landscape-prototype');
  const west=(await open('handscroll-west')).createWestReach({groundY});
  const city=(await open('handscroll-city')).createCityReach({groundY});
  const east=(await open('handscroll-east')).createEastReach({groundY});
  (await open('city-scenes')).createCityScenes(city,west.library,232);
  (await open('waterfront-scene')).createWaterfront(east,west.library,378);
  const terrain=(await open('handscroll-terrain')).createHandscrollTerrain();
  console.log(phase,west.library.stats());
  return {groups:[terrain,west,city,east].flatMap(r=>r.cells),footprints:JSON.stringify([west,city,east].map(r=>r.footprints))};
}
const control=await site('12c4g'),current=await site('12c5a');
assert.equal(current.footprints,control.footprints);
for(const name of ['verge-0','equipment-stores','city-east']){
  const find=site=>site.groups.map(c=>c.group.getObjectByName(name)).find(Boolean).geometry;
  const a=find(control),b=find(current),offset=b.attributes.position.count-a.attributes.position.count;
  for(const [key,attr] of Object.entries(a.attributes)){
    assert.deepEqual(b.attributes[key].array.subarray(offset*attr.itemSize),attr.array);
  }
  assert.deepEqual(b.index.array.slice(-a.index.count).map(i=>i-offset),a.index.array);
  console.log(name,offset,'added vertices',(b.index.count-a.index.count)/3,'added triangles');
}

const w=1920,h=1080;
function study(site,x,z,span,file){
  const depth=new Float32Array(w*h).fill(-Infinity),rgb=Buffer.alloc(w*h*3,232);
  function face(a,b,c){
    const l=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),r=Math.min(w-1,Math.max(a.x,b.x,c.x));
    const t=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))),d=Math.min(h-1,Math.max(a.y,b.y,c.y));
    if(l>r||t>d)return;
    const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y,det=bx*cy-by*cx;
    if(!det)return;
    for(let j=t;j<=d;j++)for(let i=l;i<=r;i++){
      const u=((i-a.x)*cy-(j-a.y)*cx)/det,v=((j-a.y)*bx-(i-a.x)*by)/det;
      if(u<0||v<0||u+v>1)continue;
      const k=i+j*w,q=a.z+u*(b.z-a.z)+v*(c.z-a.z);
      if(q<=depth[k])continue;
      depth[k]=q;
      if(a.tint===b.tint&&a.tint===c.tint)rgb.writeUIntBE(a.tint,3*k,3);
      else for(let channel=0;channel<3;channel++){
        const shift=16-8*channel;
        rgb[3*k+channel]=(1-u-v)*(a.tint>>shift&255)+u*(b.tint>>shift&255)+v*(c.tint>>shift&255);
      }
    }
  }
  const scale=w/span,light=new Vector3(-.45,.85,.26).normalize();
  function draw(mesh){
    if(!mesh.isMesh||mesh.material.transparent)return;
    const {attributes:{position,color,normal},index}=mesh.geometry;
    const m=new Matrix4(),tint=new Color(),v=new Vector3(),n=new Vector3();
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh)mesh.getMatrixAt(i,m);
      else m.identity();
      m.premultiply(mesh.matrixWorld);
      const base=mesh.material.color.clone();
      if(mesh.instanceColor){mesh.getColorAt(i,tint);base.multiply(tint);}
      const points=Array.from({length:position.count},(_,k)=>{
        v.fromBufferAttribute(position,k).applyMatrix4(m);
        const dz=v.z-z,dy=v.y-1.2;
        const shade=normal?.count ? .66+.52*Math.max(0,n.fromBufferAttribute(normal,k).transformDirection(m).dot(light)) : 1;
        tint.copy(base);
        if(color)tint.multiply(new Color().fromBufferAttribute(color,k));
        return {x:w/2+(v.x-x)*scale,y:h/2+(.7071*dz-.7071*dy)*scale,z:dz+dy,tint:tint.multiplyScalar(shade).getHex()};
      });
      const point=k=>points[index?index.getX(k):k];
      for(let k=0;k<(index?.count??position.count);k+=3)face(point(k),point(k+1),point(k+2));
    }
  }
  for(const {group,centerX} of site.groups)if(Math.abs(centerX-x)<80){
    group.updateMatrixWorld();
    group.traverse(draw);
  }
  const result=spawnSync('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',w+'x'+h,
    '-i','pipe:0','-frames:v','1','-vf','scale=1280:720:flags=lanczos',out+'/'+file+'.png'],{input:rgb});
  assert.equal(result.status,0,result.stderr?.toString());
}
for(const [key,x,z,span] of [['01',-236.4,29.3,20],['05',-147,23,21],['14',270,-24.4,20]]){
  study(control,x,z,span,key+'-before');
  study(current,x,z,span,key+'-after');
}
