import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.mjs';
const origin='https://phala.example';
const env={PUBLIC_ORIGIN:origin,TURNSTILE_SECRET:'sample',RESEND_API_KEY:'sample',ENQUIRY_TO:'inbox@example.com',ENQUIRY_FROM:'web@example.com',ASSETS:{fetch:()=>new Response('page')}};
const data={name:'Example Person',email:'sender@example.com',company:'Shop',package:'business-site',budget:'',website:'https://example.com',message:'A new five-page business website',fax:'',consent:'yes','cf-turnstile-response':'sample',requestId:'01234567-89ab-cdef-0123-456789abcdef'};
const req=(body=JSON.stringify(data),headers={},options={})=>new Request(origin+'/api/enquiry',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},body,...options});
test('rejects wrong origin and unsupported method',async()=>{
  assert.equal((await worker.fetch(req(undefined,{Origin:'https://other.example'}),env)).status,403);
  assert.equal((await worker.fetch(new Request(origin+'/api/enquiry'),env)).status,405);
});
test('requires configured delivery secrets',async()=>{
  assert.equal((await worker.fetch(req(),{...env,ENQUIRY_TO:''})).status,503);
});
test('rejects bad types and oversized bodies',async()=>{
  assert.equal((await worker.fetch(req(undefined,{'Content-Type':'text/plain'}),env)).status,415);
  assert.equal((await worker.fetch(req('x'.repeat(9000)),env)).status,400);
  assert.equal((await worker.fetch(req('[]'),env)).status,400);
});
test('checks required fields, consent, URL scheme and spam traps',async()=>{
  for(const fix of [{name:' '},{website:'javascript:alert(0)'},{email:'person@example.com\nextra'},{fax:'spam'},{'cf-turnstile-response':''},{consent:'no'},{package:'other'},{message:'short'}]) {
    assert.equal((await worker.fetch(req(JSON.stringify({...data,...fix})),env)).status,422);
  }
});
test('requires a valid proof for this host and action, then verifies provider acceptance',async()=>{
  const old=globalThis.fetch;
  let verified={success:true,hostname:'other.example',action:'project-enquiry'}, count=0, failure=false;
  try {
    globalThis.fetch=async(url,options)=>{
      if(url.endsWith('/siteverify'))return Response.json(verified);
      assert.equal(url,'https://api.resend.com/emails');
      count++;
      const msg=JSON.parse(options.body);
      assert.deepEqual(msg.to,[env.ENQUIRY_TO]); assert.equal(msg.reply_to,data.email);
      assert.equal(msg.subject,'New Phala Digital project enquiry');
      assert(!Object.hasOwn(msg,'html')); assert(!msg.text.includes(data.requestId));
      assert.equal(options.headers['Idempotency-Key'],'phala-enquiry/'+data.requestId);
      return failure?new Response(null,{status:502}):Response.json({id:'mock-receipt'});
    };
    assert.equal((await worker.fetch(req(),env)).status,403); assert.equal(count,0);
    verified.hostname='phala.example'; verified.action='other';
    assert.equal((await worker.fetch(req(),env)).status,403); assert.equal(count,0);
    verified.action='project-enquiry'; failure=true;
    assert.equal((await worker.fetch(req(),env)).status,502);
    failure=false;
    const r=await worker.fetch(req(),env);
    assert.equal(r.status,202);assert.deepEqual(await r.json(),{ok:true});
  } finally{globalThis.fetch=old;}
});
test('adds security headers to static pages',async()=>{
  const r=await worker.fetch(new Request(origin+'/'),env);
  assert.match(r.headers.get('Content-Security-Policy'),/frame-ancestors 'none'/);
  assert.equal(r.headers.get('X-Content-Type-Options'),'nosniff');
});
