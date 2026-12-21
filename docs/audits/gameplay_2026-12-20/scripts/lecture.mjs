import fs from 'node:fs';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
import {out} from './base.mjs';
export const tailles=['Petite','Moyenne','Grande','Géante'];
export const formats=['Duel','Chacun pour soi'];
export const fn=(v,ext='.jsonl.gz')=>path.join(out,'essais',v+ext);
export function* raw(v){
 const lines=gunzipSync(fs.readFileSync(fn(v))).toString().trimEnd().split('\n');
 for(let row=0;row<lines.length;row++){
  const [key,rot,w,e,t,p]=JSON.parse(lines[row]);lines[row]=null;
  const [m,z,b,i,j]=key.split('-').map(Number);
  yield {key,rot,w,e,t,p,m,z,b,i,j};
 }
}
