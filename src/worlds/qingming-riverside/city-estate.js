import {wood,ink,green,gold,stone,plaster,tiles,sides,roof,gateway,rail,post,sheet} from './city-craft.js';

// One bay has a framed paper window, a pierced transom and a baseboard.
// The centre leaf on the principal floor is a darker pair of closed doors.
function bay(g,x,y,z,w,h,door){
  g.box(x,y+h*.5,z,w,h,.154,wood);
  const sill=door?.16:.71;
  g.box(x,y+(h+sill)*.5,z+.084,w-.217,h-sill-.14,.096,door?ink:0x806a4b);
  for(const s of sides){
    const a=x+s*w*.225;
    g.box(a,y+.5+sill*.53,z+.152,w*.4,.74,.07,door?wood:0xab744b);
    g.box(a,y+1.82,z+.144,w*.4,1.15,.061,door?0x77422c:0xe8cb93);
    for(let i=-1;i<=1;i++)g.box(a+i*w*.113,y+1.821,z+.192,.036,1.19,.045,ink);
    if(door)g.oval(x+s*.117,y+1.064,z+.226,.047,.069,.041,gold,6);
  }
  for(const v of [1.22,1.42,2.17,2.43])g.box(x,y+v,z+.205,w-.16,.048,.044,wood);
  g.box(x,y+2.68,z+.128,w,.312,.187,green);
  for(let i=-2;i<=2;i++)g.box(x+i*w*.159,y+2.68,z+.23,w*.103,.099,.05,gold);
}
// A recessed-looking octagonal wooden grille on plaster. This is an
// opaque screen, so the adjacent wall keeps its original solid obstacle.
function grille(g,x,y,z,yaw){
  g.place({x,y,z,yaw},()=>{
    g.box(0,0,0,1.456,1.456,.057,0xb3a080);
    g.box(0,0,.037,1.272,1.272,.064,0x413731);
    for(const s of sides){
      g.box(0,s*.646,.064,1.377,.097,.107,green);
      g.box(s*.646,0,.064,.097,1.24,.107,green);
      g.box(0,s*.534,.084,1.14,.037,.061,gold);
      g.box(s*.534,0,.084,.037,1.14,.061,gold);
    }
    for(let i=0;i<8;i++){
      const pt=j=>[.51*Math.cos((j+.5)*Math.PI/4),.51*Math.sin((j+.5)*Math.PI/4),.105];
      g.rod(pt(i),pt(i+1),.036,0xc98851,.036,5);
    }
    for(const v of [-.314,0,.314]){
      g.box(v,0,.1,.032,1.06,.041,0xd0a460);
      g.box(0,v,.1,1.06,.032,.041,0xd0a460);
    }
    g.box(0,-.756,0,1.65,.096,.261,stone);
  });
}
function hall(g,x,z,count,depth,levels,yaw=0){
  const span=2.13,w=count*span;
  g.place({x,z,yaw},()=>{
    g.box(0,.174,0,w+.86,.348,depth+.93,stone);
    g.box(0,.35,0,w+1.01,.123,depth+1.08,0xc9baa2);
    for(let j=0;j<levels;j++){
      const y=.411+3.62*j,d=depth-.42*j;
      g.box(0,y+1.58,0,w,3.16,d,plaster);
      g.box(0,y+.26,0,w+.061,.52,d+.063,0xa69b83);
      for(const s of sides)g.place({yaw:s===1?0:Math.PI},()=>{
        for(let i=0;i<count;i++)bay(g,(i+.5-count/2)*span,y,d/2,span,3.12,!j&&i===(count-1)/2);
        for(let i=0;i<=count;i++)post(g,(i-count/2)*span,d/2+.246,3.39,y);
        if(j)rail(g,-w/2,d/2+.59,count*2,span/2,y);
      });
      for(const s of sides){
        grille(g,s*(w/2+.009),y+1.67,0,s*Math.PI/2);
        for(const side of sides)g.box(s*(w/2+.013),y+1.61,side*(d/2-.074),.11,3.19,.15,wood);
      }
      if(j+1===levels)roof(g,0,y+3.36,0,w+2.2,d+2.21,count===5?1.91:1.49);
      else{
        g.box(0,y+3.236,0,w+1.76,.235,d+1.78,ink);
        g.box(0,y+3.463,0,w+1.9,.219,d+1.96,tiles);
        for(const s of sides)for(let i=-19;i<=19;i++)
          g.box(i*.316,y+3.589,s*(d/2+.47),.058,.077,1.11,0x69716b);
      }
    }
    for(let i=0;i<2;i++)g.box(0,.068*(2-i),depth/2+.745+i*.34,2.38,.136*(2-i),.34,stone);
  });
}

function wall(g,x,z,w,h=2.87,yaw=0){
  g.place({x,z,yaw},()=>{
    g.box(0,h/2,0,w,h,.32,plaster);
    g.box(0,.26,0,w,.52,.4,stone);
    g.box(0,h,0,w,.19,.59,tiles);
    g.box(0,h+.145,0,w,.126,.22,ink);
    const n=Math.ceil(w/3.72);
    for(let i=1;i<n;i++)g.box(w*(i/n-.5),h*.5,0,.24,h,.376,0xcfbb99);
  });
}
function moon(g){
  // A continuous circular reveal, clipped by the paving at its feet.
  const r=1.832,cy=1.438,w=2.28,point=(a,z)=>[244+r*Math.cos(a),Math.max(0,cy+r*Math.sin(a)),z];
  const corner=Math.atan2(3.74-cy,w);
  const ends=[-Math.asin(cy/r),corner,Math.PI-corner,Math.PI+Math.asin(cy/r)];
  for(let band=0;band<3;band++){
    for(let i=0;i<10;i++){
      const theta=j=>ends[band]+(ends[band+1]-ends[band])*j/10;
      const outside=(j,z)=>{
        const [x,y]=point(theta(j),z);
        const factor=band===1?(3.74-cy)/(y-cy):w/Math.abs(x-244);
        return [244+(x-244)*factor,Math.max(0,cy+(y-cy)*factor),z];
      };
      const a=theta(i),b=theta(i+1);
      for(const z of [-61.16,-60.84]){
        sheet(g,point(a,z),point(b,z),outside(i+1,z),outside(i,z),plaster);
        g.rod(point(a,z),point(b,z),.103,tiles);
      }
      sheet(g,point(a,-61.16),point(a,-60.84),point(b,-60.84),point(b,-61.16),stone);
    }
  }
  g.box(244,3.74,-61,4.56,.19,.59,tiles);
  g.box(244,3.885,-61,4.56,.126,.22,ink);
}

function pine(g){
  g.rod([0,0,0],[.25,2.83,.079],.203,ink,.121);
  for(let i=0;i<7;i++){
    const a=i*2.41,u=1.21-.115*i,h=1.92+.394*i;
    const x=.25+Math.cos(a)*u,z=Math.sin(a)*u;
    g.rod([.19,Math.min(2.81,h-.63),0],[x,h,z],.11,ink,.048);
    g.oval(x,h,z,.694+u*.33,.5,.735,i%2?0x446453:0x61764f,7);
    g.oval(x-.12,h+.25,z,.643,.368,.541,i%2?0x647c56:0x80884e,6);
  }
}
function crag(g){
  for(let j=0;j<5;j++){
    const x=.425*Math.sin(2.22*j),z=.346*Math.cos(2.22*j),h=.94+.361*(j%4);
    g.lathe(x,0,z,[[0,.321],[h*.42,.31,.26,.133],[h*.75,.212,.19,.04],[h,.109,.076,-.16]],
      [0x7b7870,0x65706b,0x94927e][j%3],6,.12);
  }
}
function pond(g){
  g.box(236.82,.045,-73.39,5.08,.09,5.7,0x548486);
  for(const s of sides){
    g.box(236.82,.133,-73.39+2.89*s,5.42,.266,.258,stone);
    g.box(236.82+2.576*s,.133,-73.39,.264,.266,5.76,stone);
  }
  for(let i=0;i<27;i++){
    const x=236.78+2.025*Math.sin(i*4.79),z=-73.37+2.29*Math.cos(i*1.865);
    g.lathe(x,.103,z,[[0,.158,.135],[.025,.192,.149]],i%2?0x628251:0x819b5f,7);
    if(i%4===0){
      g.rod([x,.126,z],[x,.36,z],.012,green);
      for(let j=0;j<6;j++)g.oval(x+.047*Math.cos(j),.359,z+.047*Math.sin(j),.047,.084,.048,0xf3b0a4,5);
    }
  }
}

export function estate(sector){
  sector('threshold',233,({decor,block,person,item})=>{
    decor(g=>{
      g.box(243.5,-.045,-65,29,.11,28,0xb1a885);
      g.box(233,-.022,-48.86,3.31,.096,14.23,0xbab197);
      g.box(243.66,-.013,-56.61,25.87,.085,6.24,0xc9b993);
      g.box(244,-.019,-65.58,3.29,.107,13.67,0xbab19a);
      for(const [x,z,w,yaw,h] of [[230.21,-51.3,1.9,0,2.9],[246.39,-51.3,22.68,0,2.9],
        [229.26,-65,27.46,Math.PI/2,3.12],[257.74,-65,27.46,Math.PI/2,3.12],
        [243.5,-78.73,28.61,0,3.1],[237.82,-61,7.8,0,3.74],[252.01,-61,11.46,0,3.74]]){
        wall(g,x,z,w,h,yaw);
        block('wall',x,z,w,.4,yaw);
      }
      moon(g);
      for(const x of [237.95,250.33,254.98])grille(g,x,1.76,-60.83,0);
      for(const x of [239.5,244.3,249.1])grille(g,x,1.52,-51.474,Math.PI);
      for(const s of sides){
        g.box(244+1.42*s,.036,-65.69,.043,.014,13.22,stone);
        g.box(244+1.63*s,.037,-65.69,.071,.016,13.22,stone);
      }
      for(let i=0;i<11;i++)g.box(235.7+i*1.21,.029,-56.66,.021,.004,5.92,0xafa083);
      for(const z of [-58.6,-57.32,-56.04,-54.76])g.box(241.6,.029,z,12.9,.004,.022,0xafa083);
      for(const x of [242.24,245.76])block('rim',x,-61,1.25,.45);
      gateway(g,233,-51.32,3.74,5.16);
      for(const s of sides){
        const x=233+2.97*s;
        gateway(g,x,-51.32,2.14,3.43);
        post(g,233+s*1.96,-50.31,6.35,0,0x9e5134);
        block('standard',233+s*1.96,-50.31,.44,.44);
        g.lathe(233+s*1.96,6.35,-50.31,[[0,.13],[.186,.214],[.462,.045]],gold);
        g.box(233+s*1.67,1.71,-51.32,.39,3.42,.23,wood);
        block('leaf',233+s*1.67,-51.32,.48,.39);
      }
      for(const s of sides)g.box(233+s*.72,4.227,-51.32,.104,.675,.119,wood);
      g.box(233,3.94,-51.32,2.1,.673,.22,gold);
      g.box(233,3.94,-51.32,1.97,.563,.244,green);
      for(let i=0;i<5;i++)g.box(244,.036,-60.44-2.11*i,3.24,.008,.061,stone);
    });
    item('pine',238.81,-53.97,.49,.5,0,pine);
    item('pine',250.39,-58.93,.49,.5,2,pine);
    item('crag',249.02,-59.45,1.43,1.28,0,crag);
    person('indigo',235.29,-49.28,-.72);
    person('sage',236.19,-53.74,-1.27);
    person('plum',241.33,-58.97,.3);
    person('child',242.41,-58.4,-1.68,.71);
    person('crate',249.28,-53.22,-1.943);
    item('basket',254.76,-53.02,.56,.56);
    item('jar',255.47,-53.16,.66,.66);
  });
  sector('gallery',232,({decor,block,person,item})=>{
    decor(g=>{
      g.box(231.9,-.02,-67,3.47,.095,20.13,0xb3a792);
      roof(g,231.9,3.59,-57.24,4.52,2.56,.87);
      g.place({x:231.9,z:-67.54,yaw:Math.PI/2},()=>roof(g,0,3.26,0,20.74,3.89,.827));
      for(let i=0;i<6;i++){
        const z=-58.965-i*3.21;
        grille(g,229.433,1.58,z,Math.PI/2);
        g.box(231.9,2.825,z,2.986,.147,.146,wood);
        g.box(231.9,2.733,z,2.641,.041,.119,gold);
        g.box(231.9,.028,z,2.745,.008,.032,stone);
      }
      for(const x of [230.51,233.29]){
        g.box(x,2.993,-67.075,.22,.211,19.61,wood);
        for(let i=0;i<=6;i++){
          const z=-57.36-3.21*i;
          post(g,x,z,3.21);
          block('column',x,z,.44,.44);
          if(i<6&&(x<231||[1,3,5].includes(i))){
            g.place({x,z,yaw:Math.PI/2},()=>rail(g,0,0,3,1.07));
            block('rail',x,z-1.605,.16,3.21);
          }
        }
      }
      for(const x of [235.89,239.63])for(const z of [-63.7,-67.36]){
        post(g,x,z,3.54);
        block('column',x,z,.44,.44);
      }
      roof(g,237.76,3.54,-65.53,5.52,5.48,1.82);
      rail(g,235.89,-67.36,4,.935);
      block('rail',237.76,-67.36,3.74,.17);
      pond(g);
      block('lotus',236.82,-73.39,5.42,6.04);
    });
    item('pine',238.68,-77.53,.5,.5,2,pine);
    item('crag',235.01,-77.53,1.46,1.28,1,crag);
    item('innTable',237.76,-65.51,1.72,.83);
    person('bench',236.43,-65.51,Math.PI/2);
    person('diner',239.1,-65.51,-Math.PI/2);
    person('rust',234.83,-69.68,2.65);
  });
  sector('halls',248,({decor,block,person,item})=>{
    decor(g=>{
      hall(g,245.5,-74.59,5,5.04,2);
      block('hall',245.5,-74.59,11.65,6.12);
      block('steps',245.5,-71.15,2.38,.91);
      hall(g,253.41,-65.86,3,4.29,1,-Math.PI/2);
      block('wing',253.41,-65.86,5.37,7.4);
      block('steps',250.31,-65.86,.91,2.38);
      hall(g,252.89,-55.88,3,3.45,1,Math.PI);
      block('forehall',252.89,-55.88,7.4,4.53);
      block('steps',252.89,-58.56,2.38,.87);
    });
    item('crag',254.29,-75.71,1.51,1.32,2,crag);
    item('pine',255.62,-74.52,.5,.5,-1,pine);
    item('pine',241.37,-64.28,.48,.48,.73,pine);
    person('plum',248.82,-69.21,-.673);
    person('sage',247.72,-68.94,2.66);
    person('straw',254,-73.12,-1.45);
    person('bearer',248.08,-63.62,-1.83);
  });
}
