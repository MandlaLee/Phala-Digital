(() => {
  'use strict';
  const form = document.querySelector('#brief');
  const service = form.elements.service;
  const fields = document.querySelector('#brief-fields');
  const status = document.querySelector('#status');
  const details = form.elements.details;
  const direct = document.querySelector('#whatsapp-direct');
  const whatsapp = 'https://wa.me/27658524272';
  function updateDirectLink() {
    direct.href = service.value
      ? `${whatsapp}?text=${encodeURIComponent(`Hi Phala Digital, I’d like a quote for ${service.value}.`)}`
      : whatsapp;
  }
  service.addEventListener('change', updateDirectLink);

  document.querySelectorAll('[data-service]').forEach(link => {
    link.addEventListener('click', () => {
      service.value = link.dataset.service;
      updateDirectLink();
    });
  });

  details.addEventListener('input', () => details.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const project = details.value.trim();
    if (!project) {
      details.setCustomValidity('Please tell us what you need.');
      details.reportValidity();
      return;
    }
    const selected = service.value;
    const name = form.elements.name.value.trim();
    const message = [
      'Hi Phala Digital, I’d like a quote.',
      selected && `Service: ${selected}`,
      name && `Name: ${name}`,
      `Project details: ${project}`
    ].filter(Boolean).join('\n');
    const email = event.submitter?.value === 'email';
    const subject = selected ? `Phala Digital quote: ${selected}` : 'Phala Digital project enquiry';
    const target = email
      ? `mailto:phaladigital@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.replace(/\n/g, '\r\n'))}`
      : `${whatsapp}?text=${encodeURIComponent(message)}`;
    status.textContent = `Review and send your draft in ${email ? 'your email app' : 'WhatsApp'}. Nothing was sent by this site.`;
    window.location.assign(target);
  });
  fields.disabled = false;
})();
