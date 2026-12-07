import { DirectionalLight, HemisphereLight } from 'three';

export function addNightLights(group) {
  const moonlight = new DirectionalLight(0xc0d2ff, 1.65);
  moonlight.name = 'Cool moonlight';
  moonlight.position.set(38, 46, -25);
  const fill = new DirectionalLight(0xb7c7f5, 0.44);
  fill.position.set(-8, 8, 21);
  group.add(new HemisphereLight(0xa8b9f4, 0x6b5d82, 1.96), moonlight, fill);
}
