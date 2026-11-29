# Movement keypad PCB registration

[Open the A4 print drawing](pcb-registration.svg) or import [the DXF](pcb-registration.dxf) in millimetres. The model uses the top view, with its origin at the PCB center, +X right and +Y up. Print at actual size and verify the 25 mm scale bar. The closed 132 × 70 mm profile is the Gerber outline centerline.

The [coordinate table](coordinates.tsv) distinguishes the 12 switch-group origins from the 12 shaft holes. For example, K1's group origin is (−8.575, 19.050) mm and the shaft center is (−7.940, 15.935) mm. The shift is (+0.635, −3.115) mm. The switch-group crosshairs have their own layer. All plotted diameters describe the current PCB export. Switch plate openings, plate thickness, retention and other mating dimensions await actual part data.

| DXF layer | Geometry |
| --- | --- |
| PCB_EDGE | Closed board profile |
| KEY_ORIGINS | 12 switch-group crosshairs |
| SHAFT_DRILLS | 12 Ø4.2 mm PCB holes and center marks |
| MOUNT_DRILLS | Four Ø3.2 mm PCB holes |
| OTHER_NPTH | 24 Ø3.0 mm switch footprint holes and two Ø0.7 mm connector holes |
| DATUM and ANNOTATIONS | Datum, labels and notes |

## Source and verification

The reference uses the committed prototype exports from `ae8ff85313ff813e5bd7854cd201e192eced7cd1`. [The board source](../../pcb/movement-prototype.tsx) supplies the shaft offset and [Circuit JSON](../movement-prototype.circuit.json) supplies the board, key-group and hole records. The [edge Gerber](../movement-prototype-gerbers/Edge_Cuts.gbr) supplies five consecutive move/draw coordinates including closure and the [nonplated Excellon](../movement-prototype-gerbers/drill_npth.drl) supplies the four drill tools. The table retains the Circuit JSON object ID and applicable Excellon tool for each feature.

Reconcile the Excellon and Circuit JSON by center and diameter to four decimal places in millimetres. The last printed Excellon coordinate place is 0.0001 mm. This is a file-comparison resolution. Use `ogr2ogr -f GeoJSON [output].json pcb-registration.dxf` to inspect the DXF through a second reader. The GDAL 3.10.3 readback reproduced all four outline corners, 42 center/diameter records and 12 key origins. A mirror about X=0, a 25.4× scale error, a missing mounting hole and replacing the K1 shaft center with its group origin each produced a mismatch.

The drawing covers registration evidence for [the mechanical audit](https://github.com/isomorphisms/programmers-keyboard/issues/36). Full Gerber/Excellon reader qualification remains in [the reader job](https://github.com/isomorphisms/programmers-keyboard/issues/22).
