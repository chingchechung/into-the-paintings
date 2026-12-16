// Tile 15 opens out from the east street. The center lines X 320 and
// Z ±24, the cross-deck sightline at Z 0 and the dock at X 300 stay clear.
const east=Math.PI/2,back=Math.PI;

export function waterfrontLayout(sector){
  sector('caravan',({actor,item})=>{
    item('bankTree',278.28,-30.1,.15,1,1,1.2,1.17);
    item('bamboo',280,-32,.236,1.47,.74);
    actor('sage',277,-27.79,.82);
    actor('child',278.12,-27.66,-.31,.74);
    actor('porter',280.48,-26.91,east,.99);
    item('camel',287.14,-28.205,east+.06,1.71,3.08);
    item('camel',291.04,-28.619,east-.095,1.71,3.08,1.2,1.027,0xddd0bb);
    actor('pull',293.4,-28.22,1.28,1.035);
    actor('bearer',289.44,-30,-.65);
    actor('plum',285.8,-31.4,.904,.973);
    actor('indigo',286.68,-31.17,-.687);
    actor('sackman',295.43,-27.24,east,.93);
    item('bamboo',296.34,-32.65,1.213,1.51,.79);
    item('bankTree',297.618,-34.95,.66,1,1,1.2,1.21);
  });

  sector('pictures',({actor,item,block})=>{
    item('pictureGable',302.64,-35,0,5.61,4.41);
    block('rolls',302.64,-32.017,1.94,1.123);
    item('curios',308.56,-35.104,0,5.17,4.594);
    block('table',308.56,-31.95,4.888,1.165);
    actor('flyer',301.44,-31.063,2.56,.981,true);
    actor('plum',302.27,-30.644,-3.1,.951);
    actor('child',303.09,-30.44,-2.63,.727);
    actor('rust',304.19,-31.682,-1.32,1.026);
    actor('vendor',305.43,-31.304,1.091);
    actor('buyer',307.051,-30.61,-3.063,1.005,true);
    actor('sage',309.726,-30.729,2.82,1.04);
    actor('straw',298.58,-30.57,1.436);
    item('bamboo',312.13,-34.183,.072,1.49,.73);
    item('bankTree',312.841,-36.17,-.44,1,1,1.2,1.27);
  });

  sector('gathering',({actor,item})=>{
    // A partly open ring. The center figure's identity is uncertain.
    actor('rust',316.87,-34.727,.047,1.02,true);
    const looks=['buyer','indigo','child','plum','sage','straw','bearer','indigo','child','buyer','sitter'];
    looks.forEach((look,i)=>{
      const a=(i-5)*.35,r=2.83+.18*Math.cos(i*2.26);
      actor(look,316.873+Math.sin(a)*r,-34.6+Math.cos(a)*r,back+a,look==='child'?.716:.98+.054*Math.cos(i));
    });
    item('bankTree',319.92,-36.65,-1,1,1,1.2,1.182);
    item('bankTree',325.5,-32.606,2,1,1,1.2,1.09);
    item('innTable',325.17,-29.908,.082,1.75,.886);
    actor('diner',324.86,-30.863,.19,.951);
    actor('sitter',325.735,-28.947,-2.857);
    actor('vendor',323.722,-29.91,1.306);
    actor('boxes',314.75,-27.785,1.47);
    actor('indigo',322.29,-26.92,-.56);
    actor('sage',323.26,-27.39,-1.18);
  });

  sector('net',({actor,item})=>{
    item('liftNet',310.386,-13.68,0,1.12,1.27);
    item('bankTree',308.921,-16.777,-.4,1,1,1.2,.94);
    actor('haul',310.29,-15.01,-.075);
    actor('child',309.29,-14.08,.52,.71);
    actor('straw',311.45,-15.58,-.329,.96);
    item('basket',311.82,-13.84,0,.58,.58);
    item('rope',311.49,-14.55,.66,.71,.71);
    actor('sitter',288.114,-14.01,.11,.992);
    item('hoop',289.493,-14.006,.086,1.25,.569);
    actor('sackman',290.58,-15.482,1.38);
    // Existing small moorings on the west side of the span.
    actor('boatman',289.65,-9.15,.664,.964,false,.612);
    item('fruit',286.57,-9.082,0,0,0,.61);
    item('rope',295.45,7.601,0,0,0,.607,.69);
  });

  sector('deck',({actor,item})=>{
    for(const p of [
      ['boxes',316.922,-17.428,.039,.991],['indigo',323.33,-18.71,2.961],
      ['sackman',323.107,-14.409,-3.119,.928],['straw',316.692,-10.665,-1.15],
      ['child',316.664,-9.675,-1.774,.73],['porter',323.228,-10.357,-3.133],
      ['plum',316.808,-5.37,.381,.97,true],['sage',317.155,-4.506,-2.812],
      ['buyer',323.162,-2.98,1.345,.99],['rust',323.34,-2.027,1.901,1.03,true],
      ['bearer',316.943,3.16,.153],['indigo',323.127,5.273,1.493],
      ['sitter',323.298,6.325,2.359],['boxes',316.993,8.498,-.055,.97],
      ['push',323.096,7.768,.04],['plum',316.743,15.413,2.794,.961],
      ['child',317.175,16.282,2.687,.724],['sackman',323.055,17.922,3.063,.95],
    ])actor(...p);
    item('cartload',323.087,9.816,0,1.614,2.895);
  });

  sector('dock',({actor,item})=>{
    item('bankTree',305.112,16.44,-1,1,1,1.2,1.329);
    item('bankTree',311.051,20.25,1.1,1,1,1.2,1.21);
    item('bamboo',306.237,15.038,.731,1.441,.716);
    item('benchwork',303.05,14.12,.17,2.24,.909);
    actor('tool',303.15,14.997,3.03);
    actor('crate',298.641,15.247,-2.99);
    actor('porter',296.226,17.21,1.646,.934);
    item('bound',301.17,10.576,0,1.058,1.098);
    actor('boatman',298.87,11.44,-2.042);
    actor('bench',309.42,14.103,-2.948);
    item('reeds',309.96,16.048,.043,2.86,.87);
    actor('straw',314.583,20.651,.313,.965);
    actor('child',315.98,21.567,-1.48,.698);
    actor('boxes',316.49,26.982,-east);
    item('bankTree',319.22,30.994,.5,1,1,1.2,1.218);
  });

  sector('window',({actor,item})=>{
    item('moonRoom',332.113,15.274,back,4.971,3.736);
    item('veranda',338.851,14.826,back,7.815,3.612);
    item('landingSteps',327.409,13,back);
    item('stoneApron',334.048,13,back);
    item('stoneApron',342.96,13,back);
    actor('sitter',331.468,15.137,3.086,.94,false,1.2);
    actor('diner',336.121,14.812,-2.407,.967,false,1.2);
    actor('indigo',339.505,14.233,3.11,.94,false,1.2);
    item('jar',337.208,14.625,0,0,0,1.2);
    actor('bench',326.476,11.84,-2.91,.954,false,.74);
    item('hoop',327.764,11.78,0,0,0,.74,.728);
    actor('porter',327.659,15.432,.159,.969);
    actor('sage',329.063,13.79,-2.627);
    item('bamboo',343.66,14.139,-.467,1.36,.69);
    item('bankTree',344.21,16.65,1.19,1,1,1.2,1.235);
    actor('buyer',338.428,18.83,.81);
    actor('plum',340.884,18.284,-.94,.966);
    item('drying',334,19,.007,3.22,.165);
  });

  sector('passage',({actor,item})=>{
    item('passenger',331.66,8.124,0,0,0,0);
    actor('boatman',328.76,8.239,-1.46,1,false,.59);
    actor('bench',330.919,8.273,.061,.982,false,.568);
    actor('sitter',332.13,8.182,.67,.964,false,.568);
    actor('sage',333.94,8.031,-.078,1,false,.57);
    actor('plum',334.9,8.255,-.284,.963,false,.62);
  });

  sector('shutters',({actor,item})=>{
    item('bankTree',330.357,30.922,.31,1,1,1.2,1.25);
    item('bamboo',331.162,29.515,.172,1.37,.694);
    item('trader',335.07,29.763,3.12,2.962,1.844);
    actor('buyer',334.99,28.45,0);
    actor('sitter',337.793,29.61,-2.453);
    actor('rust',339.184,29.52,-1.841);
    item('cartload',341.48,28.386,1.559,1.617,2.929);
    actor('push',339.65,28.432,east);
    actor('child',346.633,27.177,-2.706,.728);
    actor('indigo',347.518,27.142,-2.055);
  });

  sector('opposite',({actor,item})=>{
    item('veranda',342.458,-15.035,0,7.782,3.698);
    item('stoneApron',342.472,-13);
    item('bamboo',337.524,-14.624,-.274,1.44,.729);
    item('bankTree',348.481,-15.104,2,1,1,1.2,1.247);
    item('bankTree',330.326,-14.922,.621,1,1,1.2,1.352);
    actor('plum',341.34,-14.36,.17,.963,false,1.2);
    actor('child',342.165,-14.252,.49,.763,false,1.2);
    actor('sitter',344.279,-14.346,-.794,.97,false,1.2);
    item('landingSteps',335.182,-13);
    actor('boxes',335.024,-15.55,-.418);
    actor('sitter',337.16,-13.693,.089);
    item('reeds',351.41,-15.05,-.256,2.81,.923);
    actor('sackman',351.273,-16.81,.585);
    item('cartload',344.786,-28.718,-1.61,1.67,2.988);
    actor('pullBlue',342.361,-28.568,-1.41);
    actor('sage',334.59,-31.772,.315);
    actor('child',335.28,-30.969,-2.869,.787);
  });

  sector('tea',({actor,item,block})=>{
    item('teaShed',351.149,15.113);
    block('tea-room',351.149,15.113,5.166,3.466);
    for(const x of [348.711,353.587])block('tea-post',x,17.689,.152,.152);
    for(const x of [349.94,352.33]){
      item('innTable',x,15.231,east,0,0,1.2,.878);
      actor('diner',x-.763,15.522,east,.919,false,1.2);
      actor('sitter',x+.704,14.953,-east,.921,false,1.2);
    }
    actor('vendor',351.198,17.311,.38);
    actor('buyer',351.936,18.302,-2.47,.972,true);
    actor('sage',349.084,19.377,1.158);
    actor('plum',350.31,19.626,-1.724,.963);
    item('bankTree',347.025,17.844,.39,1,1,1.2,1.106);
    item('stoneApron',351.872,13,back);
    item('landingSteps',357.983,13,back);
    actor('crate',357.73,14.951,.209);
    actor('tool',355.91,16.93,.483);
    item('rope',355.081,15.88,.166,.82,.82);
    item('barrels',358.13,16.178,-.071,1.171,.871);
    actor('sackman',359.653,17.13,2.808);
  });

  sector('freight',({actor,item})=>{
    item('workboat',357.027,8.499,0,0,0,0);
    actor('boatman',353.92,8.431,-.824,.986,false,.614);
    actor('sitter',356.3,9.052,1.349,.944,false,.567);
    actor('sackman',360.19,8.395,.621,.973,false,.613);
    item('basket',359.969,8.923,0,0,0,.61);
  });

  sector('yard',({actor,item})=>{
    item('bankTree',364.636,17.461,.084,1,1,1.2,1.169);
    item('bamboo',362.875,17.209,-.293,1.377,.74);
    item('reeds',361.233,19.459,1.177,2.834,.876);
    actor('porter',357.694,20.688,1.598,.997);
    actor('crate',355.985,27.499,.066);
    item('benchwork',355.9,30.888,.027,2.198,.875);
    actor('tool',356.403,29.997,.01);
    item('rolls',358.822,30.112,3.01,2.174,1.021);
    actor('vendor',360.484,30.427,-1.66,.949);
    actor('buyer',359.274,29.106,.64);
    item('bamboo',350.106,32.675,.289,1.381,.721);
    actor('bearer',362.836,27.787,1.352,1.017);
  });
}
