const LIMIT=8192;
const json=(status,body)=>new Response(JSON.stringify(body),{status,headers:{
  'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
}});
async function readJSON(request){
  if(Number(request.headers.get('Content-Length'))>LIMIT || !request.body) throw new Error('size');
  const reader=request.body.getReader();
  const buffer=new Uint8Array(LIMIT);
  let size=0;
  try {
    while(true) {
      const {value,done}=await reader.read();
      if(done) break;
      if(size+value.length>LIMIT) { await reader.cancel(); throw new Error('size'); }
      buffer.set(value,size); size+=value.length;
    }
    const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buffer.subarray(0,size)));
    if(!data||Array.isArray(data)||typeof data!=='object') throw new Error('invalid');
    return data;
  } finally { reader.releaseLock(); }
}
const emailRegex=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const packages=new Set(['','starter-site','business-site','custom-build']);
const budgets=new Set(['','Under R5,000','R5,000–R10,000','R10,000–R25,000','Over R25,000']);
function validate(data){
  const max={name:100,email:180,company:120,package:50,budget:50,website:250,message:2500,'cf-turnstile-response':2048,requestId:36};
  const fields={};
  for(const [key,limit] of Object.entries(max)){
    const val=Object.hasOwn(data,key)?data[key]:'';
    if(typeof val!=='string'||val.length>limit||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(val)) return null;
    if(key!=='message' && /[\r\n\t]/.test(val)) return null;
    fields[key]=val.trim();
  }
  if(!fields.name||!emailRegex.test(fields.email)||fields.message.length<15||!packages.has(fields.package)||!budgets.has(fields.budget)||data.consent!=='yes'||data.fax||!fields['cf-turnstile-response']||!/^[a-f0-9-]{36}$/i.test(fields.requestId)) return null;
  if(fields.website){
    try{const u=new URL(fields.website);if(!['http:','https:'].includes(u.protocol)||u.username||u.password) return null;}catch{return null;}
  }
  return fields;
}
const outbound=(url,options)=>fetch(url,{...options,redirect:'error',signal:AbortSignal.timeout(4500)});
async function submit(request,env,url) {
  if(request.method!=='POST') return json(405,{ok:false});
  if(!env.PUBLIC_ORIGIN || !env.TURNSTILE_SECRET || !env.RESEND_API_KEY || !emailRegex.test(env.ENQUIRY_TO??'') || !emailRegex.test(env.ENQUIRY_FROM??'')) return json(503,{ok:false});
  if(url.origin!==env.PUBLIC_ORIGIN||request.headers.get('Origin')!==env.PUBLIC_ORIGIN||request.headers.get('Sec-Fetch-Site')==='cross-site') return json(403,{ok:false});
  if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json') return json(415,{ok:false});
  let data;
  try { data=await readJSON(request); } catch { return json(400,{ok:false}); }
  const fields=validate(data);
  if(!fields) return json(422,{ok:false});
  try{
    const verification=await outbound('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:fields['cf-turnstile-response']})});
    if(!verification.ok) return json(503,{ok:false});
    const proof=await verification.json();
    if(!proof.success || proof.hostname!==url.hostname || proof.action!=='project-enquiry') return json(403,{ok:false});
    const text=`Name: ${fields.name}\nEmail: ${fields.email}\nBusiness: ${fields.company}\nPackage: ${fields.package}\nBudget: ${fields.budget}\nWebsite: ${fields.website}\n\nProject details:\n${fields.message}`;
    const delivery=await outbound('https://api.resend.com/emails',{
      method:'POST', headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'phala-enquiry/'+fields.requestId},
      body:JSON.stringify({from:env.ENQUIRY_FROM,to:[env.ENQUIRY_TO],reply_to:fields.email,subject:'New Phala Digital project enquiry',text}),
    });
    if(!delivery.ok || typeof (await delivery.json()).id!=='string') return json(502,{ok:false});
    return json(202,{ok:true});
  }catch{return json(503,{ok:false});}
}
export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    if(url.pathname==='/api/enquiry') return submit(request,env,url);
    if(url.pathname.startsWith('/api/')) return json(404,{ok:false});
    if(!['GET','HEAD'].includes(request.method)) return json(405,{ok:false});
    const response=await env.ASSETS.fetch(request);
    const headers=new Headers(response.headers);
    headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com; style-src 'self'; img-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    headers.set('X-Content-Type-Options','nosniff');
    headers.set('Referrer-Policy','strict-origin-when-cross-origin');
    headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
    return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
  }
};
