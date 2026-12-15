// The smaller comparison is built offline. No live density or LOD switch.
export const marketDensity = 'B';
const E=Math.PI/2,W=-E,N=Math.PI,S=0;
const dyes=[0xfff4d6,0xdfefed,0xfaddc3,0xdae5c1,0xfafafa,0xceceeb];

export function marketLayout(density=marketDensity,firstId=96){
  const actors=[],items=[];
  let zone,slot=0;
  function person(look,x,z,yaw,size=1,motion=false,extra=false){
    // Keep all common positions, dyes and proportions identical across trials.
    const serial=slot++;
    if(extra&&density==='A')return;
    const kind=motion?'semi':'static';
    actors.push({zone,role:zone,region:'R2b',id:firstId+actors.length,serial,kind,look,x,z,yaw,
      scale:[size*(.91+serial%5*.035),size,size],tint:dyes[serial%dyes.length]});
  }
  const crowd=(look,x,z,yaw,size,motion)=>person(look,x,z,yaw,size,motion,true);
  function stock(key,x,z,width,depth,yaw=0,scale=1){
    items.push({zone,key,x,z,width:width*scale,depth:depth*scale,yaw,scale});
  }

  // 08. The shoulders between neighboring roof bays have different depths.
  // Salespeople work from the side of a counter, buyers lean in from the aisle.
  zone='bridge';
  for(const [side,positions] of [
    [-1,[-14.14,-10.46,-6.91,-3.25,.53,4.12,7.74,11.27]],
    [ 1,[-12.78,-9.18,-5.44,-1.96,1.75,5.34,9.1,12.63]],
  ]){
    positions.forEach((z,i)=>{
      const offset=side<0?i:i+3;
      const looks=['plum','rust','indigo','sage','carrier','vendor','sackman'];
      const along=offset%2?1:-1;
      person(looks[offset%looks.length],side*(2.78+.24*Math.cos(offset*2)),z,
        Math.atan2(-side*.86,along),.9+.031*(offset%4),offset===2||offset===7,i%3===1);
      if(offset%3===0)crowd('child',side*3.76,z+.035,-side*E,.7);
    });
  }
  // Stand clear of the central 3.6 m lane and the two moving tracks.
  for(const [side,index,look,offset] of [
    [-1,0,'straw',.1],[-1,2,'buyer',-.13],[-1,3,'sage',.15],[-1,5,'rust',-.24],
    [-1,6,'plum',.1],[-1,8,'buyer',.18],[1,0,'plum',.21],[1,1,'buyer',-.1],
    [1,4,'sage',.18],[1,6,'indigo',-.09],[1,7,'buyer',.02],[1,8,'rust',-.08],
  ]){
    const z=-16+index*3.65+(side>0?1.35:0);
    person(look,side*(look==='buyer'?2.144:2.232),z+offset,side*E+offset,.92,false,index%3!==0);
  }
  person('porter',-2.81,18.62,N,.91);
  person('boxes',2.61,-18.21,.12,.92);
  crowd('banner',3.18,16.52,-2.93,.83);
  crowd('indigo',2.21,17.29,2.46,.94);
  crowd('carrier',-2.62,-18.72,.23,.96);
  crowd('rust',-3.52,-19.22,.94,.87);
  stock('fruit',3.36,-16.36,.56,.56,.21,.85);
  stock('jar',-3.72,15.79,.53,.53,0,.77);
  stock('pair',-2.74,15.92,1.04,.45,-.04,.87);

  // 09 lower right. The two umbrellas share a lane, but serve different groups.
  zone='tea';
  stock('tea',-25.12,28.25,1.83,.94,.055);
  stock('snacks',-21.39,28.04,1.58,.86,-.08);
  stock('mat',-29.72,27.32,1.52,.92,.04);
  person('diner',-26.64,28.33,E,.97,true);
  person('bench',-23.59,28.26,W,.94);
  person('vendor',-25.21,29.49,N,1.02);
  person('sage',-21.56,29.04,3.01,.99,true);
  person('buyer',-20.03,27.69,-1.32,.94);
  crowd('child',-19.63,27.17,-1.04,.7);
  crowd('sitter',-22.72,27.83,1.45,.94);
  crowd('rust',-24.92,26.98,-.38,.92);
  crowd('diner',-29.69,28.37,N,.93);
  person('bench',-30.96,27.21,E,.93);
  crowd('plum',-28.62,26.75,-1.05);
  stock('wares',-34.73,28.27,1.94,.82,.05);
  person('vendor',-34.84,29.29,N,1.01);
  crowd('sackman',-33.29,27.91,-1.29,.95);
  stock('bound',-36.86,28.73,1.09,1.09,.36,.89);
  person('porter',-41.73,26.76,1.55,.93);

  zone='near';
  stock('flowerCart',-8.66,26.25,1.48,2.69,E);
  person('push',-10.45,26.29,E,.96);
  crowd('child',-8.75,27.52,2.87,.68);
  person('buyer',-10.47,25.08,-.91,.97,true);
  crowd('plum',-13.89,26.57,1.89,.96);
  stock('fruit',-13.56,25.51,.55,.55);
  stock('hoop',-15.82,28.34,1.3,.86,-.42);
  person('crate',-14.36,28.51,-1.88,.95);
  person('boxes',-4.03,26.15,1.68,.95);
  person('vendor',-4.99,28.6,-1.56,.92);
  crowd('child',-5.65,27.42,-.27,.73);
  crowd('straw',-7.59,27.52,.18,.93);
  // Staggered queue next to the entry. Keep Q01 and the high C2 overlook open.
  person('rust',-5.01,21.93,-1.11,1,true);
  crowd('indigo',-5.84,21.98,1.83,.98);
  crowd('plum',-4.02,22.36,-1.51,.94);
  person('buyer',-3.28,21.87,-1.86,.96);
  crowd('carrier',-2.4,22.24,2.9,.96);

  zone='silk';
  stock('rolls',9.87,26.46,1.73,.74,-.04);
  stock('bannerStand',11.16,26.72,.41,.41,-.22);
  stock('mat',14.98,27.29,1.52,.92,.18);
  person('vendor',9.82,27.48,N,.98);
  person('buyer',9.68,25.47,.07,.96,true);
  crowd('child',10.34,25.27,-.31,.71);
  crowd('sage',5.84,26.41,1.73,.99);
  person('bench',14.99,28.35,N,.98);
  crowd('diner',13.71,27.19,1.36,.94);
  person('rust',12.36,27.05,-.02,.94);
  person('porter',5.32,25.38,-1.55,.97);
  crowd('indigo',3.51,22.65,-.83,.96);
  person('sackman',2.62,22.49,1.95,.93);
  crowd('straw',4.49,22.51,-1.48,1.02);
  stock('cartload',20.66,26.81,1.63,2.96,W,.91);
  person('push',22.37,26.77,W,.94);
  stock('barrels',26.93,26.08,1.38,.83,.04);
  crowd('vendor',23.64,25.46,1.2,.95);
  stock('reeds',29.27,28.13,2.65,.96,.23);
  crowd('boxes',31.3,26.64,-1.49,.94);

  // Shore-side handoffs occupy pockets outside the movers' double tracks.
  zone='pier';
  stock('skid',15.01,14.47,1.98,1.22,.07);
  stock('rope',19.04,14.23,.86,.78,.2);
  stock('bound',20.25,14.29,1.09,1.09,.32,.84);
  stock('fruit',21.3,14.18,.55,.55);
  person('crate',16.66,14.92,-1.83,.92);
  person('haul',18.13,12.16,-2.73,.92);
  crowd('sackman',19.48,15.44,-1.32,1.01);
  crowd('carrier',14.47,15.83,2.64,.97);
  person('sage',8.49,14.1,-2.03,.94);
  crowd('child',7.68,13.96,2.96,.71);
  person('indigo',-6.17,14.14,2.63,.97);
  crowd('child',-5.31,13.97,2.31,.7);
  crowd('flyer',-7.08,14.39,2.39,.94);

  zone='west';
  stock('rope',-20.36,-14.17,.88,.82);
  stock('reeds',-23.62,-14.42,2.67,.97,.15);
  person('haul',-19.61,-11.89,-.46,.92);
  person('sackman',-21.57,-14.58,.94,.91);
  crowd('porter',-26.79,-14.54,1.53,.89);
  stock('earthenware',-13.62,-21.71,1.84,.85,.11);
  person('vendor',-13.54,-22.81,.04,.94);
  person('buyer',-13.53,-20.71,N,.94,true);
  crowd('rust',-15.85,-20.62,-1.2,.93);
  crowd('child',-14.74,-20.68,2.73,.67);
  person('plum',-10.32,-22.63,1.68,.94);
  person('boxes',-6.87,-21.58,1.37,.96);
  crowd('straw',-7.56,-20.53,-2.56,1.01);
  person('sage',-4.11,-22.13,2.3,.99);
  crowd('child',-3.34,-22.4,2.58,.69);
  stock('cartload',-28.55,-20.57,1.63,2.96,-1.64,.95);
  crowd('push',-26.79,-20.42,-1.64,.93);

  zone='far';
  person('rust',3.16,-22.93,1.12,.99,true);
  crowd('indigo',4.05,-22.54,-2.1,.95);
  person('plum',5.25,-21.98,1.15,.92);
  crowd('carrier',6.45,-21.89,-1.48,.96);
  crowd('buyer',9.34,-21.31,-1.79,.92);
  stock('awning',14.1,-20.88,1.94,.68,.04);
  person('vendor',14.14,-21.84,.19,.97);
  person('bench',12.84,-20.12,1.63,.91);
  person('buyer',14.32,-19.27,3.07,.92,true);
  crowd('plum',13.44,-19.37,2.47,.89);
  crowd('child',15.03,-19.44,-2.63,.69);
  person('crate',17.29,-21.44,-1.43,.97);
  stock('barrels',18.61,-21.49,1.38,.83,-.06);
  crowd('indigo',19.47,-20.34,1.98,.96);
  person('sackman',22.91,-20.83,-1.53,.95);
  crowd('porter',25.32,-21.62,1.59,.93);
  stock('bound',24.59,-20.16,1.08,1.08,.31,.9);
  // Two groups share a view of the boat. Keep the diagonal approach to the quay open.
  for(const [i,[x,z]] of [[5.42,-14.07],[6.26,-13.84],[7.09,-14.04],[5.8,-14.84],
    [6.76,-14.79],[7.73,-14.52],[11.76,-13.85],[12.57,-14.27]].entries()){
    person(['straw','child','rust','indigo','plum','sage','carrier','flyer'][i],x,z,
      Math.atan2(-6-x,15),i===1?.67:.94+i*.01,i===2,i%2===1);
  }
  zone='bend';
  stock('buffalo',33.68,-20.44,1.17,3.19,-1.61,.91);
  person('sage',31.72,-20.12,-1.65,.98);
  crowd('child',32.42,-19.36,-1.74,.7);
  stock('bound',38.16,-20.14,1.1,1.1,.05);
  stock('pair',39.48,-20.37,1.04,.45,.32);
  person('sackman',38.88,-21.31,-.23,.97);
  crowd('bench',40.59,-20.5,-1.41,.91);
  crowd('porter',46.57,-20.83,1.55,.94);

  // Hull-local coordinates. The three original cargo crew and the boatman
  // on the smaller boat are retained in the prototype meshes.
  zone='cargo';
  person('boatman',-1.58,1.26,1.31,.86);
  person('boatman',.84,1.28,1.34,.85);
  crowd('boatman',-.83,-1.25,-1.56,.83);
  crowd('carrier',2.02,.77,-.89,.83);
  zone='skiff';
  person('boatman',2.22,-.06,-1.65,.75);
  return {actors,items};
}
