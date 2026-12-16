// Body-level SAT. Overhead cloth stays above walking clearance.
export function overlap(a,b){
 const dx=a.x-b.x,dz=a.z-b.z;
 const axes=o=>[[Math.cos(o.yaw),-Math.sin(o.yaw)],[Math.sin(o.yaw),Math.cos(o.yaw)]];
 if(a.radius&&b.radius)return a.radius+b.radius>Math.hypot(dx,dz);
 if(b.radius)return overlap(b,a);
 if(a.radius)return Math.hypot(...axes(b).map(([x,z],i)=>Math.max(0,Math.abs(x*dx+z*dz)-(i?b.halfDepth:b.halfWidth))))<a.radius;
 const project=(o,x,z)=>axes(o).reduce((n,[c,s],i)=>n+(i?o.halfDepth:o.halfWidth)*Math.abs(x*c+z*s),0);
 return [...axes(a),...axes(b)].every(([x,z])=>Math.abs(dx*x+dz*z)<project(a,x,z)+project(b,x,z));
}
