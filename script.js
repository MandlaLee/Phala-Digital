document.querySelectorAll('[data-service]').forEach(a=>a.addEventListener('click',()=>{document.getElementById('service').value=a.dataset.service;}));
const form=document.getElementById('brief');
form.addEventListener('submit',e=>{e.preventDefault();const data=new FormData(form);const message='Hello Phala Digital, I would like a quote.\n'+Array.from(data,([k,v])=>k+': '+v).join('\n');location.href='https://wa.me/27658524272?text='+encodeURIComponent(message);});
document.getElementById('brief-fields')?.removeAttribute('disabled');
