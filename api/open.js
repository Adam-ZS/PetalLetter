// Vercel Node function. Keep the passphrase and key in server environment variables.
const {createHash,timingSafeEqual}=require('node:crypto');
const attempts=new Map();
const digest=s=>createHash('sha256').update(s).digest();
module.exports=(req,res)=>{
  res.setHeader('Cache-Control','private, no-store');
  if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return res.status(400).end();
  const {CARD_PASSWORD,CARD_KEY}=process.env;
  if(!CARD_PASSWORD||CARD_PASSWORD.length<16||!CARD_KEY||Buffer.from(CARD_KEY,'base64').length!==32)return res.status(503).end();
  const ip=req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown';
  const now=Date.now();
  for(const [k,v] of attempts)if(v.until<now)attempts.delete(k);
  const record=attempts.get(ip)||{count:0,until:now+600000};
  if(record.count>=6)return res.status(429).end();
  attempts.set(ip,record);
  const input=req.body?.password;
  if(typeof input!=='string'||!timingSafeEqual(digest(input),digest(CARD_PASSWORD))){
    record.count++;
    return res.status(403).end();
  }
  attempts.delete(ip);
  return res.json({key:CARD_KEY});
};
