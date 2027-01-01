# Programmer’s Keyboard

A modular keyboard project built around dedicated keypads for programming, mathematics, navigation, and command-heavy work.

The repository contains generated keypad layouts and the first routed hardware segment. It is experimental hardware, not a finished keyboard product.

## Key groups

- cursor and page movement
- process and system signals
- mathematical symbols such as `÷`, `≤`, `×`, `=`, `−`, `⇒`, `⁻`, `Σ`, `Λ`, `◥`, and `◣`
- programming symbols and operations
- regular-expression anchors and quantifiers
- concept separation and naming
- command-history search and completion
- several visible paste buffers

[Try command editing without a keypad](host/README.md). Move from `blue`
to the entire quoted separator in `write red blue (sep ↦ ', ')`. Inspect
the field, replace it and undo the edit. With `ssh` pending, press `?` to
browse tasks offline. The command stays in the editor.

Layout previews are in [`pictures of the keypads`](pictures%20of%20the%20keypads). [`render-keypads`](render-keypads) generates them from ordinary Idris 2: Idris writes SVG layouts, then standard Debian tools produce PNG previews and raw PGM copies.

## Space within a name

Lay out the keyboard around what the programmer does repeatedly. Give frequent
operations their own switches, size them for use and put them under the fingers
that do the work. Choose the host spelling separately. A character already
available somewhere on the keyboard can still deserve a dedicated key.

![Concept Separation thumb row and text controls](pictures%20of%20the%20keypads/concept%20separation%20_.svg)

The bottom row belongs directly below the letter keys. The three-unit thumb
key separates words in `buffer_capacity_in_bytes` with one press each. The
two-unit neighbor ends the name. Keep the smaller literal underscore for
punctuation. The single space sits between two double spaces. Begin Text and
End Text flank that group. Widths and placement are a proposal for a reach
test. The drawing shows key spans, not a dimensioned plate.

Open [the offline keypad](host/name-space.html) in a browser to edit source
and inspect the tokens. The sample grammar distinguishes a name boundary
(`␟`) from ordinary spaces. Between `␂` and `␃`, even a line containing
`EOF` and runs of quotes are literal data. Only a literal closing mark needs
doubling. Ending text leaves the input stream open. The Programming pad's
existing Python string opener remains a separate language-specific action.

These visible marks are experimental source characters. The sample doesn't
change an existing language or require a particular lexer generator.
See the [matrix and host bindings](firmware/keypad-samples-rp2040/README.md#concept-separation).
Run `node --test host/name-space.test.mjs` to check the grammar, source
bindings and generated drawing together.

## Movement keypad prototype

The first routed segment is a 132 mm × 70 mm USB-C/RP2040 board with:

- twelve hot-swap key positions
- twelve diodes
- a 3×4 key matrix
- four mounting holes

Files:

- [Gerber ZIP](fabrication/movement-prototype-gerbers.zip)
- [Gerber, drill, BOM, and placement files](fabrication/movement-prototype-gerbers)
- [PCB preview](fabrication/movement-prototype-pcb.svg)
- [schematic preview](fabrication/movement-prototype-schematic.svg)
- [readable netlist](fabrication/movement-prototype-readable.netlist)
- [tscircuit source](pcb/movement-prototype.tsx)
- [source and validation notes](pcb)

![Routed Movement keypad prototype](fabrication/movement-prototype-pcb.svg)

## Status

This board is a routing prototype. It has not been declared ready to order. Switch mechanics, USB protection, enclosure clearances, firmware, component availability, and final electrical review remain open.
