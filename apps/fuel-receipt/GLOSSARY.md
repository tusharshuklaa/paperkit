# Fuel Receipt

PaperKit's context for preparing a petrol or diesel receipt as printed by an Indian fuel station.

## Language

**Fuel Receipt**:
A document showing a fuel purchase: station, product, rate, volume and amount.
_Avoid_: Petrol bill, invoice

**Fuel Station**:
The retail outlet that dispenses fuel and is named on the receipt.
_Avoid_: Petrol pump, bunk, dealer

**Fuel Company**:
The oil marketing brand whose logo appears on the receipt (IOCL, BPCL, HPCL, Nayara, Jio-bp, Shell, or Other with an uploaded logo).
_Avoid_: OMC, brand

**Product**:
The fuel sold: Petrol or Diesel, optionally shown under a branded display name such as XP95 or Speed.
_Avoid_: Fuel type, grade

**Preset Type**:
Whether the sale was preset by Amount or by Volume. It decides which of the two is calculated from the rate.

**Station Profile**:
Reusable Fuel Station details kept in the browser: company, name, address, identifiers, look, and the last rate and density for each Product.

**Receipt Draft**:
The current Fuel Receipt details the user explicitly keeps. A printed or downloaded receipt is not a Receipt Draft.

**Receipt Template**:
One of five layouts of the same receipt details, modelled on real Indian POS printers.

**Paper Style**:
The look of the paper stock: fresh thermal, faded thermal, dot-matrix stock or plain.

**Paper Size**:
The physical width of the receipt: 80 mm, 58 mm, 76 mm, or A6.
_Avoid_: Roll width

**Aging Effect**:
An optional sign of wear on the receipt (Fold lines, Wrinkled, Thermal fade, Ink streak, Smudge). Shown in preview and PDF, not in browser print.
