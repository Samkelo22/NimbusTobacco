NIMBUS TOBACCO WEBSITE
======================

Open index.html in a browser to view the site.
To put it online, upload this whole folder (keep the folders as they are).

Files
-----
index.html       Welcome screen (18+ check) + Home page
about.html       About page (Kad Diego and Phadime)
services.html    Rentals, delivery, prices and how booking works
book.html        Booking form and payment (card online, EFT, or pay on the day)

css/style.css    All the colours, fonts and layout.
                 The colours are at the top under :root
                 (--red is the Nimbus logo red).

js/smoke.js      The smoke effect (tap or click anywhere to blow smoke)
js/main.js       Welcome screen, mobile menu, header and page fades
js/book.js       Booking form and payments. ALL SETTINGS ARE AT THE TOP:
                 prices, WhatsApp number, PayFast details, bank details.
css/book.css     Styles for the booking page

img/             Photos and the Nimbus logo (red and white versions)
fonts/           Archivo font, included so the site looks the same everywhere

Tips
----
- To add a page: copy about.html, rename it, change the text inside <main>,
  and add a link to it in the <nav> on every page.
- To change prices: services.html, look for "price-rows".
- To change the phone number: search all files for 27682544953 and 068 254 4953.
- The welcome screen only shows once per visit. Close the browser tab
  to see it again.

Payments (js/book.js, top of the file)
--------------------------------------
How a booking works:
  1. The customer picks pipes, fills in the event details and picks how to pay.
  2. The booking (with a reference like NIM-7K3Q9) opens in WhatsApp,
     ready for the customer to send to Nimbus.
  3. Then, depending on how they chose to pay:
     - Pay now online: they go to PayFast and pay by card or Instant EFT.
       The money goes into the bank account linked to the PayFast account.
     - Bank transfer: they see the bank details and the reference to use.
     - Pay on the day: cash or card when Nimbus arrives.

PayFast is in TEST MODE (sandbox: true). No real money moves.
To go live:
  1. Nimbus signs up at payfast.io and links their bank account there.
  2. In the PayFast dashboard, copy the Merchant ID and Merchant Key.
  3. In js/book.js set sandbox: false and paste them in.
  4. Do NOT set a PayFast passphrase. This site has no server,
     so a passphrase would be visible to anyone.
  5. Always check the PayFast dashboard to confirm a payment
     before treating a booking as paid.

Bank transfer: replace BANK NAME, account number and branch code in js/book.js.

Note: the "paid" message only shows after a real return from PayFast if the site
is online (not opened from your computer as a file).
