// Horizontal ranges use the facade's larger projected extent at a 50°
// reference FOV. Clamp both ends so small houses retain near details.
export function bands({envelope:[w,h]}) {
  const extent = Math.max(w*.56,h);
  return [Math.min(22,Math.max(18,extent*2.75)),
    Math.min(40,Math.max(34,extent*5)),Math.min(56,Math.max(46,extent*6.5))];
}

export function anticipation(level,range,distance,facing,closing) {
  // Never speculate past the adjacent level. Allow retreating backwards
  // to prepare the silhouette, but reserve fine speculative detail for the view.
  const finer = level===null || level===3 ? 2 : level-1;
  if (finer<0 || distance>range[finer]+(finer===2?9:6)) return null;
  if (facing>.35 || (closing && (finer===2 || facing>0))) return finer;
  return null;
}
