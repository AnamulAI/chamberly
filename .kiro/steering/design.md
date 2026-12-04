---
inclusion: always
---

# Design system

Chamberly must look like a real, premium healthcare product, not a template. Every screen follows these rules. Pages already built (queue, booking, assistant, demo phone, doctor page) are restyled to match.

## Feel
Calm, trustworthy, modern. Generous white space, soft depth, one strong brand colour, clear hierarchy. Mobile first: most patients use a phone.

## Colour (define as Tailwind theme tokens in `tailwind.config.ts`, never hard-code hex in components)
- `brand`: deep teal scale (600 = #0F766E, 50 = #F0FDFA). Primary buttons, links, the "now serving" number.
- `ink`: slate text scale. Body text ink-700, headings ink-900.
- `surface`: warm off-white page background (#F8FAFB), white cards.
- `moved`: violet, only for the "Moved ahead" badge and its reason.
- `warn`: amber, only for notices and the privacy note.
- Status colours: waiting = blue, in room = green, done = grey, absent = red, report only = amber. Always pair colour with a text label.

## Type
- Bengali-first. Fonts: "Hind Siliguri" (Bengali) and "Inter" (Latin), loaded in `index.html`, with a system fallback.
- Scale: hero 36–44px, h1 28px, h2 20px, body 16px, small 14px. Line height 1.6 for Bengali text.
- Tokens and queue numbers use tabular numerals and bold weight.

## Layout and components
- Max content width 1120px on desktop, 100% minus 16px padding on phones. No horizontal scroll at 360px.
- Cards: white, radius 16px, 1px border `ink-100`, soft shadow. Buttons: 44px minimum tap height, radius 12px, clear hover, focus and pressed states.
- Build small shared components in `src/components/ui/` (Button, Card, Badge, StatusPill, PageShell, LiveDot). Pages compose them; no copy-pasted class strings.
- Every page has a header with the Chamberly wordmark (plain text logo, no external logo) and a footer line: "Demo with fictional data. SMS messages are simulated."
- Doctor page: hero with name, title, expertise chips, a clear "Book a serial" button, chamber cards with day and time rows. Use an initials avatar, no photos of real people, no stock photos, no reviews or ratings.

## Navigation (the product must feel connected)
- The doctor owns the brand: the public header shows the doctor's monogram mark and name; Chamberly appears only as "Powered by Chamberly" in the footer.
- Nobody should need to type a URL. Every page has a back link to its logical parent and a breadcrumb; every end state (booking done, move saved, SMS sent) offers the next useful action as a button.
- A floating "Judge tour" button on every page links the judge journey together.

## Icons and illustration
- Icons: `lucide-react` only, 20–24 px, stroke 1.75, brand or ink colours. Medical icons for services (ear, wind, mic, stethoscope, file-text).
- Illustrations are original inline SVG in brand colours (doctor avatar, empty states). No photos of real people, no stock photos, no third-party logos.

## Motion (purposeful, 150–300 ms, ease-out, no motion libraries)
- Live queue: rows slide smoothly to their new position when the order changes; a newly moved row shows a one-time highlight on its "Moved ahead" badge.
- "Now serving" number fades and slides when it changes.
- A small pulsing `LiveDot` with "Live, updated Ns ago" next to the queue title.
- Demo phone: new SMS bubbles slide up and fade in.
- Page content fades in with a short stagger on first load.
- Respect `prefers-reduced-motion`: turn all of the above into instant changes.

## Quality bar
- Colour contrast at least 4.5:1 for text. Visible keyboard focus. Labels on every form field.
- Empty, loading and error states are designed, not raw text.
- Never invent claims, awards, patient counts, reviews or testimonials.
