import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js'
import {FloatType} from 'three'
import fs from 'node:fs'
const b=fs.readFileSync(process.argv[2] || 'studio_small_08_1k.hdr'),r=new RGBELoader().setDataType(FloatType).parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
const out=Buffer.alloc(256*128*4)
for(let y=0;y<128;y++)for(let x=0;x<256;x++){
 let rgb=[0,0,0]
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<3;k++)rgb[k]+=r.data[((4*y+i)*1024+4*x+j)*4+k]/16
 const off=(y*256+x)*4,exp=Math.floor(Math.log2(Math.max(...rgb,1e-8)))+1
 rgb.forEach((v,k)=>out[off+k]=v*256/2**exp);out[off+3]=128+exp
}
fs.writeFileSync('public/models/studio.hdr',Buffer.concat([Buffer.from('#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y 128 +X 256\n'),out]))
