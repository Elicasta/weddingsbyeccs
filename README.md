# Weddings by ECCS

Reusable private wedding proposal system for Emma Cast Creative / EC Creative Studios.

## URL model

One deployed site can serve a separate custom proposal for every wedding client:

- `/cristina`
- `/taylor`
- `/jordan-and-maya`

With the custom domain connected in Vercel, those become:

- `weddingsbyeccs.eccreativestudios.com/cristina`
- `weddingsbyeccs.eccreativestudios.com/taylor`

The site root (`/`) is a general EC Creative Studios weddings landing page. It introduces wedding photography and film and links to the studio inquiry form. It does not open any client's proposal and it does not show package prices.

Unknown or archived proposal URLs show a friendly unavailable page with the same Request a Quote button.

The shared design and pricing live once. Client-specific content is loaded from the URL slug.

## Shared template

`template-data.js`

This contains the standard ECCS photography collections and optional film add-ons. Update this file when pricing or package deliverables change. Every client proposal inherits the update.

## Client proposals

Client files live in:

`clients/<slug>.js`

A client file controls:

- name
- wedding date
- venue
- location
- guest count
- hero copy
- visual direction
- priorities
- recommended photography collection
- recommended film add-on
- whether the proposal is active
- `filmFirst: true` when film is the main collection and photography is the optional add-on

## Creating a new client

1. Copy an active client file, for example `clients/alexismartucci.js`.
2. Rename the copy to the desired URL slug, for example `clients/taylor.js`.
3. Update the client data and recommendation.
4. Leave `active: true` in the file, or omit the flag.
5. For a film first proposal, set `filmFirst: true` and supply standalone film prices plus photography add-on prices in the client file.
6. Push the file.

The new proposal is then available at `/taylor` without creating another website or repository.

## Archiving a proposal

Keep the client file in the repository. To take a proposal offline after the wedding has passed or the couple has booked:

1. Set `active: false` in `clients/<slug>.js`.
2. Push the change.

The next deploy will:

- show the unavailable-proposal page at `/<slug>`, with a Request a Quote button and no client details
- stop publishing that client's file, including email, phone, Instagram, and quote links

`archived: true` is treated the same way as `active: false`. Reactivate a proposal by setting `active: true` and removing `archived`.

## Current collection structure

Photography:

- Classic Collection · 8 hours · $4,500
- Full Day · 10 hours · $5,500
- Legacy Collection · 12 hours · $6,750

Optional film:

- Classic Film · 8 hours · +$3,000
- Luxe Film · 10 hours · +$4,000
- Legacy Film · 12 hours · +$5,000
- Photography Only · $0

## Deployment

Deploy this repository once to Vercel and attach:

`weddingsbyeccs.eccreativestudios.com`

`npm run build` writes the public site to `dist/`. Only active client files are copied into that output, so archived proposal data is not served as a static file.

Vercel rewrites client slugs to the shared proposal shell while static files continue to load normally.

The site sends `noindex, nofollow, noarchive` headers because these are private proposals, not public pricing pages.
