# OfficeIndex (anotheroffice)

A searchable, comparable index of free, open-source and online office suites —
desktop, web, self-hosted and modular — with honest licensing labels.

Live sites (both deploy on push to `main`):

- https://testednation.github.io/anotheroffice/
- https://anotheroffice.vercel.app/

## What's in the index

55 entries in `src/data/officeSuites.ts`, covering:

- **Flagship desktop** — LibreOffice, ONLYOFFICE, Apache OpenOffice, Calligra,
  WPS Office, SoftMaker FreeOffice
- **New-wave native** — the ArtCraft office apps (WordCraft, GridCraft,
  DeckCraft, PdfCraft), ApexDesk, ElyOffice, GenOffice, Ibis Office,
  HermesOffice, ElixirOffice, Kantor, Bramble Office, OfficeDex
- **Online office** — Google Docs, Microsoft 365 for the Web, Zoho, iCloud
  iWork, Proton Docs, Canva, Polaris, Notion, Bento, Tiny Little Office,
  VibeOffice, PPTist, Framapad, Framacalc, ONLYOFFICE DocSpace
- **Self-hosted web** — Collabora Online, CryptPad, Nextcloud Office,
  ZetaOffice, Etherpad, Grist, HedgeDoc, La Suite Docs, Stirling PDF,
  NocoDB, Outline
- **Modular engines** — Univer, IronCalc, BetterOffice, OfficeCLI
- **Lightweight / local-first** — AbiWord, Gnumeric, Zettlr, AppFlowy,
  AFFiNE, MRNote

Licences are labelled as they are: OSI open source, source-available
(e.g. ApexDesk, NocoDB, Outline, Stirling PDF open-core), free online
service, or freeware/freemium (WPS, FreeOffice, Polaris, Notion). Alpha and
beta projects say so in their caveats.

## Inclusion criteria

A suite is added when it is genuinely free to use (no card, no activation
bypass), actually usable today (download, demo or hosted service), and
covers at least one office module: docs, sheets, slides, PDF, database,
notes or drawing. Activation-bypass tools, dead projects and pure
libraries with no usable app are not listed.

## Watch list

Checked regularly for new free/online office suites on GitHub and the web.
Candidates being watched before adding (too early, unclear licence, or
overlapping an existing entry): tuna-os/gtk-office-suite, Leafen, OpenLark,
Baserow, Teable, Puter, Awfice (stale since 2023).

## Develop

```sh
npm install --legacy-peer-deps
npm run dev
npm run build
npm run lint   # tsc --noEmit
```

GitHub Pages builds with `GITHUB_PAGES=true` (base `/anotheroffice/`);
Vercel builds the same `main` branch at the root. `.npmrc` keeps
`legacy-peer-deps=true` for both.
