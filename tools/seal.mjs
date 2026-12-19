// Run from the project root. Only a fresh output directory is accepted.
import { createCipheriv, randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, cpSync } from 'node:fs';
import { join, basename } from 'node:path';
const key=Buffer.from(process.env.CARD_KEY||'', 'base64');
if(key.length!==32)throw Error('Set CARD_KEY to 32 random bytes encoded as base64.');
const data=JSON.parse(readFileSync('private/card.json','utf8'));
if(!data.letter||!Array.isArray(data.memories))throw Error('Expected letter and memories');
mkdirSync('sealed');
mkdirSync('sealed/keepsakes');
for(const file of ['index.html','page.js','style.css','garden.js','preview.jpg','Nunito.ttf','Amiri.ttf','amiri-OFL.txt','nunito-OFL.txt','LICENSE','samples','api/open.js']){
  cpSync(file,join('sealed',file),{recursive:true});
}
function seal(path,bytes){
  const iv=randomBytes(12);
  const cipher=createCipheriv('aes-256-gcm',key,iv);
  writeFileSync('sealed/keepsakes/'+path,Buffer.concat([iv,cipher.update(bytes),cipher.final(),cipher.getAuthTag()]));
}
data.memories.forEach((item,i)=>{
  for(const kind of ['image','video']){
    if(!item[kind]&&kind==='video')continue;
    const src=item[kind];
    if(!src||basename(src)!==src||!(kind==='video'?/\.mp4$/i:/\.(png|jpe?g)$/i).test(src))throw Error('Use local JPG, PNG, or MP4 filenames in private/');
    seal(String(i).padStart(2,'0')+(kind==='image'?'.still':'.film'),readFileSync(join('private',src)));
    item[kind]=true;
  }
});
seal('letter',Buffer.from(JSON.stringify(data)));
const config={protected:true,recipient:'sunshine',monogram:'p.l.',hint:'Enter your passphrase',music:'',interludes:{2:'tulips',4:'sakura'}};
writeFileSync('sealed/note.js','const card = '+JSON.stringify(config)+';\n');
writeFileSync('sealed/vercel.json',JSON.stringify({headers:[{source:'/(.*)',headers:[{key:'X-Robots-Tag',value:'noindex, noarchive'},{key:'Referrer-Policy',value:'no-referrer'}]}]}));
