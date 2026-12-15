// Source motifs are not surveyed positions. X increases toward Rainbow Bridge.
// A single ledger serves placement, fixed obstacles, labels and the plan.
export const deckY=.64;
export const riverCraft=[
  {x:-124,z:8.1,length:9.4,width:2.9,covered:true},
  {x:-138,z:-8.8,length:6.3,width:2.3,covered:false},
  {x:-92,z:0,length:7.3,width:2.36,covered:true},
  {x:-82,z:8.6,length:10.1,width:3.18,covered:false},
];
const half=Math.PI/2;
export const towLine={x:-110,z:-14.74,step:1.32,count:6};

export function riversideLayout(firstId=0){
  const actors=[],items=[];
  let zone;
  function person(look,x,z,yaw,scale=1,semi=false,y=1.2){
    const id=firstId+actors.length;
    actors.push({id,region:'R2a',role:zone,zone,look,x,y,z,yaw,kind:semi?'semi':'static',
      tint:[0xfbe4c1,0xd8e9ef,0xfff9ee,0xdad7c2,0xf1e4de][id%5],
      scale:[scale*(.94+.047*(id%4)),scale,scale]});
  }
  // Width and depth refer to the body at walking height. A zero width
  // belongs to a parent support (a cargo stack, tabletop or boat).
  function put(key,x,z,width,depth,yaw=0,scale=1,y=1.2,tint=0xffffff){
    items.push({zone,key,x,z,y,yaw,scale,tint,width:width*scale,depth:depth*scale});
  }
  function sack(x,z,y,yaw,scale=1,color=0xffffff){put('sack',x,z,0,0,yaw,scale,y,color);}
  function stack(x,z,angle){
    put('skid',x,z,1.98,1.22,angle);
    const c=Math.cos(angle),s=Math.sin(angle);
    for(const [u,v,h,a,k,col] of [[-.49,.27,0,.09,1],[-.48,-.26,0,-.16,.92,0xd8e5e9],
      [.45,.23,0,-.04,.91,0xe6c89a],[.51,-.28,0,.13,.94],[-.34,.01,.32,.04,1.04],[.47,.06,.29,-.16,.8,0xb6c6ce]]){
      sack(x+c*u+s*v,z+c*v-s*u,1.34+h,angle+a,k,col);
    }
  }

  // 05. Sparse dry storage opens into a busy transfer point. The lane
  // and moving shoulders at Z 17.7 and 19.5 stay clear.
  zone='stores';
  put('fruit',-142.11,28.2,.55,.55,-.43);
  put('basket',-141.25,28.23,.55,.55,.34,.91);
  put('reeds',-144,30,2.63,.97,.16);
  put('bound',-141.88,29.4,1.08,1.08,.2,1.1);
  put('hoop',-140.44,29.18,1.31,.85,-.23);
  stack(-134.55,29.56,-.08);
  put('shade',-130.48,29.65,3.39,1.69,.025);
  put('reeds',-128.15,28,2.63,.97,-.16,.79);
  person('sackman',-138.85,28.72,1.47,.96);
  person('bench',-133.03,29.26,-1.72,.96,true);
  person('porter',-131.03,27.39,1.61,.96);
  put('cartload',-122.5,28.04,1.63,2.95,half);
  person('push',-124.44,28.04,half);
  person('sage',-120.49,28.38,-1.91,.98,true);
  put('bound',-118.44,28.72,1.08,1.08,-.14);
  put('bound',-117.23,28.41,1.08,1.08,.24,.83);

  zone='landing';
  put('cartload',-109.55,16.37,1.63,2.95,-half,.93);
  person('push',-107.73,16.37,-half,.94);
  person('porter',-121.92,15.92,half,.95);
  person('crate',-116.88,16.52,2.94,.98);
  sack(-120.1,15.1,2.11,.06,.98);
  sack(-117.91,15.45,2.11,-.142,.85,0xacb7ad);
  sack(-106.8,15.7,2.11,.041,.91);
  put('bound',-108.17,13.747,1.08,1.08,-.11,.677);
  person('rust',-109.5,13.95,-1.85,1,true);
  put('barrels',-116.76,14.01,1.37,.82,.23);
  put('fruit',-114.84,14.12,.55,.55,-.38,1.08);
  put('fruit',-114.94,15.04,.55,.55,.34,.86);
  put('reedBooth',-111.27,11.94,1.36,1.54,-half);
  person('bench',-111.27,11.94,-half,.92,true,1.29);
  put('tripod',-115.02,9.29,.93,1.78);
  put('rope',-114.94,11.82,.86,.78,-.15);
  person('haul',-114.22,9.64,-1.89,.96);
  person('carrier',-111.54,9.21,-2.26,.95);
  person('sackman',-120.26,8.13,half,.88,false,deckY);
  person('haul',-127.47,8.19,-1.12,.92,false,deckY);
  person('indigo',-121.62,8.99,.03,.87,false,deckY);

  // 06. The rope file and framed structure occupy the far bank. The
  // sheltered raft and small work parties sit below the near approach.
  zone='tow';
  for(let i=0;i<towLine.count;i++){
    person(i%3===1?'pullBlue':'pull',towLine.x+i*towLine.step,towLine.z,half,[1,.96,1.03][i%3]);
  }
  put('trestle',-114.82,-27.9,5.33,4.57,.08);
  person('sage',-118.54,-25.72,1.03);
  person('carrier',-136.06,-8.81,1.83,.91,false,deckY);
  put('bound',-139.9,-8.82,0,0,.14,.83,deckY);
  put('reeds',-126.34,-18,2.63,.97,.14);

  zone='raft';
  person('bench',-105.72,10.44,1.65,.91,true,.326);
  person('sitter',-103.76,10.53,-1.76,.96,false,.326);
  person('straw',-99.38,9.36,-1.27,.92,false,.305);
  person('sackman',-109.04,20.7,1.56,.95);
  put('jar',-108.69,14.65,.58,.58,0,.92);
  put('jar',-107.81,14.61,.58,.58,.34,.67,1.2,0xbfd0d0);
  put('basket',-100.951,15.81,.55,.55);
  put('fruit',-99.31,15.49,.55,.55,.139,.94);
  person('rust',-99.97,16.23,-2.91,.97);
  person('bench',-98.65,16.12,-1.67,.92,true);
  put('loads',-95,15.68,2.1,.54,.17);
  put('basket',-93.54,16.2,.55,.55,.24);
  person('sage',-92.53,15.85,-1.82,.97);
  person('carrier',-89.07,-.01,1.98,.88,false,deckY);

  zone='work';
  put('benchwork',-125.9,20.61,2.17,.79);
  put('basket',-124.224,20.593,.55,.55,.089,1.051);
  person('tool',-127.46,20.6,half,.99,true);
  put('reeds',-130.38,20.57,2.63,.97,-.037);
  put('hoop',-132.64,20.57,1.31,.85,.05);
  put('innTable',-103.78,27.91,1.72,.83,-.08);
  person('sitter',-105.11,27.91,half,.98,true);
  person('bench',-102.4,27.91,-half,.94);
  person('plum',-99.46,28.08,2.12,1);
  put('barrels',-96.51,27.93,1.37,.82,.08);
  put('drying',-87.37,31.32,3.17,.86,.05);
  put('basket',-89.65,30.93,.55,.55,.29);
  person('rust',-85.03,30.61,-1.05,.94);
  put('pen',-93,31.3,4.39,2.27,-.062,.847);

  // 07. A second mooring, then spaced-out carriers lead to the market.
  zone='berth';
  person('sackman',-78.86,8.72,1.51,.94,false,deckY);
  person('haul',-85.45,8.48,-.62,.92,false,deckY);
  person('carrier',-82.71,9.77,.46,.87,false,deckY);
  put('hoop',-82.2,16.03,1.31,.85,-.16);
  put('reeds',-84.19,16.36,2.63,.97,.18,.81);
  person('porter',-82,19.78,half,.96);
  person('sackman',-78.11,15.68,-1.37,.97);
  put('cartload',-74.56,17.86,1.63,2.95,-half,.95);
  person('push',-72.72,17.86,-half,.95);
  put('barrels',-74.07,15.22,1.37,.82,.11);
  put('rope',-75.86,14.16,.86,.78,.21);

  zone='fronts';
  put('trader',-80.57,29.25,2.97,1.84,-.04);
  person('plum',-80.69,27.31,0,.96,true);
  person('crate',-77.13,27.27,-1.58,.91);
  put('wares',-73.92,27.21,1.94,.82,.06,.85);
  person('rust',-72.59,27.11,-1.36,.92,true);
  put('hoop',-76.05,27.373,1.31,.85,.086,.854);
  put('rolls',-70.81,27.381,1.714,.739,-.027);
  put('jar',-68.96,27.38,.58,.58,0,1.21);
  put('fruit',-68,27.39,.55,.55,-.31,1.28);
  person('sage',-67.02,27.44,-1.23);
  put('reeds',-64.63,28.34,2.63,.97,-.12);
  person('porter',-63.86,19.89,1.67,.94);
  person('sackman',-58.05,19.1,1.47,.99);
  return {actors,items};
}
