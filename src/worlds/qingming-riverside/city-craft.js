// Shared painted timber bays. Y is measured from the bank. Roof panels
// describe both faces, a bowed eave, hipped ends and raised corner ribs.
export const wood=0x864233,ink=0x403534,green=0x39675e,gold=0xd7a65c,
  stone=0x938978,plaster=0xe1cdab,tiles=0x50575a,sides=[-1,1];

export function sheet(g,a,b,c,d,tint,under=tint){
  g.panel(a,b,c,d,tint);
  g.panel(d,c,b,a,under);
}
export function roof(g,x,y,z,w,d,h,tint=tiles){
  const a=w/2,b=d/2,r=Math.max(.16,a-b*.82);
  const rib=(p,q,size=.048,c=ink)=>g.rod(p,q,size,c,size,5);
  for(const s of sides){
    const point=(u,t)=>[x+u*(r+(a-r)*t),y+h*(1-t)**1.75+.23*t*Math.abs(u)**5,z+s*t*b];
    for(const [i,j] of [[0,.52],[.52,1]]){
      const n=Math.ceil(w/.45);
      for(let k=0;k<n;k++){
        const u=2*k/n-1,v=2*(k+1)/n-1;
        sheet(g,point(u,i),point(v,i),point(v,j),point(u,j),tint,ink);
        if(k)rib(point(u,i),point(u,j),.022,0x747874);
        if(j===1)rib(point(u,1),point(v,1),.074);
      }
      for(const l of sides)rib(point(l,i),point(l,j),.084,0x797872);
      const flank=t=>[x+s*(r+(a-r)*t),y+h*(1-t)**1.75,z];
      for(const l of sides)sheet(g,flank(i),flank(j),[flank(j)[0],flank(j)[1]+.23*j,z+l*b*j],
        [flank(i)[0],flank(i)[1]+.23*i,z+l*b*i],tint,ink);
    }
    for(const l of sides){
      rib(point(l,1),[x+l*(a+.14),y+.48,z+s*(b+.1)],.064);
      rib(point(l,1),[x+l*a,y,z],.068);
    }
    rib(point(s,0),[x+s*(r+.21),y+h+.19,z],.091);
  }
  g.box(x,y+h,z,2*r+.06,.19,.21,0x696b65);
  g.box(x,y-.09,z,w-.56,.16,d-.56,ink);
  g.box(x,y-.2,z,w-.77,.14,d-.75,green);
}
export function post(g,x,z,h,y=0,c=wood){
  g.lathe(x,y,z,[[0,.219],[.19,.212],[.27,.15]],stone);
  g.rod([x,y+.22,z],[x,y+h,z],.128,c,.113,8);
  for(const [dy,w,d,col] of [[.55,.31,.32,gold],[.44,.43,.38,green],[.31,.68,.56,wood]]){
    g.box(x,y+h-dy,z,w,.129,d,col);
  }
}
export function gateway(g,x,z,width,h){
  for(const s of sides)post(g,x+s*width/2,z,h);
  g.box(x,h-.61,z,width+.61,.52,.32,wood);
  for(const u of [.38,.82])g.box(x,h-u,z,width+.74,.055,.36,gold);
  for(let i=-3;i<=3;i++)g.box(x+i*width*.119,h-.61,z,.224,.26,.34,green);
  roof(g,x,h,z,width+1.52,2.19,1.09);
}
export function rail(g,x,z,n,spacing,y=0,c=wood){
  for(let i=0;i<=n;i++){
    const px=x+i*spacing;
    g.box(px,y+.47,z,.123,.94,.123,c);
    g.lathe(px,y+.91,z,[[0,.098],[.093,.089],[.165,.01]],gold,5);
  }
  for(const dy of [.24,.71])g.box(x+n*spacing/2,y+dy,z,n*spacing,.09,.08,c);
}
