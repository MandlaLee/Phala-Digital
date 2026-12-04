'use strict';
const rail = document.querySelector('.rail');
if (rail) {
  const pause = document.querySelector('.motion'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const original = rail.querySelector('ul'), copy = original.cloneNode(true);
  copy.setAttribute('aria-hidden','true');
  copy.querySelectorAll('a').forEach(a => a.tabIndex = -1);
  original.after(copy);
  rail.classList.add('enhanced');
  function redraw() {
    pause.hidden = reduced.matches;
    const paused = rail.hasAttribute('data-paused');
    pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused ? 'Resume motion' : 'Pause motion';
  }
  reduced.addEventListener('change', redraw);
  pause.addEventListener('click', () => { rail.toggleAttribute('data-paused'); redraw(); });
  redraw();
}
const form = document.querySelector('#brief');
let lastBrief='', requestId;
if(form) {
  const option=new URLSearchParams(location.search).get('package'), field=form.elements.package;
  if ([...field.options].some(o=>o.value===option)) field.value=option;
  document.querySelector('#brief-fields').disabled = false;
  const button=form.querySelector('button[type=submit]'), status=document.querySelector('#status');
  form.addEventListener('submit', async e=>{
    e.preventDefault();
    if(button.disabled || !form.reportValidity()) return;
    const data=Object.fromEntries(new FormData(form));
    if(!data.name.trim() || data.message.trim().length<15) {
      status.textContent='Enter your name and at least 15 characters about your project.';
      return;
    }
    if(!form.dataset.endpoint) {
      const labels={name:'Name',email:'Email',company:'Business',package:'Package',budget:'Budget',website:'Website',message:'Project details'};
      const body='Phala Digital project brief\n\n'+Object.entries(labels).map(([k,label])=>label+': '+(k==='package'?field.selectedOptions[0].textContent:data[k]||'Not supplied')).join('\n\n');
      const url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));
      const a=document.createElement('a'); a.href=url; a.download='phala-digital-project-brief.txt'; a.click();
      setTimeout(()=>URL.revokeObjectURL(url),2000);
      status.textContent='Brief downloaded. Nothing was sent.';
      return;
    }
    if(!data['cf-turnstile-response']) { status.textContent='Complete the spam check before sending.'; return; }
    const fingerprint=JSON.stringify([data.name,data.email,data.company,data.package,data.budget,data.website,data.message]);
    if(fingerprint!==lastBrief || !requestId) { lastBrief=fingerprint; requestId=crypto.randomUUID(); }
    data.requestId=requestId;
    button.disabled=true; status.textContent='Sending your enquiry…';
    try {
      const r=await fetch(form.dataset.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});
      if(!r.ok || !(await r.json()).ok) throw Error('not accepted');
      form.reset(); requestId=undefined;
      status.textContent='Your enquiry was accepted for delivery. Thank you.';
    } catch {
      status.textContent='Delivery wasn’t confirmed. Your brief is still here. Wait a moment before trying again.';
    } finally { button.disabled=false; window.turnstile?.reset(); }
  });
}
