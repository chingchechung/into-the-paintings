import { DirectionalLight, FogExp2, Group, HemisphereLight, PointLight } from 'three';
import { addLanterns, lanternPlacements, windowLightPosition } from './lanterns.js';

const night = {
  hemisphere: [0xa8b9f4, 0x6b5d82, 1.96], moon: [0xc0d2ff, 1.65], fill: [0xb7c7f5, .44],
  fog: [0x3a4d76, .0033], ridge: 0xffffff, valley: 0x354460, village: 0,
};

export const lightingPresets = Object.freeze({
  baseline: night,
  l1: { hemisphere: [0xb0c1ec, 0x716686, 1.86], moon: [0xc6d6ff, 1.85], fill: [0xbac8f3, .48],
    fog: [0x3b4b72, .00365], ridge: 0xfbfcff, valley: 0x354461, village: 0 },
  l2: { hemisphere: [0xaabbe9, 0x776b83, 1.80], moon: [0xc8d7ff, 1.77], fill: [0xb8c7ed, .48],
    fog: [0x36466b, .00403], ridge: 0xf3f7ff, valley: 0x33415e, village: 1 },
  l3: { hemisphere: [0x96b1e8, 0x746380, 1.60], moon: [0xb4caff, 1.99], fill: [0xb1c1ec, .43],
    fog: [0x303b65, .00500], ridge: 0xe3edff, valley: 0x2d3b59, village: 1.26 },
});
export const defaultLighting = 'l2';

export function addNightLights(group) {
  const moonlight = new DirectionalLight(0xc0d2ff, 1.65);
  moonlight.name = 'Cool moonlight';
  moonlight.position.set(38, 46, -25);
  const fill = new DirectionalLight(0xb7c7f5, 0.44);
  fill.position.set(-8, 8, 21);
  const hemisphere = new HemisphereLight(...night.hemisphere);
  hemisphere.name = 'Night hemisphere';
  fill.name = 'Cool reflected fill';
  group.add(hemisphere, moonlight, fill);
  return { hemisphere, moonlight, fill };
}

// Fixed anchors give both renderers the same attenuation and keep light counts stable during travel.
export function createWorldLighting(group, { valley, ridges, initialPreset = defaultLighting }) {
  const { hemisphere, moonlight, fill } = addNightLights(group);
  const fog = new FogExp2(...night.fog);
  const fixtures = new Group();
  fixtures.name = 'Village lanterns';
  group.add(fixtures);
  const lanterns = addLanterns(fixtures);
  const anchors = lanternPlacements.filter(({ illuminate }) => illuminate).map(({ id, source }, index) => ({
    id, position: source, color: index % 2 ? 0xffbf85 : 0xffc486, intensity: index === 0 ? 12 : 10.5, range: 8.1,
  }));
  anchors.push({ id: 'east-lane-house window', position: windowLightPosition, color: 0xffbc7f, intensity: 5.5, range: 5.4 });
  const lights = anchors.map(({ id, position, color, range }) => {
    const light = new PointLight(color, 0, range, 2);
    light.position.set(...position);
    light.name = `${id} · local warmth`;
    group.add(light);
    return light;
  });
  let preset;
  let villageScale;
  let lastTime;
  let lastAnimation;

  function update(time, animate) {
    if (lastTime === time && lastAnimation === animate) return;
    lastTime = time;
    lastAnimation = animate;
    if (villageScale <= 0) return;
    lights.forEach((light, index) => {
      const phase = index * 2.39;
      const flame = animate && index < lights.length - 1
        ? 1 + .029 * Math.sin(time * 3.33 + phase) + .013 * Math.sin(time * 5.72 + phase * 1.37) : 1;
      light.intensity = anchors[index].intensity * villageScale * flame;
    });
    lanterns.setGlow(animate ? 1 + .027 * Math.sin(time * 3.33) + .012 * Math.sin(time * 5.72) : 1);
  }

  function setPreset(id) {
    if (!Object.hasOwn(lightingPresets, id)) return false;
    const settings = lightingPresets[id];
    const [skyColor, groundColor, hemisphereIntensity] = settings.hemisphere;
    hemisphere.intensity = hemisphereIntensity;
    hemisphere.color.setHex(skyColor);
    hemisphere.groundColor.setHex(groundColor);
    for (const [light, [color, intensity]] of [[moonlight, settings.moon], [fill, settings.fill]]) {
      light.color.setHex(color);
      light.intensity = intensity;
    }
    fog.color.setHex(settings.fog[0]);
    fog.density = settings.fog[1];
    valley.material.color.setHex(settings.valley);
    for (const ridge of ridges) ridge.material.color.setHex(settings.ridge);
    preset = id;
    for (const light of lights) light.visible = settings.village > 0;
    lanterns.setVisible(settings.village > 0);
    villageScale = settings.village;
    const time = lastTime ?? 0;
    lastTime = undefined;
    update(time, lastAnimation ?? false);
    return true;
  }

  setPreset(initialPreset);
  return {
    fog, setPreset, update,
    state: () => ({ preset, fogDensity: fog.density, globalLights: 3, totalLights: 3 + lights.length,
      activeLights: 3 + (villageScale > 0 ? lights.length : 0), activeLocalLights: villageScale > 0 ? lights.length : 0,
      lanterns: lanternPlacements.length, lanternTriangles: lanterns.triangles, lanternDraws: villageScale > 0 ? 2 : 0,
      shadows: 0, local: lights.map((light, index) => ({ ...anchors[index], intensity: light.visible ? light.intensity : 0 })) }),
  };
}
