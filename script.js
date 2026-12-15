(() => {
  'use strict';
  const form = document.querySelector('#brief');
  const service = form.elements.service;
  const fields = document.querySelector('#brief-fields');
  const status = document.querySelector('#status');
  const details = form.elements.details;
  const direct = document.querySelector('#whatsapp-direct');
  const emailDirect = document.querySelector('#email-direct');
  const whatsapp = 'https://wa.me/27658524272';
  const email = 'mailto:phaladigital@gmail.com';

  function selection() {
    const name = service.value;
    const price = service.selectedOptions[0]?.dataset.price;
    return {
      label: price ? `the ${name} website package (${price} once-off)` : name,
      line: price ? `Package: ${name} (${price} once-off)` : name && `Service: ${name}`,
      subject: name ? `Phala Digital quote: ${price ? `${name} website package (${price} once-off)` : name}` : 'Phala Digital project enquiry'
    };
  }

  function whatsappDraft(message) {
    return `${whatsapp}?text=${encodeURIComponent(message)}`;
  }

  function emailDraft(subject, message) {
    return `${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.replace(/\n/g, '\r\n'))}`;
  }

  function updateDirectLinks() {
    const {label, subject} = selection();
    const message = label && `Hi Phala Digital, I’d like a quote for ${label}.`;
    direct.href = message ? whatsappDraft(message) : whatsapp;
    emailDirect.href = message ? emailDraft(subject, message) : email;
  }

  service.addEventListener('change', updateDirectLinks);
  document.querySelectorAll('[data-service]').forEach(link => {
    if (link.classList.contains('package-brief-link')) link.hidden = false;
    link.addEventListener('click', () => {
      service.value = link.dataset.service;
      updateDirectLinks();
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
    const {line, subject} = selection();
    const name = form.elements.name.value.trim();
    const message = [
      'Hi Phala Digital, I’d like a quote.',
      line,
      name && `Name: ${name}`,
      `Project details: ${project}`
    ].filter(Boolean).join('\n');
    const viaEmail = event.submitter?.value === 'email';
    status.textContent = `Review and send your draft in ${viaEmail ? 'your email app.' : 'WhatsApp.'} Nothing was sent by this site.`;
    window.location.assign(viaEmail ? emailDraft(subject, message) : whatsappDraft(message));
  });
  fields.disabled = false;
  updateDirectLinks();
})();
