import {inflateRawSync,crc32} from 'node:zlib';
import assert from 'node:assert/strict';
export function scenario(data){
 const end=data.lastIndexOf(Buffer.from([0x50,0x4b,5,6]));
 assert.ok(end>=0);
 const items=data.readUInt16LE(end+10), result={};
 let cur=data.readUInt32LE(end+16);
 for(let i=0;i<items;i++){
  assert.equal(data.readUInt32LE(cur),0x02014b50);
  const local=data.readUInt32LE(cur+42), len=data.readUInt16LE(cur+28);
  const id=data.toString('utf8',cur+46,cur+46+len);
  if(id.endsWith('.json')){
   assert.equal(data.readUInt32LE(local),0x04034b50);
   const from=local+30+data.readUInt16LE(local+26)+data.readUInt16LE(local+28);
   const block=data.subarray(from,from+data.readUInt32LE(cur+20)),method=data.readUInt16LE(cur+10);
   assert.ok([0,8].includes(method));
   const obj=method===8?inflateRawSync(block):block;
   assert.equal(obj.length,data.readUInt32LE(cur+24));assert.equal(crc32(obj),data.readUInt32LE(cur+16));
   result[id.slice(0,-5)]=JSON.parse(obj.toString('utf8').replace(/^\uFEFF/,''));
  }
  cur+=46+len+data.readUInt16LE(cur+30)+data.readUInt16LE(cur+32);
 }
 return result;
}
