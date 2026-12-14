## Problem Statement

People in India who bought petrol or diesel often need the receipt later, for example to claim a fuel reimbursement. The original thermal slip is often lost or faded by then. Existing generators work, but they mix up terms, show `NaN` in calculations, offer a currency picker that makes no sense in India, and print in layouts that look nothing like real fuel-station receipts. The PaperKit catalog already lists a Fuel Receipt as coming soon, but the tool doesn't exist yet.

## Solution

Build an independent Fuel Receipt tool in the PaperKit monorepo, exposed at `/fuel-receipt`. A user enters the Fuel Station and dispense details and watches a live preview of the receipt. They pick one of five Receipt Templates based on real Indian POS layouts, a Fuel Company logo, a Paper Style and a Paper Size, and can turn on optional aging effects. Volume and amount are calculated from the rate and the Preset Type. Output is a PDF at the real paper size, or browser printing on a roll or A6 printer.

Station details are kept as reusable Station Profiles in browser storage. There are no accounts, no backend and no telemetry. INR and English only.

## User Stories

### Workspace and layout

1. As a user, I want the generator on the first screen, so I can start without a marketing page.
2. As a desktop user, I want the form and live preview side by side, so I see each change right away.
3. As a mobile user, I want a single column with a jump link to the preview, so nothing scrolls sideways.
4. As a user, I want light and dark themes for the editor, while the receipt always shows on light paper.
5. As a user, I want zoom −/+ on the preview, so I can read narrow 58 mm receipts.

### Fuel Station and Station Profiles

6. As a user, I want to pick a Fuel Company (IOCL, BPCL, HPCL, Nayara, Jio-bp, Shell or Other), so the receipt carries the right logo.
7. As a user, I want to upload a logo when I choose Other, so unlisted companies are covered.
8. As a user, I want uploaded logos turned grayscale and shrunk, so they look thermal-printed and don't fill browser storage.
9. As a user, I want to enter the station name, address, Tel. No., FCC ID and CST/LST/VAT numbers, so the header matches a real receipt.
10. As a user, I want to save these as a Station Profile, so I don't retype them.
11. As a user, I want to create, duplicate, rename and delete Station Profiles, and confirm before a delete.
12. As a user, I want my last-used Station Profile loaded on my next visit.
13. As a user, I want each profile to remember the last rate and density for each product, so the next receipt starts prefilled.
14. As a user, I want the profile to suggest the next receipt number when the last one ended in digits.
15. As a user, I want a clear error when browser storage is full, and my existing saved data left intact.
16. As a user, I want one control that clears all saved data.

### Dispense details

17. As a user, I want to choose Petrol or Diesel and optionally show a branded name such as XP95 or Speed.
18. As a user, I want to pick a Preset Type of Amount or Volume, so the receipt shows how the sale was preset.
19. As a user, I want volume worked out from amount ÷ rate (or amount from volume × rate), rounded to 2 decimals, so the numbers agree.
20. As a user, I want the preview never to show `NaN` or a broken number while I'm still typing.
21. As a user, I want to enter Receipt No., FIP No., Nozzle No. and Density, so the receipt reads like real dispenser output.
22. As a user, I want to show Atot/Vtot totalizers when I need them; they're off by default.
23. As a user, I want any date and time accepted, with 12h or 24h display following the template.
24. As a user, I want "Printed on" to default to the transaction time plus one minute, and to be able to edit it.
25. As a user, I want to enter Vehicle No. and Mobile No. If I leave them blank, the receipt prints the same placeholder text as a real printer, e.g. "Not Entered".
26. As a user, I want to enter Attendant ID, FCC Date/Time and payment mode. If left blank, the receipt shows "Not Available" or omits them, as that template's printer would.
27. As a user, I want to edit the footer message, with a sensible default for each template.
28. As a user, I want realistic made-up placeholders in every free-text field, so I know what kind of text belongs there.
29. As a user, I want lenient validation: Vehicle No. uppercased, Mobile exactly 10 digits when entered, rate and amount above zero, volume above zero and at most 9999.99.

### Templates, paper and effects

30. As a user, I want five Receipt Templates: condensed sans, uppercase monospace, two-column, dot-matrix and pre-printed cash memo.
31. As a user, I want to switch templates without losing anything I've entered.
32. As a user, I want 80 mm or 58 mm Paper Size for thermal templates, 76 mm for dot-matrix and A6 for the cash memo.
33. As a user, I want four Paper Styles (fresh thermal, faded thermal, dot-matrix stock, plain). Any style works with any template, and each template sets a default.
34. As a user, I want optional aging effects (Fold lines, Wrinkled, Thermal fade, Ink streak, Smudge), each with its own on/off switch and a light, medium or heavy setting.
35. As a user, I want the effects to look the same in the preview and the PDF, and a Shuffle button for a new variation.
36. As a user, I want amounts zero-padded and aligned the way each template's printer does it.

### Output

37. As a user, I want to download a PDF at the real paper size, so it looks like the printed slip.
38. As a user, I want PDF text to stay selectable even when effects are on.
39. As a user, I want to print to a thermal or regular printer at the right page size, with effects left out of the print.
40. As a user, I want the PDF named `fuel-receipt-<station>-<date>-<receipt-no>.pdf`.
41. As a user, I want no watermark on the preview or the PDF.
42. As a user, I want to keep the current receipt as a Receipt Draft only when I choose to; there is no autosave.

### Privacy and accessibility

43. As a user, I want everything to stay in my browser, with no uploads or tracking.
44. As a keyboard or screen-reader user, I want every control labelled and reachable, with errors announced and space reserved for them.
45. As a user, I want aging-effect overlays hidden from assistive technology, since they are decoration.

## Out Of Scope

Deployment, accounts, backend, batch generation, PNG export, station search, automatic fuel prices, CNG/LPG/EV, other currencies, Hindi UI text, and the dealer/OMC track. See Deferred in the [implementation plan](../implementation/fuel-receipt-plan.md).
