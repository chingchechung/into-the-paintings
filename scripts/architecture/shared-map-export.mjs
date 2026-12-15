import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const {maps} = JSON.parse(await readFile('docs/evidence/phase-12c1/authoring/validation.json'));
export const images = new Map();
export function identity(b) {
  let h = 2166136261;
  for (const byte of b) h = Math.imul(h^byte,16777619);
  return {bytes:b.length,sha256:createHash('sha256').update(b).digest('hex'),fnv:h>>>0};
}

export function externalize(bytes,p,lod) {
  const n = bytes.readUInt32LE(12), j = JSON.parse(bytes.subarray(20,20+n)), buffer = bytes.subarray(n+28);
  const root = j.nodes[j.scenes[j.scene].nodes[0]].extras;
  assert.equal(root.variantId,p.id);
  assert.equal(root.lod,lod);
  root.placementId = p.id;
  root.variantId = p.variantId;
  if (p.sign) root.signId = p.sign;
  const views = j.bufferViews, removed = new Set(), remap = new Map(), blocks = [];
  assert.equal(j.images.length,6);
  for (const im of j.images) {
    const {byteOffset=0,byteLength} = views[im.bufferView];
    const data = buffer.subarray(byteOffset,byteOffset+byteLength);
    const expected = maps.find(m=>m.name===im.name);
    assert.equal(identity(data).sha256,expected.sha256);
    im.uri = im.name+'.png';
    images.set(im.uri,data);
    removed.add(im.bufferView);
    delete im.bufferView;
  }
  j.bufferViews = [];
  let offset = 0;
  for (const [i,v] of views.entries()) if (!removed.has(i)) {
    const start = v.byteOffset ?? 0, pad = (4-v.byteLength%4)%4;
    remap.set(i,j.bufferViews.length);
    j.bufferViews.push({...v,byteOffset:offset});
    blocks.push(buffer.subarray(start,start+v.byteLength),Buffer.alloc(pad));
    offset += v.byteLength+pad;
  }
  for (const a of j.accessors) {
    assert(remap.has(a.bufferView) && !a.sparse);
    a.bufferView = remap.get(a.bufferView);
  }
  j.buffers[0].byteLength = offset;
  const text = Buffer.from(JSON.stringify(j)), length = Math.ceil(text.length/4)*4;
  const header = Buffer.alloc(28+length,32);
  bytes.copy(header,0,0,20);
  header.writeUInt32LE(header.length+offset,8);
  header.writeUInt32LE(length,12);
  text.copy(header,20);
  header.writeUInt32LE(offset,20+length);
  header.writeUInt32LE(0x004e4942,24+length);
  return Buffer.concat([header,...blocks]);
}
