// Minimal minidump reader: exception record, faulting module + offset, stack words that fall in sins2.exe
const fs=require('fs');
for(const f of process.argv.slice(2)){
 const b=fs.readFileSync(f);if(b.toString('ascii',0,4)!=='MDMP'){console.log(f,'not MDMP');continue}
 const ns=b.readUInt32LE(8),dir=b.readUInt32LE(12);const streams={};
 for(let i=0;i<ns;i++){const o=dir+12*i;streams[b.readUInt32LE(o)]={size:b.readUInt32LE(o+4),rva:b.readUInt32LE(o+8)}}
 // modules (4)
 const mods=[];if(streams[4]){let o=streams[4].rva;const n=b.readUInt32LE(o);o+=4;for(let i=0;i<n;i++){const base=Number(b.readBigUInt64LE(o)),size=b.readUInt32LE(o+8),nameRva=b.readUInt32LE(o+20);const len=b.readUInt32LE(nameRva);const name=b.toString('utf16le',nameRva+4,nameRva+4+len);mods.push({base,size,name:name.split('\\').pop()});o+=108}}
 const where=a=>{const m=mods.find(m=>a>=m.base&&a<m.base+m.size);return m?m.name+'+0x'+(a-m.base).toString(16).toUpperCase():'0x'+a.toString(16)};
 console.log('==',f.split(/[\\/]/).pop());
 if(streams[6]){const o=streams[6].rva;const tid=b.readUInt32LE(o);const er=o+8;const code=b.readUInt32LE(er);const addr=Number(b.readBigUInt64LE(er+16));const np=b.readUInt32LE(er+24);const params=[];for(let i=0;i<np;i++)params.push('0x'+b.readBigUInt64LE(er+32+8*i).toString(16));
  console.log(' thread',tid,'code 0x'+code.toString(16),'at',where(addr),'params',params.join(' '));
  // context
  const ctxRva=b.readUInt32LE(o+8+152+4);const c=ctxRva;const reg=n=>Number(b.readBigUInt64LE(c+0x78+8*n));
  const names=['rax','rcx','rdx','rbx','rsp','rbp','rsi','rdi','r8','r9','r10','r11','r12','r13','r14','r15'];
  console.log(' regs',names.map((n,i)=>n+'='+reg(i).toString(16)).join(' '),'rip',where(Number(b.readBigUInt64LE(c+0xF8))));
  // stack of faulting thread
  const rsp=reg(4);
  if(streams[3]){let t=streams[3].rva;const n=b.readUInt32LE(t);t+=4;for(let i=0;i<n;i++){const id=b.readUInt32LE(t);if(id===tid){const start=Number(b.readBigUInt64LE(t+24)),sz=b.readUInt32LE(t+32),rva=b.readUInt32LE(t+36);const off=rsp-start;const out=[];for(let k=Math.max(0,off);k<Math.min(sz,off+0x1800);k+=8){const v=Number(b.readBigUInt64LE(rva+k));const m=mods.find(m=>v>=m.base&&v<m.base+m.size);if(m&&/sins2|fmod|d3d|dx/i.test(m.name))out.push(where(v))}console.log(' stack:',out.slice(0,40).join(' | '))}t+=48}}
 }
 console.log(' modules:',mods.length, mods.filter(m=>!/^(ntdll|kernel|KERNEL|ucrt|msvcp|vcruntime|USER32|GDI|win|combase|RPCRT|ole|SHELL|sechost|bcrypt|advapi|ADVAPI|msvcrt|shlwapi|SHLWAPI|IMM|cfg|crypt|CRYPT|ws2|WS2|nsi|dxgi|d3d|nvwgf|amd|atidxx|aticfx|amdxx|Windows|dwm|uxtheme|MSCTF|TextInput|propsys|PROPSYS|clbcat|wintypes|kernel\.app|powrprof|POWRPROF|umpdc|UMPDC|dbghelp|DBG|mswsock|IPHLP|dnsapi|DNSAPI|rasadhlp|fwpuclnt|wldp|profapi|gpapi|ntmarta|version|VERSION|WINMM|winmm|hid|HID|setupapi|SETUPAPI|devobj|cfgmgr|wintrust|WINTRUST|msasn|MSASN|dhcpcsvc|dxcore|directx|xinput|XInput|MMDevApi|AUDIOSES|avrt|Wldap|rsaenh|imagehlp|resourcepolicy|CoreMessaging|CoreUIComponents|DataExchange|InputHost|twinapi|Microsoft|textshaping|dcomp|apphelp|msvcp_win|bcryptPrimitives|IMAGEHLP|kernelbase|KERNELBASE|SspiCli|sspicli|CRYPTBASE|cryptbase|webio|WINHTTP|winhttp|iertutil|urlmon|srvcli|netutils|Secur32|secur32|schannel|mskeyprotect|ncrypt|NTASN|ncryptsslp|DPAPI|dpapi|msvcp140|vcruntime140|concrt|steam|Steam|GameOverlay|gameoverlay|tier0|vstdlib|fmod|nvapi|nvldumdx|nvgpucomp|amdihk|amdenc|amdxc|atiadlxx|igd)/i.test(m.name)).map(m=>m.name).join(', '));
}
