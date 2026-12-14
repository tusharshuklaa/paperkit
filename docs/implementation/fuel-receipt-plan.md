# Fuel Receipt Implementation Plan

Status: implemented locally in steps 1-7; not committed, not deployed.

Differences from the plan as built:

- Aging effects use one seeded canvas generator (`build-effect-ops.ts` → `render-effect-layer.ts`). Fold lines and Wrinkled project the ink and shade the paper from the same crease map. Preview and PDF keep selectable text beneath the rendered image.
- Wikimedia Commons has no Nayara or Jio-bp logo file, and Shell only as a wordmark. Those three bundled logos are plain wordmarks (see `lib/fuel-receipt/logos/SOURCES.txt`).
- The bundled fonts have no ₹ glyph, so templates print "Rs".
- Templates are row layouts (`layout-receipt.ts`) rendered by one HTML and one PDF renderer, not five separate component files.
- A Receipt Draft can be kept only when the receipt is valid.
- `apps/web` imports the app by relative path and `@fuel/*`, like the driver route, so it has no `@repo/fuel-receipt` dependency.

## Goal

Build the Fuel Receipt tool described in the [spec](../specs/fuel-receipt.md) as workspace `apps/fuel-receipt` (`@repo/fuel-receipt`). Expose it through `apps/web` at `/fuel-receipt`, following [ADR 0002](../adr/0002-single-domain-tools.md). Deployment is out of scope.

This document is an implementation plan. It does not authorize deploying, committing, creating a branch, or running CI.

## Confirmed Decisions

1. **Positioning**: a public PaperKit catalog tool, category `expense-proof`. A dealer/OMC tool is a separate later track.
2. **Terms**: Fuel Receipt, Fuel Station, Fuel Company, Product, Preset Type, Station Profile, Receipt Draft, Receipt Template, Paper Style, Paper Size, Aging Effect. Write `apps/fuel-receipt/GLOSSARY.md` and its `GLOSSARY-MAP.md` entry during scaffold, not before. A folder under the `apps/*` workspace glob that has no `package.json` may break `bun install`.
3. **Architecture**:
   - Own workspace.
   - `next dev` on port 3004, plus a VS Code task "Fuel Receipt preview" on port 3104.
   - `apps/web/app/fuel-receipt/page.tsx` re-exports the page, as the driver route does.
   - No backend in v1.
4. **Stack**: Reuse what the driver slip app already uses:
   - React Hook Form with one Zod schema in `lib/fuel-receipt/`
   - `@repo/ui`
   - `printDocument()` and `downloadPdf()` from `@repo/document-engine`
   - `@react-pdf/renderer`
   - `next-themes`
   - `lucide-react`
5. **Products**: Petrol and Diesel, with an optional display-name override (XP95, Speed, Power, XtraGreen). No CNG, LPG or EV.
6. **Fuel Companies**: IOCL, BPCL, HPCL, Nayara, Jio-bp, Shell, and Other with an uploaded logo. Logos are monochrome.
7. **Fields**: listed in the table below. Fuel is outside GST, so there is no GSTIN; tax lines are CST/LST/VAT. No customer name.
8. **Calculations**:
   - Preset Type Amount → volume = amount ÷ rate.
   - Preset Type Volume → amount = volume × rate.
   - Round to 2 decimals and zero-pad as each template does.
   - Never render `NaN`.
   - Density is checked against a range of about 710–860 kg/m³.
9. **Templates**: Five layout-based templates that work with any Fuel Company:
   - T1: condensed sans
   - T2: uppercase monospace
   - T3: two-column, values right-aligned
   - T4: dot-matrix
   - T5: pre-printed cash memo, with handwritten values
10. **Paper Size**: 80 mm or 58 mm for T1–T3, 76 mm for T4, A6 for T5. Roll heights fit the content.
11. **Paper Style**: Fresh thermal, faded thermal, dot-matrix stock and plain. Any style works with any template; each template has a default.
12. **Aging Effects** (an optional feature, by product decision):
   - Five effects: Fold lines, Wrinkled, Thermal fade, Ink streak, Smudge.
    - Each has an on/off toggle and light, medium or heavy intensity. Effects can be combined.
    - A seed per receipt, plus a Shuffle button.
    - Effects appear in the preview and the PDF, but not in browser print.
   - Fold lines and Wrinkled use the same seeded geometry for paper and ink. Other marks layer over them.
13. **Dates**: No date validation; future dates are allowed. 12h or 24h follows the template. Printed on = transaction time + 1 min, editable. FCC Date/Time defaults to "Not Available".
14. **Locale**: INR only, with "Rs", "Rs/L" or "₹" per template. English only. DD/MM/YY or DD/MM/YYYY per template.
15. **Inputs**:
    - Validation is lenient (spec story 29).
    - Free-text placeholders are realistic but made up, never copied from real scanned receipts.
    - Test fixtures use the same made-up values.
16. **Station address**: Typed by hand in v1. Saved in Station Profiles.
17. **Fuel rate**: Typed by hand in v1. The Station Profile remembers the last rate and density for each product.
18. **Persistence**:
    - localStorage keys `paperkit.fuel-receipt.*`, versioned.
    - Several Station Profiles, plus one Receipt Draft that is saved only when the user explicitly keeps it.
    - A last-used profile pointer and a Clear Saved Data control.
    - Storage quota errors are shown to the user, and previously saved data is kept.
19. **Output**:
    - PDF at the real Paper Size, with selectable text under any effect overlays.
    - Browser print uses `@page` set to the Paper Size.
    - No watermark.
    - File name `fuel-receipt-<station-slug>-<YYYY-MM-DD>-<receipt-no>.pdf`.
20. **Scope**: One receipt at a time; no batch. No PNG export in v1.
21. **Catalog**:
    - Rename registry id `petrol-receipt` to `fuel-receipt` and name "Petrol & Fuel Receipt" to "Fuel Receipt".
    - Rewrite the description: the current one promises GST breakdowns and odometer fields, which this tool doesn't provide.
    - Set status to `live` with `href: '/fuel-receipt'` only after the local route is verified.

### Field Set

| Group | Fields | Station Profile or per receipt | Required |
|---|---|---|---|
| Header | Fuel Company, logo, welcome line (from template), station name, address, Tel. No. | Profile | Company, name, address |
| Station IDs | FCC ID, CST No., LST No., VAT No. | Profile | No |
| Look | Receipt Template, Paper Style, Paper Size, footer message | Profile (footer is editable on each receipt) | Template defaults |
| Dispense | Receipt No. (label configurable: Receipt No./Inv. No.), FIP No., Nozzle No., Product, display name, Density, Preset Type, Rate, Volume, Amount | Per receipt | Receipt No., Product, Rate, plus Amount or Volume |
| Totalizers | Atot, Vtot | Per receipt, toggle off by default | No |
| Customer | Vehicle No., Mobile No. | Per receipt | No; blank prints as the template's printer would |
| Time | Date, Time, Printed on | Per receipt | Date, Time |
| Ops | Attendant ID, FCC Date, FCC Time, payment mode (Cash/Card/UPI) | Per receipt | No |
| Effects | Toggles, intensities, seed | Per receipt | No |

### Placeholders

| Field | Placeholder |
|---|---|
| Station name | `SHREE GANESH FUELS` |
| Address | `PLOT 12, RING ROAD, LAJPAT NAGAR, NEW DELHI 110024` |
| Tel. No. | `011-2345 6789` |
| Receipt No. | `K4521` |
| FCC ID | `0000000001234567` |
| FIP / Nozzle | `02` / `04` |
| Density | `745.3` |
| Vehicle No. | `DL 3C AB 1234` |
| Mobile | `98765 43210` |
| VAT No. | `07123456789` |
| LST No. | `07ABCDE1234F1Z5` |
| Attendant ID | `ATT-07` |

## Evidence And Boundaries

- Reference layouts:
  - Two scanned IOCL receipts, the basis for T1. They contain real station identifiers; don't copy them.
  - Five competitor UIs, used for the field inventory only.
- Reuse targets:
  - [Driver slip app](../../apps/driver-salary-slip/): form, preview, PDF, draft storage and test shape.
  - [`prepare-receipt-pdf-fonts.ts`](../../apps/driver-salary-slip/lib/driver-salary-slip/prepare-receipt-pdf-fonts.ts): fonts, logos and textures are bundled with `new URL(..., import.meta.url)`, not `public/`, because `apps/web` embeds the package.
  - [Document output notes](document-output.md).
- `@react-pdf/renderer` limits:
  - TTF/WOFF fonts only, no WOFF2.
  - No CSS filters or blend modes, so effects must be raster layers.
  - Limited SVG, so logos are PNG.
- Fonts: OFL only, bundled as TTF.
  - T1: condensed sans (Roboto Condensed or Oswald).
  - T2/T3: monospace (Courier Prime).
  - T4: dot-matrix (Doto or a 5×7 pixel font).
  - T5: Caveat for handwritten values.
  - Confirm each font's licence and its PDF rendering before committing to it.
- Logos: Wikimedia Commons SVGs, rasterised once to grayscale PNG at 2x print resolution.
- Price data: no free official API gives district-level prices for past dates. PPAC publishes daily PDFs for the 4 metros only, since 2017.
- Maps: public Nominatim forbids autocomplete. OSM has about 19.5k Indian fuel stations; 52% carry a brand tag and under 8% have address tags.
- Registry rename touches these files:
  - [tools.ts](../../packages/tool-registry/src/tools.ts)
  - [tools.test.ts](../../packages/tool-registry/src/__tests__/tools.test.ts)
  - [shell.test.ts](../../apps/web/__tests__/shell.test.ts)
  - [paperkit-platform-shell.md](../specs/paperkit-platform-shell.md), which references the old id; update or leave it as history.

## Functional Matrix

| Area | Required behavior | Acceptance evidence |
|---|---|---|
| Initial state | Now date/time, Petrol, Preset Type Amount, T1, fresh thermal, 80 mm, effects off, last Station Profile loaded, other fields blank with placeholders | Fresh and returning-session tests |
| Calculations | Amount preset ↔ Volume preset; 2-decimal rounding; template padding; no `NaN` while typing | Unit tests at boundaries: 0, empty, tiny rate, 9999.99 |
| Validation | Required set; lenient formats; Mobile 10 digits; no date limits | Schema tests |
| Templates | 5 layouts, same form state, blank-field rules per template | Each template × filled/blank fixtures |
| Paper | Size per template; any Paper Style with any template, per-template defaults | Preview dimensions, PDF page size |
| Effects | 5 toggles × 3 intensities; deterministic per seed; Shuffle; aria-hidden; not in print | Seed test; preview/PDF parity; print snapshot without overlays |
| Logos | 6 bundled + upload (≤1 MB in, ≤400 px grayscale PNG out) | Upload, invalid file, oversize, storage |
| Profiles | New/Duplicate/Rename/Delete (with confirmation); last used; last rate and density per product; next receipt no. suggestion | Storage tests incl. corrupt JSON, old version, quota error |
| Draft | Saved only when the user keeps it, restored on request, cleared by Clear Saved Data | Storage unchanged until explicit keep |
| PDF | Real Paper Size, selectable text, effects layered on top, file name pattern | PDF text extraction (`pdfjs-dist`), page size |
| Print | `@page` set to Paper Size, no effects, receipt only | Playwright print emulation |
| UI | Form/preview columns, mobile stack, zoom, light/dark editor with light paper, keyboard, reserved error space | Playwright: desktop/mobile × light/dark |
| Privacy | No network calls carrying form data, no telemetry | Network inspection in Playwright |

## Ordered Implementation

### 1. Scaffold

1. Copy the driver app's manifest shape into `apps/fuel-receipt`:
   - package `@repo/fuel-receipt`
   - same Next/React/Zod/RHF/react-pdf versions
   - scripts `dev` (port 3004), `build`, `start`, `typecheck`, `check-types`, `lint`, `fmt`
2. Add the app layout, page, globals.css and Next/PostCSS/TS config, mirroring the driver app.
3. Write `GLOSSARY.md` and add its entry to `GLOSSARY-MAP.md`.
4. Add the VS Code task "Fuel Receipt preview" (port 3104).

Check: app typecheck and a filtered build pass.

### 2. Schema, Calculations, Formatting

1. Write `lib/fuel-receipt/form-schema.ts`: one Zod schema covering the field set, Preset Type, template, paper and effects.
2. Write pure helpers, one per file:
   - volume/amount calculation
   - zero-padded number formatting for each template
   - date/time formatting for each template
   - receipt-number increment
3. Write `receipt-data.ts` to turn form values into display-ready data, including the blank-field rules for each template.

Check: bun tests for the schema, calculations, padding and formatting.

### 3. Templates And Preview

1. Build `ReceiptTemplate1.tsx` … `ReceiptTemplate5.tsx`. Each consumes `ReceiptData` and is sized by Paper Size.
2. Bundle fonts and logos as listed in Evidence And Boundaries.
3. Build `ReceiptPreview.tsx` with zoom, always-light paper, and the pickers above it.
4. Build `FuelReceiptForm.tsx`, grouped as Station, Dispense, Customer, Time, Ops, with placeholders and reserved error space.

Check: Playwright renders each template with full and blank fixtures, at desktop and mobile size, in both themes.

### 4. Paper Styles And Aging Effects

1. Add paper backgrounds for the four styles.
2. Render the seeded effects at each Paper Size's aspect ratio.
3. Write a seeded generator for the fade and streak masks, plus a seeded RNG helper.
4. Build the effects controls: toggle and intensity per effect, plus Shuffle.

Check: the same seed gives the same output; overlays are `aria-hidden`; effects are excluded from print CSS.

### 5. Station Profiles And Draft

1. Write `profile-storage.ts` and `draft-storage.ts`: versioned keys, validated reads, quota-safe writes.
2. Add the profile picker with New, Duplicate, Rename and Delete (with confirmation), the last-used pointer, the per-product memory of last rate and density, and the next receipt number suggestion.
3. Add logo upload: type and size checks, grayscale, shrink to at most 400 px, PNG data URL.
4. Add Clear Saved Data.

Check: storage tests cover corrupt data, unsupported versions, quota errors and the delete flow.

### 6. PDF And Print

1. Build `ReceiptPdfPage.tsx` for each template, at the real Paper Size, with effects as `<Image>` layers above the text.
2. Download through `downloadPdf()` with the agreed file name.
3. Print through `printDocument()` with `@page` set to the Paper Size; print only the receipt, without effects.

Check: PDF page size and text extraction tests; preview-to-PDF parity test; print emulation.

### 7. Integration

1. Add `apps/web/app/fuel-receipt/page.tsx` and the workspace dependency in `apps/web/package.json`, mirroring the driver route.
2. Update the registry: id, name, description, then `live` + `href` once the route works. Update the registry and shell tests.
3. Add root `test:fuel-receipt` and extend the root `test` script.
4. Run `fallow audit`, `biome check`, typecheck, and both apps' builds.

Check: `/fuel-receipt` works inside the shell, the catalog card links to it, and all tests pass.

## Deferred

| Item | Why deferred | Next step |
|---|---|---|
| Per-company receipt research | Field labels and order may differ between IOCL, BPCL, HPCL, Nayara, Jio-bp and Shell | Collect real receipt samples per company; adjust templates, labels and defaults |
| Fuel Station autocomplete | Needs a data pipeline | Build a static index from the Geofabrik India extract (`amenity=fuel`, brand tags); autocomplete locally; derive city/PIN from admin boundaries; ODbL attribution. Fallback: Geoapify, Google Places or Ola Maps |
| Reference fuel price | No free district-level history | Ingest PPAC metro PDFs on the server (credit PPAC); show as "reference city, may differ" |
| PNG export | Needs a new dependency | Choose a renderer (PDF→canvas via `pdfjs-dist` is already a dev dep) |
| Dealer/OMC track | Separate product | Plan separately: DUPLICATE marking, numbering sequences, batch, direct thermal printing |
