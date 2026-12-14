/* =========================================================
   Nimbus Tobacco: booking and payment
   ---------------------------------------------------------
   EDIT THE SETTINGS BELOW. Everything else works from them.
   ========================================================= */
const NIMBUS = {
  // WhatsApp number bookings are sent to (country code, no + or spaces)
  whatsapp: '27682544953',

  // Price list (Rands). Add, remove or change items here.
  items: [
    { id: 'two',    name: 'Two pipes', note: 'Two hookahs',            price: 200 },
    { id: 'one',    name: 'One pipe',  note: 'A single hookah',        price: 150 },
    { id: 'refill', name: 'Refill',    note: 'A fresh bowl of flavour', price: 100 }
  ],

  // ---- Payment methods. Set "on: false" to hide one. ----

  // 1. Card / Instant EFT online through PayFast (payfast.io)
  payfast: {
    on: true,
    // TEST MODE: true sends payments to the PayFast sandbox (no real money).
    // When the Nimbus PayFast account is ready, set this to false
    // and paste in the real merchant ID and key from the PayFast dashboard.
    sandbox: true,
    merchant_id: '10000100',      // sandbox test ID, replace with the real one
    merchant_key: '46f0cd694581a' // sandbox test key, replace with the real one
  },

  // 2. Bank transfer (EFT). Replace with the real Nimbus bank details.
  eft: {
    on: true,
    bank: 'BANK NAME',
    accountName: 'Nimbus Tobacco',
    accountNumber: '0000000000',
    branchCode: '000000',
    accountType: 'Cheque'
  },

  // 3. Pay when we arrive (cash or card machine)
  onTheDay: { on: true }
};

/* ========================================================= */
(() => {
  const form = document.getElementById('bookForm');
  if (!form) return;

  const R = n => 'R' + n.toLocaleString('en-ZA');
  const qty = Object.fromEntries(NIMBUS.items.map(i => [i.id, 0]));

  /* ---------- price list with + / - buttons ---------- */
  const qtyList = document.getElementById('qtyList');
  qtyList.innerHTML = NIMBUS.items.map(i => `
    <li>
      <span class="qty-name">${i.name}<small>${i.note}</small></span>
      <span class="qty-price wide">${R(i.price)}</span>
      <span class="stepper">
        <button type="button" data-id="${i.id}" data-d="-1" aria-label="Remove one ${i.name}">&minus;</button>
        <output id="q-${i.id}" aria-live="polite">0</output>
        <button type="button" data-id="${i.id}" data-d="1" aria-label="Add one ${i.name}">+</button>
      </span>
    </li>`).join('');

  // start with whatever was picked on the services page (book.html?item=two)
  const pre = new URLSearchParams(location.search).get('item');
  if (pre && pre in qty) qty[pre] = 1; else qty.two = 1;

  qtyList.addEventListener('click', e => {
    const b = e.target.closest('button[data-id]');
    if (!b) return;
    const id = b.dataset.id;
    qty[id] = Math.max(0, Math.min(20, qty[id] + Number(b.dataset.d)));
    update();
  });

  /* ---------- payment options ---------- */
  const methods = [];
  if (NIMBUS.payfast.on) methods.push({
    v: 'card', title: 'Pay now online',
    text: 'Card, Instant EFT and more through PayFast\'s secure checkout.'
  });
  if (NIMBUS.eft.on) methods.push({
    v: 'eft', title: 'Bank transfer (EFT)',
    text: 'We\'ll show you our bank details and a reference to use.'
  });
  if (NIMBUS.onTheDay.on) methods.push({
    v: 'day', title: 'Pay on the day',
    text: 'Cash or card when we arrive at your event.'
  });
  document.getElementById('payPick').innerHTML = methods.map((m, i) => `
    <label class="pick">
      <input type="radio" name="pay" value="${m.v}" ${i === 0 ? 'checked' : ''}>
      <span><strong>${m.title}</strong><small>${m.text}</small></span>
    </label>`).join('');

  const NOTES = {
    card: 'Your details open in WhatsApp, then you\'ll pay securely with PayFast.',
    eft: 'Your details open in WhatsApp, then you\'ll see our bank details.',
    day: 'Your details open in WhatsApp so you can send them to us.'
  };
  const BTN = { card: 'Confirm and pay', eft: 'Confirm booking', day: 'Confirm booking' };

  /* ---------- earliest date is today ---------- */
  const d = new Date();
  form.date.min = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  /* ---------- summary ---------- */
  function total() { return NIMBUS.items.reduce((s, i) => s + qty[i.id] * i.price, 0); }
  function chosen() { return NIMBUS.items.filter(i => qty[i.id] > 0); }
  function payMethod() { const p = form.querySelector('input[name="pay"]:checked'); return p ? p.value : null; }

  function update() {
    NIMBUS.items.forEach(i => { document.getElementById('q-' + i.id).textContent = qty[i.id]; });
    const lines = chosen();
    document.getElementById('sumLines').innerHTML = lines.length
      ? lines.map(i => `<li><span>${qty[i.id]} &times; ${i.name}</span><span>${R(qty[i.id] * i.price)}</span></li>`).join('')
      : '<li class="sum-empty">Nothing added yet</li>';
    document.getElementById('sumTotal').textContent = R(total());
    const m = payMethod();
    document.getElementById('submitBtn').textContent = BTN[m] || 'Confirm booking';
    document.getElementById('sumNote').textContent = NOTES[m] || NOTES.day;
    if (lines.length) document.getElementById('qtyError').hidden = true;
  }
  form.addEventListener('change', update);
  update();

  /* ---------- checking the form ---------- */
  function showError(input, on) {
    const wrap = input.closest('.f');
    if (wrap) wrap.classList.toggle('bad', on);
    input.setAttribute('aria-invalid', on ? 'true' : 'false');
  }
  form.querySelectorAll('.f input').forEach(inp => {
    inp.addEventListener('blur', () => { if (inp.value) showError(inp, !inp.checkValidity()); });
    inp.addEventListener('input', () => { if (inp.closest('.f').classList.contains('bad')) showError(inp, !inp.checkValidity()); });
  });

  function valid() {
    let first = null;
    form.querySelectorAll('.f input').forEach(inp => {
      const bad = !inp.checkValidity();
      showError(inp, bad);
      if (bad && !first) first = inp;
    });
    const noItems = total() === 0;
    document.getElementById('qtyError').hidden = !noItems;
    if (noItems && !first) first = qtyList.querySelector('button');
    const noPay = !payMethod();
    document.getElementById('payError').hidden = !noPay;
    if (noPay && !first) first = document.getElementById('payPick');
    const noAdult = !form.adult.checked;
    document.getElementById('adultError').hidden = !noAdult;
    if (noAdult && !first) first = form.adult;
    if (first) {
      first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      first.focus({ preventScroll: true });
    }
    return !first;
  }

  /* ---------- booking reference, e.g. NIM-7K3Q9 ---------- */
  function makeRef() {
    const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    for (let i = 0; i < 5; i++) s += c[Math.floor(Math.random() * c.length)];
    return 'NIM-' + s;
  }

  function niceDate(v) {
    if (!v) return '';
    const [y, m, dd] = v.split('-').map(Number);
    return new Date(y, m - 1, dd).toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  }

  const PAY_LABEL = { card: 'Paying online (PayFast)', eft: 'Paying by EFT', day: 'Paying on the day' };

  function message(ref) {
    const f = form;
    const lines = chosen().map(i => `- ${qty[i.id]} x ${i.name} (${R(qty[i.id] * i.price)})`).join('\n');
    return [
      `Hi Nimbus! I'd like to book a setup.`,
      ``,
      `Reference: ${ref}`,
      `Service: ${f.querySelector('input[name="service"]:checked').value}`,
      lines,
      `Total: ${R(total())}`,
      `Payment: ${PAY_LABEL[payMethod()]}`,
      ``,
      `Name: ${f.name.value.trim()}`,
      `Phone: ${f.phone.value.trim()}`,
      f.email.value.trim() ? `Email: ${f.email.value.trim()}` : '',
      `Date: ${niceDate(f.date.value)} at ${f.time.value}`,
      `Venue: ${f.address.value.trim()}`,
      f.guests.value ? `Guests: about ${f.guests.value}` : '',
      f.notes.value.trim() ? `Notes: ${f.notes.value.trim()}` : ''
    ].filter((l, i, a) => l !== '' || (a[i - 1] !== '' && i > 0)).join('\n');
  }

  const waLink = text => `https://wa.me/${NIMBUS.whatsapp}?text=${encodeURIComponent(text)}`;

  /* ---------- PayFast checkout ---------- */
  function payWithPayFast(ref) {
    const pf = NIMBUS.payfast;
    const base = location.href.split(/[?#]/)[0];
    const [first, ...rest] = form.name.value.trim().split(/\s+/);
    const fields = {
      merchant_id: pf.merchant_id,
      merchant_key: pf.merchant_key,
      return_url: `${base}?paid=${ref}`,
      cancel_url: `${base}?cancelled=${ref}`,
      name_first: first || '',
      name_last: rest.join(' '),
      email_address: form.email.value.trim(),
      m_payment_id: ref,
      amount: total().toFixed(2),
      item_name: `Nimbus Tobacco booking ${ref}`,
      item_description: chosen().map(i => `${qty[i.id]} x ${i.name}`).join(', ') + ` on ${form.date.value}`
    };
    const pfForm = document.getElementById('payfastForm');
    pfForm.action = pf.sandbox ? 'https://sandbox.payfast.co.za/eng/process' : 'https://www.payfast.co.za/eng/process';
    pfForm.innerHTML = '';
    Object.entries(fields).forEach(([k, v]) => {
      if (v === '') return; // PayFast rejects empty optional fields
      const i = document.createElement('input');
      i.type = 'hidden'; i.name = k; i.value = v;
      pfForm.appendChild(i);
    });
    pfForm.submit();
  }

  /* ---------- copy buttons ---------- */
  function copyBtn(text) {
    return `<button type="button" class="copy" data-copy="${text}">Copy</button>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.copy');
    if (!b) return;
    const done = () => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, () => {});
  });

  /* ---------- submit ---------- */
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!valid()) return;

    const ref = makeRef();
    const method = payMethod();
    const amount = R(total());
    const text = message(ref);

    // 1. open WhatsApp with the booking details
    window.open(waLink(text), '_blank', 'noopener');
    try { sessionStorage.setItem('nimbus-last-booking', JSON.stringify({ ref, text, amount })); } catch (err) {}

    // 2. show the next step for the chosen payment method
    document.getElementById('doneRef').textContent = ref;
    document.getElementById('resendWa').href = waLink(text);
    const title = document.getElementById('doneTitle');
    const body = document.getElementById('doneText');
    const action = document.getElementById('doneAction');

    if (method === 'card') {
      title.textContent = `Pay ${amount} to lock in your date`;
      body.textContent = 'Your booking details are in WhatsApp. Send that message, then pay securely with PayFast. You\'ll come back here when you\'re done.';
      action.innerHTML = `<button type="button" class="btn btn-red" id="goPay">Pay ${amount} with PayFast</button>` +
        (NIMBUS.payfast.sandbox ? '<p class="done-small test">Test mode: no real money will be taken.</p>' : '');
      document.getElementById('goPay').addEventListener('click', () => payWithPayFast(ref));
    } else if (method === 'eft') {
      const b = NIMBUS.eft;
      title.textContent = `Transfer ${amount} to confirm`;
      body.textContent = 'Send the WhatsApp message, then pay into the account below. Use your booking reference so we can match your payment, and send us the proof of payment.';
      action.innerHTML = `
        <dl class="bank">
          <div><dt>Bank</dt><dd>${b.bank}</dd></div>
          <div><dt>Account name</dt><dd>${b.accountName}</dd></div>
          <div><dt>Account number</dt><dd>${b.accountNumber} ${copyBtn(b.accountNumber)}</dd></div>
          <div><dt>Branch code</dt><dd>${b.branchCode}</dd></div>
          <div><dt>Account type</dt><dd>${b.accountType}</dd></div>
          <div><dt>Reference</dt><dd><strong>${ref}</strong> ${copyBtn(ref)}</dd></div>
          <div><dt>Amount</dt><dd><strong>${amount}</strong></dd></div>
        </dl>
        <a class="btn btn-red" href="${waLink(`Hi Nimbus, here's my proof of payment for booking ${ref} (${amount}).`)}" target="_blank" rel="noopener">Send proof of payment</a>`;
    } else {
      title.textContent = 'Booking sent';
      body.textContent = `Send the WhatsApp message and we'll confirm your date. Have ${amount} ready in cash or card when we arrive.`;
      action.innerHTML = '<a class="btn btn-red" href="index.html">Back to home</a>';
    }

    form.hidden = true;
    const done = document.getElementById('done');
    done.hidden = false;
    done.scrollIntoView({ behavior: 'smooth', block: 'start' });
    done.focus({ preventScroll: true });
  });

  /* ---------- coming back from PayFast ---------- */
  const q = new URLSearchParams(location.search);
  const banner = document.getElementById('payBanner');
  if (q.get('paid')) {
    const ref = q.get('paid');
    banner.className = 'pay-banner ok';
    banner.innerHTML = `<strong>Payment received for ${ref}.</strong> Thank you! We'll confirm your booking on WhatsApp shortly. ` +
      `<a href="${waLink(`Hi Nimbus, I've paid online for booking ${ref}.`)}" target="_blank" rel="noopener">Let us know on WhatsApp</a>`;
    banner.hidden = false;
  } else if (q.get('cancelled')) {
    const ref = q.get('cancelled');
    banner.className = 'pay-banner';
    banner.innerHTML = `<strong>Payment cancelled for ${ref}.</strong> Nothing was charged. You can book again below, or ` +
      `<a href="${waLink(`Hi Nimbus, I started booking ${ref} but didn't finish paying. Can you help?`)}" target="_blank" rel="noopener">ask us on WhatsApp</a>.`;
    banner.hidden = false;
  }
})();
