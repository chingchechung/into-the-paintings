import { basket } from './village-props.js';
import { deckY, riverCraft, towLine } from './riverside-layout.js';
import { coil, quayGoods } from './quay-goods.js';

const rope=0x714b2f,pine=0xa27345,straw=0xd7b373,ink=0x493731,cloth=0x4b6672;
const sides=[-1,1];

function canvas(g,a,b,c,d,color){
  g.panel(a,b,c,d,color);
  g.panel(d,c,b,a,color);
}

// Horizontal battens, a stepped edge and slanting top follow the raised
// sail in 05. The other masts have furled canvas to keep sightlines open.
function mast(g,x,height,spread,raised){
  g.rod([x,.502,0],[x,height,0],.099,ink,.037,8);
  g.rod([x,height-.34,0],[x-1.286,height-.23,.109],.029,rope);
  canvas(g,[x-.19,height-.335,0],[x-1.27,height-.25,.1],[x-1.09,height-.389,.1],[x-.209,height-.61,0],0xa2362a);
  for(const side of sides){
    g.rod([x,height-.83,0],[side*spread,.698,.437*side],.014,rope,.016,4);
    g.rod([x,height-1.13,0],[x+.09*side,.59,side*1.031],.013,ink,.013,4);
  }
  if(raised){
    const point=(i,right)=>{
      const t=i/9;
      const dx=right?1.03+.14*t:-2.09-1.21*t;
      return [x+dx,2.48+4.64*t-(right?.778*t:0),.169*dx-.18+(i%2?.155:0)];
    };
    for(let i=0;i<=9;i++){
      const a=point(i,false),b=point(i,true);
      if(i)canvas(g,point(i-1,false),point(i-1,true),b,a,i%2?0xc29b64:0xd7b57e);
      g.rod(a,b,.04,rope,.026,5);
      if(i)g.rod(point(i-1,false),a,.019,rope);
    }
    g.rod([x,7.653,0],point(9,false),.013,rope);
  }else{
    g.rod([x-1.241,height*.61,0],[x+1.241,height*.59,0],.052,pine);
    for(let i=-2;i<=2;i++)g.oval(x+i*.415,height*.6-.127,0,.31,.133,.131,straw,6);
  }
}

function rails(g,length,width){
  const outline=[[-.5,.22],[-.4,.62],[-.27,.94],[0,1],[.26,.94],[.4,.62],[.5,.16]];
  // The accepted hull slopes down toward the center. Lay planks across
  // the bilge so crew, casks and bundles share one finished deck datum.
  for(let i=1;i<25;i++){
    const u=i/26-.5;
    const next=outline.findIndex(([t])=>t>=u);
    const [a,f]=outline[next-1],[b,h]=outline[next];
    const beam=f+(h-f)*(u-a)/(b-a);
    g.box(u*length,deckY-.078,0,length/26,.156,beam*width*.931,i%3?pine:0x986439);
  }
  for(const side of sides){
    const p=(i,lift)=>{
      const [dx,f]=outline[i];
      return [dx*length,.54+.24*(1-f)+lift,f*width*.5*side];
    };
    for(let i=0;i<outline.length;i++){
      if(i)for(const h of [-.205,.015,.314])g.rod(p(i-1,h),p(i,h),h===.015?.048:.029,h<0?pine:ink,.029,5);
      g.rod(p(i,0),p(i,.34),.039,pine);
    }
  }
}
function awning(g,x,w,depth){
  for(const s of sides)for(const t of sides){
    g.rod([x+w*.47*s,.563,t*depth*.455],[x+w*.47*s,1.836,t*depth*.455],.062,ink);
  }
  for(let i=-4;i<=4;i++){
    const dz=i*depth/8;
    g.box(x,2.279-.029*i*i,dz,w+.23,.094,depth*.13,i%2?pine:straw);
  }
  for(const s of sides)g.box(x,1.728,depth*.5*s,w,.187,.056,cloth);
}
export function fitVessel(g,index){
  const {x,z,length,width}=riverCraft[index];
  g.place({x,z},p=>{
    rails(p,length,width);
    if(index===0){
      mast(p,-.663,8.522,4.1,true);
      coil(p,2.5,.935,-.23,.28);
      p.place({x:-.84,y:deckY,z:-.33,scale:.84},quayGoods.hoop);
      p.place({x:1.245,y:deckY,z:.1,scale:.69},quayGoods.barrels);
      p.rod([-3.92,1.522,.32],[-4.84,.016,2.344],.031,pine,.048);
      for(const dx of [-3.161,-2.389,-1.617]){
        p.rod([dx,.993,1.231],[dx-.989,.03,2.52],.027,pine,.043);
      }
    }else if(index===1){
      mast(p,-.237,4.37,2.47,false);
      p.place({x:.551,y:deckY,z:.122,scale:.62},quayGoods.jar);
    }else if(index===2){
      mast(p,-1.537,5.124,2.89,false);
      p.place({x:.62,y:deckY,z:.11,scale:.62},quayGoods.hoop);
      coil(p,1.92,.935,-.29,.247);
    }else{
      mast(p,-1.914,7.58,4.31,false);
      mast(p,1.173,6.636,4.12,false);
      awning(p,3.416,2.039,1.369);
      p.box(0,.851,-.146,4.64,.549,1.823,pine);
      for(let i=0;i<6;i++)p.box(0,.743+i*.088,.781,4.647,.029,.069,rope);
      for(let i=-2;i<=2;i++){
        p.place({x:i*.839,y:1.125,z:-.154,scale:.861,yaw:.02*i},quayGoods.sack);
      }
      for(const side of sides){
        p.rod([-2.45,1.379,side*.644],[2.42,1.367,side*.644],.074,straw);
        p.rod([4.55,.967,side*.72],[4.55,.061,side*.82],.025,ink);
      }
      coil(p,-3.242,deckY,-.438,.28);
    }
  });
}

// The temporary shelter, drying cloth, cooking group and long poles belong
// to a parallel-log raft, separate from the moving boat system.
export function raft(g){
  g.place({x:-102.53,z:9.34},p=>{
    for(let i=-9;i<=9;i++){
      const len=4.721+.14*Math.sin(i*1.55);
      p.rod([-len,.146,i*.244],[len+.121,.146,i*.244],.137,i%3?pine:straw,.125,7);
    }
    for(const x of [-3.938,-2.449,1.918,3.879]){
      p.rod([x,.265,-2.31],[x,.265,2.328],.048,ink);
    }
    for(let j=-4;j<=4;j++)p.box(.068,.305,j*.419,4.37,.045,.401,0xb58a55);
    for(const s of sides){
      for(const t of sides)p.rod([1.98*s,.28,1.6*t],[1.98*s,2.313,1.6*t],.052,rope);
      p.rod([-2.256,2.094,1.603*s],[2.188,2.094,1.603*s],.054,ink);
    }
    for(let i=-5;i<=5;i++){
      const h=2.259+.021*Math.cos(i);
      p.box(i*.391,h,0,.41,.082,3.614,i%3?straw:0xb1894d);
      p.box(i*.391,h-.084,1.813,.399,.218+.058*Math.sin(i),.033,0xb99053);
    }
    p.box(1.611,1.035,-.241,.081,1.488,2.605,0xad8a50);
    for(const [x,h,c] of [[.853,.775,cloth],[.143,.523,0xd4cdaf],[-1.349,.614,0xa45d41]]){
      p.box(x,2.144-h*.5,1.62,.449,h,.049,c);
    }
    p.place({x:-2.347,y:.282,z:1.185,scale:.83},quayGoods.jar);
    p.place({x:-1.363,y:.331,z:-.85},quayGoods.barrels);
    p.place({x:.698,y:.331,z:.38},quayGoods.hoop);
    p.place({x:3.59,y:.284,z:-.969,scale:.676},quayGoods.reeds);
    coil(p,3.382,.304,1.318,.427);
    for(let i=0;i<3;i++)p.rod([1.867,.416,-1.48+i*.128],[6.08,.093,-1.619+i*.153],.044,pine);
  });
}

export function rigging(g){
  // Working line from the bow to the timber tripod. Keep the open dock
  // center and its head free. Only the adjacent water carries the sling.
  g.rod([-119.37,.979,8.17],[-115.02,3.006,9.29],.029,rope);
  g.rod([-115.02,3.006,9.29],[-114.69,2.089,9.47],.021,rope);
  g.rod([-117.033,2.063,8.766],[-117.033,1.602,8.766],.028,rope);
  for(const side of sides)g.rod([-117.033,1.631,8.766],[-117.033,1.242,8.766+side*.271],.016,rope);
  g.rod([-111.81,2.447,9.035],[-113.913,2.59,9.29],.016,rope);
  g.rod([-113.913,2.59,9.29],[-114.551,2.633,9.29],.016,rope);
  basket(g,-117.033,.88,8.766,.291);
}
export function towRope(g){
  const {x,z,step,count}=towLine;
  const h=2.26;
  g.rod([-138.237,4.062,-8.8],[-123,2.707,-11.668],.026,rope);
  g.rod([-123,2.707,-11.668],[x,h,z-.205],.026,rope);
  g.rod([x,h,z-.205],[x+(count-1)*step+.951,h,z-.205],.026,rope);
}
