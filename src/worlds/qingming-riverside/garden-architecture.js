// Courtyard elevations face local +Z. The roofs, screen work and stone
// panels are built directly in metres so small bays can stay open.
import {post,roof,sheet,sides,ink,green,gold,wood} from './city-craft.js';

const cinnabar=0xae4931,ochre=0xd69740,jade=0x45735f,azure=0x376274,
  ash=0x8f8778,cream=0xd9c8a4,light=0xf5db97,wall=0xd8956c;

function cap(g,x,h,z){
  g.lathe(x,h,z,[[0,.24],[.14,.24],[.24,.094],[.43,.183],[.61,.08],[.776,.044]],gold,8);
}

// Raised hipped crown with a short, exposed gable above the lower sweep.
function crown(g,w,d,h,high,color=jade,peak=false){
  const b=d/2,r=peak?.08:Math.max(.55,w/2-b*.75);
  const n=Math.max(6,Math.ceil(w/.42));
  const y=(u,t)=>h+high*(1-t)**1.9+.41*t*Math.abs(u)**4;
  for(const s of sides){
    const at=(u,t)=>[u*(r+(w/2-r)*t),y(u,t),s*b*t];
    const ridge=(a,c,size=.06)=>g.rod(a,c,size,gold,size,5);
    for(const [a,c] of [[0,.45],[.45,1]]){
      for(let i=0;i<n;i++){
        const u=2*i/n-1,v=2*(i+1)/n-1;
        sheet(g,at(u,a),at(v,a),at(v,c),at(u,c),color,wood);
        if(i)g.rod(at(u,a),at(u,c),.025,color===jade?0x77916b:0xe5b95f,.026,4);
        if(c===1)ridge(at(u,c),at(v,c),.075);
      }
      for(const k of sides){
        const flank=t=>[k*(r+(w/2-r)*t),y(0,t),0];
        sheet(g,flank(a),flank(c),at(k,c),at(k,a),color,wood);
        ridge(at(k,a),at(k,c),.093);
      }
    }
    ridge(at(s,1),[s*(w/2+.24),h+.72,s*(b+.18)],.102);
    ridge(at(s,1),[s*w/2,h,0]);
    if(!peak){
      const a=[s*r,h+high,0],l=[s*r,h+high*.32,-b*.53],u=[s*r,h+high*.32,b*.53];
      sheet(g,a,l,u,a,cinnabar);
      for(const p of [l,u])ridge(a,p);
      ridge(l,u);
      ridge(a,[s*(r+.28),h+high+.236,0],.11);
    }
  }
  g.box(0,h+high,0,2*r+.11,.18,.21,gold);
  if(peak)cap(g,0,h+high,0);
  g.box(0,h-.104,0,w-1.09,.166,d-1.08,wood);
  g.box(0,h-.242,0,w-1.31,.16,d-1.31,green);
  for(const s of sides){
    g.box(0,h-.32,s*(b-.62),w-1.28,.046,.11,gold);
    g.box(0,h-.461,s*(b-.73),w-1.46,.206,.137,azure);
    for(let j=0;j<=n;j++){
      const x=(j/n-.5)*(w-1.68);
      g.box(x,h-.473,s*(b-.644),.144,.077,.058,j%3?gold:light);
    }
  }
}

function screens(g,w,h,n,closed=true){
  const span=w/n;
  for(let i=0;i<n;i++){
    if(!closed&&i===Math.floor(n/2))continue;
    const x=(i+.5)*span-w/2;
    g.box(x,h/2,0,span,h,.157,cinnabar);
    g.box(x,h*.588,.088,span-.2,h*.638,.055,0xe3c28b);
    for(let j=-3;j<=3;j++)g.box(x+j*span*.106,h*.59,.136,.045,h*.65,.057,wood);
    for(const t of [.27,.4,.805,.9])g.box(x,h*t,.15,span-.15,.057,.068,wood);
    g.box(x,h*.147,.092,span-.2,h*.185,.069,azure);
    g.box(x,h*.147,.14,span-.39,h*.116,.05,gold);
    g.box(x,h*.147,.171,span-.477,h*.091,.022,green);
  }
}
function column(g,x,z,h,y=0){
  post(g,x,z,h,y,cinnabar);
  for(const [v,w,d,c] of [[.69,.36,.35,azure],[.52,.54,.37,green],[.38,.77,.64,gold],[.26,1,.73,jade]])
    g.box(x,y+h-v,z,w,.115,d,c);
}
function rail(g,w,n,stone=true){
  const a=stone?cream:cinnabar,b=stone?ash:wood;
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*w;
    g.box(x,.474,0,.148,.948,.16,a);
    g.lathe(x,.94,0,[[0,.107],[.08,.112],[.184,.052]],a,5);
    if(i===n)break;
    const mid=x+w/n*.5;
    g.box(mid,.454,0,w/n-.103,.45,.097,a);
    for(const s of sides){
      g.box(mid,.46,s*.055,w/n-.253,.324,.025,b);
      g.box(mid,.46,s*.077,w/n-.317,.249,.023,a);
    }
  }
  for(const y of [.176,.795])g.box(0,y,0,w,.13,.146,a);
}
function steps(g,w,z,top,n){
  for(let i=0;i<n;i++){
    const y=top*(n-i)/n;
    g.box(0,y/2,z+i*.32,w,y,.33,i%2?0xc6b595:0xb6aa92);
    for(const s of sides)g.box(s*w/2,y/2,z+i*.32,.21,y+.23,.344,cream);
  }
  for(const s of sides)g.rod([s*w/2,top+.177,z-.15],[s*w/2,.25,z+(n-.5)*.32],.119,cream);
}

export function curtainWall(g){
  g.box(0,1.244,0,8,2.49,.47,wall);
  g.box(0,.375,0,8,.75,.565,ash);
  g.box(0,.779,0,8,.13,.617,cream);
  g.box(0,2.478,0,8,.176,.674,jade);
  for(const s of sides)sheet(g,[-4,2.57,.48*s],[4,2.57,.48*s],[4,2.94,0],[-4,2.94,0],ochre);
  g.box(0,2.965,0,8,.104,.167,gold);
}
export function portal(g){
  // Keep a genuine central passage between two screen returns.
  for(const s of sides){
    g.box(s*3.154,1.817,0,2.284,3.634,2.65,wall);
    for(const k of sides){
      g.place({x:s*3.15,z:k*1.363,yaw:k<0?Math.PI:0},()=>screens(g,2.17,3.72,1));
      for(const x of [2.061,4.27])column(g,s*x,k*1.509,4.577);
    }
  }
  g.box(0,3.757,0,8.59,.472,3.037,green);
  for(const s of sides)g.box(0,3.674,s*1.54,3.93,.082,.117,gold);
  crown(g,10.24,4.91,4.543,1.855);
}
export function arcade(g){
  // Four clear 3 m bays. The ends and the long axis are walkable.
  for(let i=-2;i<=2;i++)for(const s of sides)column(g,i*3,s*1.528,3.861);
  for(const s of sides){
    g.box(0,3.07,s*1.537,12,.257,.172,green);
    g.box(0,2.93,s*1.537,12,.05,.182,gold);
    for(let i=-1.5;i<=1.5;i++)g.box(i*3,3.075,s*1.638,1.34,.135,.034,azure);
  }
  crown(g,13.49,4.69,3.82,1.419,ochre);
}
export function damHouse(g){
  for(const s of sides)for(const k of sides)column(g,s*1.934,k*1.568,3.73);
  for(const s of sides){
    g.place({z:s*1.574},()=>rail(g,3.84,3,false));
    g.box(0,3.13,s*1.79,4.17,.245,.135,azure);
    g.box(0,-1.35,s*1.42,4.02,2.7,.47,ash);
    g.box(0,-.72,s*1.67,4.3,.164,.18,cream);
  }
  roof(g,0,3.72,0,5.58,4.91,.985,jade);
  crown(g,4.76,4.01,4.58,1.58);
}

// Recessed stone bays use a rounded reveal below a diamond panel.
function podium(g,w,d,h,n){
  g.box(0,h/2,0,w,h,d,ash);
  for(const y of [.136,h-.36,h-.104])g.box(0,y,0,w+.43,.212,d+.397,cream);
  for(const s of sides)g.place({yaw:s===1?0:Math.PI},()=>{
    for(let j=0;j<n;j++){
      const b=w/n,x=(j+.5)*b-w/2,z=d/2;
      g.box(x-b/2+.062,h/2,z,.2,h,.31,cream);
      g.box(x,h*.513,z+.03,b-.41,h-.936,.081,0x777971);
      if(j%2){
        g.box(x,h*.419,z+.079,b*.39,h*.41,.026,ink);
        g.oval(x,h*.623,z+.089,b*.195,.435,.023,ink,10);
      }else{
        const p=(t,r)=>[x+Math.cos(t)*r,h*.527+Math.sin(t)*1.22*r,z+.104];
        const a=Math.min(b*.31,h*.276);
        g.panel(p(0,a),p(Math.PI/2,a),p(Math.PI,a),p(-Math.PI/2,a),0xc9b68d);
        for(let i=0;i<4;i++)g.rod(p(i*Math.PI/2,a*.78),p((i+1)*Math.PI/2,a*.78),.043,ash,.043,4);
      }
    }
  });
}

function storey(g,y,w,d,h,n,tile){
  g.place({y},()=>{
    g.box(0,h*.44,0,w-.18,h*.88,d-.24,wall);
    for(const s of sides){
      g.place({z:s*d/2,yaw:s<0?Math.PI:0},()=>screens(g,w,h-.53,n));
      g.place({x:s*w/2,yaw:s*Math.PI/2},()=>screens(g,d,h-.54,3));
      for(let i=0;i<=n;i++)column(g,w*(i/n-.5),s*(d/2+.536),h);
    }
    crown(g,w+2.39,d+2.782,h,Math.max(1.573,h*.558),tile,n===3);
  });
}
export function greatHall(g){
  podium(g,18,9,2.31,7);
  steps(g,4.5,4.63,2.31,11);
  for(const s of sides)g.place({x:s*5.645,y:2.31,z:4.46},()=>rail(g,6.58,5));
  storey(g,2.31,15.74,6.37,4.647,7,jade);
  storey(g,7.94,10.91,5.07,3.564,5,ochre);
  for(const s of sides){
    g.box(0,7.636,s*3.598,12.797,.47,1.072,green);
    g.place({y:7.863,z:s*3.89},()=>rail(g,12.48,9,false));
  }
}
export function highTower(g){
  podium(g,9.121,8.38,9.81,3);
  for(const s of sides){
    g.place({z:4.126*s,y:9.81},()=>rail(g,9.152,7));
    g.place({x:4.56*s,y:9.81,yaw:Math.PI/2},()=>rail(g,8.344,6));
    g.box(0,6.63,0,9.26,.2,8.65,cream);
    for(const z of [-2.387,0,2.387]){
      g.rod([s*4.558,5.044,z],[s*4.642,5.044,z],.825,cream,.82,12);
      g.box(s*4.609,4.942,z,.097,1.073,1.041,ink);
    }
  }
  storey(g,9.811,7.048,5.746,3.817,3,jade);
  crown(g,6.92,6.11,15.091,2.144,ochre,true);
  g.place({x:6.831},()=>{
    podium(g,4.514,6.748,5.429,2);
    storey(g,5.43,3.448,4.827,3.095,3,ochre);
  });
}
export function lakeHouse(g){
  podium(g,6.84,5.43,3.021,3);
  storey(g,3.021,5.239,3.775,3.612,3,jade);
  crown(g,5.733,5.23,7.914,1.863,jade,true);
  for(const x of [-2,2])g.place({x,y:3.021,z:2.802},()=>rail(g,2.735,2));
}
export function paintedStair(g){steps(g,3.36,0,2.429,12);}
export function parapet(g){rail(g,5,4);}
export function wicket(g){
  for(const s of sides){
    g.box(2*s,1.368,0,.214,2.736,.23,wood);
    for(let i=0;i<14;i++)g.box((2.19+i*.232)*s,.971,0,.105,1.942,.151,wood);
    for(const y of [.28,1.57])g.box(3.721*s,y,0,3.434,.097,.105,wood);
  }
  roof(g,0,2.828,0,4.74,1.499,.68,0x8d7851);
}
