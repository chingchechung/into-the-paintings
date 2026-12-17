import {wood,ink,gold,sides,sheet} from './city-craft.js';
import {vergeClump} from './village-craft.js';

const east=Math.PI/2;
function dog(g){
  const fur=0xae773b;
  g.oval(0,.377,0,.126,.136,.321,fur,6);
  for(const s of sides){
    for(const d of sides)g.rod([s*.082,.361,d*.18],[s*.097,.025,d*.207+s*.029],.048,fur,.028,5);
    g.rod([s*.076,.582,.293],[s*.104,.748,.254],.059,ink,.006,5);
    g.oval(s*.064,.55,.389,.018,.021,.015,ink,5);
  }
  g.oval(0,.52,.314,.126,.139,.123,fur);
  g.oval(0,.484,.427,.069,.052,.089,ink,5);
  g.rod([0,.392,-.229],[0,.633,-.482],.044,fur,.024);
  g.rod([0,.633,-.482],[0,.652,-.346],.024,fur,.015);
}
function dyeRack(g){
  for(const s of sides){
    g.box(2*s,2.04,0,.119,4.08,.129,ink);
    g.box(2*s,.11,0,.34,.22,.53,wood);
  }
  g.box(0,3.836,0,4.73,.114,.118,wood);
  for(const [i,color] of [0x466581,0x35506f,0x8caaa3,0x396c89].entries()){
    const pt=(u,v)=>[-1.846+.94*i+u*.862,3.845-(3.09-.25*(i%2))*v,.089+.147*Math.sin(u*8+v*2)*v];
    for(let j=0;j<5;j++)for(const [a,b,c] of [[0,.9,color],[.9,.94,gold],[.94,1,color]])
      sheet(g,pt(j/5,a),pt(j/5,b),pt(j/5+.2,b),pt(j/5+.2,a),c);
  }
}

export function commerce(sector){
  sector('procession',87,({person,item})=>{
    item('chair',85,-28.54,2.19,1.93);
    for(const dx of [-1.47,1.47])for(const dz of [-.73,.73])
      person(dx*dz<0?'carrier':'bearer',85+dx,-28.54+dz,east);
    person('banner',88.48,-28.76,1.29);
    person('sackman',81.14,-28.78,1.52);
    person('porter',77.47,-28.02,1.65);
    person('straw',90.87,-27.65,-1.7);
    item('loads',89.96,-20.85,2.1,.54,-.21,undefined,.04);
    person('sitter',88.26,-20.92,-2.34,.97,.04);
    person('rust',86.96,-20.54,2.34,1,.04);
  });
  sector('gate',108,({person,item})=>{
    item('snacks',104.66,-28.59,1.58,.87,-.12);
    person('vendor',104.44,-29.61,.29);
    person('buyer',104.93,-27.53,-2.96);
    person('child',103.97,-27.56,2.97,.76);
    item('basket',103.41,-28.95,.56,.56);
    person('bench',106.31,-28.64,-1.36);
    person('boxes',101.96,-27.15,1.65);
    person('sage',105.56,-20.65,-1.83);
    person('indigo',104.25,-20.86,1.73);
    item('cartload',118.12,-27.94,1.63,2.95,1.38);
    person('push',116.19,-27.55,1.39);
    person('porter',122.68,-27.36,1.62);
    person('crate',120.87,-28.32,.61);
    item('barrels',124.81,-28.26,1.38,.83,-.043);
    person('sitter',116.48,-19.83,2.7);
    person('plum',117.84,-20.26,-2.12);
    person('child',118.79,-20.66,-2,.79);
  });
  sector('trades',148,({person,item})=>{
    item('benchwork',132.57,-28.21,2.17,.79);
    person('tool',131.01,-28.21,east);
    item('wood',134.91,-28.54,1.96,1.11,.21);
    person('bearer',130.78,-27.12,2.91);
    item('earthenware',128.42,-21.35,1.84,.85,.06);
    person('vendor',126.88,-21.21,1.94);
    person('buyer',128.97,-22.17,-.45);
    item('mat',145.68,-28.25,1.52,.92,0,undefined,.036);
    person('sitter',146.04,-29.32,.17,.95,.036);
    person('plum',144.54,-28.44,1.17,1,.036);
    item('rolls',152.12,-29.37,1.73,.74,-.055);
    person('vendor',151.83,-30.29,.07);
    person('buyer',152.28,-28.23,-2.77);
    item('dye',155.99,-30.13,4.35,.53,-.06,dyeRack);
    person('indigo',155.16,-28.79,2.3);
    item('basket',156.59,-28.83,.56,.56);
    item('dog',154.33,-21.82,.27,1,-1.38,dog);
  });
  sector('lodging',170,({person,item,decor})=>{
    item('innTable',163.64,-28.43,1.72,.83,-.08,undefined,.035);
    person('diner',162.31,-28.5,east,.97,.035);
    person('bench',164.96,-28.33,-east,1,.035);
    person('vendor',163.59,-29.43,.19,1,.035);
    person('sackman',167.37,-27.31,-1.56,1,.035);
    person('rust',169.45,-28.27,.22,1,.035);
    item('jar',168.68,-29.32,.61,.61,0,undefined,.035);
    item('barrels',172.11,-28.8,1.38,.83,.13);
    item('cart',180.83,-28.55,3.32,1.72);
    for(const x of [184.29,187.31])item('buffalo',x,-28.55,1.14,2.8,east);
    decor(g=>{
      for(const s of sides){
        g.rod([181.76,.68,-28.55+s*.416],[187.9,1.282,-28.55+s*.397],.028,wood);
        if(s===1)for(const x of [184.77,187.79])g.box(x,1.301,-28.55,.156,.118,1.088,wood);
      }
    });
    person('straw',189.69,-28.28,1.81);
    person('sage',181.73,-27.08,-2.83);
    person('porter',175.37,-21.43,-east);
    item('wares',189.43,-21.01,1.94,.82);
    person('rust',187.77,-21.08,1.79);
    person('buyer',189.55,-21.99,-.31);
  });
  sector('alleys',186,({person,item})=>{
    item('rolls',163.62,-41.96,1.73,.74,.13);
    person('sitter',165.01,-41.99,-1.18);
    person('porter',172.85,-38.18,1.47);
    person('plum',188.36,-42.27,.73);
    person('child',189.24,-41.85,-1.98,.74);
    item('flowerCart',199.15,-42.49,1.74,2.95,east);
    person('indigo',196.96,-42.37,1.1);
    person('sage',201.48,-41.98,-1.062);
    person('crate',215.82,-41.91,-1.27);
    item('loads',219.96,-41.98,2.1,.54,.088);
  });
  sector('east',230,({person,item,decor})=>{
    // 14 → 15. Broken stone skirts give way to foliage below the first
    // riverbank trees. Keep a clear sightline to the camel train.
    decor(g=>{
      for(const [x,z,length,h] of [
        [267.9,-28.22,1.43,.38],[270.86,-29.26,2.25,.65],
        [267.5,-19.42,1.57,.46],[270.77,-18.7,2.82,.72],
      ]){
        vergeClump(g,x,z,length,h);
        const side=Math.sign(z+24);
        for(let i=-1;i<=1;i++){
          g.oval(x+i*.39,.014,z-side*(.47+.05*Math.cos(x+i)),.276,.12+.047*i,.21,
            i===0?0x928874:0xa3977c,5);
        }
      }
    });
    item('innTable',213,-28.47,1.72,.83,.04);
    person('diner',211.67,-28.44,east);
    person('sitter',214.33,-28.48,-east);
    person('rust',212.96,-29.43,-.43);
    person('porter',223.47,-27.65,-east);
    item('dog',226.64,-27.18,.27,1,-1.33,dog);
    item('fruit',238.37,-28.33,.56,.56);
    item('basket',239.18,-28.55,.56,.56);
    person('bench',237.21,-28.74,.79);
    person('straw',240.19,-27.68,-1.63);
    person('boxes',246.58,-21.63,1.6);
    person('tool',254.34,-28.84,1.51);
    item('benchwork',255.89,-28.84,2.17,.79);
    person('indigo',264.47,-29.23,.53);
    person('plum',265.65,-28.68,-1.82);
  });
}
