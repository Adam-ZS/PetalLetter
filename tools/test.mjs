import {randomBytes,createDecipheriv} from 'node:crypto';
import {cpSync,mkdirSync,readFileSync,rmSync,mkdtempSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import open from '../api/open.js';
const dir=mkdtempSync('test-card-');
try{
  for(const name of ['samples','tools','api','index.html','page.js','garden.js','style.css','Amiri.ttf','Nunito.ttf','amiri-OFL.txt','nunito-OFL.txt','LICENSE','preview.jpg'])cpSync(name,dir+'/'+name,{recursive:true});
  mkdirSync(dir+'/private');
  for(const [from,to] of [['tools/example.json','card.json'],['samples/lilies.jpg','postcard.jpg'],['samples/bloom.jpg','poster.jpg'],['samples/bloom.mp4','movie.mp4']])cpSync(from,dir+'/private/'+to);
  process.env.CARD_KEY=randomBytes(32).toString('base64');
  process.env.CARD_PASSWORD=randomBytes(24).toString('hex');
  execFileSync(process.execPath,['tools/seal.mjs'],{cwd:dir});
  const res={setHeader(){},status(n){this.code=n;return this},end(){},json(data){this.data=data}};
  const request=password=>open({method:'POST',headers:{'content-type':'application/json'},body:{password}},res);
  request('wrong');assert.equal(res.code,403);assert.equal(res.data,undefined);
  request(process.env.CARD_PASSWORD);
  function decrypt(file){
    const bytes=readFileSync(dir+'/sealed/keepsakes/'+file);
    const cipher=createDecipheriv('aes-256-gcm',Buffer.from(res.data.key,'base64'),bytes.subarray(0,12));
    cipher.setAuthTag(bytes.subarray(-16));
    return Buffer.concat([cipher.update(bytes.subarray(12,-16)),cipher.final()]);
  }
  assert.equal(JSON.parse(decrypt('letter')).memories.length,2);
  assert.deepEqual(decrypt('01.film'),readFileSync('samples/bloom.mp4'));
  console.log('Encrypted album and API round trip passed.');
}finally{rmSync(dir,{recursive:true,force:true})}
