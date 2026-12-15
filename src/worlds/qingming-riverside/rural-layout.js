// Authored in world metres. One placement ledger drives rendering, clearances,
// the offline plan and the colour-ID census. Tile IDs are narrative references.
export function ruralLayout(){
  const actors=[], props=[];
  function person(tile,role,look,x,z,yaw,height=1,motion=false,above=0){
    const id=actors.length;
    actors.push({id,tile,role,look,x,z,yaw,above,scale:[height*(.94+.055*(id%4)),height,height],
      tint:[0xfff5e7,0xdceaf5,0xf1dec3,0xffffff,0xd6d3c0][id%5],kind:motion?'semi':'static'});
  }
  function prop(tile,key,x,z,width,depth,yaw=0,above=0){
    props.push({tile,key,x,z,width,depth,yaw,above});
  }

  // The pair in the open meadow, then the kite party at the ditch.
  for(const [x,z,yaw,look] of [[-244,29.4,1.8,'herder'],[-239.6,30.6,-1.32,'rider']]){
    prop(1,'buffalo',x,z,.99,2.67,yaw);
    person(1,'herder',look,x,z,yaw,.84,true,.9);
  }
  prop(1,'cart',-230,18.6,3.3,1.68,-.26);
  person(1,'field','hoe',-236.4,32,-1.3,.98,true);
  prop(1,'sheaves',-237.6,31.7,1.16,.57);
  person(2,'kite','flyer',-221,30.2,-.45,.87,true);
  person(2,'kite','child',-222.2,29.6,-.10,.7);
  person(2,'kite','sage',-220.1,28.9,-.93,1.02);
  person(2,'rest','sitter',-227.1,19.6,1.18);
  prop(2,'loads',-227,20.6,2.1,.54,-.1);

  // A short section of the procession on the verge, clear of both lanes.
  prop(3,'chair',-203.4,29.8,3.78,1.94);
  for(const dx of [-1.47,1.47])for(const dz of [-.73,.73]){
    person(3,'porter',dx*dz<0?'carrier':'bearer',-203.4+dx,29.8+dz,Math.PI/2);
  }
  person(3,'procession','drummer',-200.58,29.55,1.65,.98,true);
  person(3,'procession','flute',-199.28,29.8,1.48);
  person(3,'procession','banner',-206.35,29.7,1.6);
  person(3,'yard','sitter',-193.15,39.9,-2.24,.93,true);
  person(3,'yard','rust',-192.1,39,-.93);
  prop(3,'basket',-192.35,40.35,.55,.55);
  prop(3,'wood',-187.3,40.7,1.82,.82);
  prop(3,'jar',-188.85,40.63,.58,.58);
  prop(3,'sheaves',-181.6,43.36,1.16,.57);
  prop(3,'fence',-193.63,37,3.6,.16);
  prop(3,'fence',-187.08,37,3.6,.16);
  prop(3,'fence',-185.26,38.82,3.6,.16,Math.PI/2);

  // Two shallow fans. A continuous view and passage down the middle, with
  // a clear cross-lane behind the last row. Short seated figures in front.
  for(const sign of [-1,1]){
    const side=sign===1?1:0;
    function watch(dx,z,look,height,turn=0,semi=false){
      const x=-168+sign*dx;
      person(4,'audience',look,x,z,Math.atan2(-168-x,41.1-z)+turn,height,semi,.02);
    }
    ['sitter','bench','sitter','bench'].forEach((_,i,a)=>{
      watch(1.35+1.18*i,38.38+.13*Math.sin(i+sign),a[(i+side)%4],.91+.045*((i+side)%3));
    });
    ['indigo','sage','rust','straw'].forEach((_,i,a)=>{
      watch(1.76+1.28*i,37.25+.078*Math.cos(2*i+sign),a[(i+side*2)%4],.92+.045*((i+2*side)%4),.07*sign,i===1);
    });
    ['plum','child','indigo'].forEach((_,i,a)=>{
      watch(1.3+1.61*i,36.13+.075*sign,a[(i+side)%3],[1.06,.83,.97][(i+side)%3],-.13*sign,i===0);
    });
    watch(6.74,36.36,side?'sage':'rust',.98,-sign*.83,true);
    watch(7.31,37.41,side?'straw':'plum',1.04,sign*.48);
    prop(4,'flag',-168+7.34*sign,40.85,.24,.24);
  }
  for(const [dx,look,angle] of [[-1,'lead',2.64],[.96,'dan',-2.57],[-3.64,'percussion',2.86],[3.46,'music',-2.71]]){
    person(4,'stage',look,-168+dx,Math.abs(dx)<2?40.91:41.66,angle,1,true,1.18);
  }
  prop(4,'wares',-178.1,37.65,1.94,.82,-.24,.02);
  prop(4,'parasol',-178.88,38.38,.15,.15,0,.02);
  person(4,'vendor','sage',-177.65,38.85,-2.96,.96,true,.02);
  prop(4,'loads',-158.56,38.78,2.1,.54,-.34);
  prop(4,'parasol',-158.16,38.18,.15,.15);
  person(4,'vendor','sitter',-158.1,37.16,-1.9,.93);
  return {actors,props};
}
