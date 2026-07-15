# Hotel Ramdev — website

The website for **Hotel Ramdev**, Jaipal Basti, Pokhran, Rajasthan 345023.

Static HTML/CSS/JS. No build step, no framework, no dependencies. Open
`index.html` in a browser and it runs.

Built on **template-1** (the boutique/heritage design) from
`digistay-website-templates`. Every other template, the template picker, and the
`fill_template.py` find/replace script have been removed — this repo is one
website, not a template library.

## Structure

```
├── index.html          Home — hero, booking bar, rooms, facilities, location
├── rooms.html          All six room types with specs and rates
├── facilities.html     Facilities grouped by theme + house rules
├── gallery.html        Photographs, grouped by area and room
├── contact.html        Enquiry form, address, getting here
├── styles.css          Design system + all page styles
├── script.js           Nav, booking-engine deep link, enquiry form
└── images/             34 photographs of the property
```

## Booking

The site does not hold rooms, quote totals, or take payment. It hands the
guest's dates to the **DigiStay booking engine**, which owns availability,
rates, taxes and checkout.

Deep-link contract (verified live 2026-07-15):

```
https://digibooking.in/hotel/<propertyId>?checkIn=DD-MM-YYYY&checkOut=DD-MM-YYYY&rooms=<adults>-<children>
https://digibooking.in/H585    short code, same property, no dates
```

| Thing | Value |
|---|---|
| Property ID | `356b0eb0-b8fd-4016-a63e-0e0fb6099c3b` |
| Short code | `H585` |
| Date format | `DD-MM-YYYY` (the `<input type="date">` value is converted in `toEngineDate`) |
| `rooms` param | `<adults>-<children>` — **not** a room count |

All of this lives in the `BOOKING` object at the top of `script.js`. The date
form on the homepage builds a full deep link; the `Book Now` buttons on every
other page carry `data-book` and are pointed at the short code at runtime.

## Content provenance

Every fact on this site comes from the property's own record — the CSV export of
`property_id 356b0eb0…` and the live booking-engine page. Rates, occupancy,
extra-guest charges, the 42 amenities, the house rules and the landmark
distances are all copied from there, not invented.

Two deliberate omissions:

- **No phone number.** The property record doesn't contain one. Rather than
  invent a number, the contact page routes to email and the booking engine. To
  add one: put it in the nav, `contact.html` (Direct lines), and the footer.
- **No GSTIN on the page.** The record's GST value (`22AAAAA0000A1Z5`) is a
  placeholder — `AAAAA0000A1Z5` is the dummy PAN pattern, and state code `22` is
  Chhattisgarh, not Rajasthan (`08`). Publishing it would put a fake tax number
  on a live hotel site. Add the real GSTIN to the footer once it's on record.

There are no testimonials or guest reviews on the site, because the property
record contains none and inventing them isn't an option.

## Images

34 photographs, downloaded from the property's own S3 media and committed
locally — no CDN dependency. Duplicates in the source (one image was filed
against five room types) were removed. All were resized to max 1920px and
recompressed: 481 MB → 14 MB.

To replace a photo, keep the filename and drop the new file in `images/`. No
HTML change needed.

Filenames follow `<area>-<tag>.jpg`, e.g. `property-cover-1.jpg`,
`suite-bathroom.jpg`, `family-room-view-3.jpg`.

The Banquet Hall has no photographs in the property record; its row on
`rooms.html` uses the building exterior. Swap in a real hall photo when one
exists.

## Local preview

```bash
python3 -m http.server 4507
# → http://localhost:4507
```

## Deploying

Pure static — any host works, no build step.

```bash
# Netlify
netlify deploy --prod --dir=.

# Vercel
vercel --prod
```

Or upload the folder to S3 + CloudFront, Cloudflare Pages, or any static host.

## Design

Inherited from template-1: Fraunces (headings) + Inter (body), 1280px
container, breakpoints at 980px and 580px.

The palette was retuned from the template's sage green to the property's own
colours — sandstone cream (`--bg: #F7F2E9`) and the lobby's teal (`--accent:
#1F5F5B`). Tokens are at the top of `styles.css`.

## Credits

- Template-1 design by Dhruv (Digistay marketing lead)
- Photographs: the property's own
