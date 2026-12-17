// Local construction helpers for small painted props and costumed figures.
// Metres, Y up, faces toward +Z. Bake rigid parts into a single vertex-colour
// mesh. Repeated silhouettes use one indexed geometry and instance transforms.
import {
  BufferGeometry, Color, Float32BufferAttribute, Group, InstancedMesh, Matrix4,
  Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, Vector3,
} from 'three';

const tau = Math.PI*2;
const up = new Vector3(0,1,0);
const right = new Vector3(1,0,0);
const colour = new Color();

// Soft roadside planting baked into the owner's existing static mesh.
// Offsets are local to ground level. Gaps in the seed heads keep the edge broken.
export function vergeClump(g,x,z,length,height,seedHeads=false){
  const blades=[0x647546,0x849055,0x9b9c62,0x748148];
  const count=Math.ceil(length/.32);
  for(let i=0;i<count;i++){
    const t=(i+.5)/count, u=x+(t-.5)*length, v=z+.17*Math.sin(i*2+x);
    const h=height*(.49+.34*Math.sin(t*Math.PI)+.17*Math.cos(i*4+z));
    g.oval(u,.036,v,.34,h*.45,.28,blades[i%4],5);
    for(const side of [-1,1]){
      const tip=[u+side*.19,h*(side<0?.78:1),v+.14*Math.sin(i+side)];
      g.rod([u,0,v],tip,.059,blades[(i+side+4)%4],.004,3);
      if(seedHeads&&side>0&&i%3!==1){
        g.rod(tip,[tip[0]+.051,h+.127,tip[2]],.031,0xc3a566,.012,4);
      }
    }
  }
}

export function carving() {
  const positions=[], colours=[], indices=[];
  function vertex(x,y,z,c,light=1){
    colour.set(c).multiplyScalar(light);
    colours.push(colour.r,colour.g,colour.b);
    return positions.push(x,y,z)/3-1;
  }
  function face(a,b,c,d){
    indices.push(a,b,c);
    if(d!==undefined) indices.push(a,c,d);
  }
  function panel(a,b,c,d,tint){
    face(...[a,b,c,d].map(p=>vertex(...p,tint)));
  }
  function box(x,y,z,w,h,d,c,yaw=0){
    const co=Math.cos(yaw), si=Math.sin(yaw);
    const p=(a,b,e)=>[x+(a*w*co+e*d*si)/2,y+b*h/2,z+(e*d*co-a*w*si)/2];
    const base=[p(-1,-1,-1),p(-1,-1,1),p(1,-1,1),p(1,-1,-1)];
    const top=base.map(([a,b,e])=>[a,b+h,e]);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      panel(base[i],base[j],top[j],top[i],c);
    }
    panel(...top,c);
    panel(...base.reverse(),c);
  }
  function band(a,b,n,caps){
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      face(a+i,b+i,b+j,a+j);
    }
    if(caps) for(let i=1;i<n-1;i++){
      face(a,a+i,a+i+1);
      face(b,b+i+1,b+i);
    }
  }
  // Each ring is [height, radius X, radius Z, optional forward offset].
  function lathe(x,y,z,profile,c,n=8,pleats=0){
    const start=positions.length/3;
    for(const [h,w,d=w,offset=0] of profile){
      for(let i=0;i<n;i++){
        const a=tau*i/n, f=i%2?1-pleats:1;
        vertex(x+w*Math.cos(a)*f,y+h,z+offset+d*Math.sin(a)*f,c,(i%2?1-pleats*2:1));
      }
    }
    const end=start+(profile.length-1)*n;
    for(let b=start;b<end;b+=n) band(b,b+n,n,false);
    for(let i=1;i<n-1;i++){
      face(start,start+i,start+i+1);
      face(end,end+i+1,end+i);
    }
  }
  function oval(x,y,z,w,h,d,c,n=8){
    lathe(x,y,z,[[-h,.16*w,.16*d],[-h*.56,w*.84,d*.84],[h*.24,w,d],[h*.8,w*.62,d*.62],[h,w*.23,d*.23]],c,n);
  }
  function rod(from,to,r,c,tip=r,n=6){
    const axis=new Vector3().subVectors(new Vector3(...to),new Vector3(...from)).normalize();
    const u=new Vector3().crossVectors(axis,Math.abs(axis.y)<.9?up:right).normalize();
    const v=new Vector3().crossVectors(u,axis);
    const base=positions.length/3;
    for(const [p,radius] of [[from,r],[to,tip]]){
      for(let i=0;i<n;i++){
        const a=tau*i/n, f=radius*Math.cos(a),g=radius*Math.sin(a);
        vertex(p[0]+u.x*f+v.x*g,p[1]+u.y*f+v.y*g,p[2]+u.z*f+v.z*g,c);
      }
    }
    band(base,base+n,n,true);
  }
  // Rigid subassemblies can be baked into one local batch. Normals are
  // computed after assembly, including the forward lean of hauling poses.
  function place({x=0,y=0,z=0,yaw=0,scale=1,pitch=0,pivot=0},build){
    const start=positions.length;
    build(api);
    const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    for(let i=start;i<positions.length;i+=3){
      const u=positions[i],v=positions[i+1]-pivot,w=positions[i+2];
      const forward=sp*v+cp*w;
      positions[i]=x+scale*(c*u+s*forward);
      positions[i+1]=y+scale*(cp*v-sp*w+pivot);
      positions[i+2]=z+scale*(c*forward-s*u);
    }
  }
  // Stamp a reusable pose into a local batch. Ground correction fades
  // through the calves, leaving torsos, heads and hand-held goods rigid.
  function stamp(source,{x,y,z,yaw=0,scale=1,tint=0xffffff},support){
    const first=positions.length/3;
    const {position,color}=source.attributes;
    const [sx,sy,sz]=Array.isArray(scale)?scale:[scale,scale,scale];
    const c=Math.cos(yaw),s=Math.sin(yaw);
    colour.set(tint);
    for(let i=0;i<position.count;i++){
      const u=position.getX(i)*sx,v=position.getY(i)*sy,w=position.getZ(i)*sz;
      const px=x+c*u+s*w,pz=z+c*w-s*u;
      const blend=Math.max(0,Math.min(1,(.51-v)/.39));
      const rise=support&&blend?(support(px,pz)-y)*blend:0;
      positions.push(px,y+v+rise,pz);
      colours.push(colour.r*color.getX(i),colour.g*color.getY(i),colour.b*color.getZ(i));
    }
    for(const i of source.index.array)indices.push(first+i);
    return {first,end:positions.length/3};
  }
  function finish(){
    const geo=new BufferGeometry();
    geo.setAttribute('position',new Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new Float32BufferAttribute(colours,3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  }
  const api={box,oval,lathe,rod,panel,place,stamp,finish};
  return api;
}

export function createVillageLibrary(){
  const material=new MeshLambertMaterial({vertexColors:true});
  const wash=new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false});
  const geometries=new Map(), batches=[];
  const pose=new Object3D();
  function geometry(key,build){
    if(!geometries.has(key)){
      const g=carving();
      build(g);
      geometries.set(key,g.finish());
    }
    return geometries.get(key);
  }
  function group(name,parent){
    const node=new Group();
    node.name=name;
    parent.add(node);
    return node;
  }
  function fixed(parent,key,build){
    const mesh=new Mesh(geometry(key,build),material);
    mesh.userData.worldBatch=true;
    mesh.name=key;
    parent.add(mesh);
    batches.push(mesh);
    return mesh;
  }
  function instances(parent,key,build,rows){
    const mesh=new InstancedMesh(geometry(key,build),material,rows.length);
    mesh.name=key;
    rows.forEach(({x,y,z,yaw=0,scale=1,tint},i)=>{
      pose.position.set(x,y,z);
      pose.rotation.set(0,yaw,0);
      if(Array.isArray(scale))pose.scale.set(...scale);
      else pose.scale.setScalar(scale);
      pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);
      if(tint!==undefined) mesh.setColorAt(i,colour.set(tint));
    });
    mesh.computeBoundingSphere();
    batches.push(mesh);
    parent.add(mesh);
    return mesh;
  }
  // Vertex alpha on the ground only. The soft footprint follows the long
  // axis of each cart, animal or bench without a bitmap or shadow camera.
  function contacts(parent,key,y,rows,count){
    const positions=[],colors=[],indices=[];
    for(const {x,z,yaw=0,width=.69,depth=.44,support} of rows){
      const start=positions.length/3;
      positions.push(x,support?support(x,z)+y:y,z);
      colors.push(.065,.039,.021,.52);
      for(let i=0;i<12;i++){
        const a=tau*i/12,dx=width*.78*Math.sin(a),dz=depth*.8*Math.cos(a);
        const px=x+dx*Math.cos(yaw)+dz*Math.sin(yaw),pz=z+dz*Math.cos(yaw)-dx*Math.sin(yaw);
        positions.push(px,support?support(px,pz)+y:y,pz);
        colors.push(.065,.039,.021,0);
        indices.push(start,start+1+i,start+1+(i+1)%12);
      }
    }
    const geo=new BufferGeometry();
    geo.setAttribute('position',new Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new Float32BufferAttribute(colors,4));
    geo.setIndex(indices);
    geometries.set(key,geo);
    const mesh=count?new InstancedMesh(geo,wash,count):new Mesh(geo,wash);
    if(!count)mesh.userData.worldBatch=true;
    mesh.name=key;
    parent.add(mesh);
    batches.push(mesh);
    return mesh;
  }
  function stats(){
    let bytes=0,triangles=0,instances=0,instancedMeshes=0;
    for(const geo of geometries.values()){
      for(const a of [geo.index,...Object.values(geo.attributes)]) bytes+=a.array.byteLength;
    }
    for(const m of batches){
      if(m.isInstancedMesh){instances+=m.count;instancedMeshes++;}
      bytes+=(m.instanceMatrix?.array.byteLength??0)+(m.instanceColor?.array.byteLength??0);
      triangles+=m.geometry.index.count/3*(m.count??1);
    }
    return {bytes,triangles,instances,instancedMeshes,geometries:geometries.size,batches:batches.length};
  }
  function dispose(){
    for(const m of batches){
      m.removeFromParent();
      if(m.isInstancedMesh) m.dispose();
    }
    for(const g of geometries.values())g.dispose();
    material.dispose();
    wash.dispose();
    geometries.clear();
    batches.length=0;
  }
  return {contacts,fixed,instances,group,stats,dispose};
}

const turn=new Matrix4(),nod=new Matrix4();
export function aroundPivot(mesh,index,base,angle,pitch){
  turn.makeRotationY(angle).multiply(nod.makeRotationX(pitch));
  mesh.setMatrixAt(index,turn.premultiply(base));
}
