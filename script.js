// ─────────────────────────────────────────────────────────────
// Hotel Ramdev — nav behaviour + DigiStay booking-engine deep link
// ─────────────────────────────────────────────────────────────

// Nav scroll behavior — solid background after 60px scroll.
// Inner pages can set <nav class="nav solid"> to skip scroll-watching.
(function () {
  const nav = document.getElementById('nav');
  if (!nav) return;
  if (nav.classList.contains('solid')) return;

  const onScroll = () => {
    if (window.scrollY > 60) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// Mobile menu — below 980px the nav links collapse behind the ☰ button.
(function () {
  const nav = document.getElementById('nav');
  const toggle = nav && nav.querySelector('.menu-toggle');
  const links = nav && nav.querySelector('.nav-links');
  if (!toggle || !links) return;

  const setOpen = (open) => {
    links.classList.toggle('open', open);
    nav.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '✕' : '☰';
  };

  toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => setOpen(!links.classList.contains('open')));

  // Close on Esc, and whenever the viewport grows back past the breakpoint —
  // otherwise the open state strands the desktop nav in its stacked layout.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) setOpen(false);
  });
})();

// ─────────────────────────────────────────────────────────────
// Booking engine
//
// Live rates, availability and checkout live on the DigiStay booking engine.
// This site never quotes an availability or a total — it hands the guest's
// dates over and lets the engine stay the source of truth.
//
// Verified contract (2026-07-15):
//   https://digibooking.in/hotel/<propertyId>?checkIn=DD-MM-YYYY&checkOut=DD-MM-YYYY&rooms=<adults>-<children>
//   https://digibooking.in/H585  → short code for the same property, no dates
// ─────────────────────────────────────────────────────────────
const BOOKING = {
  propertyId: '356b0eb0-b8fd-4016-a63e-0e0fb6099c3b',
  base: 'https://digibooking.in/hotel/',
  shortLink: 'https://digibooking.in/H585',
};

// The engine expects DD-MM-YYYY; <input type="date"> gives YYYY-MM-DD.
function toEngineDate(isoDate) {
  const [y, m, d] = isoDate.split('-');
  return `${d}-${m}-${y}`;
}

function bookingUrl({ checkIn, checkOut, adults, children }) {
  const url = new URL(BOOKING.base + BOOKING.propertyId);
  if (checkIn) url.searchParams.set('checkIn', toEngineDate(checkIn));
  if (checkOut) url.searchParams.set('checkOut', toEngineDate(checkOut));
  url.searchParams.set('rooms', `${adults || 2}-${children || 0}`);
  return url.toString();
}

function isoShift(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

(function () {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const checkin = form.querySelector('#checkin');
  const checkout = form.querySelector('#checkout');

  // Default to tonight → tomorrow, and never allow a past arrival.
  checkin.min = isoShift(0);
  checkin.value = isoShift(0);
  checkout.min = isoShift(1);
  checkout.value = isoShift(1);

  // Departure always trails arrival by at least one night.
  checkin.addEventListener('change', () => {
    const next = new Date(checkin.value);
    next.setDate(next.getDate() + 1);
    const nextIso = next.toISOString().slice(0, 10);
    checkout.min = nextIso;
    if (checkout.value <= checkin.value) checkout.value = nextIso;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    window.open(
      bookingUrl({
        checkIn: checkin.value,
        checkOut: checkout.value,
        adults: form.querySelector('#adults').value,
        children: form.querySelector('#children').value,
      }),
      '_blank',
      'noopener'
    );
  });
})();

// Pages without the date form (rooms, facilities, gallery, contact) send their
// "Book" buttons straight to the engine; the guest picks dates there.
(function () {
  document.querySelectorAll('[data-book]').forEach((el) => {
    el.setAttribute('href', BOOKING.shortLink);
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener');
  });
})();

// ─────────────────────────────────────────────────────────────
// Enquiry form (contact page)
//
// The site is static — there is no server to POST to. Rather than swallow an
// enquiry silently, the form composes the email in the guest's own mail app so
// they can see it leave. Bookings don't come through here; they go to the
// engine, which can actually hold a room.
// ─────────────────────────────────────────────────────────────
const ENQUIRY_TO = 'hotelramdev4000@gmail.com';

(function () {
  const form = document.getElementById('enquiry-form');
  if (!form) return;

  const val = (id) => (form.querySelector('#' + id)?.value || '').trim();

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = `${val('name')} ${val('lname')}`.trim();
    const stay = val('checkin') && val('checkout')
      ? `${val('checkin')} to ${val('checkout')}`
      : 'Dates not fixed yet';

    const body = [
      `Name: ${name}`,
      `Email: ${val('email')}`,
      `Phone: ${val('phone') || '—'}`,
      '',
      `Stay: ${stay}`,
      `Guests: ${val('guests')}`,
      `Room preference: ${val('room')}`,
      '',
      'Message:',
      val('message') || '—',
    ].join('\n');

    window.location.href =
      `mailto:${ENQUIRY_TO}` +
      `?subject=${encodeURIComponent('Website enquiry — ' + (name || 'Hotel Ramdev'))}` +
      `&body=${encodeURIComponent(body)}`;
  });
})();

// ─────────────────────────────────────────────────────────────
// Floating actions — Book Now + WhatsApp
//
// Book Now is the primary action: it goes straight to the DigiStay booking
// engine, which is where a room is actually held. WhatsApp is the human
// fallback for anything a booking page can't answer. No phone button — we
// steer guests to the engine and to written enquiries, not the front desk.
// Injected here so the markup lives in one place, not five HTML files.
// ─────────────────────────────────────────────────────────────
const CONTACT = {
  phone: '8875430004',          // local number, as dialled in India
  countryCode: '91',
  whatsappText: "Hi Hotel Ramdev, I'd like to book a room. Could you help me with dates and availability?",
};

(function () {
  const intl = CONTACT.countryCode + CONTACT.phone;
  const wa = `https://wa.me/${intl}?text=${encodeURIComponent(CONTACT.whatsappText)}`;

  const wrap = document.createElement('div');
  wrap.className = 'floating-actions';
  wrap.innerHTML = `
    <a class="fab fab-whatsapp" href="${wa}" target="_blank" rel="noopener" aria-label="Chat with Hotel Ramdev on WhatsApp">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm0 18.15c-1.52 0-3.01-.41-4.3-1.18l-.31-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 01-1.26-4.36c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 012.41 5.82c0 4.54-3.69 8.23-8.24 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29z"/></svg>
    </a>
    <a class="fab fab-book" href="${BOOKING.shortLink}" target="_blank" rel="noopener" aria-label="Book now on our booking page">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg>
      <span>Book Now</span>
    </a>`;
  document.body.appendChild(wrap);
})();

// Copyright year, so the footer never goes stale.
(function () {
  const y = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = y));
})();
