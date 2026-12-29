# Hotbit Infosoft — preview build

Static preview of the reworked Hotbit Infosoft site, for sharing with prospects.

**This is not the production site.** It is served with `X-Robots-Tag: noindex, nofollow`
and a disallow-all `robots.txt` so it cannot be indexed or compete with the live domain.

Known placeholders, unchanged in this build:
- booking link (`BOOKING_URL` in `assets/js/main.js`) — empty, buttons fall back to mailto
- contact + newsletter form endpoint (`data-endpoint`) — empty, form falls back to mailto
- US phone number — commented out on the contact page
- Site Butler embed — not present
